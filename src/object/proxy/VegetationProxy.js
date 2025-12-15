import LayerProxy from './LayerProxy';
import { _sceneLoadingEvent } from '../../events';
import VegetationSystemManager from '../../utils/vegetationSystem/src/VegetationSystemManager';
import ConfigValidator from '../../utils/vegetationSystem/src/validation/ConfigValidator';
import VegetationInstanceProxy from './VegetationInstanceProxy';

/**
 * 植被图层代理 - 继承 LayerProxy 以支持对单棵树的独立控制
 * 一个 Proxy 对应一个 layer，支持扁平配置结构。
 * Manager 只维护一个 VegetationSystem，按 layerId 动态增删层。
 * 
 * ==================== 属性修改指南 ====================
 * 
 * 【可以动态修改的属性】（调用 updateLayerConfig，不触发 rebuild）
 * - vegetationType: 元数据，不影响渲染
 * - impostorDistance: LOD 切换距离
 * - hysteresis: LOD 切换滞后值
 * - visibility.*: 可见性相关配置
 * 
 * 【需要重新生成的属性】（调用 rebuildLayer，触发完整重建）
 * 
 * 1. 预设模型相关（影响模型加载和 impostor 生成）
 *    - presets: 植被模型列表
 * 
 * 2. 散布配置相关（影响实例位置、数量、旋转、缩放）
 *    - scatterEnabled: 是否启用散布
 *    - count: 实例数量
 *    - radius: 散布半径
 *    - minRadius: 最小散布半径
 *    - seed: 随机种子
 *    - scaleMin/scaleMax: 缩放范围
 *    - rotation: 旋转模式
 *    - distribution: 分布模式（disk/polygon/curve）
 *    - polygon: 多边形区域
 *    - curve: 曲线路径
 * 
 * 3. 表面贴合相关（影响实例的 Y 坐标和法线对齐）
 *    - surfaceEnabled: 是否启用表面贴合
 *    - surfaceDirection: 射线方向
 *    - surfaceOffset: 表面偏移
 *    - surfaceMaxDistance: 最大检测距离
 *    - surfaceTargets: 检测目标对象
 *    - surfaceAlignToNormal: 是否对齐法线
 * 
 * 4. Impostor 配置相关（影响 impostor 纹理生成）
 *    - spritesPerSide: 每边精灵数量
 *    - textureSize: 纹理尺寸
 *    - alphaClamp: Alpha 裁剪值
 *    - useHemiOctahedron: 是否使用半八面体
 *    - cameraFactor: 相机因子
 * 
 * ==================== 性能优化建议 ====================
 * 
 * 1. 批量修改配置时，使用 updateConfig() 方法一次性提交
 * 2. 实例代理采用懒加载模式，避免一次性创建大量代理对象
 * 3. 避免频繁修改需要 rebuild 的属性
 * 4. 使用 getInstanceByIndex() 而不是 getAllInstances() 来访问单个实例
 */
class VegetationLayerProxy extends LayerProxy {
  static type = 'Vegetation';

