import BaseProxy from '../BaseProxy';

export default class ParticleSystemProxy extends BaseProxy {
  static type = 'ParticleSystem';

  constructor(app, params) {
    super(app, params);
    this.isParticleSystem = true; // 标识
    this._removed = false;
    this._app = app;
    // 先忽略射线检查
    this._ignoreRaycast = true;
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
    if (!this.node) {
      const node = this.objects.createNode(data.type);
      this.node = node;
      if (node) {
        if (node.isReady()) {
          super.deserialize(data);
          this.data = data;
          // if (data.complete) data.complete(this);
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

  addParticle() {}

  updateAnimation() {
    this.node.update();
  }

  update() {}
}
