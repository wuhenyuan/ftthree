import { PointLight, PointLightHelper } from 'three';
import NodeMixin from '../node/NodeMixin';

class PointLightNode extends NodeMixin(PointLight) {
  static ignoreRaycast = true; // 灯光不需要射线检测

  static type = 'PointLight';

  constructor(color, intensity, distance = 0, decay = 1) {
    super(color, intensity);
    this.isLightNode = true; // 灯标识
    this.isPointLightNode = true; // 环境光标识


    this.distance = distance;
    this.decay = decay; // for physically correct lights, should be 2.

    /**
     * @description 显示/隐藏辅助线
     */
    this.isHelper = false;

    return this;
  }

  set isHelper(value) {
    if (value) {
      this.helper = new PointLightHelper(this, 5);
      this.add(this.helper);
    } else {
      this.remove(this.helper);
    }
    this._isHelper = value;
  }

  get isHelper() {
    return this._isHelper;
  }

  set id(value) {
    this._id = value;
  }

  get id() {
    return this._id;
  }
}

export default PointLightNode;