  constructor(app, params = {}) {
    super(app, params);
    this.isVegetation = true;
    this.isVegetationLayer = true;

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

    // 单棵树实例代理的 Map: instanceId -> VegetationInstanceProxy
    this.instanceProxies = new Map();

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
    const initStart = performance.now();
    console.log(`[VegetationProxy] 🚀 开始初始化植被系统 - 图层: "${this.layerId}"`);
    
    // 只清理当前图层，不调用 disposeSystem（避免影响其他图层）
    this._removeSceneLoading();
    this._clearInstanceProxies();
    
    if (this.node?.markPending) {
      this.node.markPending();
    }

    // 验证配置
    const validationStart = performance.now();
    try {
      ConfigValidator.validateLayerConfig(config, this.layerId);
      console.log(`[VegetationProxy]   ✓ 配置验证通过 (${(performance.now() - validationStart).toFixed(2)}ms)`);

      // 显示优化建议(如果有)
      const suggestions = ConfigValidator.getSuggestions(config);
      if (suggestions.length > 0) {
        console.info(`[VegetationProxy]   💡 优化建议:`);
        suggestions.forEach(s => console.info(`      ${s}`));
      }
    } catch (error) {
      console.error(
        `[VegetationProxy] ⚠️ 配置验证失败 (图层: "${this.layerId}"):`,
        error.message
      );
      // 继续执行但记录错误,允许系统尝试初始化
    }

    const { layerId } = this;
    const manager = VegetationSystemManager.getInstance(this.app);

    const systemStart = performance.now();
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
    console.log(`[VegetationProxy]   ✓ 获取/创建系统实例 (${(performance.now() - systemStart).toFixed(2)}ms)`);

    const layerCfg = { ...config };
    const registerStart = performance.now();
    console.log(`[VegetationProxy]   开始注册图层...`);
    
    this._initPromise = manager
      .registerLayer(layerId, layerCfg)
      .then(() => {
        console.log(`[VegetationProxy]   ✓ 图层注册完成 (${(performance.now() - registerStart).toFixed(2)}ms)`);
        const totalTime = performance.now() - initStart;
        console.log(`[VegetationProxy] 🎉 植被系统初始化完成！总耗时: ${totalTime.toFixed(2)}ms`);
        this._handleReady();
      })
      .catch(error => {
        console.error(
          '[VegetationProxy] ❌ 植被系统初始化失败',
          error
        );
      });
  }

  _handleReady() {
    if (this.node?.markReady) {
      this.node.markReady();
    }
    // 创建实例代理
    this._createInstanceProxies();
    this._flushPendingComplete();
  }

  /**
   * 为每个植被实例创建代理
   * 使用延迟/懒加载模式，不在初始化时创建所有代理
   * @private
   */
  _createInstanceProxies() {
    if (!this.system) {
      console.warn('[VegetationLayerProxy] _createInstanceProxies: system is null');
      return;
    }

    const layerState = this.system.layerStates?.get(this.layerId);
    if (!layerState) {
      console.warn(`[VegetationLayerProxy] Layer state not found for layerId: ${this.layerId}`);
      return;
    }

    // 清空旧的实例代理
    this._clearInstanceProxies();

    // 获取所有实例引用
    const { instanceReferences, scatterInstances } = layerState;
    if (!instanceReferences || instanceReferences.size === 0) {
      // 如果实例引用为空，检查是否还在生成中
      if (!layerState.spawnComplete) {
        // spawn 还未完成，等待 spawn 完成后再创建
        this._scheduleInstanceProxyCreation();
        return;
      }
      // spawn 完成但没有实例（可能配置问题），正常返回
      console.info(
        `[VegetationLayerProxy] No instances for layer "${this.layerId}" (scatterInstances: ${scatterInstances?.length || 0})`
      );
      return;
    }

    // 保存引用数据，使用懒加载模式
    // 不立即创建所有代理，而是在需要时按需创建
    this._instanceReferences = instanceReferences;
    this._scatterInstances = scatterInstances;
    this._totalInstanceCount = instanceReferences.size;

    console.info(
      `[VegetationLayerProxy] Registered ${this._totalInstanceCount} instances for layer "${this.layerId}" (lazy loading enabled)`
    );
  }

  /**
   * 创建单个实例代理
   * @private
   */
  _createSingleInstanceProxy(instanceId, reference, scatterInstances) {
    const proxyId = `${this.layerId}_instance_${instanceId}`;
    
    // 避免重复创建
    if (this.instanceProxies.has(proxyId)) return;

    // 使用索引查找散布数据（比 find 更快）
    // scatterInstances 通常是按顺序排列的
    let scatterData = null;
    if (scatterInstances) {
      // 先尝试直接索引访问（如果 id 就是索引）
      if (scatterInstances[instanceId]?.id === instanceId) {
        scatterData = scatterInstances[instanceId];
      } else {
        // 回退到查找
        scatterData = scatterInstances.find(inst => inst.id === instanceId);
      }
    }

    const instanceProxy = new VegetationInstanceProxy(this.app, {
      id: proxyId,
      name: `VegetationInstance_${instanceId}`,
      layerProxy: this,
      preset: reference.preset,
      reference,
      instanceIndex: instanceId,
      position: scatterData?.position,
      quaternion: scatterData?.rotation,
      scale: scatterData?.scale
    });

    // 直接添加到 Map，不调用 _registerInstanceProxy 以减少开销
    this.instanceProxies.set(proxyId, instanceProxy);
  }

