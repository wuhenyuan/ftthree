import TwinIconProxy from './TwinIconProxy';
import { StyleMappingType } from '../../enum';

export default class TwinPanelIconProxy extends TwinIconProxy {
  static type = 'TwinPanelIcon';

  constructor(app, params) {
    super(app, params);
    this.isIcon = false;
    this.isTwinIcon = false;
    this.isTwinPanelIcon = true;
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

  /**
   * @description 设置子组件名称
   * @param {string} value - 子组件名称
   */
  set childComponentName(value) {
    this.node.childComponentName = value;
  }

  get iconDisplayType() {
    return this.node.iconDisplayType;
  }

  /**
   * @description 设置图标显示类型
   * @param {string} value - 图标显示类型
   */
  set iconDisplayType(value) {
    this.node.iconDisplayType = value;
  }

  get componentDom() {
    return this.node.componentDom;
  }

  /**
   * @description 设置组件DOM，并移除之前的DOM
   * @param {HTMLElement} value - 新的组件DOM
   */
  set componentDom(value) {
    this.componentDom?.remove();
    this.node.componentDom = value;
  }

  get width() {
    return this.node.width;
  }

  /**
   * @description 设置宽度
   * @param {number} value - 宽度值
   */
  set width(value) {
    this.node.width = value;
  }

  get height() {
    return this.node.height;
  }

  /**
   * @description 设置高度
   * @param {number} value - 高度值
   */
  set height(value) {
    this.node.height = value;
  }

  /**
   * @description 设置图标
   * @param param
   * @param {object} params - 参数列表
   */
  setContent(params) {
    this.iconDisplayType = params.iconDisplayType;
    this.componentDom = params.componentDom;
    this.width = params.width;
    this.height = params.height;
    if (this.node.backgroundElement) {
      this.node.setCssStyle(this.node.backgroundElement, {
        width: `${this.width}px`,
        height: `${this.height}px`
      });
    }
    if (this.iconDisplayType === 'dom') this.node?.createCss3d(this?.node.createElenemt());
    super.setContent(params);
    this.childComponentName = params.childComponentName;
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
    this.node.emitIconSizeChangedEvent = this.app.events.emitIconSizeChangedEvent.bind(
      this.app.events
    );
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
