import { PointLight, PointLightHelper } from 'three';

class PointLightNode extends PointLight {
  constructor(color, intensity, distance = 0, decay = 1) {
    super(color, intensity);
    this.color = color;
    this.distance = distance;
    this.decay = decay; // for physically correct lights, should be 2.
    /**
     * @description 索引
     */
    this.index = this.uuid;

    /**
     * @description 显示/隐藏辅助线
     */
    this.isHelper = false;

    /**
     * @description 显示/隐藏灯光
     * @description 
     */
    this.show = this.visible;
    return this;
  }

  set isHelper(value) {
    if (value) {
      this.helper = new PointLightHelper(this, 5);
      this.helper.visible = this.isHelper;
      this.add(this.helper);
    } else {
      this.remove(this.helper);
    }
  }

  get isHelper() {
    return this._isHelper;
  }
}

export default PointLightNode;
