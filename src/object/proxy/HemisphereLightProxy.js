import {HemisphereLightHelper } from 'three';
import LightProxy from './LightProxy';

export default class HemisphereLightProxy extends LightProxy {
  static type = 'HemisphereLight';

  constructor(app, params) {
    super(app, params);
    this.isHemisphereLightProxy = true;
  }

  set isHelper(value) {
    if (value) {
      this.helper = new HemisphereLightHelper(this.node, 5);
      this.node.add(this.helper);
    } else {
      this.node.remove(this.helper);
    }
    this._isHelper = value;
  }

  get isHelper() {
    return this._isHelper;
  }


  set skyColor(value) {
    this.node.skyColor = value;
  }

  get skyColor() {
    return this.node.skyColor;
  }

  set groundColor(value) {
    this.node.groundColor = value;
  }

  get groundColor() {
    return this.node.groundColor;
  }



  /**
   *  序列化方法
   */
  serialize() {} //

  /**
   * 反序列化方法
   *
   * @param data
   */
  async deserialize(data) {
    super.deserialize(data);
    // 以下是复原自身特有部分，如果是聚光灯 就类似angle属性的反序列化
    if (this.node) {
      this.skyColor = data.skyColor;
      this.groundColor = data.groundColor;
      this.isHelper = data.isHelper;
    }
  }
}
