import BaseNode from './BaseNode';
import { ObjectUtils } from '../../utils';
import { _transformEvent } from '../../events';

export default class LayerNode extends BaseNode {
  static type = 'Layer';

  static isReady = false; // 加载完成后设置true

  constructor(...args) {
    super(...args);
    this.isLayerNode = true;

    this.addEventListener(_transformEvent.type, () => {
      const instances = [];
      this.children.forEach(el => {
        if (el.instance)  {
        ObjectUtils.utilsArrayAddNode(instances, el.instance);
          el.instance.___target = el;
        }
      });
      instances.forEach(el => {
        if (el.___target) {
          el.___target.updateInstance();
          el.___target = undefined;
        }
        // this.matrix.decompose(el.position, el.quaternion, el.scale);
        // el.updateMatrixWorld(true);
      });
    });
  }

  // 内部全部准备就绪=true，否则false
  _isReadyInternal() {
    let isReady = true;
    this.children.forEach(el => {
      if (!el.isReady()) {
        isReady = false;
      }
    });
    if (!this.children.length) isReady = false;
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
