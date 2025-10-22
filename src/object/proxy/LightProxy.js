import { BaseUtils } from '../../utils';
import BaseProxy from './BaseProxy';
import { ShadowMapQuality } from '../../enum';
import { _lightAddedEvent, _lightRemovedEvent } from '../../events';

const lightIntensityScale = 500; // 聚光灯、点光源、体积光灯光强度倍率

export default class LightProxy extends BaseProxy {
  static type = 'Light';

  constructor(app, params) {
    super(app, params);
    this.isLight = true; // 标识
    this._intensity = 1.0;
    this._specular = null; // 高光顔色
    this._animationManager = app.animationManager;
    this._publishQuality = app.publishQuality;
    this._QualityMap = ShadowMapQuality; // 纹理贴图分辨率映射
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
    switch (this.type) {
      case 'pointLight':
      case 'spotLight':
        this.node.intensity = value * lightIntensityScale * this.distance;
        break;
      case 'volumeLight':
        this.node.intensity = value * lightIntensityScale;
        break;
      default:
        this.node.intensity = value;
        break;
    }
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
}
