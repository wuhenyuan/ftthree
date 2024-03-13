import { Object3D } from 'three';
import NodeMixin from './NodeMixin';

/**
 * object3d检查是否已经创建代理对象方法
 */
Object3D.prototype._hasProxy = function () {
  return this.userData?.__pId !== undefined;
};

/**
 * 节点基类
 */
class BaseNode extends NodeMixin(Object3D) {
  static type = 'BaseNode';

  static isReady = true;

  constructor(...args) {
    super(...args);
    // this.isBaseNode = true;
    this.tempData = null; // 临时数据

    this._isReady = this.constructor.isReady;
  }

  /**
   * 对象是否准备就绪
   */
  isReady() {
    try {
      return this._isReadyInternal();
    } catch {
      return false;
    }
  }

  _isReadyInternal() {
    return this._isReady;
  }

  copy(source, recursive) {
    super.copy(source, recursive);

    this._isReady = source._isReady;
  }
}

export default BaseNode;
