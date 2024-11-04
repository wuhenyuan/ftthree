import { RectAreaLight } from 'three';
import { RectAreaLightUniformsLib } from 'three/examples/jsm/lights/RectAreaLightUniformsLib';
import NodeMixin from '../../NodeMixin';

class RectAreaLightNode extends NodeMixin(RectAreaLight) {
  static ignoreRaycast = true; // 灯光不需要射线检测

  static type = 'RectAreaLight';

  /**
   * @description 平面光
   * @param {string} color - 颜色
   * @param {number} intensity - 强度
   * @returns
   */
  constructor(color, intensity, width, height) {
    RectAreaLightUniformsLib.init();
    super(color, intensity, width, height);
    this.isLightNode = true; // 灯标识
    this.isRectAreaLightNode = true; // 平面光标识
    return this;
  }
}

export default RectAreaLightNode;
