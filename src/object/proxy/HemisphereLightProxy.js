// import { HemisphereLightHelper } from 'three';
import LightProxy from './LightProxy';

export default class HemisphereLightProxy extends LightProxy {
  static type = 'HemisphereLight';

  constructor(app, params) {
    super(app, params);
    this.isHemisphereLight = true;
  }

  set skyColor(value) {
    this.node.skyColor.set(value);
    this.node.color.set(value);
    this._skyColor = value;
  }

  get skyColor() {
    return this._skyColor;
  }

  set groundColor(value) {
    this.node.groundColor.set(value);
    this._groundColor = value;
  }

  get groundColor() {
    return this._groundColor;
  }

  // set isHelper(value) {
  //   if (value) {
  //     this.helper = new HemisphereLightHelper(this.node, 5);
  //     this.objects.lightLayer.add(this.helper);
  //   } else {
  //     this.objects.lightLayer.remove(this.helper);
  //   }
  //   this._isHelper = value;
  // }

  // get isHelper() {
  //   return this._isHelper;
  // }

  set position(value) {
    if (this.node) {
      this.node.position.set(...value);
      if (this.helper) this.helper.update();
    }
  }

  get position() {
    return this.node.position;
  }

  set castShadow(value) {
    this.node.castShadow = value;
  }

  get castShadow() {
    return this.node.castShadow;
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
      // this.skyColor = data.skyColor;
      // this.groundColor = data.groundColor;
      this.castShadow = false;
      this.resetProperty('skyColor', data);
      this.resetProperty('groundColor', data);
      // this.isHelper = data.isHelper;
    }
  }
}
