import GroupNode from './GroupNode';

export default class IndustrialUnitNode extends GroupNode {
  static type = 'IndustrialUnit';

  static isReady = false; // 加载完成后设置true

  constructor(args) {
    super(args);
    this.isIndustrialUnitNode = true;
    this.subType = `Position`;
  }
}
