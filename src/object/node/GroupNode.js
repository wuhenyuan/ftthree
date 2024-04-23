import { Group } from 'three';
import NodeMixin from './NodeMixin';
import { MathTool, ObjectUtils } from '../../utils';


// 打组
class GroupNode extends NodeMixin(Group) {
  static type = 'Group';

  static isReady = false; // 加载完成后设置true

  constructor(...args) {
    super(...args);
    this.isGroupNode = true;

    this._isReady = this.constructor.isReady;

    ObjectUtils.utilsGetBoxLocal(this);
  }

  
  /**
   * @description 添加对象扩展
   * @param {Object3D} object
   */
  add(object) {
    if (object.parent && object.parent.isGroupNode) return; // 已经成组的限制再次成组
    if (object.isNode) {
      this.reset();
      object.block_removed_event = true; // 中断删除事件标志
    }
    super.add(object);
    if (!object.isNode) return;
    ObjectUtils.utilsSetBoxLocal(object);
    this.updatePosition();
  }

  

  updateChildData(node, callback) {
    if (!node.BIData) return;
    node.updateMatrixWorld(true);
    const options = ObjectUtils.utilsGetTransformByMatrix4(node.matrix);
    options.rotation[0] = MathTool.radianToAngle(options.rotation[0]);
    options.rotation[1] = MathTool.radianToAngle(options.rotation[1]);
    options.rotation[2] = MathTool.radianToAngle(options.rotation[2]);

    this.editor.updateBIData(node, options);
    callback(node, options);
  }
  
}

export default GroupNode;
