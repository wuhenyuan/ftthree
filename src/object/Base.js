/* eslint-disable no-param-reassign */
import { Object3D, Matrix4, Vector3 } from 'three';
import { BaseUtils, MathTool, ObjectUtils } from '../utils';
import { _transformEvent } from '../events';
import { TransformModeMap } from '../enum';

/**
 * @param ObjectClass
 */

export default class Base {
  constructor(app) {
    this.app = app;
    this._position = null; // 坐标
    this._rotation = null; // 旋转
    this._scale = null; // 缩放
    this._visible = null; // 手动可见（UI 控制）
    this._autoVisible = true; // 自动可见（昼夜控制）
    this._inheritedAutoVisible = true; // 父级自动可见
    // this._renderOrder = null;  // 渲染顺序
    // this._castShadow = null; // 是否投射阴影
    // this._receiveShadow = null; // 是否接受阴影
    this._ignoreRaycast = false; // 是否不被射线检测
  }

  resetProperty(property, data) {
    if (data[property] !== undefined && data[property] !== this[property])
      this[property] = data[property];
  }

  deserialize(data) {
    this.resetProperty('position', data);
    this.resetProperty('rotation', data);
    this.resetProperty('scale', data);
    this.resetProperty('visible', data);
    this.resetProperty('renderOrder', data);
    this.resetProperty('castShadow', data);
    this.resetProperty('receiveShadow', data);
  }

  /**
   * @description 设置/获取对象可见性
   * @param {boolean} value - 是否可见
   */
  set visible(value) {
    if (!BaseUtils.isBoolean(value) || this._visible === value) return;
    this._visible = !!value;
    this._updateNodeVisibility();
  }

  get visible() {
    return this._computeFinalVisible();
  }

  getTarget() {
    let target = this.node;
    if (this.isInstanced && this.node.proxyGroup) {
      //
      target = this.node.proxyGroup;
    }

    return target;
  }

  set position(value) {
    if (Array.isArray(value)) {
      const target = this.getTarget();

      // if (target?.instance?.isInstancedMesh) {
      //   const instancedMesh = target.instance;
      //   const dummy = new Object3D();

      //   for (let i = 0; i < instancedMesh.count; i++) {
      //     const originalMatrix = new Matrix4();
      //     instancedMesh.getMatrixAt(i, originalMatrix);

      //     originalMatrix.decompose(dummy.position, dummy.quaternion, dummy.scale);

      //     console.log('实例原始坐标点', dummy.position);

      //     // 在原有位置的基础上添加目标的相对位置
      // dummy.position.add(new Vector3(...value));
      //     console.log('实例原始更新后坐标点', dummy.position);

      //     // 更新矩阵
      //     dummy.updateMatrix();

      //     // 设置更新后的矩阵到实例
      //     instancedMesh.setMatrixAt(i, dummy.matrix);
      //   }

      //   instancedMesh.instanceMatrix.needsUpdate = true;
      // }
      const pos = this._position || target.position.toArray();

      target.position.set(...value);
      this._position = [...value];

      // 触发变换事件
      if (!ObjectUtils.utilsPointEqual(this._position, pos || []))
        this._dispatcTransformhEvent(target);
    }
  }

  // 避免暴露后被直接修改
  get position() {
    return (this._position || this.getTarget().position.toArray()).slice();
  }

  _dispatcTransformhEvent(target) {
    if (target._hasEvent(_transformEvent)) target.updateMatrixWorld(true);
    target.dispatchEvent(_transformEvent);
  }

  /**
   * @description 设置/获取坐标点x的值
   * @param {number} value - poxition.x
   */
  set px(value) {
    if (BaseUtils.isNumber(value) || BaseUtils.isNumberString(value)) {
      const target = this.getTarget();
      const pos = this._position;
      const px = target.position.x;
      if (BaseUtils.isArray(pos)) pos[0] = value;
      target.position.x = Number(value);

      if (!ObjectUtils.utilsFloatEqual(target.position.x, px))
        this._dispatcTransformhEvent(target);
    }
  }

  get px() {
    if (this.position && this.position.length) return this.position[0];

    const target = this.getTarget();
    if (target?.position) return target.position.x;
    return null;
  }

  /**
   * @description 设置/获取坐标点y的值
   * @param {number} value - poxition.y
   */
  set py(value) {
    if (BaseUtils.isNumber(value) || BaseUtils.isNumberString(value)) {
      const target = this.getTarget();
      const pos = this._position;
      const py = target.position.y;
      if (BaseUtils.isArray(pos)) pos[1] = value;
      target.position.y = Number(value);

      if (!ObjectUtils.utilsFloatEqual(target.position.y, py))
        this._dispatcTransformhEvent(target);
    }
  }

