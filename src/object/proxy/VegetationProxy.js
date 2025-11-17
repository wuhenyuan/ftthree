import BaseProxy from './BaseProxy';
import VegetationSystem from '../../utils/vegetationSystem/src/VegetationSystem';

/**
 * VegetationProxy 生命周期概览
 *
 * 1. 构造/deserialize 时调用 {@link ensureNode} 为代理创建 VegetationNode。
 * 2. 读取配置（systemConfig/sharedKey），创建独立的 VegetationSystem 实例。
 * 3. VegetationSystem 在 init 完成时填充 InstancedMesh 到 node，proxy 将 ready 状态同步给 node。
 * 4. proxy 将 VegetationSystem 的 update 委托给 AnimationManager 中的回调。
 * 5. 销毁或重新配置时，proxy 会 dispose system + 卸载动画，确保显存/缓存被回收。
 */
class VegetationProxy extends BaseProxy {
  static type = 'Vegetation';

  constructor(app, params = {}) {
    super(app, params);
    this.isVegetation = true; 
    this.animationKey = `${VegetationProxy.type}Update_${this.uuid}`;
    this._systemConfig = params.systemConfig ?? params.vegetationConfig ?? params.config ?? {};
    this.sharedKey = params.sharedKey ?? this._systemConfig?.sharedKey; // 共享缓存Key
    this._pendingComplete = params.complete; // 初始化完成回调
    this._initPromise = null; 
    this._updateRegistered = false;
    this.system = null; // VegetationSystem实例
    this.ensureNode(params);
  }

  deserialize(data) {
    this.ensureNode(data);
    this._pendingComplete = data?.complete ?? this._pendingComplete;
    super.deserialize(data);
    const config = data?.systemConfig ?? data?.vegetationConfig ?? data?.config;
    if (config) {
      this._systemConfig = config;
    }
    const nextSharedKey = this.resolveSharedKey(data, config);
    let shouldReinitialize = false;
    if (nextSharedKey !== undefined && nextSharedKey !== this.sharedKey) {
      this.sharedKey = nextSharedKey;
      shouldReinitialize = true;
    }

    if (shouldReinitialize && this.system) {
      this.initializeSystem(this._systemConfig ?? {});
    } else {
      this.applySystemConfig();
    }
  }

  /**
   * VegetationNode 只有在 VegetationSystem 初始化完成后才算 ready。
   */
  get isReady() {
    return super.isReady && !!this.system && this.system.initialized;
  }

  /**
   * 根据最新配置（_systemConfig）初始化或热更新 VegetationSystem。
   */
  applySystemConfig() {
    const config = this._systemConfig ?? {};
    if (!this.system) {
      this.initializeSystem(config);
      return;
    }
    if (this.system.initialized) {
      this.system.updateConfig(config);
    } else if (this._initPromise) {
      this._initPromise.then(() => {
        if (this.system) {
          this.system.updateConfig(this._systemConfig ?? {});
        }
      });
    }
  }

  /**
   * 创建新的 VegetationSystem，绑定到当前 node，并注册动画更新回调。
   */
  initializeSystem(config) {
    this.disposeSystem();
    if (this.node?.markPending) {
      this.node.markPending();
    }
    this.system = new VegetationSystem({
      app: this.app,
      scene: this.node,
      config,
      sharedCacheKey: this.sharedKey,
    });
    this.registerUpdater();
    this._initPromise = this.system
      .init()
      .then(() => {
        this._handleReady();
      })
      .catch((error) => {
        console.error('[VegetationProxy] Failed to initialize vegetation system', error);
      });
  }

  /**
   * 将 VegetationSystem.update 注册到全局 AnimationManager。
   */
  registerUpdater() {
    if (this._updateRegistered) {
      return;
    }
    this._updateRegistered = true;
    this.app.animationManager.regist(this.animationKey, (delta) => {
      if (!this.system) {
        return;
      }
      this.system.update(delta);
    });
  }

  /**
   * VegetationSystem 初始化完成后的回调，用于同步 node.ready 和 complete 通知。
   */
  _handleReady() {
    if (this.node?.markReady) {
      this.node.markReady();
    }
    if (typeof this._pendingComplete === 'function') {
      this._pendingComplete(this);
      this._pendingComplete = null;
    }
  }

  /**
   * 释放 VegetationSystem，并卸载对应动画回调。
   */
  disposeSystem() {
    if (this._updateRegistered) {
      this.app.animationManager.unload(this.animationKey);
      this._updateRegistered = false;
    }
    if (this.system) {
      this.system.dispose();
      this.system = null;
    }
    if (this.node?.markPending) {
      this.node.markPending();
    }
  }

  remove() {
    this.disposeSystem();
  }

  /**
   * VegetationProxy 需要一个 VegetationNode 作为载体（供 ObjectManager 放入 vegetationLayer）。
   */
  ensureNode(params = {}) {
    if (!this.node) {
      this.createNode({
        type: 'vegetation',
        name: params?.name || 'VegetationProxy',
        id: params?.id,
      });
      if (this.node?.markPending) {
        this.node.markPending();
      }
    } else if (params?.name) {
      this.node.name = params.name;
    }
  }

  /**
   * sharedKey 可写在 proxy 顶层或 systemConfig 内，决定 TemplateCache 共享范围。
   */
  resolveSharedKey(data, config) {
    if (Object.prototype.hasOwnProperty.call(data ?? {}, 'sharedKey')) {
      return data.sharedKey;
    }
    if (Object.prototype.hasOwnProperty.call(config ?? {}, 'sharedKey')) {
      return config.sharedKey;
    }
    return undefined;
  }
}

export default VegetationProxy;
