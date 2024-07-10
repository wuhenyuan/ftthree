import { BaseUtils } from '../../utils';
import BaseProxy from './BaseProxy';
import { ShadowMapQuality } from '../../enum';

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
    this.node.intensity = value;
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

  // set mapQuality(value) {
  //   this._mapQuality = value;
  //   if (!this.node.castShadow ) return;
  //   this.node.shadow.mapSize = ShadowMapQuality[value];
  //   if (this.node.shadow.map) {
  //     this.node.shadow.map.dispose();
  //     this.node.shadow.map = null;
  //   }
  // }

  // get mapQuality() {
  //   return this._mapQuality;
  // }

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
      }
    }
  }
}
