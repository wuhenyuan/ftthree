import { RectAreaLight, UniformsLib } from 'three';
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

  dispose(...args) {
    if (super.dispose) super.dispose(...args);

    if (UniformsLib.LTC_HALF_1) UniformsLib.LTC_HALF_1.dispose();
    if (UniformsLib.LTC_HALF_1) UniformsLib.LTC_HALF_2.dispose();

    if (UniformsLib.LTC_FLOAT_1) UniformsLib.LTC_FLOAT_1.dispose();
    if (UniformsLib.LTC_FLOAT_2) UniformsLib.LTC_FLOAT_2.dispose();
  }
}

export default RectAreaLightNode;
