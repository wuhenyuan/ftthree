import GroupProxy from './GroupProxy';
import DraftManageMixin from './DraftManageMixin';

const SubType = [
  `Line`, // 工线
  `Segment`, // 工段
  `Station`, // 工站
  `Position` // 工位
];

export default class IndustrialUnitProxy extends DraftManageMixin(GroupProxy) {
  static type = 'IndustrialUnit';

  constructor(...args) {
    super(...args);

    this.isIndustrialUnit = true;

    this._subType = `Position`;
  }

  // change触发事件
  updateTransForm(event) {
    super.updateTransForm(event);
    this.updatePoints(event);
  }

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
