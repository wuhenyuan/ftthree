import BaseNode from './BaseNode';

class VegetationNode extends BaseNode {
  static type = 'Vegetation';

  constructor(...args) {
    super(...args);
    this.isVegetationNode = true;
    this._isReady = false;
  }

  
  markReady() {
    this._isReady = true;
  }

  markPending() {
    this._isReady = false;
  }
}

export default VegetationNode;

