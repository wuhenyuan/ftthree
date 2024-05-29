import BaseNode from './BaseNode';

/**
 * @description  材质球
 *
 * */
export default class MaterialNode extends BaseNode {
  static type = 'Material';

  static isReady = false; // 加载完成后设置true

  constructor(...args) {
    super(...args);
    this.isMaterialNode = true;
    this._model = null;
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
  deserialize(data) {
    super.deserialize(data);
  }



  
  /**
   *  设置/获取对象是否投射阴影
   */
  get castShadow() {
    return this._castShadow;
  }

  set castShadow(value) {
    this._castShadow = value;

    if (this.model) {
      this.model.traverse(el => {
        el.castShadow = value;
      });
    }
  }

  /**
   *  设置/获取对象是否接受阴影
   */
  get receiveShadow() {
    return this._receiveShadow;
  }

  set receiveShadow(value) {
    this._receiveShadow = value;

    if (this.model) {
      this.model.traverse(el => {
        el.receiveShadow = value;
      });
    }
  }
}