  get py() {
    if (this.position && this.position.length) return this.position[1];

    const target = this.getTarget();
    if (target?.position) return target.position.y;
    return null;
  }

  /**
   * @description 设置/获取坐标点z的值
   * @param {number} value - poxition.z
   */
  set pz(value) {
    if (BaseUtils.isNumber(value) || BaseUtils.isNumberString(value)) {
      const target = this.getTarget();
      const pos = this._position;
      const pz = target.position.z;
      if (BaseUtils.isArray(pos)) pos[2] = value;
      target.position.z = Number(value);

      if (!ObjectUtils.utilsFloatEqual(target.position.z, pz))
        this._dispatcTransformhEvent(target);
    }
  }

  get pz() {
    if (this.position && this.position.length) return this.position[2];

    const target = this.getTarget();
    if (target?.position) return target.position.z;
    return null;
  }

  /**
   * @description 设置/获取物体渲染顺序
   * @param {number} value - 渲染顺序
   */
  set renderOrder(value) {
    if (
      BaseUtils.isNumber(value) ||
      (BaseUtils.isNumberString(value) && this._renderOrder !== value)
    ) {
      this._renderOrder = value;
      if (this.node.isMesh || this.node.isLine) {
        let order = this._renderOrder;
        const { node } = this;
        ObjectUtils.utilsFindParent(
          node,
          o => {
            if (o.parent && o.parent.renderOrder) order += o.parent.renderOrder;
            return o !== node && o.parent && o.parent.renderOrder;
          },
          true
        );
        this.node.renderOrder = order;
      } else {
        const order = value - this.node.renderOrder;
        this.node.traverse(el => {
          if (el.isMesh || el.isLine) {
            el.renderOrder += order;
          }
        });
        this.node.renderOrder = value;
      }
    }
  }

  get renderOrder() {
    return this._renderOrder || this.node?.renderOrder;
  }

  /**
   * @description 设置/获取物体是否投射阴影
   * @param {boolean} value - 是否投射阴影
   */
  set castShadow(value) {
    if (this.node) {
      this.node.castShadow = value;
      if (this.node.instance && this.node.instance.children && this.node.instance.children.length) {
        this.node.instance.children.forEach(child => {
          if (child.isInstancedMesh && child.name === this.name && child.castShadow !== value) {
            child.castShadow = value;
          }
        });
      }
    }
  }

  get castShadow() {
    return this.node?.castShadow;
  }

  /**
   * @description 设置/获取物体是否接受阴影
   * @param {boolean} value - 是否接受阴影
   */
  set receiveShadow(value) {
    if (value === undefined || this.node?.isLightNode) return;
    this.node.receiveShadow = value;
  }

  get receiveShadow() {
    return this.node?.receiveShadow;
  }

  /**
   * @description 设置/获取物体是否不被射线检测
   * @param {boolean} value - 是否不被射线检测
   */
  set ignoreRaycast(value) {
    this._ignoreRaycast = !!value;
    this.node.ignoreRaycast = !!value;
  }

  get ignoreRaycast() {
    return this._ignoreRaycast;
  }

  _computeManualVisible() {
    return this._visible === null || this._visible === undefined ? true : this._visible;
  }

  _computeFinalVisible() {
    const manual = this._computeManualVisible();
    return manual && this._autoVisible && this._inheritedAutoVisible;
  }

  _updateNodeVisibility() {
    let target = this.node;
    if (this.isInstanced && this.node?.proxyGroup) {
      target = this.node.proxyGroup;
    }
    if (!target) return;

    const finalVisible = this._computeFinalVisible();
    if (target.visible !== finalVisible) {
      target.visible = finalVisible;
    }

    if (target.material && this.hasStyle && this.style?.objects?.length) {
      let hide = true;
      this.style.objects.forEach(el => {
        if (el.node.visible) hide = false;
      });
      target.material.visible = !hide;
    }
  }

  _setAutoVisible(value) {
    if (!BaseUtils.isBoolean(value)) return false;
    const normalized = !!value;
    if (this._autoVisible === normalized) return false;
    const prev = this._computeFinalVisible();
    this._autoVisible = normalized;
    if (this._computeFinalVisible() !== prev) {
      this._updateNodeVisibility();
    }
    return true;
  }

  _setInheritedAutoVisible(value) {
    if (!BaseUtils.isBoolean(value)) return false;
    const normalized = !!value;
    if (this._inheritedAutoVisible === normalized) return false;
    const prev = this._computeFinalVisible();
    this._inheritedAutoVisible = normalized;
    if (this._computeFinalVisible() !== prev) {
      this._updateNodeVisibility();
    }
    return true;
  }

