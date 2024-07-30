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
    this._visible = null; // 是否可见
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
    let target = this.node;
    if (this.isInstanced && this.node.proxyGroup) {
      //
      target = this.node.proxyGroup;
    }
    if (target) {
      target.visible = this._visible;

      // 共享材质隐藏问题
      if (target.material && this.hasStyle && this.style?.objects?.length ) {
        let hide = true;
        this.style.objects.forEach(el => {
          if (el.node.visible) hide = false;
        });
        target.material.visible = !hide;
      }
    }
  }

  get visible() {
    return this._visible || this.node.visible;
  }

  /**
   * @description 设置/获取坐标点
   * @param {Array<number>} value - 设置物体相对位置
   */
  set position(value) {
    if (Array.isArray(value)) {
      let target = this.node;
      if (this.isInstanced && this.node.proxyGroup) {
        //
        target = this.node.proxyGroup;
      }

      target.position.set(...value);
      this._position = value;

      if (target._hasEvent(_transformEvent)) target.updateMatrixWorld(true);
      target.dispatchEvent(_transformEvent);
    }
  }

  get position() {
    return this._position || this.node.position.toArray();
  }

  // set px(value) {
  //   if (BaseUtils.isNumber(value) || BaseUtils.isNumberString(value)) {
  //     const pos = this.position;
  //     if (BaseUtils.isArray(pos))
  //       pos[0] = value;
  //     this.node.position.x = Number(value);
  //   }
  // }

  // get px() {
  //   if (this.position && this.position.length)
  //     return this.position[0];
  //   return null;
  // }

  /**
   * @description 设置/获取物体渲染顺序
   * @param {number} value - 渲染顺序
   */
  set renderOrder(value) {
    if (value === undefined) return;
    this.node.renderOrder = value;
  }

  get renderOrder() {
    return this.node?.renderOrder;
  }

  /**
   * @description 设置/获取物体是否投射阴影
   * @param {boolean} value - 是否投射阴影
   */
  set castShadow(value) {
    if (this.node) this.node.castShadow = value;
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
      let target = this.node;
      if (this.isInstanced && this.node.proxyGroup) {
        //
        target = this.node.proxyGroup;
      }
      target.rotation.set(...MathTool.anglesToRadians(value.slice(0, 3)));
      this._rotation = value;

      if (target._hasEvent(_transformEvent)) target.updateMatrixWorld(true);
      target.dispatchEvent(_transformEvent);
    }
  }

  get rotation() {
    return this._rotation || MathTool.radiansToAngles(this.node.rotation.toArray().slice(0, 3));
  }

  /**
   * @description 设置/获取物体缩放
   * @param {Array<number>} value - 设置物体缩放
   */
  set scale(value) {
    if (Array.isArray(value)) {
      let target = this.node;
      if (this.isInstanced && this.node.proxyGroup) {
        //
        target = this.node.proxyGroup;
      }
      target.scale.set(...value);
      this._scale = value;

      if (target._hasEvent(_transformEvent)) target.updateMatrixWorld(true);
      target.dispatchEvent(_transformEvent);
    }
  }

  get scale() {
    return this._scale || this.node.scale.toArray();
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
    if (this.parent) {
      this.parent.remove(this);
    } else if (this.node) {
      this.removeNode(this.node);
    }
    if (this.objects) this.objects.save2Tree(this.id); // 更新对象树
  }

  removeNode(node) {
    if (node && node.isObject3D) {
      node.removeFromParent();
    }
  }

  updateTransForm(mode) {
    if (!this.node) return;
    const _mode = TransformModeMap[mode];
    let target = this.node;
    if (this.isInstanced) target = this.node.proxyGroup;
    let value = target[_mode].toArray();

    if (_mode === 'rotation') value = MathTool.radiansToAngles(value.slice(0, 3));

    this[`_${_mode}`] = value;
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
    this.events.removeEventListener(eventType, callback, this);
  }
}
