import { Mesh, SphereGeometry, MeshLambertMaterial } from 'three';
import { BaseUtils } from '../utils';
import BaseHelper from './BaseHelper';

/**
 * @description 半球体辅助工具
 */
export default class HalfSphereHelper extends BaseHelper {
  constructor(app) {
    super(app);
    this._color = 0xa0ffe1; // 颜色
    this._radius = 1; // 半径

    const geometry = new SphereGeometry(this.radius, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2);
    const material = new MeshLambertMaterial({
      color: this._color,
      side: 2,
      emissive: 0x595959,
      // blending: MultiplyBlending,
    //   toneMapped: false,
    });
    this.node = new Mesh(geometry, material);
    
    this.node.renderOrder = 99;
    this.visible = false;
    this.opacity = 0.5; // 透明度
    this._position = [0, 0, 0];
    this.ignoreRaycast = true;
  }

  /**
   * @description 设置/获取圆柱辅助的半径
   * @param {number} value - 半径
   */
  set radius(value) {
    if (BaseUtils.isNumber(value) && value !== this._radius) {
      this.node.scale.setScalar(value);
      this._radius = value;
    }
  }

  get radius() {
    return this._radius;
  }


}
