import {
  Group,
  Mesh,
  PlaneBufferGeometry,
  TextureLoader,
  RepeatWrapping,
  MeshBasicMaterial,
  AdditiveBlending,
  DoubleSide
} from 'three';
import Entity from '../entity';
import { extend } from '../../Util/common';

class SkyFlyLine extends Entity {
  /**
   * @description 上升飞线
   * @param {object} options - 飞线参数
   * @param {number} options.bounds - 飞线随机范围
   * @param {number} options.count - 单条飞线内的个数
   * @param {number} options.lineNum -随机飞线数量
   * @param {number} options.scale - 飞线大小
   * @param {number} options.height - 动画到达最高的高度
   * @param {Array} options.center - 整个飞线数组的中心坐标
   * @param {string} options.imgurl - 贴图相对路径
   */
  constructor(options) {
    const curOpt = { ...options };
    super('SkyFlyLine', curOpt);
    extend(this, curOpt);
    this.numMap = [];
    this.addEventListener('entity_add', () => {
      this.add();
    });
    this.addEventListener('entity_remove', () => {
      this.remove();
    });
  }

  add() {
    this.id = this.createUuid();
    const { bounds, count, lineNum, scale, height, center, imgurl } = this;
    this.viewer.animationManager.regist(
      ''.concat('skyFlyLine', 'Update_').concat(this.id),
      this.update.bind(this)
    );
    const lineGroup = new Group();
    const lineBasic = new Mesh(new PlaneBufferGeometry(0.001, 0.001));
    lineGroup.add(lineBasic);
    for (let i = 0; i < lineNum; i++) {
      const geometry = this.getGeometry();
      this.numMap[i] = new TextureLoader().load(imgurl);
      this.numMap[i].wrapS = RepeatWrapping;
      this.numMap[i].wrapT = RepeatWrapping;
      this.numMap[i].repeat.set(1, this.count);
      const material = new MeshBasicMaterial({
        map: this.numMap[i],
        transparent: true,
        depthTest: false,
        blending: AdditiveBlending,
        side: DoubleSide
      });
      const [x1, y1, x2, y2] = bounds;
      const positionx = this.randomNum(x1, x2, 6);
      const positionz = this.randomNum(y1, y2, 6);
      const mesh = new Mesh(geometry, material);
      // mesh.rotation.set(-Math.PI / 2, -Math.PI / 2, -Math.PI / 2);
      mesh.position.set(positionx, height + 64 * count * scale, positionz); // 相机y轴
      mesh.scale.set(scale, scale, scale);
      mesh.renderOrder = 21;
      mesh.layers.enable(1);
      lineBasic.add(mesh);
    }
    lineGroup.position.set(center.x, center.y, center.z);
    this.entities.push(lineGroup);
    this.viewer.scene.add(lineGroup);
  }

  remove() {
    this.disposeHierarchy(this.entities[0], this.dispose);
    this.viewer.scene.remove(this.entities[0]);
    this.viewer.animationManager.unload(''.concat(this.name, 'Update_').concat(this.id));
  }

  update() {
    for (let i = 0; i < this.lineNum; i++) {
      const timeL = new Date().getTime() * 0.0002;
      this.numMap[i].offset.y = -(timeL * this.numMap[i].repeat.y) % 1;
    }
  }

  getGeometry() {
    const geometry = new PlaneBufferGeometry(1, 128 * this.count);
    return geometry;
    // return geometry;
  }

  randomNum(minNum, maxNum, decimalNum) {
    // 获取指定范围内的随机数, decimalNum指小数保留多少位
    let max = 0;
    let min = 0;
    if (minNum <= maxNum) {
      min = minNum;
      max = maxNum;
    } else {
      min = maxNum;
      max = minNum;
    }
    switch (arguments.length) {
      case 1:
        return Math.floor(Math.random() * (max + 1));
      case 2:
        return Math.floor(Math.random() * (max - min + 1) + min);
      case 3:
        return Number((Math.random() * (max - min) + min).toFixed(decimalNum));
      default:
        return Math.random();
    }
  }

  getMaterial() {
    const { imgurl } = this;
    const texture = new TextureLoader().load(imgurl);
    texture.wrapS = RepeatWrapping;
    texture.wrapT = RepeatWrapping;
    texture.repeat.set(1, this.count);
    const material = new MeshBasicMaterial({
      map: texture,
      transparent: true,
      depthTest: false,
      blending: AdditiveBlending,
      side: DoubleSide
    });
    return material;
  }
}

export default SkyFlyLine;
