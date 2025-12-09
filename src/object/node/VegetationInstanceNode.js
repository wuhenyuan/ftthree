import { Vector3, Quaternion } from 'three';
import BaseNode from './BaseNode';

/**
 * 植被实例节点 - 代表单棵树的轻量节点
 * 类似于 ModelNode 的 proxyGroup，用于存储变换信息
 */
class VegetationInstanceNode extends BaseNode {
  static type = 'VegetationInstance';

  constructor(...args) {
    super(...args);
    this.isVegetationInstanceNode = true;

    // 实例引用信息（对应 InstancedMeshAdapter 中的索引）
    this._instanceReference = null; // { preset, lod, index }

    // 缓存的变换数据
    this._cachedPosition = new Vector3();
    this._cachedQuaternion = new Quaternion();
    this._cachedScale = new Vector3(1, 1, 1);

    // 标记变换是否需要同步到 GPU
    this._transformDirty = false;
  }

  /**
   * 设置实例引用
   * @param {object} reference - { preset: string, lod: number, index: number }
   */
  setInstanceReference(reference) {
    this._instanceReference = reference;
  }

  /**
   * 获取实例引用
   * @returns {object|null}
   */
  getInstanceReference() {
    return this._instanceReference;
  }

  /**
   * 更新缓存的变换数据
   * @param {Vector3} position
   * @param {Quaternion} quaternion
   * @param {Vector3} scale
   */
  updateCachedTransform(position, quaternion, scale) {
    if (position) this._cachedPosition.copy(position);
    if (quaternion) this._cachedQuaternion.copy(quaternion);
    if (scale) this._cachedScale.copy(scale);
  }

  /**
   * 获取缓存的位置
   * @returns {Vector3}
   */
  getCachedPosition() {
    return this._cachedPosition;
  }

  /**
   * 获取缓存的旋转
   * @returns {Quaternion}
   */
  getCachedQuaternion() {
    return this._cachedQuaternion;
  }

  /**
   * 获取缓存的缩放
   * @returns {Vector3}
   */
  getCachedScale() {
    return this._cachedScale;
  }

  /**
   * 标记变换需要更新
   */
  markTransformDirty() {
    this._transformDirty = true;
  }

  /**
   * 清除变换更新标记
   */
  clearTransformDirty() {
    this._transformDirty = false;
  }

  /**
   * 检查变换是否需要更新
   * @returns {boolean}
   */
  isTransformDirty() {
    return this._transformDirty;
  }

  /**
   * 检查是否就绪
   * @returns {boolean}
   */
  isReady() {
    return !!this._instanceReference;
  }
}

export default VegetationInstanceNode;
