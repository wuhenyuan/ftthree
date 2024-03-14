import BaseProxy from './BaseProxy';

export default class LineProxy extends BaseProxy {
  static type = 'Line';

  constructor(app, params) {
    super(app, params);
    this.isLineProxy = true; // 标识
    this._color = '0x15f0f5';
    this._speed = 0.2;
    this._repeat = 1;
    this._path = [1, 0, 0, -1, 0, 0];
    this._map = null;
    this._opacity = 1;
  }

  /**
   * 设置/获取线颜色方法
   *
   * @param {number|string|Color3} value - 颜色字段
   */
  set color(value) {
    this._color = value;
    if (value) this.node.color.set(value);
  }

  get color() {
    return this._color;
  }

  get speed() {
    return this._speed;
  }

  /**
   *  设置/获取线速度
   *
   *  @param {number} value - 线速度
   */
  set speed(value) {
    this._speed = value;
    this.node.speed.set(value);
  }

  get map() {
    return this._map;
  }

  /**
   *  设置/获取线贴图
   *
   *  @param {string} value - 线贴图
   */
  set map(value) {
    this._map = value;
    if (value) this.node.map.set(value);
  }

  /**
   *  设置/获取线透明度
   *
   *  @param {number} value - 透明度
   */
  set opacity(value) {
    this._opacity = value;
    this.node.opacity.set(value);
  }

  get opacity() {
    return this._opacity;
  }

  /**
   *  设置/获取线贴图重复次数
   *
   *  @param {number} value - 贴图重复次数
   */
  set repeat(value) {
    this._repeat = value;
    this.node.repeat.set(value);
  }

  get repeat() {
    return this._repeat;
  }

  /**
   *  设置/获取线点位信息
   *
   *  @param {Array} value - 点位信息
   */
  set path(value) {
    this._path = value;
    if (value) this.node.path.set(value);
  }

  get path() {
    return this._path;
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
    if (data.map && (data.map !== this.map || !this.node)) {
      const node = this.objects.createNode(data.type);
      this.node = node;
      if (node) {
        await this.load(data.map);
        if (node.isReady()) {
          super.deserialize(data);
          if (data.color) this.color = data.color;
          this.intensity = data.intensity;
        }
      }
    }
  }
}
