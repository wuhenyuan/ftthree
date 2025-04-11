import BaseProxy from './BaseProxy';
import { BaseUtils } from '../../utils';

const lightIntensityScale = 500; // 聚光灯、点光源、体积光灯光强度倍率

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
    if (BaseUtils.isValid(value)) {
      this.node.intensity = value * lightIntensityScale;
      this._intensity = value;
    }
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
}
