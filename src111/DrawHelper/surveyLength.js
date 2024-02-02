import {
  Raycaster,
  Vector2,
  Vector3,
  SphereGeometry,
  Mesh,
  MeshBasicMaterial,
  BufferGeometry,
  LineSegments,
  LineDashedMaterial,
  LineBasicMaterial
} from 'three';

// 这一版本有问题，废弃
class SurveyLength {
  /**
   * @description 测量距离
   * @param {*} viewer
   */
  constructor(viewer) {
    this.lineId = 0;
    this.markers = {}; // {1:[],2:[]}
    this.textDoms = {};
    this.pointsDom = {};
    this.isActive = false;
    this.raycaster = new Raycaster();
    // 吃onst intersects;
    this.mouse = new Vector2();
    this.viewer = viewer;
    this.drawingLine = false;
    this.intersects = null;
    this.isActive = false; // 是否激活
    this.markers = {};
    this.lineId = 0;

    // esc 删除绘制
    this.viewer.canvas.addEventListener('keydown', event => {
      if (event.key === 'Escape') {
        // 清除没画完的线
        if (this.drawingLine) {
          [...this.textDoms[this.lineId], ...this.pointsDom[this.lineId]].forEach(item =>
            item.remove()
          );
          this.markers[this.lineId].forEach(item => this.viewer.scene.remove(item));
          this.markers[this.lineId] = null;
          this.textDoms[this.lineId] = null;
          this.pointsDom[this.lineId] = null;
          this.drawingLine = false;
        }
      }
    });
    console.log(this.viewer.renderer);
    this.viewer.canvas.addEventListener('click', this.onClick.bind(this));
  }

  /**
   * @description 是否激活测量
   * @param {boolean} isActive
   */
  setActive(isActive) {
    this.isActive = isActive;
  }

  WorldtoScreenPosition(pos) {
    const worldVector = new Vector3(pos.x, pos.y, pos.z);
    const standardVector = worldVector.project(this.viewer.camera);
    const widthHalf = this.viewer.canvas.width / 2;
    const heightHalf = this.viewer.canvas.height / 2;
    return {
      x: Math.round(standardVector.x * widthHalf + widthHalf),
      y: Math.round(-standardVector.y * heightHalf + heightHalf),
      z: 1
    };
  }

  onClick(event) {
    if (this.isActive && event.button === 0) {
      this.raycaster.setFromCamera(this.mouse, this.viewer.camera);
      this.intersects = this.raycaster.intersectObjects(this.viewer.scene.children);
      if (this.intersects.length === 0) return;
      if (!this.drawingLine) {
        // 加入距离文字
        const text1 = document.createElement('span');
        text1.style.position = 'absolute';
        text1.style.top = '0';
        text1.style.color = 'red';
        text1.style.pointerEvents = 'none';
        const text2 = text1.cloneNode();
        document.body.appendChild(text1);
        document.body.appendChild(text2);
        this.textDoms[this.lineId] = [text1, text2];

        // 加入2d的点
        const point2d1 = document.createElement('div');
        point2d1.style.position = 'absolute';
        point2d1.style.width = '10px';
        point2d1.style.height = '10px';
        point2d1.style.borderRadius = '50%';
        point2d1.style.pointerEvents = 'none';
        point2d1.style.cursor = 'pointer';
        point2d1.style.transform = 'translate(-50%,-50%)';
        point2d1.style.top = '0';
        point2d1.style.background = 'orange';
        const point2d2 = point2d1.cloneNode();
        document.body.appendChild(point2d1);
        document.body.appendChild(point2d2);
        this.pointsDom[this.lineId] = [point2d1, point2d2];

        // 加入3d中的两圆球
        const marker1 = new Mesh(
          new SphereGeometry(100, 10, 20),
          new MeshBasicMaterial({
            color: 0xff5555
          })
        );
        const marker2 = marker1.clone();
        this.markers[this.lineId] = [marker1, marker2];
        this.viewer.scene.add(marker1, marker2);

        // 构建虚线
        const geometry = new BufferGeometry().setFromPoints([
          this.intersects[0].point,
          this.intersects[0].point.clone()
        ]);
        const line = new LineSegments(
          geometry,
          new LineDashedMaterial({
            color: 0xff5555,
            transparent: true,
            depthTest: false,
            dashSize: 0.1, // 短划线的大小
            gapSize: 0.1 // 短划线之间的距离
          })
        );
        // 这行代码很关键,让屏幕外区域的点,正确显示
        line.frustumCulled = false;
        this.markers[this.lineId].push(line);
        this.viewer.scene.add(line);

        marker1.lineId = marker2.lineId;
        marker1.lineId = line.lineId;
        marker1.lineId = this.lineId;
        this.drawingLine = true;

        const cacheId = this.lineId;
        line.onBeforeRender = () => {
          // 实时渲染text和2d的点
          const positions = line.geometry.attributes.position.array;
          const v0 = new Vector3(positions[0], positions[1], positions[2]);
          const v1 = new Vector3(positions[3], positions[4], positions[5]);
          const distance = v0.distanceTo(v1);
          // eslint-disable-next-line no-shadow
          const [text1, text2] = this.textDoms[cacheId];
          text1.innerHTML = `${distance.toFixed(2)}m`;
          text2.innerHTML = `${distance.toFixed(2)}m`;

          let point1 = new Vector3().lerpVectors(v0, v1, 0);
          let point2 = new Vector3().lerpVectors(v0, v1, 1);
          point1 = this.WorldtoScreenPosition(point1);
          point2 = this.WorldtoScreenPosition(point2);
          text1.style.left = `${point1.x}px`;
          text1.style.top = `${point1.y + 5}px`;
          text2.style.left = `${point2.x}px`;
          text2.style.top = `${point2.y + 5}px`;

          // eslint-disable-next-line no-shadow
          const [point2d1, point2d2] = this.pointsDom[cacheId];
          point1 = this.WorldtoScreenPosition(v0);
          point2 = this.WorldtoScreenPosition(v1);
          point2d1.style.left = `${point1.x}px`;
          point2d1.style.top = `${point1.y}px`;
          point2d2.style.left = `${point2.x}px`;
          point2d2.style.top = `${point2.y}px`;

          // 实时渲染3d的两球
          // eslint-disable-next-line no-shadow
          const [marker1, marker2] = this.markers[cacheId];
          console.log(v0);
          marker1.position.set(v0);
          marker2.position.set(v1);
        };
      } else {
        const line = this.markers[this.lineId][2];
        // 保存旧的material
        line.oldMaterial = line.material;
        // 虚线变实线
        line.material = new LineBasicMaterial({
          color: 0xff5555,
          transparent: true,
          depthTest: false
        });

        this.updateLinePoint(line, this.intersects[0].point, 3);

        // 让2d中的两点可拖动
        const [point2d1, point2d2] = this.pointsDom[this.lineId];
        point2d1.style.pointerEvents = 'unset';
        point2d2.style.pointerEvents = 'unset';
        // 监听两点的拖拽
        this.draggablePoint(point2d1, this.lineId);
        this.draggablePoint(point2d2, this.lineId);

        this.lineId++;
        this.drawingLine = false;
      }
    }
  }

