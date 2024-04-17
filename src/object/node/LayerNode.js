import BaseNode from './BaseNode';

export default class LayerNode extends BaseNode {
  static type = 'Layer';

  static isReady = false; // 加载完成后设置true

  constructor(...args) {
    super(...args);
    this.isLayerNode = true;
  }

  // 内部全部准备就绪=true，否则false
  _isReadyInternal() {
    let isReady = true;
    this.children.forEach(el => {
      if (!el.isReady()) {
        isReady = false;
      }
    });
    return isReady;
  }

  // layer碰撞检测检测内部
  _intersectObject(obj) {
    let intersect = false; 
    this.children.forEach(el => {
      if (!intersect && obj._intersectObject(el)) {
        intersect = true;
      }
    });
    
    return intersect;
  }

}
