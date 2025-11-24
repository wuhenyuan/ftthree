import { BaseUtils } from '../../utils';
import BaseProxy from './BaseProxy';
import { ShadowMapQuality } from '../../enum';
import { _lightAddedEvent, _lightRemovedEvent } from '../../events';
import createTween from '../../animation/TweenTool';

const lightIntensityScale = 500; // 聚光灯、点光源、体积光灯光强度倍率
const intensityTransitionMs = 500; // fade duration (ms) when visibility/day-night switches

export default class LightProxy extends BaseProxy {
  static type = 'Light';

  constructor(app, params) {
    super(app, params);
    this.isLight = true; // 标识
    this._intensity = 1.0;
    this._specular = null; // 高光顔色
    this._animationManager = app.animationManager;
    this._publishQuality = app.publishQuality;
    this._QualityMap = ShadowMapQuality; // shadow map resolution mapping
    this._intensityTween = null; // 
    this._lastVisibleState = null;
    this._fadeDuration = intensityTransitionMs;
  }

  /**
   * 设置/获取灯光颜色方法
   *
   * @param {number|string|Color3} value - 颜色字段
   */
  set color(value) {
    this._color = value;
    this.node.color.set(value);
  }

  get color() {
    return this._color;
  }

  /**
   * 设置/获取灯光强度方法
   *
   * @param {number} value - 灯光强度
   */
  set intensity(value) {
    this._intensity = value;
    this._applyNodeIntensity(this._computeScaledIntensity(value));
  }

  get intensity() {
    return this._intensity;
  }

  /**
   * 设置/获取灯光高光顔色
   *
   *  @param {number|string|Color3} value - 颜色字段
   */
  set specular(value) {
    if (value === this._specular || !this.node.specular || !BaseUtils.isColorString(value)) return;
    this._specular = value;
    this.node.specular.set(value);
  }

  get specular() {
    return this._specular;
  }

  remove() {
    this.objects.lightLayer.remove(this.helper);
    this.objects.lightLayer.remove(this.shadowHelper);
    if (this.helper) this.helper.dispose();
    if (this.shadowHelper) this.shadowHelper.dispose();
    this.helper = null;
    this.shadowHelper = null;

    // 广播灯光移除事件（全局）
    if (this.app?.events) {
      this.app.events.emit(_lightRemovedEvent.type, null, { light: this.node, proxy: this });
    }
  }

  /**
   * @description 设置/获取目标点x的值
   * @param {number} value - target.x
   */
  set tx(value) {
    if (!this.node.target) return;
    if (BaseUtils.isNumber(value) || BaseUtils.isNumberString(value)) {
      this.node.target.position.x = value;
      // this.node.updateMatrixWorld(true);
      this.node.target.updateMatrixWorld(true);
      // this.updateHelper();
    }
  }

  get tx() {
    return this.node?.target?.position.x;
  }

  /**
   * @description 设置/获取目标点y的值
   * @param {number} value - target.y
   */
  set ty(value) {
    if (!this.node.target) return;
    if (BaseUtils.isNumber(value) || BaseUtils.isNumberString(value)) {
      this.node.target.position.y = value;
      // this.node.updateMatrixWorld(true);
      this.node.target.updateMatrixWorld(true);
      // this.updateHelper();
    }
  }

  get ty() {
    return this.node?.target?.position.y;
  }

  /**
   * @description 设置/获取目标点z的值
   * @param {number} value - target.z
   */
  set tz(value) {
    if (!this.node.target) return;
    if (BaseUtils.isNumber(value) || BaseUtils.isNumberString(value)) {
      this.node.target.position.z = value;
      // this.node.updateMatrixWorld(true);
      this.node.target.updateMatrixWorld(true);
      // this.updateHelper();
    }
  }

  get tz() {
    return this.node?.target?.position.z;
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
    if (!this.node) {
      const node = this.objects.createNode(data.type);
      this.node = node;
      if (node) {
        super.deserialize(data);
        this.resetProperty('intensity', data);
        this.resetProperty('color', data);
        this.resetProperty('specular', data);
        // 设置阴影贴图质量
        // this.resetProperty('mapQuality', data);

        // 广播灯光添加事件（全局）
        if (this.app?.events) {
          this.app.events.emit(_lightAddedEvent.type, null, { light: this.node, proxy: this });
        }
      }
    }
  }

  /**
   * Visibility change fade for lights (keeps visible control)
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
    const targetIntensity = targetVisible ? this._computeScaledIntensity(this._intensity) : 0;
    const duration = this._fadeDuration || 0;

    if (!duration || Math.abs(currentIntensity - targetIntensity) < 1e-4) {
      this.node.visible = targetVisible;
      this._applyNodeIntensity(targetIntensity);
      return;
    }

    // Keep visible during fade; hide after fade-out if needed
    this.node.visible = true;
    this._intensityTween = createTween(
      { value: currentIntensity },
      { value: targetIntensity },
      duration,
      0
    )
      .onUpdate(obj => {
        this._applyNodeIntensity(obj.value);
      })
      .onComplete(() => {
        this._intensityTween = null;
        this._applyNodeIntensity(targetIntensity);
        if (!targetVisible) this.node.visible = false;
      })
      .start();
  }

  _applyNodeIntensity(value) {
    if (!this.node) return;
    this.node.intensity = value;
  }

  _computeScaledIntensity(value) {
    const base = Number.isFinite(value) ? value : 0;
    switch (this.type) {
      case 'pointLight':
      case 'spotLight': {
        const dist = Number.isFinite(this.distance) ? this.distance : 1;
        return base * lightIntensityScale * dist;
      }
      case 'volumeLight':
        return base * lightIntensityScale;
      default:
        return base;
    }
  }
}
