import BaseProxy from '../BaseProxy';

export default class DirectionParticleEmitterProxy extends BaseProxy {
  static type = 'DirectionParticleEmitter';

  constructor(app, params) {
    super(app, params);
    this.isDirectionParticleEmitter = true; // 标识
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
    if (!this.node) {
      const node = this.objects.createNode(data.type);
      this.node = node;
      if (node) {
        if (node.isReady()) {
          super.deserialize(data);
          this.data = data;
          // if (data.complete) data.complete(this);
          this.resetProperty('', data);
          
        }
      }
    }
  }
  
  updateAnimation() {
    this.node.update();
  }

  update() {
  }
}