  /**
   * 遍历对象
   *
   * @param {Function} callback-回调函数
   * @param callback
   */
  traverse(callback) {
    callback(this);

    const { children } = this;

    for (let i = 0, l = children.length; i < l; i++) {
      children[i].traverse(callback);
    }
  }

  /**
   * @description 设置/获取物体旋转
   * @param {Array<number>} value - 设置物体相对旋转（角度）
   */
  set rotation(value) {
    if (Array.isArray(value)) {
      const target = this.getTarget();
      const rotation = this._rotation || MathTool.radiansToAngles(target.rotation.toArray()).slice(0, 3);
      target.rotation.set(...MathTool.anglesToRadians(value.slice(0, 3)));
      this._rotation = [...value];

      if (!ObjectUtils.utilsPointEqual(this._rotation, rotation || []))
        this._dispatcTransformhEvent(target);
    }
  }

  // 避免暴露后被直接修改
  get rotation() {
    const target = this.getTarget();
    return this._rotation || MathTool.radiansToAngles(target.rotation.toArray()).slice(0, 3);
  }

  /**
   * @description 设置/获取rotation.x的值
   * @param {number} value - rotation.x
   */
  set rx(value) {
    if (BaseUtils.isNumber(value) || BaseUtils.isNumberString(value)) {
      const target = this.getTarget();
      const rotation = this._rotation;
      const rx = rotation[0];
      if (BaseUtils.isArray(rotation)) rotation[0] = value;
      target.rotation.x = MathTool.angleToRadian(value);

      
      if (!ObjectUtils.utilsFloatEqual(rotation[0], rx))
        this._dispatcTransformhEvent(target);
    }
  }

  get rx() {
    if (this.rotation && this.rotation.length) return this.rotation[0];
    const target = this.getTarget();
    if (target?.rotation) return MathTool.radianToAngle(target.rotation.x);
    return null;
  }

  /**
   * @description 设置/获取rotation.y的值
   * @param {number} value - rotation.y
   */
  set ry(value) {
    if (BaseUtils.isNumber(value) || BaseUtils.isNumberString(value)) {
      const target = this.getTarget();
      const rotation = this._rotation;
      const ry = rotation[1];
      if (BaseUtils.isArray(rotation)) rotation[1] = value;
      target.rotation.y = MathTool.angleToRadian(value);

      if (!ObjectUtils.utilsFloatEqual(rotation[1], ry))
        this._dispatcTransformhEvent(target);
    }
  }

  get ry() {
    if (this.rotation && this.rotation.length) return this.rotation[1];
    const target = this.getTarget();
    if (target?.rotation) return MathTool.radianToAngle(target.rotation.y);
    return null;
  }

  /**
   * @description 设置/获取rotation.z的值
   * @param {number} value - rotation.z
   */
  set rz(value) {
    if (BaseUtils.isNumber(value) || BaseUtils.isNumberString(value)) {
      const target = this.getTarget();
      const rotation = this._rotation;
      const rz = rotation[2];
      if (BaseUtils.isArray(rotation)) rotation[2] = value;
      target.rotation.z = MathTool.angleToRadian(value);

      if (!ObjectUtils.utilsFloatEqual(rotation[2], rz))
        this._dispatcTransformhEvent(target);
    }
  }

  get rz() {
    if (this.rotation && this.rotation.length) return this.rotation[2];
    const target = this.getTarget();
    if (target?.rotation) return MathTool.radianToAngle(target.rotation.z);
    return null;
  }

  /**
   * @description 设置/获取物体缩放
   * @param {Array<number>} value - 设置物体缩放
   */
  set scale(value) {
    if (Array.isArray(value)) {
      const target = this.getTarget();
      const scale = this._scale || target.scale.toArray();
      target.scale.set(...value);
      this._scale = [...value];

      if (!ObjectUtils.utilsPointEqual(this._scale, scale || []))
        this._dispatcTransformhEvent(target);
    }
  }

  // 避免暴露后被直接修改
  get scale() {
    return (this._scale || this.getTarget().scale.toArray()).slice();
  }

  /**
   * @description 设置/获取scale.x的值
   * @param {number} value - scale.x
   */
  set sx(value) {
    if (BaseUtils.isNumber(value) || BaseUtils.isNumberString(value)) {
      const target = this.getTarget();
      const scale = this._scale;
      const sx = target.scale.x;
      if (BaseUtils.isArray(scale)) scale[0] = value;
      target.scale.x = Number(value);

      
      if (!ObjectUtils.utilsFloatEqual(target.scale.x, sx))
        this._dispatcTransformhEvent(target);
    }
  }

  get sx() {
    if (this.scale && this.scale.length) return this.scale[0];
    const target = this.getTarget();
    if (target?.scale) return target.scale.x;
    return null;
  }

