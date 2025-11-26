import BaseProxy from './BaseProxy';
import { _sceneLoadingEvent } from '../../events';
import VegetationSystemManager from '../../utils/vegetationSystem/src/VegetationSystemManager';
import ConfigValidator from '../../utils/vegetationSystem/src/validation/ConfigValidator';

/**
 * 一个 Proxy 对应一个 layer，支持扁平配置结构。
 * Manager 只维护一个 VegetationSystem，按 layerId 动态增删层。
 */
class VegetationProxy extends BaseProxy {
  static type = 'Vegetation';

  constructor(app, params = {}) {
    super(app, params);
    this.isVegetation = true;

    // 提取 layer 配置(支持扁平和嵌套两种格式)
    this.layerConfig = this.extractLayerConfig(params);

    // 使用 id 或 name 作为 layerId
    this.layerId = params.id ?? params.name ?? 'default';

    // 保存植被类型(可选用于逻辑分类)
    this.vegetationType = params.vegetationType;

    this._pendingComplete = params.complete; // 初始化完成回调
    this._initPromise = null;
    this._pendingConfig = null;
    this._sceneLoadingHandler = null;

    this.system = null; // VegetationSystem 实例(由 Manager 托管)
    this.ensureNode(params);
  }

  /**
   * 提取并适配 layer 配置
   * 支持两种格式:
   * 1. 扁平格式: { presets, scatter, lod, impostor, ... }
   * 2. 嵌套格式: { systemConfig: { layers: { layerId: { presets, scatter, ... } } } }
   */
  extractLayerConfig(params) {
    // 优先使用新的扁平格式
    if (params.presets || params.scatter || params.lod || params.impostor) {
      return {
        presets: params.presets || [],
        scatter: params.scatter || { enabled: false },
        lod: params.lod || {},
        impostor: params.impostor || {},
        visibility: params.visibility || {}
      };
    }

    // 兼容旧的嵌套格式: systemConfig.layers.*
    if (params.systemConfig?.layers) {
      const layerKeys = Object.keys(params.systemConfig.layers);
      if (layerKeys.length > 0) {
        const firstLayerKey = layerKeys[0];
        return params.systemConfig.layers[firstLayerKey] || {};
      }
    }

    // 兼容其他格式
    return params.systemConfig ?? params.vegetationConfig ?? params.config ?? {};
  }

  deserialize(data) {
    this.ensureNode(data);
    this._pendingComplete = data?.complete ?? this._pendingComplete;
    super.deserialize(data);

    // 重新提取配置
    this.layerConfig = this.extractLayerConfig(data);
    this.vegetationType = data?.vegetationType ?? this.vegetationType;

    this.applySystemConfig();
  }

  get isReady() {
    return super.isReady && !!this.system && this.system.initialized;
  }

  applySystemConfig() {
    this._pendingConfig = this.layerConfig ?? {};

    // 场景初始化阶段，等加载完再初始化（对齐投影的时机）
    if (this.app?.sceneInitializing && this.app?.eventsManger) {
      // 先消费一次加载回调，避免阻塞场景loading进度
      this._flushPendingComplete();
      this._registerSceneLoading();
      return;
    }

    this.initializeSystem(this._pendingConfig);
  }

  initializeSystem(config) {
    this.disposeSystem();
    if (this.node?.markPending) {
      this.node.markPending();
    }

    // 验证配置
    try {
      ConfigValidator.validateLayerConfig(config, this.layerId);

      // 显示优化建议(如果有)
      const suggestions = ConfigValidator.getSuggestions(config);
      if (suggestions.length > 0) {
        console.info(`[VegetationProxy] Optimization suggestions for layer "${this.layerId}":`);
        suggestions.forEach(s => console.info(`  💡 ${s}`));
      }
    } catch (error) {
      console.error(`[VegetationProxy] Configuration validation failed for layer "${this.layerId}":`, error.message);
      // 继续执行但记录错误,允许系统尝试初始化
    }

    const { layerId } = this;
    const manager = VegetationSystemManager.getInstance(this.app);

    const entry = manager.getOrCreateSystem({
      app: this.app,
      scene: this.node,
      camera: this.app?.activeCamera,
      renderer: this.app?.renderer,
      baseConfig: {
        enableMetrics: true,
        useWorker: true
      }
    });
    this.system = entry.system;

    const layerCfg = { ...config };
    this._initPromise = manager
      .registerLayer(layerId, layerCfg)
      .then(() => {
        this._handleReady();
      })
      .catch(error => {
        console.error(
          '[VegetationProxy] Failed to initialize vegetation system via manager',
          error
        );
      });
  }

  _handleReady() {
    if (this.node?.markReady) {
      this.node.markReady();
    }
    this._flushPendingComplete();
  }

  disposeSystem() {
    this._removeSceneLoading();
    const manager = VegetationSystemManager.getInstance(this.app);
    manager.unregisterLayer(this.layerId);
    manager.releaseSystem();
    this.system = null;
    if (this.node?.markPending) {
      this.node.markPending();
    }
  }

  remove() {
    this.disposeSystem();
  }

  ensureNode(params = {}) {
    if (!this.node) {
      this.createNode({
        type: 'vegetation',
        name: params?.name || 'VegetationProxy',
        id: params?.id
      });
      if (this.node?.markPending) {
        this.node.markPending();
      }
    } else if (params?.name) {
      this.node.name = params.name;
    }
  }

  _registerSceneLoading() {
    this._removeSceneLoading();
    if (!this.app?.eventsManger) return;
    this._sceneLoadingHandler = ev => {
      if (!ev || ev.progress < 1) return;
      this._removeSceneLoading();
      const config = this._pendingConfig ?? this.layerConfig ?? {};
      this.initializeSystem(config);
    };
    this.app.eventsManger.addEventListener(_sceneLoadingEvent.type, this._sceneLoadingHandler);
  }

  _removeSceneLoading() {
    if (this._sceneLoadingHandler && this.app?.eventsManger) {
      this.app.eventsManger.removeEventListener(_sceneLoadingEvent.type, this._sceneLoadingHandler);
    }
    this._sceneLoadingHandler = null;
  }

  _flushPendingComplete() {
    if (typeof this._pendingComplete === 'function') {
      this._pendingComplete(this);
      this._pendingComplete = null;
    }
  }
}

export default VegetationProxy;
