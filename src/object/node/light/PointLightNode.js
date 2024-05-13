import { PointLight, Color } from 'three';
import NodeMixin from '../NodeMixin';

class PointLightNode extends NodeMixin(PointLight) {
  static ignoreRaycast = true; // 灯光不需要射线检测

  static type = 'PointLight';

  constructor(color, intensity, distance = 0, decay = 2) {
    super(color, intensity, distance, decay);
    this.isLightNode = true; // 灯标识
    this.isPointLightNode = true; // 环境光标识

    this.distance = distance;
    this.decay = decay; // for physically correct lights, should be 2.

    this.specular = new Color(1, 1, 1);

    return this;
  }

  set distance(value) {
    this._distance =value;
  }

  get distance() {
    return this._distance;
  }

  
}

export default PointLightNode;