  /**
   * 延迟创建实例代理（等待 spawn 完成）
   * @private
   */
  _scheduleInstanceProxyCreation() {
    if (this._instanceCreationScheduled) return;
    this._instanceCreationScheduled = true;

    const checkAndCreate = () => {
      const layerState = this.system?.layerStates?.get(this.layerId);
      if (!layerState) {
        this._instanceCreationScheduled = false;
        return;
      }

      if (layerState.spawnComplete) {
        this._instanceCreationScheduled = false;
        this._createInstanceProxies();
      } else {
        // 继续等待
        requestAnimationFrame(checkAndCreate);
      }
    };

    requestAnimationFrame(checkAndCreate);
  }

  disposeSystem() {
    this._removeSceneLoading();
    if (this.layerId) {
      const manager = VegetationSystemManager.getInstance(this.app);
      manager.unregisterLayer(this.layerId);
      manager.releaseSystem();
    }
    this.system = null;
    if (this.node?.markPending) {
      this.node.markPending();
    }
  }

  ensureNode(params = {}) {
    if (!this.node) {
      this.createNode({
        type: 'vegetation',
        name: params?.name || 'VegetationLayerProxy',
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
  // 这些属性只是元数据，不影响渲染，可以随时修改

  get vegetationType() {
    return this._vegetationType;
  }

  set vegetationType(value) {
    this._vegetationType = value;
  }

  // ==================== Getter/Setter - 预设模型（需要重新生成）====================
  // 修改这些属性需要 rebuild，因为需要重新加载模型、生成 impostor 等

  get presets() {
    return this.layerConfig.presets || [];
  }

  set presets(value) {
    if (!this.layerConfig) this.layerConfig = {};
    this.layerConfig.presets = Array.isArray(value) ? value : [];
    this.rebuildLayer();
  }

  // ==================== Getter/Setter - 散布配置（需要重新生成）====================
  // 修改这些属性需要 rebuild，因为需要重新计算实例位置、数量等
  // 影响：实例数量、位置、旋转、缩放的重新生成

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
  // 修改这些属性需要 rebuild，因为需要重新进行射线检测和位置调整
  // 影响：实例的 Y 坐标、法线对齐等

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
  // 这些属性可以动态修改，不需要 rebuild
  // 只影响运行时的 LOD 切换逻辑，不影响几何体或纹理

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
  // 修改这些属性需要 rebuild，因为需要重新生成 impostor 纹理
  // 影响：impostor 纹理的分辨率、质量、渲染方式等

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

    // 清空旧的实例代理
    this._clearInstanceProxies();

    const manager = VegetationSystemManager.getInstance(this.app);

    try {
      await manager.registerLayer(this.layerId, this.layerConfig);
      // 重建完成后重新创建实例代理
      this._scheduleInstanceProxyCreation();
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

  // ==================== 实例管理方法 ====================

  /**
   * 通过实例 ID 获取单棵树的代理（懒加载）
   * @param {string} instanceId - 实例 ID（格式：layerId_instance_索引）
   * @returns {VegetationInstanceProxy|undefined}
   */
  getInstance(instanceId) {
    // 先检查缓存
    let proxy = this.instanceProxies.get(instanceId);
    if (proxy) return proxy;

    // 懒加载：从 instanceId 提取索引并创建代理
    const match = instanceId.match(/_instance_(\d+)$/);
    if (match) {
      const index = parseInt(match[1], 10);
      return this._lazyCreateInstanceProxy(index);
    }
    return undefined;
  }

  /**
   * 通过索引获取单棵树的代理（懒加载）
   * @param {number} index - 实例索引（0, 1, 2, ...）
   * @returns {VegetationInstanceProxy|undefined}
   */
  getInstanceByIndex(index) {
    const proxyId = `${this.layerId}_instance_${index}`;
    // 先检查缓存
    let proxy = this.instanceProxies.get(proxyId);
    if (proxy) return proxy;

    // 懒加载创建
    return this._lazyCreateInstanceProxy(index);
  }

  /**
   * 懒加载创建单个实例代理
   * @private
   */
  _lazyCreateInstanceProxy(index) {
    if (!this._instanceReferences) return undefined;

    const reference = this._instanceReferences.get(index);
    if (!reference) return undefined;

    // 创建代理
    this._createSingleInstanceProxy(index, reference, this._scatterInstances);
    const proxyId = `${this.layerId}_instance_${index}`;
    return this.instanceProxies.get(proxyId);
  }

  /**
   * 获取所有实例代理（会触发全部懒加载，谨慎使用）
   * @param {boolean} forceCreate - 是否强制创建所有代理，默认 false
   * @returns {Map<string, VegetationInstanceProxy>}
   */
  getAllInstances(forceCreate = false) {
    if (forceCreate && this._instanceReferences) {
      // 批量创建所有代理（分批异步创建以避免卡顿）
      this._batchCreateAllProxies();
    }
    return this.instanceProxies;
  }

  /**
   * 遍历所有实例（懒加载模式，按需创建）
   * @param {Function} callback - 回调函数 (instanceProxy, instanceId) => void
   * @param {object} options - 选项
   * @param {boolean} options.lazy - 是否使用懒加载模式，默认 true
   */
  forEachInstance(callback, options = { lazy: true }) {
    if (options.lazy && this._instanceReferences) {
      // 懒加载模式：遍历引用，按需创建代理
      this._instanceReferences.forEach((reference, index) => {
        const proxy = this.getInstanceByIndex(index);
        if (proxy) {
          const proxyId = `${this.layerId}_instance_${index}`;
          callback(proxy, proxyId);
        }
      });
    } else {
      // 直接遍历已创建的代理
      this.instanceProxies.forEach(callback);
    }
  }

  /**
   * 获取实例数量（不触发懒加载）
   * @returns {number}
   */
  getInstanceCount() {
    // 返回总实例数，而不是已创建的代理数
    return this._totalInstanceCount || this.instanceProxies.size;
  }

  /**
   * 获取已创建的代理数量
   * @returns {number}
   */
  getCreatedProxyCount() {
    return this.instanceProxies.size;
  }

  /**
   * 批量异步创建所有代理（分批处理避免卡顿）
   * @private
   */
  async _batchCreateAllProxies() {
    if (!this._instanceReferences || this._batchCreating) return;
    this._batchCreating = true;

    const BATCH_SIZE = 100; // 每批创建的数量
    const BATCH_DELAY = 0; // 批次间延迟（ms），0 表示使用 requestIdleCallback

    const entries = Array.from(this._instanceReferences.entries());
    let processed = 0;

    const processBatch = () => {
      const end = Math.min(processed + BATCH_SIZE, entries.length);
      
      for (let i = processed; i < end; i++) {
        const [index, reference] = entries[i];
        const proxyId = `${this.layerId}_instance_${index}`;
        if (!this.instanceProxies.has(proxyId)) {
          this._createSingleInstanceProxy(index, reference, this._scatterInstances);
        }
      }
      
      processed = end;

      if (processed < entries.length) {
        // 继续下一批
        if (typeof requestIdleCallback !== 'undefined') {
          requestIdleCallback(processBatch);
        } else {
          setTimeout(processBatch, BATCH_DELAY);
        }
      } else {
        this._batchCreating = false;
        console.info(`[VegetationLayerProxy] Batch creation complete: ${this.instanceProxies.size} proxies`);
      }
    };

    // 开始批量创建
    if (typeof requestIdleCallback !== 'undefined') {
      requestIdleCallback(processBatch);
    } else {
      setTimeout(processBatch, 0);
    }
  }

  /**
   * 注册实例代理（由 VegetationSystem 回调调用）
   * 注意：为了性能，不再自动将实例加入 children
   * 如果需要将实例加入场景图，请显式调用 addInstanceToChildren()
   * @param {string} instanceId
   * @param {VegetationInstanceProxy} instanceProxy
   */
  _registerInstanceProxy(instanceId, instanceProxy) {
    this.instanceProxies.set(instanceId, instanceProxy);
    // 性能优化：不再自动将每个实例加入 children
    // 植被实例通过 InstancedMesh 渲染，不需要加入场景图
  }

  /**
   * 将指定实例加入 children（如果需要场景图访问）
   * @param {string} instanceId
   */
  addInstanceToChildren(instanceId) {
    const proxy = this.instanceProxies.get(instanceId);
    if (proxy && !this.children.includes(proxy)) {
      this.add(proxy);
    }
  }

  /**
   * 注销实例代理
   * @param {string} instanceId
   */
  _unregisterInstanceProxy(instanceId) {
    const proxy = this.instanceProxies.get(instanceId);
    if (proxy) {
      this.instanceProxies.delete(instanceId);
      // 从 children 中移除
      const index = this.children.indexOf(proxy);
      if (index !== -1) {
        this.children.splice(index, 1);
      }
    }
  }

  /**
   * 清空所有实例代理
   */
  _clearInstanceProxies() {
    this.instanceProxies.forEach((proxy, id) => {
      this._unregisterInstanceProxy(id);
    });
    this.instanceProxies.clear();
    // 清空懒加载引用
    this._instanceReferences = null;
    this._scatterInstances = null;
    this._totalInstanceCount = 0;
    this._batchCreating = false;
  }

  // ==================== 覆盖 LayerProxy 方法 ====================

  /**
   * 覆盖 visible setter，同步到所有实例
   */
  set visible(value) {
    super.visible = value;
    // 同步到植被系统的可见性（如果需要）
    // 实例的可见性由父类 LayerProxy 的 visible setter 自动传递给 children
  }

  get visible() {
    return super.visible;
  }

  /**
   * 覆盖 remove 方法，清理实例
   */
  remove() {
    this._clearInstanceProxies();
    this.disposeSystem();
  }

  /**
   * 覆盖 removeFromParent
   */
  removeFromParent() {
    this._clearInstanceProxies();
    this.disposeSystem();
    super.removeFromParent();
  }

  // ==================== 辅助方法 ====================

  _ensureScatter() {
    if (!this.layerConfig) this.layerConfig = {};
    if (!this.layerConfig.scatter) this.layerConfig.scatter = {};
  }

  /**
   * 检查配置变更是否需要 rebuild
   * @param {object} changes - 配置变更对象
   * @returns {boolean} - true 表示需要 rebuild，false 表示可以动态更新
   */
  static requiresRebuild(changes) {
    // 可以动态修改的属性（不需要 rebuild）
    const dynamicProps = new Set([
      'impostorDistance',
      'hysteresis',
      'visibility'
    ]);

    // 检查是否有需要 rebuild 的属性
    for (const key of Object.keys(changes)) {
      if (!dynamicProps.has(key)) {
        return true;
      }
    }
    return false;
  }

  /**
   * 智能更新配置（自动判断是否需要 rebuild）
   * @param {object} changes - 配置变更对象
   */
  async smartUpdate(changes) {
    const needsRebuild = VegetationLayerProxy.requiresRebuild(changes);
    await this.updateConfig(changes, needsRebuild);
  }
}

// 兼容旧的导出名称
export { VegetationLayerProxy as default, VegetationLayerProxy };
// 保留旧名称别名
export const VegetationProxy = VegetationLayerProxy;
