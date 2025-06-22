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

  /**
   * @description 设置是否显示辅助器
   * @param {boolean} value - 是否启用辅助可视化
   */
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

  /**
   * @description 设置阴影强度
   * @param {number} value - 阴影强度，默认为 1
   */
  set shadowIntensity(value) {
    this.node.shadow.intensity = value ?? 1;
  }

  get shadowIntensity() {
    return this.node.shadow.intensity;
  }

  get isHelper() {
    return this._isHelper;
  }

  /**
   * @description 设置辅助对象实例
   * @param {any} value - 辅助对象
   */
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

  /**
   * @description 设置灯光位置
   * @param {number[]} value - 三维坐标数组 [x, y, z]
   */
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

  /**
   * @description 获取灯光目标位置（副本数组）
   * @returns {number[]} 目标位置数组 [x, y, z]
   */
  get target() {
    return [...this.node.target.position];
  }

  /**
   * @description 设置灯光目标位置
   * @param {number[]} value - 三维坐标数组 [x, y, z]
   */
  set target(value) {
    if (Array.isArray(value)) {
      this.node.target.position.set(...value);
      this.node.updateMatrixWorld(true);
      this.updateHelper();
    }
  }

  /**
   * @description 设置是否投射阴影
   * @param {boolean} value - 是否投射阴影
   */
  set castShadow(value) {
    this.node.castShadow = value;
  }

  get castShadow() {
    return this.node.castShadow;
  }

  /**
   * @description 设置阴影贴图大小
   * @param {number[]} value - 阴影贴图尺寸数组 [width, height]
   */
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

  /**
   * @description 设置阴影相机参数
   * @param {{far:number}} value - 相机参数，至少包含 far 属性
   */
  set camera(value) {
    this.node.shadow.camera.near = Math.max(1, this.node.shadow.camera.far / 100000);
    this.node.shadow.camera.far = value.far;
    this.node.shadow.camera.updateProjectionMatrix();
  }

  get camera() {
    return this.node.shadow.camera;
  }

  /**
   * @description 设置阴影相机半径
   * @param {number} value - 半径值
   */
  set radius(value) {
    this.node.shadow.camera.radius = value;
    if (this.helper) this.helper.update();
  }

  get radius() {
    return this.node.shadow.camera.radius;
  }

  /**
   * @description 设置光锥角度（单位：度）
   * @param {number} value - 光锥角度
   */
  set angle(value) {
    this.node.angle = MathTool.angleToRadian(value) || 0.68;
  }

  get angle() {
    return MathTool.radianToAngle(this.node.angle);
  }

  /**
   * @description 设置光锥半影宽度
   * @param {number} value - 半影宽度，默认 0.62
   */
  set penumbra(value) {
    this.node.penumbra = value ?? 0.62;
  }

  get penumbra() {
    return this.node.penumbra;
  }

  /**
   * @description 设置衰减因子
   * @param {number} value - 衰减因子，默认 2
   */
  set decay(value) {
    this._decay = value || 2;
    this.node.decay = this._decay;
  }

  get decay() {
    return this._decay;
  }

  /**
   * @description 设置光照距离
   * @param {number} value - 光照距离
   */
  set distance(value) {
    // this._distance = value;
    this.node.distance = value;
    this.camera = { near: 60, far: value || 8192 };
    // eslint-disable-next-line no-self-assign
    this.intensity = this.intensity; // 距离更新时调用强度更新
    if (this.helper) this.helper.update();
  }

  get distance() {
    return this.node.distance;
  }

  /**
   * @description 设置阴影偏移量
   * @param {number} value - 偏移量
   */
  set bias(value) {
    this.node.shadow.bias = value;
  }

  get bias() {
    return this.node.shadow.bias;
  }

  /**
   * @description 设置阴影法线偏移
   * @param {number} value - 法线偏移值
   */
  set normalBias(value) {
    this.node.shadow.normalBias = value;
  }

  get normalBias() {
    return this.node.shadow.normalBias;
  }

  /**
   * @description 设置阴影聚焦值
   * @param {number} value - 聚焦值
   */
  set focus(value) {
    this.node.shadow.focus = value;
  }

  get focus() {
    return this.node.shadow.focus;
  }

  /**
   * @description 设置阴影衰减
   * @param {number} value - 阴影衰减值，默认 1
   */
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
