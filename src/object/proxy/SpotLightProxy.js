import { SpotLightHelper } from 'three';
// import FTSpotLightHelper from '../../helpers/spotLightHelper';
import { MathTool } from '../../utils';
import LightProxy from './LightProxy';

export default class SpotLightProxy extends LightProxy {
  static type = 'SpotLight';

  constructor(app, params) {
    super(app, params);
    this.isSpotLight = true;
  }

  set isHelper(value) {
    if (value) {
      if (!this.helper) {
        this.helper = new SpotLightHelper(this.node);
        this.objects.lightLayer.add(this.helper);
        this._animationManager.regist(
          ''.concat('spotLight', 'update').concat(123123),
          this.update.bind(this)
        );
      }
    } else {
      this.objects.lightLayer.remove(this.helper);
      if (this.helper) this.helper.dispose();
      this._animationManager.unload(''.concat('spotLight', 'update').concat(123123));
      this.helper = null;
    }
    this._isHelper = value;
  }

  update() {
    this.helper.update();
  }

  remove() {
    this.objects.lightLayer.remove(this.helper);
    if (this.helper) this.helper.dispose();
    this._animationManager.unload(''.concat('spotLight', 'update').concat(123123));
    this.helper = null;
  }

  set shadowIntensity(value) {
    this.node.shadow.intensity = value ?? 1;
  }

  get shadowIntensity() {
    return this.node.shadow.intensity;
  }

  get isHelper() {
    return this._isHelper;
  }

  set helper(value) {
    this._helper = value;
  }

  get helper() {
    return this._helper;
  }

  updateHelper() {
    if (this.helper) {
      this.node.updateMatrixWorld(true);
      if (this.node.target) this.node.target.updateMatrixWorld(true);
      this.helper.update();
    }
  }

  set position(value) {
    this._position = value;
    if (this.node) {
      this.node.position.set(...value);
      this.node.updateMatrixWorld(true);
      this.updateHelper();
    }
  }

  get position() {
    return this._position;
  }

  get target() {
    return [...this.node.target.position];
  }

  set target(value) {
    if (Array.isArray(value)) {
      this.node.target.position.set(...value);
      this.node.updateMatrixWorld(true);
      this.updateHelper();
    }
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

  set radius(value) {
    this.node.shadow.camera.radius = value;
    if (this.helper) this.helper.update();
  }

  get radius() {
    return this.node.shadow.camera.radius;
  }

  set angle(value) {
    this.node.angle = MathTool.angleToRadian(value) || 0.68;
  }

  get angle() {
    return MathTool.radianToAngle(this.node.angle);
  }

  set penumbra(value) {
    this.node.penumbra = value ?? 0.62;
  }

  get penumbra() {
    return this.node.penumbra;
  }

  set decay(value) {
    this._decay = value || 2;
    this.node.decay = this._decay;
  }

  get decay() {
    return this._decay;
  }

  set distance(value) {
    // this._distance = value;
    this.node.distance = value;
    this.camera = { near: 60, far: value || 8192 };
    this.intensity = this.intensity; // 距离更新时走一次intensity更新方法
    if (this.helper) this.helper.update();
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

  set focus(value) {
    this.node.shadow.focus = value;
  }

  get focus() {
    return this.node.shadow.focus;
  }

  set shadowDecay(value) {
    this.node.shadow.decay = value || 1;
  }

  get shadowDecay() {
    return this.node.shadow.decay;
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
      this.node.target.name = 'SpotLightTarget';
      const { target } = this.node;
      const params = {
        id: `lightTarget-${data.id}`,
        name: target.name,
        type: 'common',
        isLightTarget: true
      };
      const targetProxy = this.objects.createObjectFromNode(params, target);

      // this.app.objectManger.lightLayer.add(targetProxy.node);
      this.objects.lightLayer.add(targetProxy.node);
      this.isHelper = data.isHelper;
      this.target = data.target;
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
      this.resetProperty('penumbra', data);
      this.resetProperty('angle', data);
      this.resetProperty('shadowDecay', data);
      this.resetProperty('shadowIntensity', data);
    }
  }
}
