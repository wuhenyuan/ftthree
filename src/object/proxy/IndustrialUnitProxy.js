import GroupProxy from './GroupProxy';

const SubType = [
  `Line`, // 工线
  `Segment`, // 工段
  `Station`, // 工站
  `Position` // 工位
];

export default class IndustrialUnitProxy extends GroupProxy {
  static type = 'IndustrialUnit';

  constructor(...args) {
    super(...args);

    this.isIndustrialUnit = true;

    this._subType = `Position`;
  }

  // // change触发事件
  // updateTransForm(event) {
  //   super.updateTransForm(event);

  //   // 触发内部实例矩阵变换事件
  //   this.children.forEach(el => {
  //     // 组嵌套组的更新
  //     if (el.isGroup) {
  //       el.updateTransForm({ type: event.type, target: el });
  //     } else {
  //       this._dispatchTransformhEvent(el.node.proxyGroup || el.node);
  //     }
  //   });
  // }

  set subType(value) {
    if (SubType.includes(value)) {
      this._subType = value;
    }
  }

  get subType() {
    return this._subType;
  }

  async deserialize(data) {
    super.deserialize(data);
    this.resetProperty('subType', data);
  }

  copy(source, params) {
    super.copy(source, params);
    this.subType = source.subType;

    return this;
  }
}
