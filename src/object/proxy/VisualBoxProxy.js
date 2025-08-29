import BaseProxy from './BaseProxy';

export default class VisualBoxProxy extends BaseProxy {
  static type = 'VisualBox';

  constructor(app, params) {
    super(app, params);
    this.isVisualBox = true;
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
      if (node) {
        super.deserialize(data);
        this.node.init(data);
      }
    }
  }
}
