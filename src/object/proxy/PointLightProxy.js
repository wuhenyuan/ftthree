import { PointLightHelper, SphereGeometry } from 'three';
import LightProxy from './LightProxy';

export default class PointLightProxy extends LightProxy {
  static type = 'PointLight';

  constructor(app, params) {
    super(app, params);
    this.isPointLight = true;
  }

  /**
   * @description 设置阴影强度。
   * @param {number} value - 阴影强度值，默认 1。
   */
  set shadowIntensity(value) {
    this.node.shadow.intensity = value ?? 1;
  }

  get shadowIntensity() {
    return this.node.shadow.intensity;
  }

  /**
   * @description 设置是否启用 PointLightHelper，并处理资源加载与释放。
   * @param {boolean} value - 是否显示辅助线。
   */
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

  /**
   * @description 设置光源辅助对象。
   * @param {*} value - PointLightHelper 实例。
   */
  set helper(value) {
    this._helper = value;
  }

  /**
   * @description 设置光源的位置，并更新辅助对象。
   * @param {number[]} value - 长度为 3 的位置向量数组 [x, y, z]。
   */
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

  /**
   * @description 设置是否投射阴影。
   * @param {boolean} value - 是否投射阴影。
   */
  set castShadow(value) {
    this.node.castShadow = value;
  }

  get castShadow() {
    return this.node.castShadow;
  }

  /**
   * @description 设置阴影贴图尺寸，受发布质量影响。
   * @param {number[]} value - 阴影贴图尺寸 [width, height]。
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
   * @description 设置阴影相机参数。
   * @param {{ far: number }} value - 包含相机远裁剪面值的对象。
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
   * @description 设置衰减系数。
   * @param {number} value - 衰减值，默认值为 2。
   */
  set decay(value) {
    this._decay = value || 2;
    this.node.decay = value;
  }

  get decay() {
    return this._decay;
  }

  /**
   * @description 设置点光源颜色，并更新辅助对象。
   * @param {number|string|THREE.Color} value - 颜色值，可以是数字、十六进制字符串或 THREE.Color 实例。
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

  /**
   * @description 设置光源的距离，并更新相机参数、光源强度以及辅助对象。
   * @param {number} value - 光源距离，数值类型。
   */
  set distance(value) {
    this.node.distance = value;
    this.camera = { near: 60, far: value || 8192 };
    // eslint-disable-next-line no-self-assign
    this.intensity = this.intensity; // 距离更新时走一次intensity更新方法
    this.updateHelper();
  }

  get distance() {
    return this.node.distance;
  }

  /**
   * @description 设置阴影的偏移值，防止阴影伪影。
   * @param {number} value - 阴影偏移值。
   */
  set bias(value) {
    this.node.shadow.bias = value;
  }

  get bias() {
    return this.node.shadow.bias;
  }

  /**
   * @description 设置阴影的法线偏移值，改善阴影渲染效果。
   * @param {number} value - 阴影法线偏移值。
   */
  set normalBias(value) {
    this.node.shadow.normalBias = value;
  }

  get normalBias() {
    return this.node.shadow.normalBias;
  }

  /**
   * @description 设置阴影的模糊半径，并更新辅助对象（如果存在）。
   * @param {number} value - 阴影模糊半径。
   */
  set radius(value) {
    this.node.shadow.radius = value;
    if (this.helper) this.helper.update();
  }

  get radius() {
    return this.node.shadow.radius;
  }

  /**
   * @description 设置是否跟随摄像机更新光源位置，通过注册或卸载动画更新函数实现。
   * @param {boolean} value - 是否启用跟随摄像机模式。
   */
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
      // 关闭跟随相机后重置位置
      this.position = this._position;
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