  /**
   * @description 设置/获取scale.y的值
   * @param {number} value - scale.y
   */
  set sy(value) {
    if (BaseUtils.isNumber(value) || BaseUtils.isNumberString(value)) {
      const target = this.getTarget();
      const scale = this._scale;
      const sy = target.scale.y;
      if (BaseUtils.isArray(scale)) scale[1] = value;
      target.scale.y = Number(value);

      if (!ObjectUtils.utilsFloatEqual(target.scale.y, sy))
        this._dispatcTransformhEvent(target);
    }
  }

  get sy() {
    if (this.scale && this.scale.length) return this.scale[1];
    const target = this.getTarget();
    if (target?.scale) return target.scale.y;
    return null;
  }

  /**
   * @description 设置/获取scale.z的值
   * @param {number} value - scale.z
   */
  set sz(value) {
    if (BaseUtils.isNumber(value) || BaseUtils.isNumberString(value)) {
      const target = this.getTarget();
      const scale = this._scale;
      const sz = target.scale.z;
      if (BaseUtils.isArray(scale)) scale[2] = value;
      target.scale.z = Number(value);

      if (!ObjectUtils.utilsFloatEqual(target.scale.z, sz))
        this._dispatcTransformhEvent(target);
    }
  }

  get sz() {
    if (this.scale && this.scale.length) return this.scale[2];
    const target = this.getTarget();
    if (target?.scale) return target.scale.z;
    return null;
  }

  /**
   * 添加对象
   *
   * @param object
   */
  add(object) {
    if (!object || !object.isProxy) return;
    if (object.parent) {
      // 存在父级
      ObjectUtils.utilsArrayRemoveNode(object.parent.children, object);
    }
    ObjectUtils.utilsArrayAddNode(this.children, object);
    object.parent = this;

    // object.dispatchEvent( _addedEvent );
  }

  /**
   * 移除对象
   *
   * @param object
   */
  remove(object) {
    if (!object || !object.isProxy) return;

    ObjectUtils.utilsArrayRemoveNode(this.children, object);
    this.removeNode(object.node);

    object.parent = null;
  }

  removeFromParent() {
    if (this.parent) this.parent.remove(this);
    if (this.node) this.removeNode(this.node);
    if (this.objects) this.objects.save2Tree(this.id); // 更新对象树

    if (this.app) this.app.events.emitRemoveFromParentEvent(this);
  }

  removeNode(node) {
    if (node && node.isObject3D) {
      node.removeFromParent();
    }
  }

  updateTransForm(mode, type) {
    if (!this.node) return;
    const _mode = TransformModeMap[mode];
    let target = this.node;
    if (this.isInstanced) target = this.node.proxyGroup;
    let value = target[_mode].toArray();

    if (_mode === 'rotation') value = MathTool.radiansToAngles(value.slice(0, 3));

    if (type === 'mouseUp' && _mode === 'position' && this.isCommon) {
      this[_mode] = value;
    } else {
      this[`_${_mode}`] = value;
    }
  }

  get events() {
    return this.app.events;
  }

  /**
   * 绑定事件
   *
   * @param {string} eventType - 事件类型名称
   * @param {Function} callback - 事件触发的回调事件
   * @param {string} tag - 事件标签，可用于移除事件绑定
   * @returns
   */
  on(eventType, callback, tag) {
    if (!this._eventCount)  this._eventCount = {};
    this._eventCount[eventType] = (this._eventCount[eventType] || 0) + 1;

     if (this.node && this.node._signDisposeAttribute && (this._eventCount.click || this._eventCount.hoverIn || this._eventCount.hoverOut)) {
      this.app.memoryManager.resetAttributes(this.node);
    }

    this.events.addEventListener(eventType, callback, this, false, tag);
  }

  /**
   * 绑定一次性事件（只触发一次）
   *
   * @param {string} eventType - 事件类型名称
   * @param {Function} callback - 事件触发的回调事件
   * @param {string} tag - 事件标签，可用于移除事件绑定
   * @returns
   */
  one(eventType, callback, tag) {
    if (!this._eventCount)  this._eventCount = {};
    this._eventCount[`${eventType}_one`] = (this._eventCount[`${eventType}_one`] || 0) + 1;
    this.events.addEventListener(eventType, callback, this, true, tag);
  }

  /**
   * 移除事件绑定
   *
   * @param {string} eventType - 事件类型名称
   * @param {Function|string} callback - 事件触发的回调事件或者事件标签
   * @returns
   */
  off(eventType, callback) {
    if (!this._eventCount)  this._eventCount = {};
    this._eventCount[eventType] = (this._eventCount[eventType] || 0) - 1;
    if (this._eventCount[eventType] <= 0) { this._eventCount[eventType] = undefined; }
    this.events.removeEventListener(eventType, callback, this);
  }
}
