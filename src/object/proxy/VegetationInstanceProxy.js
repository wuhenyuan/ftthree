import { Vector3, Quaternion, Euler } from 'three';
import BaseProxy from './BaseProxy';


class VegetationInstanceProxy extends BaseProxy {
  static type = 'VegetationInstance';

  constructor(app, params = {}) {
    super(app, params);
    this.isVegetationInstance = true;

    // 所属的植被图层代理
    this.layerProxy = params.layerProxy || null;

    // 原始实例索引（在图层中的位置）
    this.instanceIndex = params.instanceIndex ?? null;

    // 预设类型
    this.preset = params.preset || '';

    // 实例引用（对应 InstancedMeshAdapter 中的索引）
    this._reference = params.reference || null; // { preset, lod, index }

    // 原始变换数据（从散布生成时获取）
    this._originalPosition = params.position ? new Vector3().copy(params.position) : new Vector3();
    this._originalQuaternion = params.quaternion
      ? new Quaternion().copy(params.quaternion)
      : new Quaternion();
    this._originalScale = params.scale ? new Vector3().copy(params.scale) : new Vector3(1, 1, 1);

    // 当前变换数据
    this._position = this._originalPosition.clone();
    this._quaternion = this._originalQuaternion.clone();
    this._scale = this._originalScale.clone();

    // 可见性
    this._visible = true;

    // 创建轻量节点
    this.ensureNode(params);

    // 同步初始变换到节点
    if (this.node) {
      this.node.updateCachedTransform(this._position, this._quaternion, this._scale);
      this.node.setInstanceReference(this._reference);
    }
  }

  /**
   * 确保节点存在
   */
  ensureNode(params = {}) {
    if (!this.node) {
      this.createNode({
        type: 'vegetationinstance',
        name: params?.name || `VegetationInstance_${params?.id || ''}`,
        id: params?.id
      });
    }
  }

  /**
   * 获取 InstancedMeshAdapter
   * @returns {InstancedMeshAdapter|null}
   * @private
   */
  get _adapter() {
    if (!this.layerProxy?.system) return null;
    const layerState = this.layerProxy.system.layerStates?.get(this.layerProxy.layerId);
    return layerState?.instancedAdapter || null;
  }


  get position() {
    return this._position;
  }

  set position(value) {
    if (!value) return;
    if (value.isVector3) {
      this._position.copy(value);
    } else if (typeof value === 'object') {
      this._position.set(value.x ?? 0, value.y ?? 0, value.z ?? 0);
    }
    this._syncTransformToGPU();
  }

  /**
   * 设置位置分量
   */
  setPosition(x, y, z) {
    this._position.set(x, y, z);
    this._syncTransformToGPU();
  }

  // ==================== Rotation ====================

  get rotation() {
    // 返回 Euler 角度
    const euler = new Euler();
    euler.setFromQuaternion(this._quaternion);
    return euler;
  }

  set rotation(value) {
    if (!value) return;
    if (value.isEuler) {
      this._quaternion.setFromEuler(value);
    } else if (value.isQuaternion) {
      this._quaternion.copy(value);
    } else if (typeof value === 'object') {
      const euler = new Euler(value.x ?? 0, value.y ?? 0, value.z ?? 0, value.order ?? 'XYZ');
      this._quaternion.setFromEuler(euler);
    }
    this._syncTransformToGPU();
  }

  get quaternion() {
    return this._quaternion;
  }

  set quaternion(value) {
    if (!value) return;
    if (value.isQuaternion) {
      this._quaternion.copy(value);
    } else if (typeof value === 'object') {
      this._quaternion.set(value.x ?? 0, value.y ?? 0, value.z ?? 0, value.w ?? 1);
    }
    this._syncTransformToGPU();
  }

  /**
   * 设置 Y 轴旋转
   */
  setRotationY(radians) {
    const euler = new Euler(0, radians, 0);
    this._quaternion.setFromEuler(euler);
    this._syncTransformToGPU();
  }

