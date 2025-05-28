import { DirectionalLight, Color } from 'three';
import NodeMixin from '../NodeMixin';

class DirectionalLightNode extends NodeMixin(DirectionalLight) {
  static ignoreRaycast = true; // 灯光不需要射线检测

  static type = 'DirectionalLight';

  /**
   * @description 平行光
   * @param {string} color - 颜色
   * @param {number} intensity - 强度
   * @returns
   */
  constructor(color, intensity) {
    super(color, intensity);
    this.isLightNode = true; // 灯标识
    this.isDirectionalLightNode = true; // 环境光标识
    this.specular = new Color(1, 1, 1);
    return this;
  }

  set castCascadeShadow(value) {
    this._castCascadeShadow = value;
  }

  get castCascadeShadow() {
    return this._castCascadeShadow;
  }
}

export default DirectionalLightNode;
