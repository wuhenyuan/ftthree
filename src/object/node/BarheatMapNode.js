import { Mesh, MeshLambertMaterial, BoxGeometry, Group } from 'three';
import BaseNode from './BaseNode';
import {} from '@tweenjs/tween.js';

export default class BarHeatMapNode extends BaseNode {
  static type = 'BarHeatMap';

  constructor(...args) {
    super(...args);
    this.isBarHeatMapNode = true;
    this.isEntityNode = true;
    this._barHeatMap = null;
    this.barGroup = new Group();
  }

  get barHeatMap() {
    return this._barHeatMap;
  }

  set barHeatMap(value) {
    this._barHeatMap = value;
    if (value) {
      this.add(value);
      this._isReady = true;
    }
  }

  /**
   * 创建柱体的 3D 网格
   * @param {number} x - X轴坐标
   * @param {number} z - Z轴坐标
   * @param {number} height - 柱体的高度
   * @param {number} color - 柱体的颜色 (十六进制)
   * @return {THREE.Mesh} - 生成的柱体网格
   */
  createBox = (x, z, width, height, color) => {
    const geometry = new BoxGeometry(width, height, width);
    const material = new MeshLambertMaterial({
      color,
      transparent: true,
      opacity: this.columnAlpha
    });
    const box = new Mesh(geometry, material);
    box.position.set(x, height / 2, z); // 设置立方体的位置

    this.barGroup.add(box);
  };

  createBarHeatMap() {}

  updateBarHeatMap() {}

  /**
   *  序列化方法
   */
  serialize() {} //

  /**
   * 反序列化方法
   *
   * @param data
   */
  deserialize(data) {
    super.deserialize(data);
  }
}
