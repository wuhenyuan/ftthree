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
    if (this.node) this.node.map = val;
  }

  set maxCount(val) {
    if (this.node) this.node.maxCount = val;
  }

  set lifetime(val) {
    if (this.node) this.node.lifetime = val;
  }

  set width(val) {
    if (this.node) this.node.width = val;
  }

  set height(val) {
    if (this.node) this.node.height = val;
  }

  set color(val) {
    if (this.node) this.node.color = val;
  }

  set rotate(val) {
    if (this.node) this.node.rotate = val;
  }

  set opacity(val) {
    if (this.node) this.node.opacity = val;
  }

  set endWidth(val) {
    if (this.node) this.node.endWidth = val;
  }

  set endHeight(val) {
    if (this.node) this.node.endHeight = val;
  }

  set endColor(val) {
    if (this.node) this.node.endColor = val;
  }

  set endRotate(val) {
    if (this.node) this.node.endRotate = val;
  }

  set endOpacity(val) {
    if (this.node) this.node.endOpacity = val;
  }

  set rate(val) {
    if (this.node) this.node.rate = val;
  }

  set area(val) {
    if (this.node) this.node.area = val;
  }

  set velocity(val) {
    if (this.node) this.node.velocity = val;
  }

  set acceleration(val) {
    if (this.node) this.node.acceleration = val;
  }

  set centripetalAcceleration(val) {
    if (this.node) this.node.centripetalAcceleration = val;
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
