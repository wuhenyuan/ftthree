import { DirectionalLightHelper, Vector2 } from 'three';
import LightProxy from './LightProxy';

export default class DirectionalLightProxy extends LightProxy {
  static type = 'DirectionalLight';

  constructor(app, params) {
    super(app, params);
    this.isDirectionalLight = true;
  }

  set isHelper(value) {
    if (value) {
      if (!this.helper) {
        this.helper = new DirectionalLightHelper(this.node, 5);
        // this.node.add(this.helper);
        this.objects.lightLayer.add(this.helper);
      }
    } else {
      this.objects.lightLayer.remove(this.helper);
      this.helper = null;
    }
    this._isHelper = value;
  }

  get isHelper() {
    return this._isHelper;
  }

  set position(value) {
    this._position = value;
    if (this.node) {
      this.node.position.set(...value);
      if (this.helper) this.helper.update();
    }
  }

  get position() {
    return this._position;
  }

  set castShadow(value) {
    this.node.castShadow = value;
  }

  get castShadow() {
    return this._castShadow;
  }

  set mapSize(value) {
    this.node.shadow.mapSize = new Vector2(value[0] || 2048, value[1] || 2048);
  }

  get mapSize() {
    return this.node.shadow.mapSize;
  }

  set camera(value) {
    this.node.shadow.camera.near = value.near || 1;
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

  set cameraLeft(value) {
    this.node.shadow.camera.left = value;
  }

  get cameraLeft() {
    return this.node.shadow.camera.left;
  }

  set cameraRight(value) {
    this.node.shadow.camera.right = value;
  }

  get cameraRight() {
    return this.node.shadow.camera.right;
  }

  set cameraTop(value) {
    this.node.shadow.camera.top = value;
  }

  get cameraTop() {
    return this.node.shadow.camera.top;
  }

  set cameraBottom(value) {
    this.node.shadow.camera.bottom = value;
  }

  get cameraBottom() {
    return this.node.shadow.camera.bottom;
  }

  set radius(value) {
    this.node.shadow.camera.radius = value;
  }

  get radius() {
    return this.node.shadow.camera.radius;
  }

  // set focus(value) {
  //   this.node.shadow.camera.focus = value;
  // }

  // get focus() {
  //   return this.node.shadow.camera.focus;
  // }

  set scope(value) {
    this.node.shadow.camera.scope = value;
    this.cameraLeft = -value || -2048;
    this.cameraRight = value || 2048;
    this.cameraTop = value || 2048;
    this.cameraBottom = -value || -2048;
  }

  get scope() {
    return this.node.shadow.camera.scope;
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
      this.node.target.name = 'DirectionalLightTarget';
      const { target } = this.node;
      const params = {
        id: `lightTarget-${data.id}`,
        name: target.name,
        type: 'common',
        isLightTarget: true
      };
      const targetProxy = this.objects.createObjectFromNode(params, target);

      this.objects.lightLayer.add(targetProxy.node);

      this.castShadow = data.isCastShadow;
      this.mapSize = data.mapSize;
      this.camera = data.camera || { near: 1, far: 2000 };
      this.bias = data.bias || -0.000125;
      this.cameraLeft = -data.scope || -2048;
      this.cameraRight = data.scope || 2048;
      this.cameraTop = data.scope || 2048;
      this.cameraBottom = -data.scope || -2048;
      // this.focus = data.focus || 1;
      this.radius = data.radius || 2;
      this.isHelper = data.isHelper;
    }
  }
}
