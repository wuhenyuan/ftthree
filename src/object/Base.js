import { BaseUtils, MathTool, ObjectUtils } from '../utils';
import { _transformEvent, _transformEndEvent } from '../events';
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

    this._eventCount = null; 
  }

  resetProperty(property, data) {
    if (data[property] !== undefined) {
      if (data[property] !== this[property]) {
        if (property === 'position' || property === 'rotation' || property === 'scale') {
          const target = this.getTarget();
          if (!ObjectUtils.utilsFloatEqual(data[property][0], target[property].x, 0.0001) || !ObjectUtils.utilsFloatEqual(data[property][1], target[property].y, 0.0001) || !ObjectUtils.utilsFloatEqual(data[property][2], target[property].z, 0.0001)) {
            this[property] = data[property];
          }
        } else {
          this[property] = data[property];
        }
        
      }
    }
  }

  deserialize(data) {
    this.resetProperty('position', data);
    this.resetProperty('rotation', data);
    this.resetProperty('scale', data);
    if (!(this.isIndustrialUnit && this.app.isSceneEditing)) this.resetProperty('visible', data);
    this.resetProperty('renderOrder', data);
    this.resetProperty('castShadow', data);
    this.resetProperty('receiveShadow', data);
  }

  /**
   * @description 设置/获取对象可见性
   * @param {boolean} value - 是否可见
   */
  set visible(value) {
    if (!BaseUtils.isBoolean(value) || this._visible === value || (this.isIndustrialUnit && this.app.isSceneEditing)) return;
    this._visible = !!value;
    let target = this.node;
    if (this.isInstanced && this.node.proxyGroup) {
      //
      target = this.node.proxyGroup;
    }
    if (target) {
      target.visible = this._visible;

      // 共享材质隐藏问题
      if (target.material && this.hasStyle && this.style?.objects?.length) {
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

  getTarget() {
    let target = this.node;
    if (this.isInstanced && this.node.proxyGroup) {
      //
      target = this.node.proxyGroup;
    }

    return target;
  }

  /**
   * @description 设置/获取坐标点
   * @param {Array<number>} value - 设置物体相对位置
   */
  set position(value) {
    if (Array.isArray(value)) {
      const target = this.getTarget();

      const pos = this._position || target.position.toArray();

      // 更新根节点位置
      target.position.set(...value);
      this._position = [...value];

      // // 同步实例的变换矩阵
      // if (target?.instance?.isInstancedMesh) {
      //   const dummy = new Object3D();
      //   const instancedMesh = target.instance;

      //   // 遍历实例化网格的所有实例，更新它们的矩阵
      //   for (let i = 0; i < instancedMesh.count; i++) {
      //     // 获取当前实例的原始矩阵
      //     const originalMatrix = new Matrix4();
      //     instancedMesh.getMatrixAt(i, originalMatrix);

      //     // 获取目标节点（根节点）的变换矩阵
      //     const targetMatrix = target.matrixWorld;

      //     // 将实例的矩阵和目标节点的变换矩阵进行组合
      //     dummy.position.set(...value);
      //     dummy.rotation.setFromRotationMatrix(originalMatrix); // 保留原有的旋转
      //     dummy.scale.setFromMatrixScale(originalMatrix); // 保留原有的缩放
      //     dummy.updateMatrix(); // 更新dummy的矩阵

      //     // 通过将root变换合并到dummy矩阵中，保证实例位置更新
      //     dummy.applyMatrix4(targetMatrix);

      //     // 更新实例矩阵
      //     instancedMesh.setMatrixAt(i, dummy.matrix);
      //   }

      //   // 标记实例矩阵需要更新
      //   instancedMesh.instanceMatrix.needsUpdate = true;
      // }

      // 触发变换事件
      if (!ObjectUtils.utilsPointEqual(this._position, pos || []))
        this._dispatchTransformhEvent(target);
    }
  }

  // 避免暴露后被直接修改
  get position() {
    return (this._position || this.getTarget().position.toArray()).slice();
  }

  _dispatchTransformhEvent(target) {
    if (target.isGroupNode && (!target.__children.length || this.app.sceneInitializing)) return;
    if (target._hasEvent(_transformEvent)) target.updateMatrixWorld(true);
    target.dispatchEvent(_transformEvent);

    if (target._hasEvent(_transformEndEvent)) {
      target.dispatchEvent(_transformEndEvent);
    }
    // 清除临时包围盒
    target._tempWorldBox = null;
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
        this._dispatchTransformhEvent(target);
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
        this._dispatchTransformhEvent(target);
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
        this._dispatchTransformhEvent(target);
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
        ObjectUtils.utilsFindParent(
          this.node,
          o => {
            if (o !== this.node && o.parent && o.parent.renderOrder) order += o.parent.renderOrder;
            return o !== this.node && o.parent && o.parent.renderOrder;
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
      const target = this.getTarget();
      if (!this._rotation) this._rotation = MathTool.radiansToAngles(target.rotation.toArray()).slice(0, 3);
      if (ObjectUtils.utilsPointEqual(this._rotation, value)) return;
      const rotation = this._rotation || MathTool.radiansToAngles(target.rotation.toArray()).slice(0, 3);
      target.rotation.set(...MathTool.anglesToRadians(value.slice(0, 3)));
      this._rotation = [...value];

      
      if (!ObjectUtils.utilsPointEqual(this._rotation, rotation || []))
        this._dispatchTransformhEvent(target);
    }
  }

  // 避免暴露后被直接修改
  get rotation() {
    const target = this.getTarget();
    if (!this._rotation) this._rotation = MathTool.radiansToAngles(target.rotation.toArray()).slice(0, 3);
    return this._rotation;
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
        this._dispatchTransformhEvent(target);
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
        this._dispatchTransformhEvent(target);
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
      this._dispatchTransformhEvent(target);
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
      if (!this._scale) this._scale = target.scale.toArray();
      if (ObjectUtils.utilsPointEqual(this._scale, value)) return;
      const scale = this._scale || target.scale.toArray();
      target.scale.set(...value);
      this._scale = [...value];

      if (!ObjectUtils.utilsPointEqual(this._scale, scale || []))
        this._dispatchTransformhEvent(target);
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
        this._dispatchTransformhEvent(target);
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
        this._dispatchTransformhEvent(target);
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
      this._dispatchTransformhEvent(target);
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
    if (this.node && this.node.parent) this.node._skipDisposeGeommetry = this.node.parent._skipDisposeGeommetry;
    if (this.parent) this.parent.remove(this);
    if (this.node) this.removeNode(this.node);
    if (this.objects) this.objects.save2Tree(this.id); // 更新对象树

    if (this.app) this.app.events.emitRemoveFromParentEvent(this);
    if (this.node && this.node.parent) this.node._skipDisposeGeommetry = null;
  }

  removeNode(node) {
    if (node && node.isObject3D) {
      node.removeFromParent();
    }
  }

  /**
   * 同步代理矩阵信息
   *
   * @param mode
   */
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
