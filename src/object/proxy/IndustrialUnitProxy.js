import GroupProxy from './GroupProxy';
import DraftManageMixin from './DraftManageMixin';

const SubType = [
  `Line`, // 工线
  `Segment`, // 工段
  `Station`, // 工站
  `Position`, // 工位
  `Other` // 其他
];

export default class IndustrialUnitProxy extends DraftManageMixin(GroupProxy) {
  static type = 'IndustrialUnit';

  constructor(...args) {
    super(...args);

    this.isIndustrialUnit = true;

    // this._subType = `Position`;
  }

  // change触发事件
  updateTransForm(event) {
    super.updateTransForm(event);
    this.updatePoints(event);
  }

  set subType(value) {
    if (SubType.includes(value)) {
      this.node.subType = value;
    }
  }

  get subType() {
    return this.node.subType;
  }

  set twinId(value) {
    this.node.twinId = value;
  }

  get twinId() {
    return this.node.twinId;
  }

  // 方向
  set direction(value) {
    this.node.direction = value;
  }

  get direction() {
    return this.node.direction;
  }

  // 人员偏移值
  set humanModelOffset(value) {
    this.node.humanModelOffset = value;
  }

  get humanModelOffset() {
    return this.node.humanModelOffset;
  }

  // 人员是否显示
  set humanModelShow(value) {
    this.node.humanModelShow = value;
  }

  get humanModelShow() {
    return this.node.humanModelShow;
  }

  set sopImage(value) {
    this.node.sopImage = value;
  }

  get sopImage() {
    return this.node.sopImage;
  }

  set sopDetail(value) {
    this.node.sopDetail = value;
  }

  get sopDetail() {
    return this.node.sopDetail;
  }

  set segmentHeader(value) {
    this.node.segmentHeader = value;
  }

  get segmentHeader() {
    return this.node.segmentHeader;
  }

  set lineUPH(value) {
    this.node.lineUPH = value;
  }

  get lineUPH() {
    return this.node.lineUPH;
  }

  async deserialize(data) {
    super.deserialize(data);
    this.resetProperty('subType', data);
    this.resetProperty('twinId', data);
    this.resetProperty('direction', data);
    this.resetProperty('humanModelOffset', data);
    this.resetProperty('humanModelShow', data);
    this.resetProperty('sopImage', data);
    this.resetProperty('sopDetail', data);
    this.resetProperty('segmentHeader', data);
    this.resetProperty('lineUPH', data);
  }

  copy(source, params) {
    super.copy(source, params);
    this.subType = source.subType;
    this.twinId = undefined;

    return this;
  }
}
