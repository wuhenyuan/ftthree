import { PointLightHelper } from 'three';
import LightProxy from './LightProxy';

export default class PointLightProxy extends LightProxy {
  static type = 'PointLight';

  constructor(app, params) {
    super(app, params);
    this.isPointLightProxy = true;
  }


  set isHelper(value) {
    if (value) {
      this.helper = new PointLightHelper(this.node, 5);
      this.node.add(this.helper);
    } else {
      this.node.remove(this.helper);
    }
    this._isHelper = value;
  }

  get isHelper() {
    return this._isHelper;
  }

  get helper() {
    return this._helper;
  }

  set helper(value) {
    this._helper = value;
  }

  set castShadow(value) {
    this.node.castShadow = value;
  }

  get castShadow() {
    return this.node.castShadow;
  }

  set mapSize(value) {
    this.node.shadow.mapSize.width = value[0] || 2048;
    this.node.shadow.mapSize.height = value[1] || 2048;
  }

  get mapSize() {
    return this.shadow.mapSize;
  }

  set camera(value) {
    this.node.shadow.camera.near = value.near;
    this.node.shadow.camera.far = value.far;
    this.node.shadow.camera.updateProjectionMatrix();
  }

  get camera() {
    return this.node.shadow.camera;
  }

  set bias(value) {
    this.node.shadow.bias = value;
  }

  get bias() {
    return this.node.shadow.bias;
  }

  set normalBias(value) {
    this.node.shadow.normalBias = value;
  }

  get normalBias() {
    return this.node.shadow.normalBias;
  }

  set radius(value) {
    this.node.shadow.camera.radius = value;
  }

  get radius() {
    return this.node.shadow.camera.radius;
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
      this.node.castShadow = data.isCastShadow;
      this.node.mapSize = data.mapSize;
      this.node.camera = { near: 60, far: data.distance || 8192 };
      this.node.bias = data.bias || -0.000125;
      this.node.focus = data.focus || 1;
      this.node.radius = data.radius || 1;
      this.node.normalBias = data.normalBias || 0;
      this.node.isHelper = data.isHelper;
    }
  }
}
