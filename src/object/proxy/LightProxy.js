import BaseProxy from './BaseProxy';

export default class LightProxy extends BaseProxy {
  static type = 'Light';

  constructor(app, params) {
    super(app, params);
    this.isLightProxy = true; // 标识
    this._intensity = 1.0;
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

  set skyColor(value) {
    this.node.skyColor.set(value);
  }

  get skyColor() {
    return this.node.skyColor;
  }

  set groundColor(value) {
    this.node.groundColor.set(value);
  }

  get groundColor() {
    return this.node.groundColor;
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
        this.color = data.color;
        if (data.skyColor) this.skyColor = data.skyColor;
        if (data.groundColor) this.groundColor = data.groundColor;
        this.intensity = data.intensity;
      }
    }
  }
}
