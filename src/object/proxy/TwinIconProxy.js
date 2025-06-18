import IconProxy from './IconProxy';
import { StyleMappingType } from '../../enum';

export default class TwinIconProxy extends IconProxy {
  static type = 'TwinIcon';

  constructor(app, params) {
    super(app, params);
    this.isIcon = false;
    this.isTwinIcon = true;
    this._removed = false;
    this._styleType = StyleMappingType[this.constructor.type]; // 当前样式类型， 需设置useStyle为true
  }

  // 孪生id
  get twinId() {
    return this.node.twinId;
  }

  set twinId(value) {
    this.node.twinId = value;
  }

  // 子组件名称
  get childComponentName() {
    return this.node.childComponentName;
  }

  set childComponentName(value) {
    this.node.childComponentName = value;
  }

  /**
   * @description 设置图标
   * @param param
   * @param {object} params - 参数列表
   */
  setContent(params) {
    super.setContent(params);
    if (params.childComponentName) this.childComponentName = params.childComponentName;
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
    super.deserialize(data);
    this.twinId = data.twinId;
    this.childComponentName = data.childComponentName;
  }

  /**
   * @description 克隆对象
   * @param source
   * @param {object} params - 参数
   */
  copy(source) {
    super.copy(source);
    super.deserialize(source);

    return this;
  }

  superDeserialize(data) {
    super.deserialize(data);
  }
}
