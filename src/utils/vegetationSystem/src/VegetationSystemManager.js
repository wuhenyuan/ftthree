/* eslint-disable no-param-reassign */
/* eslint-disable jsdoc/require-returns */
import VegetationSystem from './VegetationSystem';

/**
 * 简化版管理器：全局只维护一个 VegetationSystem 实例，支持动态增删 layer。
 * - 忽略 sharedKey 差异，默认使用 "default"。
 * - 统一注册动画更新，避免重复 update。
 */
class VegetationSystemManager {
  static instance = null;

  static getInstance(app) {
    if (!VegetationSystemManager.instance) {
      VegetationSystemManager.instance = new VegetationSystemManager(app);
    }
    return VegetationSystemManager.instance;
  }

  constructor(app) {
    this.app = app;
    this.entry = null;
  }

  /**
   * 获取或创建唯一的 VegetationSystem。
   *
   * @param {object} options
   * @param {object} options.app
   * @param {object} options.scene
   * @param {object} options.camera
   * @param {object} options.renderer
   * @param {object} options.baseConfig - 系统级基础配置（不含 layers）
   */
  getOrCreateSystem(options) {
    if (!this.entry) {
      const baseConfig = {
        enableMetrics: true,
        useWorker: true,
        ...(options.baseConfig ?? {})
      };
      if (!baseConfig.layers) {
        baseConfig.layers = {};
      }
      const key = 'default';
      const entry = {
        key,
        app: options.app ?? this.app,
        scene: options.scene,
        camera: options.camera,
        renderer: options.renderer,
        baseConfig,
        layers: new Map(),
        system: null,
        initPromise: null,
        refCount: 0,
        updateRegistered: false,
        animationKey: `VegetationSystemManager_Update_${key}`
      };
      entry.system = new VegetationSystem({
        app: entry.app,
        scene: entry.scene,
        camera: entry.camera,
        renderer: entry.renderer,
        config: entry.baseConfig,
        sharedCacheKey: key
      });
      this.entry = entry;
      this.registerUpdate(entry);
    } else {
      this.warnIfMismatch(this.entry, options);
    }
    this.entry.refCount += 1;
    return this.entry;
  }

  /**
   * 注册一个 layer，更新系统配置；首次注册时触发 init。
   *
   * @param layerId
   * @param layerConfig
   */
  async registerLayer(layerId, layerConfig = {}) {
    const { entry } = this;
    if (!entry) {
      throw new Error('[VegetationSystemManager] registerLayer failed: no system exists');
    }
    entry.layers.set(layerId, layerConfig);
    const merged = this.buildLayerObject(entry.layers);
    await entry.system.replaceLayers(merged);
    if (!entry.initPromise) {
      entry.initPromise = entry.system.init();
    }
    await entry.initPromise;
    return entry.system;
  }

  /**
   * 注销 layer；若无剩余 layer 且引用为 0，则释放系统。
   *
   * @param layerId
   */
  async unregisterLayer(layerId) {
    const { entry } = this;
    if (!entry) {
      return;
    }
    entry.layers.delete(layerId);
    const merged = this.buildLayerObject(entry.layers);
    await entry.system.replaceLayers(merged);
    if (entry.layers.size === 0 && entry.refCount <= 0) {
      this.disposeEntry(entry);
    }
  }

  /**
   * 释放系统引用；配合 unregisterLayer 使用。
   */
  releaseSystem() {
    const { entry } = this;
    if (!entry) {
      return;
    }
    entry.refCount -= 1;
    if (entry.refCount <= 0 && entry.layers.size === 0) {
      this.disposeEntry(entry);
    }
  }

  /**
   * 获取系统统计信息。
   */
  getStats() {
    const { entry } = this;
    if (!entry || !entry.system) {
      return null;
    }
    return entry.system.getStats();
  }

  buildLayerObject(layerMap) {
    const obj = {};
    layerMap.forEach((config, name) => {
      obj[name] = config;
    });
    return obj;
  }

  registerUpdate(entry) {
    if (entry.updateRegistered) {
      return;
    }
    const animationManager = entry.app?.animationManager;
    if (!animationManager) {
      console.warn('[VegetationSystemManager] animationManager not found on app.');
      return;
    }
    animationManager.regist(entry.animationKey, delta => {
      if (entry.system) {
        entry.system.update(delta);
      }
    });
    // eslint-disable-next-line no-param-reassign
    entry.updateRegistered = true;
  }

  unregisterUpdate(entry) {
    if (!entry.updateRegistered) {
      return;
    }
    const animationManager = entry.app?.animationManager;
    if (animationManager) {
      animationManager.unload(entry.animationKey);
    }
    entry.updateRegistered = false;
  }

  disposeEntry(entry) {
    this.unregisterUpdate(entry);
    entry.system?.dispose();
    this.entry = null;
  }

  /**
   * 提示 scene/camera/renderer 不匹配。
   *
   * @param entry
   * @param options
   */
  warnIfMismatch(entry, options) {
    if (options.scene && entry.scene !== options.scene) {
      console.warn(
        '[VegetationSystemManager] existing system bound to another scene; incoming scene ignored.'
      );
    }
    if (options.camera && entry.camera !== options.camera) {
      console.warn(
        '[VegetationSystemManager] existing system bound to another camera; incoming camera ignored.'
      );
    }
    if (options.renderer && entry.renderer !== options.renderer) {
      console.warn(
        '[VegetationSystemManager] existing system bound to another renderer; incoming renderer ignored.'
      );
    }
  }
}

export default VegetationSystemManager;
