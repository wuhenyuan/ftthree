import { Vector3, Matrix4, Box3 } from 'three';
import { ObjectUtils } from '../../utils';
import { _transformEvent } from '../../events';
import Box3Mixin from '../box/Box3Mixin';
import BaseNode from './BaseNode';

const _position = new Vector3();
const _matrix = new Matrix4();

// eslint-disable-next-line prefer-const
let _boxLocalI = new Box3();

// 打组
class GroupNode extends BaseNode {
  static type = 'Group';

  static isReady = false; // 加载完成后设置true

  constructor(args) {
    super(args);
    this.isGroupNode = true;
    this._group = null;

    this._isReady = this.constructor.isReady;

    this.params = args; // 全局参数变化

    this.__children = [];

    this.boxLocal = new Box3(); // 包围盒

    ObjectUtils.utilsGetBoxLocal(this);

    this.boundChaneHandler = this.change.bind(this);
    this.boundUpdatePositionHandler = this.updatePosition.bind(this);

    this.addEventListener(_transformEvent.type, this.boundChaneHandler);
  }

  // 内部全部准备就绪=true，否则false
  _isReadyInternal() {
    let isReady = true;
    this.__children.forEach(el => {
      if (!el.isReady()) {
        isReady = false;
      }
    });
    if (!this.__children.length) isReady = false;
    return isReady;
  }

  // removeFromParent() {
  //   super.removeFromParent();
  //   this.removeEventListener(_transformEvent.type, this.boundChaneHandler);
  // }

  change(dispatchEvent = true) {
    this.updateMatrix();
    this.__children.forEach(el => {
      if (el.isNode && el.__groupLocalMatrix) {
        this.updateChildren(el);
        if (el.isIndustrialUnitNode) {
          // 更新组内部件
          el.change();
        }
      } else if (el.isBoxHelper) {
        // 只有图标的组
        this.generateMultipleSelectBoxLocal(
          this.isGroupNode ? this.__children : [this],
          _boxLocalI
        );
        el._helper.setFromBox3(_boxLocalI);
      }
    });

    if (dispatchEvent) this.dispatchEvent({ type: 'change' });
  }

  updateChildren(el) {
    const target = this.getTarget(el);
    _matrix.copy(el.__groupLocalMatrix);
    _matrix.decompose(target.position, target.quaternion, target.scale);
    target.applyMatrix4(this.matrix);
  }

  setBoxLocal(target, force = true) {
    ObjectUtils.utilsSetBoxLocal(
      target,
      o => {
        return o.isSprite || o.isBoxHelper; // 排除计算的内容
      },
      undefined,
      force
    );
  }

  generateMultipleSelectBoxLocal(objects, boxlocal) {
    boxlocal.makeEmpty();
    objects.forEach(el => {
      if (!el.boxLocal || el.boxLocal.isEmpty()) {
        this.setBoxLocal(el);
      }
      const elBoxLocal = el.boxLocal.clone();
      boxlocal.union(elBoxLocal.applyMatrix4(el.matrix));
    });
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
    if (object.isNode) {
      object.block_removed_event = true; // 中断删除事件标志
    }
    object.isGroupChildren = true; // 组员辨识
    object.groupParent = this;
    ObjectUtils.utilsArrayAddNode(this.__children, object);
    if (object.isNode) {
      ObjectUtils.utilsSetBoxLocal(object);
      this.updatePosition();
    }
    // 子节点改动更新组原点
    object.addEventListener(_transformEvent.type, this.boundUpdatePositionHandler);
  }

  /**
   * 移除对象拓展版
   *
   * @param {Object3D|Array} object-移除3d对象
   * @param object
   */
  remove(object) {
    if (!object) return;
    ObjectUtils.utilsArrayRemoveNode(this.__children, object);
    // if (!object.isNode || !object.isBoxHelper) return;
    // delete object.isGroupChildren;
    object.isGroupChildren = undefined;
    if (object.isNode) {
      // delete object.__groupLocalMatrix;
      object.__groupLocalMatrix = undefined;
      ObjectUtils.utilsSetBoxLocal(object);
      this.updatePosition();
    }
    if (object.isBoxHelper) {
      // delete object.groupParent;
      object.groupParent = undefined;
    }
    object.removeEventListener(_transformEvent.type, this.boundUpdatePositionHandler);
  }

  getUnionBox(children, box) {
    children.forEach(el => {
      el.updateMatrixWorld(true);
      if (!el.isIndustrialUnitNode) {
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
      } else {
        this.getUnionBox(el.__children, box);
      }
    });
  }

  /**
   * @param reset
   * @param updateData
   * @description 更新组原点
   */
  updatePosition() {
    const children = this.__children;
    const box = new Box3Mixin();

    this.getUnionBox(children, box);
    // children.forEach(el => {
    //   el.updateMatrixWorld(true);
    //   box.union(
    //     ObjectUtils.utilsGetBox(
    //       el,
    //       o => {
    //         return o.isBoxHelper; // 排除包围盒线框
    //       },
    //       undefined,
    //       true
    //     )
    //   );
    // });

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
        const target = this.getTarget(el);
        target.updateMatrix();
        el.__groupLocalMatrix = target.matrix
          .clone()
          .premultiply(_matrix.copy(this.matrix).invert());
      }
    });

    this.updateGroupBoxLocal();
  }

  /**
   * @description 更新组的boxLocal
   */
  updateGroupBoxLocal() {
    const children = this.__children;
    const oldPosition = this.position.clone();
    this.position.set(0, 0, 0);
    this.updateMatrixWorld(true);
    this.change(false);

    this.boxLocal = new Box3Mixin();
    this.getUnionBox(children, this.boxLocal);

    this.position.copy(oldPosition);
    this.updateMatrixWorld(true);
    this.change(false);
  }


  getTarget(el) {
    let target = el;
    if (el.instance && el.proxyGroup) {
      //
      target = el.proxyGroup;
    }

    return target;
  }

  set boxLocal(value) {
    this._boxLocal = value;
  }

  get boxLocal() {
    return this._boxLocal;
  }

  set visible(value) {
    super.visible = !!value;
    if (this.__children) {
      const bh = this.__children.find(o => o.isBoxHelper);
      if (bh) bh.visible = !!value;
    }
  }
}

export default GroupNode;