  // ==================== Scale ====================

  get scale() {
    return this._scale;
  }

  set scale(value) {
    if (!value) return;
    if (value.isVector3) {
      this._scale.copy(value);
    } else if (typeof value === 'number') {
      this._scale.setScalar(value);
    } else if (typeof value === 'object') {
      this._scale.set(value.x ?? 1, value.y ?? 1, value.z ?? 1);
    }
    this._syncTransformToGPU();
  }

  /**
   * 设置统一缩放
   */
  setUniformScale(scalar) {
    this._scale.setScalar(scalar);
    this._syncTransformToGPU();
  }

  // ==================== Visible ====================

  get visible() {
    return this._visible;
  }

  set visible(value) {
    const newValue = Boolean(value);
    if (this._visible === newValue) return;
    this._visible = newValue;
    this._syncVisibilityToGPU();
  }

  // ==================== 同步到 GPU ====================

  /**
   * 同步变换到 GPU Buffer
   * @private
   */
  _syncTransformToGPU() {
    const adapter = this._adapter;
    if (!adapter || !this._reference) {
      return;
    }

    try {
      adapter.updateInstance(this._reference, this._position, this._quaternion, this._scale);

      // 同步到节点
      if (this.node) {
        this.node.updateCachedTransform(this._position, this._quaternion, this._scale);
        this.node.markTransformDirty();
      }
    } catch (error) {
      console.warn('[VegetationInstanceProxy] Failed to sync transform to GPU:', error);
    }
  }

  /**
   * 同步可见性到 GPU
   * @private
   */
  _syncVisibilityToGPU() {
    const adapter = this._adapter;
    if (!adapter || !this._reference) return;

    try {
      // 通过设置 scale 为 0 来隐藏（如果 adapter 不支持单独的可见性控制）
      // 或者调用 adapter 的可见性方法（如果有的话）
      if (typeof adapter.setInstanceVisibility === 'function') {
        adapter.setInstanceVisibility(this._reference, this._visible);
      } else {
        // 备用方案：通过 scale 控制可见性
        const scale = this._visible ? this._scale : new Vector3(0, 0, 0);
        adapter.updateInstance(this._reference, this._position, this._quaternion, scale);
      }
    } catch (error) {
      console.warn('[VegetationInstanceProxy] Failed to sync visibility to GPU:', error);
    }
  }

  // ==================== 工具方法 ====================

  /**
   * 重置到原始变换
   */
  resetTransform() {
    this._position.copy(this._originalPosition);
    this._quaternion.copy(this._originalQuaternion);
    this._scale.copy(this._originalScale);
    this._syncTransformToGPU();
  }

  /**
   * 获取实例 ID
   */
  getInstanceId() {
    return this.id;
  }

  /**
   * 获取预设类型
   */
  getPreset() {
    return this.preset;
  }

  /**
   * 获取实例引用
   */
  getReference() {
    return this._reference;
  }

  /**
   * 检查是否就绪
   */
  get isReady() {
    return !!this._reference && !!this.layerProxy?.system;
  }

  /**
   * 序列化
   */
  serialize() {
    return {
      id: this.id,
      type: this.constructor.type,
      preset: this.preset,
      position: { x: this._position.x, y: this._position.y, z: this._position.z },
      rotation: {
        x: this._quaternion.x,
        y: this._quaternion.y,
        z: this._quaternion.z,
        w: this._quaternion.w
      },
      scale: { x: this._scale.x, y: this._scale.y, z: this._scale.z },
      visible: this._visible
    };
  }

  /**
   * 反序列化
   */
  deserialize(data) {
    if (!data) return;
    if (data.position) this.position = data.position;
    if (data.rotation) {
      if (data.rotation.w !== undefined) {
        this.quaternion = data.rotation;
      } else {
        this.rotation = data.rotation;
      }
    }
    if (data.scale) this.scale = data.scale;
    if (data.visible !== undefined) this.visible = data.visible;
  }
}

export default VegetationInstanceProxy;
