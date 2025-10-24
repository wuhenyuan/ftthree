import GroupProxy from './GroupProxy';
import DraftManageMixin from './DraftManageMixin';

const SubType = [
  `Line`, // 工线
  `Segment`, // 工段
  `Station`, // 工站
  `Position`, // 工位
  `Other`, // 其他
  `Common` // 共线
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

  // 共线id
  set commonId(value) {
    this.node.commonId = value;
  }

  get commonId() {
    return this.node.commonId;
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

  // sop截图路径
  set sopImage(value) {
    this.node.sopImage = value;
  }

  get sopImage() {
    return this.node.sopImage;
  }

  // sop详情
  set sopDetail(value) {
    this.node.sopDetail = value;
  }

  get sopDetail() {
    return this.node.sopDetail;
  }

  // 段头
  set segmentHeader(value) {
    this.node.segmentHeader = value;
  }

  get segmentHeader() {
    return this.node.segmentHeader;
  }

  // sop的lineUPH
  set lineUPH(value) {
    this.node.lineUPH = value;
  }

  get lineUPH() {
    return this.node.lineUPH;
  }

  // 孪生面板高度是否自适应
  set isChildTwinPanelIconHeightAuto(value) {
    this.node.isChildTwinPanelIconHeightAuto = value;
  }

  get isChildTwinPanelIconHeightAuto() {
    return this.node.isChildTwinPanelIconHeightAuto;
  }

  // 不生成标牌
  set isTwinPanelIconHidden(value) {
    this.node.isTwinPanelIconHidden = value;
  }

  get isTwinPanelIconHidden() {
    return this.node.isTwinPanelIconHidden;
  }

  async deserialize(data) {
    const { complete } = data;
    data.complete = obj => {
      if (complete) complete(obj);
      // 场景初始化更新最上层组，避免频繁更新组原点
      // if (!data.industrialParentId && (!this.parent || this.parent.type !== 'industrialGroup'))
      if (!data.industrialParentId) {
        this.node.updatePosition();
      }
    };
    super.deserialize(data);
    this.resetProperty('subType', data);
    if (data.subType !== 'Common') this.resetProperty('twinId', data);
    this.resetProperty('direction', data);
    this.resetProperty('humanModelOffset', data);
    this.resetProperty('humanModelShow', data);
    this.resetProperty('sopImage', data);
    this.resetProperty('sopDetail', data);
    this.resetProperty('segmentHeader', data);
    this.resetProperty('lineUPH', data);
    this.resetProperty('isChildTwinPanelIconHeightAuto', data);
    this.resetProperty('isTwinPanelIconHidden', data);
    this.resetProperty('commonId', data);
  }

  copy(source, params) {
    super.copy(source, params);
    this.subType = source.subType;
    this.twinId = undefined;
    this.commonId = undefined;

    return this;
  }
}
