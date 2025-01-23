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

  set texture(val) {
    if (this._texture === val) return;
    this._texture = val;
    if (this.node) this.node.map = val;
  }

  get texture() {
    return this._texture;
  }

  set maxCount(val) {
    if (this.node) this.node.maxCount = val;
  }

  get maxCount() {
    return this.node?.maxCount;
  }

  set lifetime(val) {
    if (this.node) this.node.lifetime = val;
  }

  get lifetime() {
    return this.node?._lifetime.valueObj;
  }

  set width(val) {
    if (this.node) this.node.width = val;
  }

  get width() {
    return this.node?._width.valueObj;
  }

  set height(val) {
    if (this.node) this.node.height = val;
  }

  get height() {
    return this.node?._height.valueObj;
  }

  set color(val) {
    if (this.node) this.node.color = val;
  }

  get color() {
    return this.node?.color;
  }

  set rotate(val) {
    if (this.node) this.node.rotate = val;
  }

  get rotate() {
    return this.node?._rotate.valueObj;
  }

  set opacity(val) {
    if (this.node) this.node.opacity = val;
  }

  get opacity() {
    return this.node?._opacity.valueObj;
  }

  set endWidth(val) {
    if (this.node) this.node.endWidth = val;
  }

  get endWidth() {
    return this.node?._endWidth.valueObj;
  }

  set endHeight(val) {
    if (this.node) this.node.endHeight = val;
  }

  get endHeight() {
    return this.node?._endHeight.valueObj;
  }

  set endColor(val) {
    if (this.node) this.node.endColor = val;
  }

  set endRotate(val) {
    if (this.node) this.node.endRotate = val;
  }

  get endRotate() {
    return this.node?._endRotate.valueObj;
  }

  set endOpacity(val) {
    if (this.node) this.node.endOpacity = val;
  }

  get endOpacity() {
    return this.node?._endOpacity.valueObj;
  }

  set rate(val) {
    if (this.node) this.node.rate = val;
  }

  get rate() {
    return this.node?.rate;
  }

  set area(val) {
    if (this.node) this.node.area = val;
  }

  get area() {
    return this.node?.area;
  }

  set velocity(val) {
    if (this.node) this.node.velocity = val;
  }

  get velocity() {
    return this.node?.velocity;
  }

  set acceleration(val) {
    if (this.node) this.node.acceleration = val;
  }

  get acceleration() {
    return this.node?.acceleration;
  }

  set centripetalAcceleration(val) {
    if (this.node) this.node.centripetalAcceleration = val;
  }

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
