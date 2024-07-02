import LightProxy from './LightProxy';

export default class AmbientLightProxy extends LightProxy {
  static type = 'AmbientLight';

  constructor(app, params) {
    super(app, params);
    this.isAmbientLight = true;
    this._castShadow = false;
  }

    /**
   * 设置/获取灯光强度方法
   *
   * @param {number} value - 灯光强度
   */
    set castShadow(value) {
      this._castShadow = value;
      this.node.castShadow = value;
    }
  
    get castShadow() {
      return this._castShadow;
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
    this.resetProperty('castShadow', data);

  }
}
