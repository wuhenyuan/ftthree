import { SpotLightHelper } from 'three';
import { MathTool } from '../../utils';
import LightProxy from './LightProxy';

export default class SpotLightProxy extends LightProxy {
  static type = 'SpotLight';

  constructor(app, params) {
    super(app, params);
    this.isSpotLightProxy = true;
  }

 

  set isHelper(value) {
    if (value) {
      this.helper = new SpotLightHelper(this.node, 5);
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
    return this.node.shadow.mapSize;
  }

  set camera(value) {
    this.node.shadow.camera.near = Math.max(1, this.node.shadow.camera.far / 100000);
    this.node.shadow.camera.far = value.far;
    this.node.shadow.camera.updateProjectionMatrix();
  }

  get camera() {
    return this.shadow.camera;
  }

  set radius(value) {
    this.node.shadow.camera.radius = value;
  }

  get radius() {
    return this.node.shadow.camera.radius;
  }

  set angle(value) {
    this.node.angle = MathTool.utilsDegToRad(value) || 0.68;
  }

  get angle() {
    return this.node.angle;
  }

  set penumbra(value) {
    this.node.penumbra = value || 0.62;
  }

  get penumbra() {
    return this._penumbra;
  }

  set decay(value) {
    this._decay = value || 2;
  }

  get decay() {
    return this._decay;
  }

  set distance(value) {
    this._distance = value;
  }

  get distance() {
    return this._distance;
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
      this.castShadow = data.isCastShadow;
      this.mapSize = data.mapSize;
      this.camera = { near: 60, far: data.distance || 8192 };
      this.bias = data.bias || 0;
      this.radius = data.radius || 1;
      this.normalBias = data.normalBias || 0;
      this.angle = data.angle;
      this.distance = data.distance;
      this.decay = data.decay;
      this.isHelper = data.isHelper;
    }
  }
}
