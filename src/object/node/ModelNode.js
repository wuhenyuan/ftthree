import BaseNode from './BaseNode';

export default class ModelNode extends BaseNode {
  static type = 'ModelNode';

  static isReady = false; // 加载完成后设置true

  constructor(...args) {
    super(...args);
    this.isModelNode = true;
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

  set model(value) {
    this._model = value;
    if (value) {
      this.add(value);
      // 默认模型都投射阴影和接受阴影
      this.castShadow = true;
      this.receiveShadow = true;
      this._isReady = true;
      this.waterDirection = null; // 水流动方向
    }
  }

  get model() {
    return this._model;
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
