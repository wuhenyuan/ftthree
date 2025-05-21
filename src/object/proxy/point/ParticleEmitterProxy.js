import BaseProxy from '../BaseProxy';

export default class ParticleEmitterProxy extends BaseProxy {
  static type = 'ParticleEmitter';

  constructor(app, params) {
    super(app, params);
    this.isParticleEmitter = true; // 标识
    this._removed = false;
    this._app = app;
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
    // 执行添加的操作
    super.deserialize(data);
    if (!this.node) {
      const node = this.objects.createNode(data.type);
      this.node = node;
      if (node) {
        if (node.isReady()) {
          super.deserialize(data);
          this.data = data;
          // if (data.complete) data.complete(this);
          this.resetProperty('', data);
          this.resetProperty('texture', data);
          this.resetProperty('maxCount', data);
          this.resetProperty('lifetime', data);
          this.resetProperty('width', data);
          this.resetProperty('height', data);
          this.resetProperty('color', data);
          this.resetProperty('rotate', data);
          this.resetProperty('opacity', data);
          this.resetProperty('endWidth', data);
          this.resetProperty('endHeight', data);
          this.resetProperty('endColor', data);
          this.resetProperty('endRotate', data);
          this.resetProperty('endOpacity', data);
          this.resetProperty('rate', data);
          this.resetProperty('area', data);
          this.resetProperty('velocity', data);
          this.resetProperty('acceleration', data);
          this.resetProperty('centripetalAcceleration', data);
        }
      }
    }
  }

  /**
   * 设置/获取纹理贴图
   * @param {Texture} val - 纹理对象
   */
  set texture(val) {
    if (this._texture === val) return;
    this._texture = val;
    if (this.node) this.node.map = val;
  }

  get texture() {
    return this._texture;
  }

  /**
   * 设置/获取最大粒子数量
   * @param {number} val - 最大粒子数
   */
  set maxCount(val) {
    if (this.node) this.node.maxCount = val;
  }

  get maxCount() {
    return this.node?.maxCount;
  }

  /**
   * 设置/获取粒子生命周期
   * @param {number} val - 生命周期
   */
  set lifetime(val) {
    if (this.node) this.node.lifetime = val;
  }

  get lifetime() {
    return this.node?._lifetime.valueObj;
  }

  /**
   * 设置/获取粒子宽度
   * @param {number} val - 粒子宽度
   */
  set width(val) {
    if (this.node) this.node.width = val;
  }

  get width() {
    return this.node?._width.valueObj;
  }

  /**
   * 设置/获取粒子高度
   * @param {number} val - 粒子高度
   */
  set height(val) {
    if (this.node) this.node.height = val;
  }

  get height() {
    return this.node?._height.valueObj;
  }

  /**
   * 设置颜色
   * @param {string|number[]} val - 颜色值（如十六进制字符串或 RGB 数组）
   */
  set color(val) {
    if (this.node) this.node.color = val;
  }

  /**
   * 获取颜色
   * @returns {string|number[]} 当前颜色值
   */
  get color() {
    return this.node?.color;
  }

  /**
   * 设置旋转角度
   * @param {number} val - 旋转角度（单位通常为度或弧度）
   */
  set rotate(val) {
    if (this.node) this.node.rotate = val;
  }

  /**
   * 获取旋转角度
   * @returns {number} 当前旋转角度
   */
  get rotate() {
    return this.node?._rotate.valueObj;
  }

  /**
   * 设置不透明度
   * @param {number} val - 不透明度，范围为 0 到 1
   */
  set opacity(val) {
    if (this.node) this.node.opacity = val;
  }

  /**
   * 获取不透明度
   * @returns {number} 当前不透明度
   */
  get opacity() {
    return this.node?._opacity.valueObj;
  }

  /**
   * 设置末端宽度
   * @param {number} val - 尾部宽度值
   */
  set endWidth(val) {
    if (this.node) this.node.endWidth = val;
  }

  /**
   * 获取末端宽度
   * @returns {number} 尾部宽度值
   */
  get endWidth() {
    return this.node?._endWidth.valueObj;
  }

  /**
   * 设置末端高度
   * @param {number} val - 尾部高度值
   */
  set endHeight(val) {
    if (this.node) this.node.endHeight = val;
  }

  /**
   * 获取末端高度
   * @returns {number} 尾部高度值
   */
  get endHeight() {
    return this.node?._endHeight.valueObj;
  }

  /**
   * 设置末端颜色
   * @param {string|number[]} val - 尾部颜色值
   */
  set endColor(val) {
    if (this.node) this.node.endColor = val;
  }

  /**
   * 设置末端旋转
   * @param {number} val - 尾部旋转角度
   */
  set endRotate(val) {
    if (this.node) this.node.endRotate = val;
  }

  /**
   * 获取末端旋转角度
   * @returns {number} 尾部旋转角度
   */
  get endRotate() {
    return this.node?._endRotate.valueObj;
  }

  /**
   * 设置末端不透明度
   * @param {number} val - 尾部不透明度
   */
  set endOpacity(val) {
    if (this.node) this.node.endOpacity = val;
  }

  /**
   * 获取末端不透明度
   * @returns {number} 尾部不透明度
   */
  get endOpacity() {
    return this.node?._endOpacity.valueObj;
  }

  /**
   * 设置速率（发射率、扩展率等）
   * @param {number} val - 速率值
   */
  set rate(val) {
    if (this.node) this.node.rate = val;
  }

  /**
   * 获取速率
   * @returns {number} 当前速率值
   */
  get rate() {
    return this.node?.rate;
  }

  /**
   * 设置影响区域大小
   * @param {number} val - 区域范围
   */
  set area(val) {
    if (this.node) this.node.area = val;
  }

  /**
   * 获取影响区域大小
   * @returns {number} 区域范围
   */
  get area() {
    return this.node?.area;
  }

  /**
   * 设置速度
   * @param {number} val - 移动速度
   */
  set velocity(val) {
    if (this.node) this.node.velocity = val;
  }

  /**
   * 获取速度
   * @returns {number} 当前速度
   */
  get velocity() {
    return this.node?.velocity;
  }

  /**
   * 设置加速度
   * @param {number} val - 加速度值
   */
  set acceleration(val) {
    if (this.node) this.node.acceleration = val;
  }

  /**
   * 获取加速度
   * @returns {number} 当前加速度
   */
  get acceleration() {
    return this.node?.acceleration;
  }

  /**
   * 设置向心加速度
   * @param {number} val - 向心加速度值
   */
  set centripetalAcceleration(val) {
    if (this.node) this.node.centripetalAcceleration = val;
  }

  /**
   * 获取向心加速度
   * @returns {number} 当前向心加速度
   */
  get centripetalAcceleration() {
    return this.node?.centripetalAcceleration;
  }

  updateAnimation() {
    this.node.update();
  }

  updateEmitter(jsonData) {
    // eslint-disable-next-line no-restricted-syntax
    for (const key in jsonData) {
      if (Object.prototype.hasOwnProperty.call(jsonData, key)) this[key] = jsonData[key];
    }
  }
}
