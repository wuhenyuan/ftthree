import BaseProxy from './BaseProxy';

export default class LightProxy extends BaseProxy {
  static type = 'Light';

  constructor(app, params) {
    super(app, params);
    this.isLightProxy = true; // 标识
    this._color = '0xffffff';
    this._intensity = 1.0;
  }

  /**
   * 设置/获取灯光颜色方法
   *
   * @param {number|string|Color3} value - 颜色字段
   */
  set color(value) {
    this._color = value;
    if(value)this.node.color.set(value);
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
        if (data.color) this.color = data.color;
        this.intensity = data.intensity;
      }
    }
  }
}
