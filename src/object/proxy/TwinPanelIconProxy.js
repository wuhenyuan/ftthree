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

  removeNode(...agrs) {
    if (this.node.componentDom) {
      if (this.node.componentDom.parentNode) {
        this.node.componentDom.parentNode.remove();
      } else {
        this.node.componentDom.remove();
      }
    }
    this.node.componentDom = null;
    super.removeNode(...agrs);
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

  get iconDisplayType() {
    return this.node.iconDisplayType;
  }

  set iconDisplayType(value) {
    this.node.iconDisplayType = value;
  }

  get componentDom() {
    return this.node.componentDom;
  }

  set componentDom(value) {
    this.componentDom?.remove();
    this.node.componentDom = value;
  }

  get width() {
    return this.node.width;
  }

  set width(value) {
    this.node.width = value;
  }

  get height() {
    return this.node.height;
  }

  set height(value) {
    this.node.height = value;
  }

  get direction() {
    return this.node.direction;
  }

  set direction(value) {
    this.node.direction = value;
  }

  /**
   * @description 设置图标
   * @param param
   * @param {object} params - 参数列表
   */
  setContent(params) {
    this.iconDisplayType = params.iconDisplayType;
    // 若已存在dom 且只更新位置，则不重新赋值dom（用于手工线自主漫游）
    if (!(this.componentDom && params.isNeedUpdatePosition)) {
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
    }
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
    this.direction = data.direction;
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
