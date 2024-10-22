import BaseProxy from './BaseProxy';

export default class ParticleProxy extends BaseProxy {
  static type = 'Particle';

  constructor(app, params) {
    super(app, params);
    this.isParticle = true;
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
    }
  }

 

  superDeserialize(data) {
    super.deserialize(data);
  }

}
