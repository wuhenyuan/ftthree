import BaseNode from './BaseNode';

export default class LightNode extends BaseNode {
  static type = 'LightNode';

  static isReady = false; // 加载完成后设置true

  constructor(...args) {
    super(...args);
    this.isLightNode = true;
    this.light = null;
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
  deserialize(data) {
    super.deserialize(data);
  }

  set light(value) {
    this._light = value;
    if (value) {
      this.add(value);
      this._isReady = true;
    }
  }

  get light() {
    return this._light;
  }

  
  set color(value) {
    this._color = value;
    if(this.light.color)this.light.color = value;
  }

  get color() {
    return this._color;
  }


  set intensity(value) {
    this._intensity = value;
    this.light.intensity = value;
  }

  get intensity() {
    return this._intensity;
  }

 
}
