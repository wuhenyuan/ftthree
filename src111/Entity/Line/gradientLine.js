import {
  Mesh,
  PlaneBufferGeometry,
  TextureLoader,
  RepeatWrapping,
  MeshBasicMaterial,
  AdditiveBlending,
  DoubleSide,
  Color,
  Vector3
} from 'three';
import Entity from '../entity';
import { extend } from '../../Util/common';

class GradientLine extends Entity {
  /**
   * @description 飞光渐变线
   * @param {object} options - 飞线参数
   * @param {number} options.scale - 飞线大小
   * @param {number} options.height - 动画到达最高的高度
   * @param {Array} options.center - 整个飞线数组的中心坐标
   * @param {string} options.imgurl - 贴图相对路径
   */
  constructor(options) {
    const curOpt = { ...options };
    super('GradientLine', curOpt);
    extend(this, curOpt);
    this.numMap = null;
    this.addEventListener('entity_add', (info) => {
      this.group = info.group;
      this.add();
    });
    this.addEventListener('entity_remove', () => {
      this.remove();
    });
  }

  add() {
    this.id = this.createUuid();
    this.lineBasic = new Mesh(new PlaneBufferGeometry(0.001, 0.001));
    this.group.add(this.lineBasic);
    this.lineArr = [];
    this.basicPoint = [];
    this.active = 0;
    this.addGradientLine(this.position);
    this.viewer.animationManager.regist(
      ''.concat('gradientLine', 'Update_').concat(this.id),
      this.update.bind(this)
    );
  }

  addGradientLine(pos) {
    const { scale, imgurl, color, height } = this;
    this.basicPoint[this.active] = new Mesh(new PlaneBufferGeometry(0.01, 0.01));
    this.basicPoint[this.active].position.set(pos[0], pos[1], pos[2]);
    this.basicPoint[this.active].scale.set(scale, scale, scale);
    this.lineBasic.add(this.basicPoint[this.active]);


    const geometry = new PlaneBufferGeometry(1, height || 128);;
    if (!this.numMap) {
      this.numMap = new TextureLoader().load(imgurl);
      this.numMap.wrapS = RepeatWrapping;
      this.numMap.wrapT = RepeatWrapping;
      this.numMap.repeat.set(1, 1);
    }
    const material = new MeshBasicMaterial({
      map: this.numMap,
      transparent: true,
      depthTest: false,
      blending: AdditiveBlending,
      side: DoubleSide,
      color: new Color(color)
    });
    const mesh = new Mesh(geometry, material);
    mesh.rotation.set(-Math.PI / 2, -Math.PI / 2, -Math.PI / 2);
    // mesh.position.set(positionx, height + 64 * scale, positionz); // 相机y轴
    mesh.renderOrder = 21;
    mesh.layers.enable(1);

    this.lineArr[this.active] = mesh;

    this.basicPoint[this.active].add(this.lineArr[this.active]);
    this.active++;
  }

  remove() {
    this.disposeHierarchy(this.entities[0], this.dispose);
    this.viewer.scene.remove(this.entities[0]);
    this.viewer.animationManager.unload(''.concat(this.name, 'Update_').concat(this.id));
  }

  update() {
    for (let i = 0; i < this.lineArr.length; i++) {
      const timeL = new Date().getTime() * (this.speed * 0.0001 || 0.0002);
      this.numMap.offset.y = -(timeL * this.numMap.repeat.y) % 1;
      this.lineArr[i].lookAt(new Vector3(
        this.viewer.camera.position.x,
        this.lineArr[i].position.y,
        this.viewer.camera.position.z
      ))
    }
  }

}

export default GradientLine;
