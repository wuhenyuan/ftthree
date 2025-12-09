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
      const config = {};
      
      // 只有当 presets 存在且不为 null 时才设置
      if (params.presets && Array.isArray(params.presets) && params.presets.length > 0) {
        config.presets = params.presets;
      }
      // 如果 presets 为 null 或空数组，完全不设置，让系统使用默认值
      
      config.scatter = params.scatter || { enabled: false };
      config.lod = params.lod || {};
      config.impostor = params.impostor || {};
      config.visibility = params.visibility || {};
      
      return config;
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
      // 注意：不在这里调用 _flushPendingComplete()，等系统初始化完成后再调用
      // 这样可以确保回调接收到完整初始化的 proxy 实例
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
      try {
        this._pendingComplete(this);
      } catch (error) {
        console.error('[VegetationProxy] Error in complete callback:', error);
      } finally {
        this._pendingComplete = null;
      }
    }
  }

  // ==================== Getter/Setter - 基础属性 ====================

  get vegetationType() {
    return this._vegetationType;
  }

  set vegetationType(value) {
    this._vegetationType = value;
  }

  // ==================== Getter/Setter - 预设模型（需要重新生成）====================

  get presets() {
    return this.layerConfig.presets || [];
  }

  set presets(value) {
    if (!this.layerConfig) this.layerConfig = {};
    this.layerConfig.presets = Array.isArray(value) ? value : [];
    this.rebuildLayer();
  }

  // ==================== Getter/Setter - 散布配置（需要重新生成）====================

  get scatterEnabled() {
    return this.layerConfig.scatter?.enabled ?? true;
  }

  set scatterEnabled(value) {
    this._ensureScatter();
    this.layerConfig.scatter.enabled = Boolean(value);
    this.rebuildLayer();
  }

  get count() {
    return this.layerConfig.scatter?.count ?? 5000;
  }

  set count(value) {
    this._ensureScatter();
    this.layerConfig.scatter.count = Number(value);
    this.rebuildLayer();
  }

  get radius() {
    return this.layerConfig.scatter?.radius ?? 10000;
  }

  set radius(value) {
    this._ensureScatter();
    this.layerConfig.scatter.radius = Number(value);
    this.rebuildLayer();
  }

  get minRadius() {
    return this.layerConfig.scatter?.minRadius ?? 50;
  }

  set minRadius(value) {
    this._ensureScatter();
    this.layerConfig.scatter.minRadius = Number(value);
    this.rebuildLayer();
  }

  get seed() {
    return this.layerConfig.scatter?.seed;
  }

  set seed(value) {
    this._ensureScatter();
    this.layerConfig.scatter.seed = value !== undefined ? Number(value) : undefined;
    this.rebuildLayer();
  }

  get scaleMin() {
    return this.layerConfig.scatter?.scale?.min ?? 0.85;
  }

  set scaleMin(value) {
    this._ensureScatter();
    if (!this.layerConfig.scatter.scale) this.layerConfig.scatter.scale = {};
    this.layerConfig.scatter.scale.min = Number(value);
    this.rebuildLayer();
  }

  get scaleMax() {
    return this.layerConfig.scatter?.scale?.max ?? 1.25;
  }

  set scaleMax(value) {
    this._ensureScatter();
    if (!this.layerConfig.scatter.scale) this.layerConfig.scatter.scale = {};
    this.layerConfig.scatter.scale.max = Number(value);
    this.rebuildLayer();
  }

  get rotation() {
    return this.layerConfig.scatter?.rotation ?? 'randomY';
  }

  set rotation(value) {
    this._ensureScatter();
    this.layerConfig.scatter.rotation = value;
    this.rebuildLayer();
  }

  get distribution() {
    return this.layerConfig.scatter?.distribution ?? 'disk';
  }

  set distribution(value) {
    this._ensureScatter();
    this.layerConfig.scatter.distribution = value;
    this.rebuildLayer();
  }

  get polygon() {
    return this.layerConfig.scatter?.polygon;
  }

  set polygon(value) {
    this._ensureScatter();
    this.layerConfig.scatter.polygon = value;
    this.rebuildLayer();
  }

  get curve() {
    return this.layerConfig.scatter?.curve;
  }

  set curve(value) {
    this._ensureScatter();
    this.layerConfig.scatter.curve = value;
    this.rebuildLayer();
  }

  // ==================== Getter/Setter - 表面贴合（需要重新生成）====================

  get surfaceEnabled() {
    return this.layerConfig.scatter?.surface?.enabled ?? false;
  }

  set surfaceEnabled(value) {
    this._ensureScatter();
    if (!this.layerConfig.scatter.surface) this.layerConfig.scatter.surface = {};
    this.layerConfig.scatter.surface.enabled = Boolean(value);
    this.rebuildLayer();
  }

  get surfaceDirection() {
    return this.layerConfig.scatter?.surface?.direction ?? 'down';
  }

  set surfaceDirection(value) {
    this._ensureScatter();
    if (!this.layerConfig.scatter.surface) this.layerConfig.scatter.surface = {};
    this.layerConfig.scatter.surface.direction = value;
    this.rebuildLayer();
  }

  get surfaceOffset() {
    return this.layerConfig.scatter?.surface?.offset ?? 0;
  }

  set surfaceOffset(value) {
    this._ensureScatter();
    if (!this.layerConfig.scatter.surface) this.layerConfig.scatter.surface = {};
    this.layerConfig.scatter.surface.offset = Number(value);
    this.rebuildLayer();
  }

  get surfaceMaxDistance() {
    return this.layerConfig.scatter?.surface?.maxDistance ?? 5000;
  }

  set surfaceMaxDistance(value) {
    this._ensureScatter();
    if (!this.layerConfig.scatter.surface) this.layerConfig.scatter.surface = {};
    this.layerConfig.scatter.surface.maxDistance = Number(value);
    this.rebuildLayer();
  }

  get surfaceTargets() {
    return this.layerConfig.scatter?.surface?.targets;
  }

  set surfaceTargets(value) {
    this._ensureScatter();
    if (!this.layerConfig.scatter.surface) this.layerConfig.scatter.surface = {};
    this.layerConfig.scatter.surface.targets = Array.isArray(value) ? value : undefined;
    this.rebuildLayer();
  }

  get surfaceAlignToNormal() {
    return this.layerConfig.scatter?.surface?.alignToNormal ?? false;
  }

  set surfaceAlignToNormal(value) {
    this._ensureScatter();
    if (!this.layerConfig.scatter.surface) this.layerConfig.scatter.surface = {};
    this.layerConfig.scatter.surface.alignToNormal = Boolean(value);
    this.rebuildLayer();
  }

  // ==================== Getter/Setter - LOD 配置（可以实时修改）====================

  get impostorDistance() {
    return this.layerConfig.lod?.impostorDistance ?? 0;
  }

  set impostorDistance(value) {
    if (!this.layerConfig.lod) this.layerConfig.lod = {};
    this.layerConfig.lod.impostorDistance = Number(value);
    this.updateLayerConfig({ lod: this.layerConfig.lod });
  }

  get hysteresis() {
    return this.layerConfig.lod?.hysteresis ?? 30;
  }

  set hysteresis(value) {
    if (!this.layerConfig.lod) this.layerConfig.lod = {};
    this.layerConfig.lod.hysteresis = Number(value);
    this.updateLayerConfig({ lod: this.layerConfig.lod });
  }

  // ==================== Getter/Setter - Impostor 配置（需要重新生成）====================

  get spritesPerSide() {
    return this.layerConfig.impostor?.spritesPerSide ?? 24;
  }

  set spritesPerSide(value) {
    if (!this.layerConfig.impostor) this.layerConfig.impostor = {};
    this.layerConfig.impostor.spritesPerSide = Number(value);
    this.rebuildLayer();
  }

  get textureSize() {
    return this.layerConfig.impostor?.textureSize ?? 2048;
  }

  set textureSize(value) {
    if (!this.layerConfig.impostor) this.layerConfig.impostor = {};
    this.layerConfig.impostor.textureSize = Number(value);
    this.rebuildLayer();
  }

  get alphaClamp() {
    return this.layerConfig.impostor?.alphaClamp ?? 0.12;
  }

  set alphaClamp(value) {
    if (!this.layerConfig.impostor) this.layerConfig.impostor = {};
    this.layerConfig.impostor.alphaClamp = Number(value);
    this.rebuildLayer();
  }

  get useHemiOctahedron() {
    return this.layerConfig.impostor?.useHemiOctahedron ?? true;
  }

  set useHemiOctahedron(value) {
    if (!this.layerConfig.impostor) this.layerConfig.impostor = {};
    this.layerConfig.impostor.useHemiOctahedron = Boolean(value);
    this.rebuildLayer();
  }

  get cameraFactor() {
    return this.layerConfig.impostor?.cameraFactor;
  }

  set cameraFactor(value) {
    if (!this.layerConfig.impostor) this.layerConfig.impostor = {};
    this.layerConfig.impostor.cameraFactor = value !== undefined ? Number(value) : undefined;
    this.rebuildLayer();
  }

  // ==================== 核心更新方法 ====================

  /**
   * 更新 layer 配置（实时修改，不重新生成）
   * 用于可以实时生效的参数，如 LOD、可见性等
   */
  async updateLayerConfig(partialConfig) {
    if (!this.system) {
      console.warn('[VegetationProxy] System not initialized, config update skipped');
      return;
    }

    Object.assign(this.layerConfig, partialConfig);
    const manager = VegetationSystemManager.getInstance(this.app);
    
    try {
      await manager.registerLayer(this.layerId, this.layerConfig);
    } catch (error) {
      console.error('[VegetationProxy] Failed to update layer config:', error);
    }
  }

  /**
   * 重新生成 layer（需要重新生成实例）
   * 用于需要重新散布的参数，如 count、presets、distribution 等
   */
  async rebuildLayer() {
    if (!this.system) {
      console.warn('[VegetationProxy] System not initialized, rebuild skipped');
      return;
    }

    const manager = VegetationSystemManager.getInstance(this.app);
    
    try {
      await manager.registerLayer(this.layerId, this.layerConfig);
      console.info(`[VegetationProxy] Layer "${this.layerId}" rebuilt successfully`);
    } catch (error) {
      console.error('[VegetationProxy] Failed to rebuild layer:', error);
    }
  }

  /**
   * 批量更新配置（减少重新生成次数）
   * @param {object} config - 配置对象
   * @param {boolean} rebuild - 是否重新生成，默认 true
   */
  async updateConfig(config, rebuild = true) {
    if (!this.system) {
      console.warn('[VegetationProxy] System not initialized, config update skipped');
      return;
    }

    // 合并配置
    if (config.presets !== undefined) this.layerConfig.presets = config.presets;
    if (config.scatter !== undefined) {
      this._ensureScatter();
      Object.assign(this.layerConfig.scatter, config.scatter);
    }
    if (config.lod !== undefined) {
      if (!this.layerConfig.lod) this.layerConfig.lod = {};
      Object.assign(this.layerConfig.lod, config.lod);
    }
    if (config.impostor !== undefined) {
      if (!this.layerConfig.impostor) this.layerConfig.impostor = {};
      Object.assign(this.layerConfig.impostor, config.impostor);
    }
    if (config.visibility !== undefined) {
      if (!this.layerConfig.visibility) this.layerConfig.visibility = {};
      Object.assign(this.layerConfig.visibility, config.visibility);
    }

    // 更新或重新生成
    if (rebuild) {
      await this.rebuildLayer();
    } else {
      await this.updateLayerConfig(this.layerConfig);
    }
  }

  /**
   * 获取完整的 layer 配置
   */
  getConfig() {
    return { ...this.layerConfig };
  }

  /**
   * 获取统计信息
   */
  getStats() {
    const manager = VegetationSystemManager.getInstance(this.app);
    const stats = manager.getStats();
    return stats?.layers?.[this.layerId] || null;
  }

  // ==================== 辅助方法 ====================

  _ensureScatter() {
    if (!this.layerConfig) this.layerConfig = {};
    if (!this.layerConfig.scatter) this.layerConfig.scatter = {};
  }
}

export default VegetationProxy;
