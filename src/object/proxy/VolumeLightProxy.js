import BaseProxy from './BaseProxy';
import { BaseUtils } from '../../utils';
import createTween from '../../animation/TweenTool';

const lightIntensityScale = 500; // 聚光灯、点光源、体积光灯光强度倍率
const intensityTransitionMs = 500; // 昼夜/显隐切换时光照强度渐变时间

export default class VolumeLightProxy extends BaseProxy {
  static type = 'VolumeLight';

  constructor(app, params) {
    super(app, params);
    this.isVolumeLight = true;
    this._removed = false;
    this._color = null;
    this._intensity = null;
    this._distance = null;

    this._node = null;
    this._intensityTween = null;
    this._lastVisibleState = null;
    this._fadeDuration = intensityTransitionMs;
  }

  set node(value) {
    this._node = value;
    this.app.volumeLightRenderer.registerLight(value);
  }

  get node() {
    return this._node;
  }

  /**
   * @description 设置/获取光颜色
   * @param {number|string} value - 光颜色
   */
  set color(value) {
    if (BaseUtils.isValid(value)) {
      this.node.color.set(value);
      this._color = value;
    }
  }

  get color() {
    return this._color;
  }

  /**
   * @description 设置/获取光强度
   * @param {number} value - 强度
   */
  set intensity(value) {
    if (!BaseUtils.isValid(value)) return;
    this._intensity = value;
    this._applyNodeIntensity(this._computeNodeIntensity(value));
  }

  get intensity() {
    return this._intensity;
  }

  /**
   * @description 设置/获取光距离
   * @param {number} value - 光距离
   */
  set distance(value) {
    if (BaseUtils.isValid(value)) {
      this.node.distance = value;
      this._distance = value;
    }
  }

  get distance() {
    return this._distance;
  }

  shouldDeserialize() {
    // return !!entityJson.components.find((c) => c.name === this.componentName);
  }

  /**
   *  序列化方法
   */
  serialize() {}

  /**
   * 反序列化方法
   *
   * @param data
   */
  async deserialize(data) {
    if (!this.node) {
      const node = this.objects.createNode(data.type);
      this.node = node;
      if (node) {
        super.deserialize(data);
        this.color = data.color;
        this.intensity = data.intensity;
        this.distance = data.distance;
      }
    }
  }

  /**
   * @description 克隆对象
   * @param source
   * @param {object} params - 参数
   */
  copy(source) {
    super.copy(source);
    this.deserialize(source);
    return this;
  }

  // 聚焦
  get focus() {
    return super.focus;
  }

  set focus(value) {
    this._focus = value;
  }

  /**
   * 可见性切换时强度渐变
   */
  _updateNodeVisibility() {
    if (!this.node) return;

    const targetVisible = this._computeFinalVisible();
    const previous = this._lastVisibleState;
    if (previous === targetVisible && this.node.visible === targetVisible) return;
    this._lastVisibleState = targetVisible;

    if (this._intensityTween) {
      this._intensityTween.stop();
      this._intensityTween = null;
    }

    const currentIntensity = Number.isFinite(this.node.intensity) ? this.node.intensity : 0;
    const targetIntensity = targetVisible ? this._computeNodeIntensity(this._intensity) : 0;
    const duration = this._fadeDuration || 0;

    if (!duration || Math.abs(currentIntensity - targetIntensity) < 1e-4) {
      this.node.visible = targetVisible;
      this._applyNodeIntensity(targetIntensity);
      return;
    }

    // 渐变期间保持可见，结束后再隐藏
    this.node.visible = true;
    this._intensityTween = createTween(
      { value: currentIntensity },
      { value: targetIntensity },
      duration,
      0
    )
      .onUpdate(obj => this._applyNodeIntensity(obj.value))
      .onComplete(() => {
        this._intensityTween = null;
        this._applyNodeIntensity(targetIntensity);
        if (!targetVisible) this.node.visible = false;
      })
      .start();
  }

  _applyNodeIntensity(value) {
    if (!this.node) return;
    this.node.intensity = Number.isFinite(value) ? value : 0;
  }

  _computeNodeIntensity(value) {
    const base = Number.isFinite(value) ? value : 0;
    return base * lightIntensityScale;
  }
}
