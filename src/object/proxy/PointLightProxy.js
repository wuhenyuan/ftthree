import { PointLightHelper, SphereGeometry } from 'three';
import LightProxy from './LightProxy';

export default class PointLightProxy extends LightProxy {
  static type = 'PointLight';

  constructor(app, params) {
    super(app, params);
    this.isPointLight = true;
  }

  set shadowIntensity(value) {
    this.node.shadow.intensity = value ?? 1;
  }

  get shadowIntensity() {
    return this.node.shadow.intensity;
  }

  set isHelper(value) {
    if (value) {
      if (!this.helper) {
        this.helper = new PointLightHelper(this.node);
        this.helper.material.transparent = true;
        this.helper.material.depthTest = false;
        this.objects.lightLayer.add(this.helper);
      }
      this.updateHelper();
    } else {
      this.objects.lightLayer.remove(this.helper);
      if (this.helper) this.helper.dispose();
      this.app.animationManager.unload(
        'pointLight'.concat('Update_', this.node.uuid),
        this.updatePosition.bind(this)
      );
      this.helper = null;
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
    return this.node.castShadow;
  }

  set mapSize(value) {
    if (this._publishQuality && this._publishQuality.shadow !== 'original') {
      const size = this._QualityMap[this._publishQuality.shadow.toLowerCase()];
      // eslint-disable-next-line prefer-destructuring
      this.node.shadow.mapSize.width = size[0];
      // eslint-disable-next-line prefer-destructuring
      this.node.shadow.mapSize.width = size[1];
    } else {
      this.node.shadow.mapSize.width = value[0] || 2048;
      this.node.shadow.mapSize.height = value[1] || 2048;
    }
    if (this.node.shadow.map) {
      this.node.shadow.map.dispose();
      this.node.shadow.map = null;
    }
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
    return this.node.shadow.camera;
  }

  set decay(value) {
    this._decay = value || 2;
    this.node.decay = value;
  }

  get decay() {
    return this._decay;
  }

  /**
   * 设置/获取灯光颜色方法
   *
   * @param {number|string|Color3} value - 颜色字段
   */
  set color(value) {
    this._color = value;
    this.node.color.set(value);
    if (this.helper) this.helper.update();
  }

  get color() {
    return this._color;
  }

  updateHelper() {
    if (this.helper) {
      const lastHelperGeometry = this.helper.geometry;
      this.helper.geometry = new SphereGeometry(this.node.distance, 4, 2); // 手动更新
      lastHelperGeometry.dispose(); // 销毁原geometry
    }
  }

  set distance(value) {
    this.node.distance = value;
    this.camera = { near: 60, far: value || 8192 };
    this.intensity = this.intensity; // 距离更新时走一次intensity更新方法
    this.updateHelper();
  }

  get distance() {
    return this.node.distance;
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
    this.node.shadow.radius = value;
    if (this.helper) this.helper.update();
  }

  get radius() {
    return this.node.shadow.radius;
  }

  set isFollowCamera(value) {
    if (value) {
      this.app.animationManager.regist(
        ''.concat('pointLight', 'Update_').concat(this.node.uuid),
        this.updatePosition.bind(this)
      );
    } else {
      this.app.animationManager.unload(
        'pointLight'.concat('Update_', this.node.uuid),
        this.updatePosition.bind(this)
      );
    }
  }

  get isFollowCamera() {
    return this._isFollowCamera || false;
  }

  updatePosition() {
    this.node.position.copy(this.app.activeCamera.position);
  }

  remove() {
    this.app.animationManager.unload(
      'pointLight'.concat('Update_', this.node.uuid),
      this.updatePosition.bind(this)
    );
    this.objects.lightLayer.remove(this.helper);
    if (this.helper) this.helper.dispose();
    this.helper = null;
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
      // this.camera = { near: 60, far: data.distance || 8192 };
      this.resetProperty('bias', data);
      this.resetProperty('focus', data);
      this.resetProperty('radius', data);
      this.resetProperty('normalBias', data);
      this.resetProperty('distance', data);
      this.resetProperty('isHelper', data);
      this.resetProperty('decay', data);
      this.resetProperty('isFollowCamera', data);
      this.resetProperty('shadowIntensity', data);
    }
  }
}
