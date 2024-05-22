import { Object3D, Material, Mesh, Vector3 } from 'three';
import { OBB } from 'three/examples/jsm/math/OBB';
import NodeMixin from './NodeMixin';
import { BaseUtils, ObjectUtils } from '../../utils';

/**
 * object3d检查是否已经创建代理对象方法
 */
Object3D.prototype._hasProxy = function () {
  return this.userData?.__pId !== undefined;
};

/**
 * 射线求交默认等级
 */
Object3D.prototype.rayLevel = 0;

/**
 * 获取o3d原始缩放
 */
Object3D.prototype._getOriginalScale = function () {
  if (!this.userData.originalScale) this.userData.originalScale = this.scale.toArray();
  return this.userData.originalScale;
};

/**
 * 获取o3d原始旋转
 */
Object3D.prototype._getOriginalRotation = function () {
  if (!this.userData.originalRotation) this.userData.originalRotation = this.rotation.toArray();
  return this.userData.originalRotation;
};

/**
 * 获取o3d原始坐标
 */
Object3D.prototype._getOriginalPosition = function () {
  if (!this.userData.originalPosition) this.userData.originalPosition = this.position.toArray();
  return this.userData.originalPosition;
};

/**
 * 查询o3d是否存在事件
 *
 * @param event
 */
Object3D.prototype._hasEvent = function (event) {
  if (this._listeners === undefined) return false;
  if (this._listeners[event.type]) return true;
  return false;
};

/**
 * 创建obb
 */
Object3D.prototype._createOBB = function () {
  if (!this.userData.obb) {
    const obb = new OBB();
    ObjectUtils.utilsSetBoxLocal(this);
    const size = this.boxLocal.getSize(new Vector3());
    obb.halfSize.copy(size).multiplyScalar(0.5);
    this.userData.obb = obb;
  }
};

/**
 * 物体间碰撞检测
 *
 * @param obj
 */
Object3D.prototype._intersectObject = function (obj) {
  if (!obj || this.ignoreOBB || obj.ignoreOBB) return false;
  this._createOBB();
  obj._createOBB();
  const obb1 = this.userData.obb.clone();
  const obb2 = obj.userData.obb.clone();
  obb1.applyMatrix4(this.proxyGroup ? this.proxyGroup.matrixWorld : this.matrixWorld);
  obb2.applyMatrix4(obj.proxyGroup ? obj.proxyGroup.matrixWorld : obj.matrixWorld);
  if (obb1.intersectsOBB(obb2) === true) {
    return true;
  }
  return false;
};

/**
 * 材质获取源材质方法(用于参照)
 *
 * @param target
 */
Material.prototype._getOriginal = function (target) {
  if (!this._original && !this.isMeshReflectorMaterial) this._original = this.clone();
  if (target && (this.isMeshReflectorMaterial)) return target._default._getOriginal();  // 默认材质为standrd
  return this._original;
};

/**
 * 材质获取属性设置的有效值
 *
 * @param property
 * @param value
 */
Material.prototype._getPropertyValidValue = function (property, value) {
  return BaseUtils.isValid(value) ? value : this._getOriginal()[property];
};

/**
 * 存储uv变换信息
 *
 * @param property
 * @param value
 */
Material.prototype._saveMapTransformUvData = function (property, value) {
  const _original = this._getOriginal();
  if (!_original.uvs) _original.uvs = {};
  _original.uvs[property] = value;
};

/**
 * mesh 存储默认材质
 */
Mesh.prototype._getDefaultMaterial = function () {
  if (!this._default) this._default = this.material;
};

/**
 * 节点基类
 */
class BaseNode extends NodeMixin(Object3D) {
  static type = 'Base';

  static isReady = true;

  constructor(...args) {
    super(...args);
    // this.isBaseNode = true;
    this.isNode = true;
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
