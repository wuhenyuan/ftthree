import { Group, Vector3, Matrix4 } from 'three';
import NodeMixin from './NodeMixin';
import { ObjectUtils } from '../../utils';
import { _transformEvent } from '../../events';
import Box3Mixin from '../box/Box3Mixin';

const _position = new Vector3();
const _matrix = new Matrix4();

// const _boxLocal = new Box3();

// 打组
class GroupNode extends NodeMixin(Group) {
  static type = 'Group';

  static isReady = true; // 加载完成后设置true

  constructor(args) {
    super(args);
    this.isGroupNode = true;
    this._group = null;

    this._isReady = this.constructor.isReady;

    this.params = args; // 全局参数变化

    this.__children = [];

    this.boxLocal = null; // 包围盒

    ObjectUtils.utilsGetBoxLocal(this);

    this.boundChaneHandler = this.change.bind(this);
    this.boundUpdatePositionHandler = this.updatePosition.bind(this);

    this.addEventListener(_transformEvent.type, this.boundChaneHandler);
  }

  // removeFromParent() {
  //   super.removeFromParent();
  //   this.removeEventListener(_transformEvent.type, this.boundChaneHandler);
  // }

  change() {
    this.updateMatrix();
    this.__children.forEach(el => {
      if (el.isNode && el.__groupLocalMatrix) {
        _matrix.copy(el.__groupLocalMatrix);
        _matrix.decompose(el.position, el.quaternion, el.scale);
        el.applyMatrix4(this.matrix);
      }
    });

    this.dispatchEvent({ type: 'change' });
  }

  dispatchChane() {
    this.dispatchEvent();
  }

  copy(source, recursive) {
    super.copy(source, recursive);
    this._isReady = source._isReady;
  }

  
  /**
   * @description 添加子节点
   * @param {*} object
   * @returns
   */
  add(object) {
    if (object.parent && object.parent.isGroupNode) return; // 已经成组的限制再次成组
    // 将包围盒也加进来
    if (object.isNode) {
      object.block_removed_event = true; // 中断删除事件标志
    }
    object.isGroupChildren = true; // 组员辨识
    ObjectUtils.utilsArrayAddNode(this.__children, object);
    if (!object.isNode) return;
    ObjectUtils.utilsSetBoxLocal(object);
    this.updatePosition();

    object.addEventListener(_transformEvent.type, this.boundUpdatePositionHandler);
  }

  /**
   * 移除对象拓展版
   *
   * @param {Object3D|Array} object-移除3d对象
   */
  remove(object) {
    if (!object) return;
    ObjectUtils.utilsArrayRemoveNode(this.__children, object);
    if (!object.isNode) return;
    delete object.isGroupChildren;
    delete object.__groupLocalMatrix;
    ObjectUtils.utilsSetBoxLocal(object);

    this.updatePosition();

    object.removeEventListener(_transformEvent.type, this.boundUpdatePositionHandler);
  }

  /**
   * @param reset
   * @param updateData
   * @description 更新组原点
   */
  updatePosition() {
    const children = this.__children;
    const box = new Box3Mixin();

    children.forEach(el => {
      el.updateMatrixWorld(true);
      box.union(
        ObjectUtils.utilsGetBox(
          el,
          o => {
            return o.isBoxHelper; // 排除包围盒线框
          },
          undefined,
          true
        )
      );
    });

    console.log('世界包围盒', box);
    if (box.isEmpty()) {
      // 图标组 如果子节点只有一个图标并且图标属于隐藏，包围盒就会为Empty
      _position.set(0, 0, 0);
    } else {
      box.getCenter(_position);
      _position.y = box.min.y;
    }


    this.position.copy(_position);
    this.updateMatrixWorld(true);

    if (!this.__children.length) return;
    this.__children.forEach(el => {
      if (el.isNode) {
        el.updateMatrix();
        el.__groupLocalMatrix = el.matrix.clone().premultiply(_matrix.copy(this.matrix).invert());
      }
    });

    this.change();
  }
}

export default GroupNode;
