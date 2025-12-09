import { Vector3, Matrix4, Box3 } from 'three';
import { ObjectUtils } from '../../utils';
import { _transformEvent, _updateBoxLocalEvent, _transformEndEvent } from '../../events';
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

    // ObjectUtils.utilsGetBoxLocal(this);

    this.boundChaneHandler = this.change.bind(this);
    this.boundUpdatePositionHandler = () => {
      this.updatePosition({ emitChildChange: false, forceUpdate: false });
    };

    // 组被变换后 更新组内节点位置
    this.addEventListener(_transformEvent.type, this.boundChaneHandler);

    // 组被缩放后 更新组包围盒
    this.addEventListener(_transformEndEvent.type, () => {
      this.updateGroupBoxLocal(false);
    });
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

  /**
   * 组员矩阵变换或者组矩阵变换 => 组原点改变 => 所有组员世界矩阵改变
   */
  change(dispatchEvent = true, forceUpdate = false) {
    if (this.__children.length === 0) return;
    this.updateMatrix();
    this.__children.forEach(el => {
      if (el.isNode) {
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

    // 更新proxy矩阵信息 ==>updateTransForm 同步更新代理数据
    if (dispatchEvent) this.dispatchEvent({ type: 'change', forceUpdate });
  }

  /**
   * 更新组内世界矩阵
   *
   */
  updateChildren(el) {
    const target = this.getTarget(el);
    // 初始化更新组__groupLocalMatrix
    if (
      el.__children &&
      el.__children.length &&
      el.__children[0].__groupLocalMatrix === undefined &&
      el.isGroupNode
    ) {
      const box = el.saveGroupLocalMatrix();
      el.saveBoxLocal(box);
      this.saveNodeGroupLocalMatrix(el);
    }
    if (!el.__groupLocalMatrix) this.updatePosition();
    _matrix.copy(el.__groupLocalMatrix);
    _matrix.decompose(target.position, target.quaternion, target.scale);
    target.applyMatrix4(this.matrix);

    // 触发transform事件 更新实例化矩阵
    if (target._hasEvent(_transformEvent)) target.updateMatrixWorld(true);
    if (!target.isGroupNode) {
      // if (target._hasEvent(_transformEvent)) target.updateMatrixWorld(true);
      target.dispatchEvent({
        ..._transformEvent,
        isInterceptUpdate: true // 事件拦截标识，避免死循环
      });
    }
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
      boxlocal.union(elBoxLocal.applyMatrix4(this.getTarget(el).matrix));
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
   * @param {*} object 子节点
   * @param
   * @returns
   */
  add(object, needsUpdatePosition) {
    if (object.parent && object.parent.isGroupNode) return; // 已经成组的限制再次成组
    if (object.isNode) {
      object.block_removed_event = true; // 中断删除事件标志
    }
    object.isGroupChildren = true; // 组员辨识
    object.groupParent = this;
    ObjectUtils.utilsArrayAddNode(this.__children, object);
    if (object.isNode) {
      if (!object.isIndustrialModelNode && !object.isIndustrialUnitNode) ObjectUtils.utilsSetBoxLocal(object);
      if (needsUpdatePosition) {
        // 新增节点更新组原点
        this.updatePosition();
      }
    }

    // 组员变换结束更新组原点 无需更新组内节点位置 组的_transformEvent已经处理
    this.getTarget(object).addEventListener(
      _transformEndEvent.type,
      this.boundUpdatePositionHandler
    );

    // 组嵌套组的情况，组包围盒更新 逐层往上更新包围盒与坐标点
    if (object.isGroupNode) {
      object.addEventListener(_updateBoxLocalEvent.type, () => {
        // this.updateGroupBoxLocal(false);
        this.updatePosition({ emitChildChange: false, forceUpdate: false });
      });
    }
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
    this.getTarget(object).removeEventListener(
      _transformEndEvent.type,
      this.boundUpdatePositionHandler
    );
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
            true,
            true
          )
        );
      } else {
        this.getUnionBox(el.__children, box);
      }
    });
  }

  /**
   * @description 组员发生变化时更新组原点
   * @param event.emitChildChange -是否触发组员change事件
   * @param event.forceUpdate -是否强制更新组员
   * @param event.isInterceptUpdate -事件拦截更新，避免死循环
   */
  updatePosition(event = { emitChildChange: true, forceUpdate: true, isInterceptUpdate: false }) {
    // isInterceptUpdate=true 事件拦截更新，避免死循环
    if (event && event.isInterceptUpdate) return;
    if (!this.parent && !this.isIndustrialUnitNode && this.__children?.[0].type !== 'VisualBox') return;

    const unionBox = this.saveGroupLocalMatrix();

    this.updateGroupBoxLocal(event.emitChildChange, event.forceUpdate, unionBox);
  }

  saveGroupLocalMatrix() {
    const children = this.__children;
    const box = new Box3Mixin();

    // 统计model
    this.getUnionBox(children, box);

    if (box.isEmpty()) {
      // 图标组 如果子节点只有一个图标并且图标属于隐藏，包围盒就会为Empty
      _position.set(0, 0, 0);
    } else {
      box.getCenter(_position);
      _position.y = box.min.y;
    }

    this.position.copy(_position);
    this.updateMatrixWorld(true);

    if (!children.length) return null;
    children.forEach(el => {
      if (el.isNode) {
        this.saveNodeGroupLocalMatrix(el);
      }
    });

    return box;
  }

  saveNodeGroupLocalMatrix(node) {
    const target = this.getTarget(node);
    target.updateMatrix();
    node.__groupLocalMatrix = target.matrix.clone().premultiply(_matrix.copy(this.matrix).invert());
  }

  /**
   * @description 更新组的boxLocal
   */
  updateGroupBoxLocal(emitChildChange = true, forceUpdate = false, unionBox) {
    this.saveBoxLocal(unionBox);
    // 组原点改变 更新组员矩阵
    if (emitChildChange) {
      this.change(true, forceUpdate);
    } else {
      // 组代理数据更新
      this.dispatchEvent({ type: 'change', forceUpdate });
    }
    // 向上更新嵌套组boxLocal
    this.dispatchEvent(_updateBoxLocalEvent);
  }

  saveBoxLocal(unionBox) {
    if (unionBox && unionBox.isBox3) {
      this.boxLocal = unionBox.clone();
    } else {
      const children = this.__children;
      this.boxLocal = new Box3Mixin();
      this.getUnionBox(children, this.boxLocal);
    }

    this.boxLocal.min.sub(this.position);
    this.boxLocal.max.sub(this.position);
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
    if (this._visible === value) return;
    super.visible = !!value;
    if (this.__children && this.__children.length) {
      const bh = this.__children.find(o => o.isBoxHelper);
      if (bh) bh.visible = !!value;
    }
  }
}

export default GroupNode;
