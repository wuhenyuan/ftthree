import LightProxy from './LightProxy';

export default class DirectionalLightProxy extends LightProxy {
  static type = 'DirectionalLight';

  constructor(app, params) {
    super(app, params);
    this.isDirectionalLightProxy = true;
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
    super.deserialize(data);
    // 以下是复原自身特有部分，如果是聚光灯 就类似angle属性的反序列化
  }
}
