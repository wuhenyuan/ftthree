import { Raycaster, Mesh, PlaneGeometry, MeshBasicMaterial, Vector3, Group } from 'three';
import TWEEN from '@tweenjs/tween.js';

class Collision {
  /**
   * @description 碰撞检测，在第一人称漫游中，与地面、周边建筑的碰撞检测，用于楼梯上下，山坡，不穿透墙等。
   * @param {Viewer} viewer - 场景类
   * @param {object} options - 参数
   * @param {Array} options.ground - 碰撞检测物
   * @param {number} options.distance - 前后左右检测的距离
   * @param {number} options.height - 碰撞点高度（前后左右的监测点），需小于人的高度，过高很容易跨越障碍
   * @param {number} options.stature - 人的高度
   * @param {number} options.gravity - 重力
   * @param {boolean} options.enabled - 是否开启碰撞检测
   */
  constructor(viewer, options) {
    Object.assign(this, options);
    this.viewer = viewer;
    const group = new Group();
    group.name = 'collison';
    this.viewer.scene.add(group);
    this.MovingCube = new Mesh(
      new PlaneGeometry(this.distance, this.distance),
      new MeshBasicMaterial({ wireframe: true })
    );
    this.MovingCube.position.copy(this.viewer.camera.position);
    this.MovingCube.rotation.set(-Math.PI * 0.5, 0, Math.PI * 0.25);
    this.MovingCube.visible = false;
    group.add(this.MovingCube);

    this.Movingheight = new Mesh(
      new PlaneGeometry(0.1, this.stature * 2),
      new MeshBasicMaterial({ wireframe: true })
    );
    this.Movingheight.position.copy(this.viewer.camera.position);
    this.Movingheight.visible = false;
    group.add(this.Movingheight);
    this.savePosition = new Vector3();

    // 绑定碰撞动画更新
    this.viewer.animationManager.regist(
      ''.concat('collison', 'Update_').concat('123123'),
      this.updateCollision.bind(this)
    );

    this.nowH = true;
    document.addEventListener('keydown', this.onKeyDown.bind(this), false);
  }

  onKeyDown(event) {
    if (this.viewer.cameraControl.enabled === true || this.viewer.camera.name === 'avatar') {
      const objH = this.viewer.camera.position.y + this.stature * 0.5;
      switch (event.keyCode) {
        case 32 /* spacebar */:
          if (this.nowH === true) {
            new TWEEN.Tween(this.viewer.camera.position).to({ y: objH }, 500).start();
            this.nowH = false;
            setTimeout(() => {
              this.nowH = true;
            }, 1000);
          }
          break;
        default:
          break;
      }
    }
  }

  // eslint-disable-next-line consistent-return
  updateCollision() {
    if (!this.enabled) {
      this.savePosition.copy(this.viewer.camera.position);
      this.MovingCube.position.copy(this.viewer.camera.position);
      this.Movingheight.position.copy(this.viewer.camera.position);
      return false;
    }

    this.MovingCube.position.copy(this.viewer.camera.position);
    this.MovingCube.position.y = this.viewer.camera.position.y - this.stature + this.height;
    const originPoint = this.MovingCube.position.clone();
    const d0123 = [];
    for (let i = 0; i < this.MovingCube.geometry.attributes.position.array.length; i += 3) {
      d0123[i] = false;

      const localVertex = new Vector3(
        this.MovingCube.geometry.attributes.position.array[i],
        this.MovingCube.geometry.attributes.position.array[i + 1],
        this.MovingCube.geometry.attributes.position.array[i + 2]
      );
      const globalVertex = localVertex.applyMatrix4(this.MovingCube.matrix);
      const directionVector = globalVertex.sub(this.MovingCube.position);

      const ray = new Raycaster(originPoint, directionVector.clone().normalize());
      const collisionResults = ray.intersectObjects(this.ground, true);
      if (collisionResults.length > 0 && collisionResults[0].distance < directionVector.length()) {
        d0123[i] = true;
        if (i === 0 || i === 9) {
          this.viewer.camera.position.x = this.savePosition.x;
        } else if (i === 3 || i === 6) {
          this.viewer.camera.position.z = this.savePosition.z;
        }
      }
    }
    if (d0123[0] === false && d0123[3] === false && d0123[6] === false && d0123[9] === false) {
      this.savePosition.copy(this.viewer.camera.position);
    }

    this.Movingheight.position.copy(this.viewer.camera.position);
    const originPoint2 = this.Movingheight.position.clone();
    for (let i = 9; i < this.Movingheight.geometry.attributes.position.array.length; i += 3) {
      const localVertex = new Vector3(
        this.Movingheight.geometry.attributes.position.array[i],
        this.Movingheight.geometry.attributes.position.array[i + 1],
        this.Movingheight.geometry.attributes.position.array[i + 2]
      );
      const globalVertex = localVertex.applyMatrix4(this.Movingheight.matrix);
      const directionVector = globalVertex.sub(this.Movingheight.position);

      const ray = new Raycaster(originPoint2, directionVector.clone().normalize());
      const collisionResults = ray.intersectObjects(this.ground, true);
      if (collisionResults.length > 0 && collisionResults[0].distance < directionVector.length()) {
        this.viewer.camera.position.y = collisionResults[0].point.y + this.stature * 0.9;
      } else {
        this.viewer.camera.position.y -= this.gravity;
      }
    }
  }
}

export default Collision;
