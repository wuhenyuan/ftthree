// import { HemisphereLightHelper } from 'three';
import LightProxy from './LightProxy';

export default class HemisphereLightProxy extends LightProxy {
  static type = 'HemisphereLight';

  constructor(app, params) {
    super(app, params);
    this.isHemisphereLight = true;
  }

  /**
   * @description 设置天空光的颜色，同时更新主颜色值。
   * @param {THREE.Color | string | number} value - 天空颜色，可以是 THREE.Color、CSS 颜色字符串或十六进制数。
   */
  set skyColor(value) {
    this.node.skyColor.set(value);
    this.node.color.set(value);
    this._skyColor = value;
  }

  get skyColor() {
    return this._skyColor;
  }

  /**
   * @description 设置地面光的颜色。
   * @param {THREE.Color | string | number} value - 地面颜色，可以是 THREE.Color、CSS 颜色字符串或十六进制数。
   */
  set groundColor(value) {
    this.node.groundColor.set(value);
    this._groundColor = value;
  }

  get groundColor() {
    return this._groundColor;
  }

  // /**
  //  * @description 设置是否显示辅助线。
  //  * @param {boolean} value - 是否启用辅助线。
  //  */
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

  /**
   * @description 设置光源的位置。
   * @param {THREE.Vector3 | [number, number, number]} value - 光源位置，可以是向量对象或 [x, y, z] 数组。
   */
  set position(value) {
    if (this.node) {
      this.node.position.set(...value);
      if (this.helper) this.helper.update();
    }
  }

  get position() {
    return this.node.position;
  }

  /**
   * @description 设置光源是否投射阴影。
   * @param {boolean} value - 是否启用阴影投射。
   */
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
