import GroupProxy from './GroupProxy';

// eslint-disable-next-line no-unused-vars

export default class IndustrialGroupProxy extends GroupProxy {
  static type = 'IndustrialGroup';

  constructor(app, params) {
    super(app, params);
    this.isIndustrialGroup = true;
    this.data = null;

    this._children = [];
  }
}