  onDocumentMouseMove(event) {
    event.preventDefault();
    this.mouse.x = (event.clientX / this.viewerrenderer.domElement.offsetWidth) * 2 - 1;
    this.mouse.y = -(event.clientY / this.viewer.renderer.domElement.offsetHeight) * 2 + 1;
    if (this.drawingLine) {
      this.raycaster.setFromCamera(this.mouse, this.viewer.camera);
      this.intersects = this.raycaster.intersectObjects(this.viewer.scene.children);
      if (this.intersects.length === 0) return;
      const line = this.markers[this.lineId][2];
      line.computeLineDistances();
      this.updateLinePoint(line, this.intersects[0].point, 3);
    }
  }

  draggablePoint(el, id) {
    let timeId = null;
    const index = this.pointsDom[id].findIndex(item => item === el);
    const line = this.markers[id][2];

    const handlePointMove = () => {
      // 打出射线
      this.raycaster.setFromCamera(this.mouse, this.viewer.camera);
      this.intersects = this.raycaster.intersectObjects(this.viewer.scene.children);
      // 排除含有lineId的物体
      this.intersects = this.intersects.filter(item => !('lineId' in item.object));
      if (this.intersects.length === 0) return;
      // 变更线段两端点的位置
      const arrayStart = index && 3;
      this.updateLinePoint(line, this.intersects[0].point, arrayStart);
    };

    const handlePointUp = () => {
      if (timeId) {
        console.log('点击');
        clearTimeout(timeId);
        timeId = null;
      } else {
        this.changeMaterial(line);
      }
      document.removeEventListener('mouseup', handlePointUp);
      document.removeEventListener('mousemove', handlePointMove);
    };

    el.addEventListener('mousedown', e => {
      timeId = setTimeout(() => {
        console.log('长按', e);
        this.changeMaterial(line);
        // 变虚线
        timeId = null;
        // 长按监听移动
        this.viewer.canvas.addEventListener('mousemove', handlePointMove);
      }, 100);
      this.viewer.canvas.addEventListener('mouseup', handlePointUp);
    });
  }

  changeMaterial(object3d) {
    const temp = object3d.oldMaterial;
    const object = object3d;
    object.oldMaterial = object3d.material;
    object.material = temp;
  }

  updateLinePoint(line, point, arrayIndex) {
    const positions = line.geometry.attributes.position.array;
    positions[arrayIndex] = point.x;
    positions[arrayIndex + 1] = point.y;
    positions[arrayIndex + 2] = point.z;
    // eslint-disable-next-line no-param-reassign
    line.geometry.attributes.position.needsUpdate = true;
  }

  resizeRendererToDisplaySize(renderer) {
    const canvas = renderer.domElement;
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    const needResize = canvas.width !== width || canvas.height !== height;
    if (needResize) {
      renderer.setSize(width, height, false);
    }
    return needResize;
  }
}

export default SurveyLength;
