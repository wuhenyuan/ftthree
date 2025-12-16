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
 * ==================== 惰性配置模式 ====================
 * 
 * 所有 setter 只修改内存中的配置值，不会立即触发系统更新。
 * 需要调用 apply() 方法来应用所有修改。
 * 
 * 【属性分类】
 * 
 * 🔴 需要重建 (rebuild) - 修改后需要重新生成实例
 *    - presets: 预设模型
 *    - scatter.*: 散布配置（count, radius, distribution 等）
 *    - surface.*: 表面贴合配置
 *    - impostor.*: Impostor 纹理配置
 * 
 * 🟡 轻量更新 (update) - 可以动态修改，不需要重建
 *    - lod.*: LOD 配置
 *    - visibility.*: 可见性配置
 *    - wind.*: 风效配置
 *    - material.*: 材质覆盖
 *    - performance.*: 性能配置
 * 
 * 🟢 即时生效 (immediate) - 修改后立即生效，无需 apply
 *    - debug.*: 调试选项
 *    - vegetationType: 元数据
 * 
 * ==================== 使用示例 ====================
 * 
 * // 修改多个属性
 * proxy.count = 8000;
 * proxy.radius = 15000;
 * proxy.impostorDistance = 800;
 * 
 * // 检查是否有未应用的修改
 * console.log(proxy.isDirty); // true
 * console.log(proxy.getDirtySummary());
 * 
 * // 应用所有修改
 * await proxy.apply();
 * 
 * // 或者放弃修改
 * proxy.revert();
 */
class VegetationLayerProxy extends LayerProxy {
  static type = 'Vegetation';

  // ==================== 属性分类定义 ====================
  
  /** 需要 rebuild 的属性 */
  static REBUILD_PROPS = new Set([
    // 预设模型
    'presets',
    // 散布配置
    'scatterEnabled', 'count', 'radius', 'minRadius', 'seed',
    'scaleMin', 'scaleMax', 'scaleMode', 'scaleCurve',
    'rotation', 'distribution', 'polygon', 'curve',
    // 表面贴合
    'surfaceEnabled', 'surfaceDirection', 'surfaceOffset', 
    'surfaceMaxDistance', 'surfaceTargets', 'surfaceAlignToNormal',
    'surfaceMaxTilt', 'surfaceSmoothNormal', 'surfaceTargetMode', 'surfaceLayers',
    // Impostor
    'textureSize', 'spritesPerSide', 'useHemiOctahedron',
    'impostorNormalMap', 'impostorDither'
  ]);

  /** 需要 update 的属性 */
  static UPDATE_PROPS = new Set([
    // LOD
    'impostorDistance', 'hysteresis', 'lod0Distance', 'lod1Distance', 'lod2Distance',
    'cullDistance', 'transitionMode', 'transitionDuration', 'screenSizeLod',
    // 可见性
    'frustumCulling', 'cullMargin', 'occlusionCulling', 'occlusionDelay',
    'fadeEnabled', 'fadeStart', 'fadeEnd', 'fadeCurve',
    'densityFalloff', 'densityFalloffStart', 'densityMin',
    // 风效
    'windEnabled', 'windStrength', 'windDirection', 'windSpeed',
    'trunkSway', 'branchSway', 'swayFrequency', 'turbulence',
    'animationMode', 'animationWeightChannel',
    // 材质
    'colorVariation', 'hueShift', 'saturation', 'brightnessVariation',
    'seasonEnabled', 'season', 'seasonTransition', 'autumnColor', 'winterLeafLoss',
    'alphaMode', 'alphaThreshold', 'doubleSided', 'receiveShadow', 'castShadow',
    'aoStrength', 'subsurface', 'wetness', 'snowCoverage',
    // 性能
    'gpuInstancing', 'batchSize', 'dynamicBatching', 'mergeStatic',
    'useWorker', 'workerCount', 'taskQueueSize',
    'updateMode', 'updateInterval', 'frustumUpdateInterval', 'lodUpdateInterval',
    'textureCompression', 'geometrySharing', 'lazyProxy', 'cacheImpostor', 'maxCacheSize',
    // Impostor 渲染参数（可动态修改）
    'alphaClamp', 'cameraFactor', 'impostorShadowMode', 'impostorDepthWrite', 'impostorDoubleSided'
  ]);

  /** 即时生效的属性 */
  static IMMEDIATE_PROPS = new Set([
    'vegetationType', 'layerName',
    // 调试
    'showBounds', 'showLodColors', 'showScatterArea', 'showRays', 'showNormals', 'showWindDirection',
    'showStats', 'statsPosition', 'logLevel', 'performanceLog'
  ]);

  constructor(app, params = {}) {
    super(app, params);
    this.isVegetation = true;
    this.isVegetationLayer = true;

    // 提取 layer 配置(支持扁平和嵌套两种格式)
    this.layerConfig = this._createDefaultConfig();
    this._mergeConfig(this.extractLayerConfig(params));

    // 使用 id 或 name 作为 layerId
    this.layerId = params.id ?? params.name ?? 'default';

    // 保存植被类型(可选用于逻辑分类)
    this._vegetationType = params.vegetationType;

    this._pendingComplete = params.complete;
    this._initPromise = null;
    this._pendingConfig = null;
    this._sceneLoadingHandler = null;

    this.system = null;
    this.instanceProxies = new Map();

    // ==================== 惰性配置模式 ====================
    this._dirtyFlags = {
      needsRebuild: false,
      needsUpdate: false,
      changedProps: new Set()
    };
    this._lastAppliedConfig = null;

    this.ensureNode(params);
  }

  /**
   * 创建默认配置
   * @private
   */
  _createDefaultConfig() {
    return {
      // 预设模型
      presets: [],
      
      // 散布配置
      scatter: {
        enabled: true,
        count: 5000,
        radius: 10000,
        minRadius: 50,
        seed: undefined,
        scale: {
          min: 0.85,
          max: 1.25,
          mode: 'uniform',  // uniform/random/noise
          curve: 'linear'   // linear/easeIn/easeOut/bell
        },
        rotation: 'randomY',  // none/randomY/random/faceCenter/faceOutward/alongCurve
        distribution: 'disk', // disk/polygon/curve/grid/poisson
        polygon: null,
        curve: null,
        // 表面贴合
        surface: {
          enabled: false,
          direction: 'down',  // down/up/both
          offset: 0,
          maxDistance: 5000,
          targets: null,
          alignToNormal: false,
          maxTilt: 45,
          smoothNormal: false,
          targetMode: 'all',  // all/include/exclude
          layers: ['Default', 'Terrain']
        }
      },

      // LOD 配置
      lod: {
        lod0Distance: 100,
        lod1Distance: 300,
        lod2Distance: 800,
        impostorDistance: 2000,
        cullDistance: 5000,
        hysteresis: 30,
        transitionMode: 'fade',  // instant/fade/morph
        transitionDuration: 0.3,
        screenSizeLod: false
      },

      // Impostor 配置
      impostor: {
        textureSize: 2048,
        spritesPerSide: 24,
        useHemiOctahedron: true,
        alphaClamp: 0.12,
        cameraFactor: 1.0,
        shadowMode: 'receive',  // none/cast/receive/both
        dither: true,
        normalMap: true,
        depthWrite: false,
        doubleSided: true
      },

      // 可见性与剔除
      visibility: {
        frustumCulling: true,
        cullMargin: 1.1,
        occlusionCulling: false,
        occlusionDelay: 2,
        fade: {
          enabled: true,
          start: 4000,
          end: 5000,
          curve: 'linear'
        },
        densityFalloff: {
          enabled: false,
          start: 2000,
          min: 0.3
        }
      },

      // 风效配置
      wind: {
        enabled: true,
        strength: 1.0,
        direction: 45,
        speed: 5.0,
        trunkSway: 0.3,
        branchSway: 0.8,
        frequency: 1.2,
        turbulence: 0.5,
        animationMode: 'vertex',  // none/vertex/bone/shader
        weightChannel: 'vertexColor'  // vertexColor/uv2/custom
      },

      // 材质覆盖
      material: {
        colorVariation: {
          enabled: true,
          hueShift: 0,
          saturation: 1.0,
          brightnessRange: 0.1
        },
        season: {
          enabled: false,
          current: 'summer',  // spring/summer/autumn/winter
          transitionSpeed: 1.0,
          autumnColor: '#FF8C00',
          winterLeafLoss: 0.8
        },
        alphaMode: 'alphaTest',  // opaque/alphaTest/alphaBlend
        alphaThreshold: 0.5,
        doubleSided: true,
        receiveShadow: true,
        castShadow: true,
        aoStrength: 0.5,
        subsurface: 0.3,
        wetness: 0,
        snowCoverage: 0
      },

      // 性能配置
      performance: {
        gpuInstancing: true,
        batchSize: 1000,
        dynamicBatching: true,
        mergeStatic: false,
        worker: {
          enabled: true,
          count: 4,
          taskQueueSize: 100
        },
        update: {
          mode: 'everyFrame',  // everyFrame/interval/onDemand
          interval: 100,
          frustumInterval: 100,
          lodInterval: 500
        },
        memory: {
          textureCompression: true,
          geometrySharing: true,
          lazyProxy: true,
          cacheImpostor: true,
          maxCacheSize: 50
        }
      },

      // 调试配置
      debug: {
        showBounds: false,
        showLodColors: false,
        showScatterArea: false,
        showRays: false,
        showNormals: false,
        showWindDirection: false,
        showStats: false,
        statsPosition: 'topRight',
        logLevel: 'warn',  // none/error/warn/info/debug/verbose
        performanceLog: false
      }
    };
  }

  /**
   * 深度合并配置
   * @private
   */
  _mergeConfig(source, target = this.layerConfig) {
    if (!source) return;
    
    for (const key of Object.keys(source)) {
      if (source[key] !== null && typeof source[key] === 'object' && !Array.isArray(source[key])) {
        if (!target[key]) target[key] = {};
        this._mergeConfig(source[key], target[key]);
      } else {
        target[key] = source[key];
      }
    }
  }

  /**
   * 提取并适配 layer 配置
   */
  extractLayerConfig(params) {
    if (params.presets || params.scatter || params.lod || params.impostor) {
      return {
        presets: params.presets,
        scatter: params.scatter,
        lod: params.lod,
        impostor: params.impostor,
        visibility: params.visibility,
        wind: params.wind,
        material: params.material,
        performance: params.performance,
        debug: params.debug
      };
    }

    if (params.systemConfig?.layers) {
      const layerKeys = Object.keys(params.systemConfig.layers);
      if (layerKeys.length > 0) {
        return params.systemConfig.layers[layerKeys[0]] || {};
      }
    }

    return params.systemConfig ?? params.vegetationConfig ?? params.config ?? {};
  }

  // ==================== 惰性配置核心方法 ====================

  /**
   * 标记配置已修改
   * @private
   */
  _markDirty(propName, requiresRebuild = true) {
    this._dirtyFlags.changedProps.add(propName);
    if (requiresRebuild) {
      this._dirtyFlags.needsRebuild = true;
    } else {
      this._dirtyFlags.needsUpdate = true;
    }
  }

  /**
   * 检查是否有未应用的修改
   */
  get isDirty() {
    return this._dirtyFlags.needsRebuild || this._dirtyFlags.needsUpdate;
  }

  /**
   * 获取修改摘要
   */
  getDirtySummary() {
    const rebuildProps = [];
    const updateProps = [];
    
    this._dirtyFlags.changedProps.forEach(prop => {
      if (VegetationLayerProxy.REBUILD_PROPS.has(prop)) {
        rebuildProps.push(prop);
      } else {
        updateProps.push(prop);
      }
    });

    return {
      isDirty: this.isDirty,
      needsRebuild: this._dirtyFlags.needsRebuild,
      needsUpdate: this._dirtyFlags.needsUpdate,
      rebuildProps,
      updateProps,
      changedCount: this._dirtyFlags.changedProps.size
    };
  }

  /**
   * 应用所有修改
   */
  async apply() {
    if (!this.isDirty) {
      return { applied: false, rebuilt: false };
    }

    if (!this.system) {
      console.warn('[VegetationProxy] System not initialized, apply skipped');
      return { applied: false, rebuilt: false };
    }

    const result = { applied: true, rebuilt: false };
    const summary = this.getDirtySummary();

    console.log(`[VegetationProxy] 📝 应用配置修改:`, summary);

    try {
      if (this._dirtyFlags.needsRebuild) {
        await this._doRebuild();
        result.rebuilt = true;
      } else if (this._dirtyFlags.needsUpdate) {
        await this._doUpdate();
      }

      this._clearDirtyFlags();
      console.log(`[VegetationProxy] ✅ 配置应用完成`);
      
      return result;
    } catch (error) {
      console.error('[VegetationProxy] ❌ Apply failed:', error);
      throw error;
    }
  }

  /**
   * 放弃所有未应用的修改
   */
  revert() {
    if (!this._lastAppliedConfig) {
      console.warn('[VegetationProxy] No previous config to revert to');
      return;
    }
    
    this.layerConfig = JSON.parse(JSON.stringify(this._lastAppliedConfig));
    this._clearDirtyFlags();
    console.log('[VegetationProxy] 🔙 配置已恢复');
  }

  /**
   * 清除脏标记
   * @private
   */
  _clearDirtyFlags() {
    this._dirtyFlags.needsRebuild = false;
    this._dirtyFlags.needsUpdate = false;
    this._dirtyFlags.changedProps.clear();
    this._lastAppliedConfig = JSON.parse(JSON.stringify(this.layerConfig));
  }

  /**
   * 执行重建
   * @private
   */
  async _doRebuild() {
    this._clearInstanceProxies();
    const manager = VegetationSystemManager.getInstance(this.app);
    await manager.registerLayer(this.layerId, this.layerConfig);
    this._scheduleInstanceProxyCreation();
  }

  /**
   * 执行轻量更新
   * @private
   */
  async _doUpdate() {
    const manager = VegetationSystemManager.getInstance(this.app);
    await manager.registerLayer(this.layerId, this.layerConfig);
  }


  // ==================== Getter/Setter - 基础信息 ====================

  get vegetationType() {
    return this._vegetationType;
  }

  set vegetationType(value) {
    this._vegetationType = value;
    // 即时生效，无需标记 dirty
  }

  get layerName() {
    return this.node?.name || this.layerId;
  }

  set layerName(value) {
    if (this.node) this.node.name = value;
  }

  // ==================== Getter/Setter - 预设模型 (🔴 rebuild) ====================

  get presets() {
    return this.layerConfig.presets || [];
  }

  set presets(value) {
    const newValue = Array.isArray(value) ? value : [];
    if (JSON.stringify(this.layerConfig.presets) !== JSON.stringify(newValue)) {
      this.layerConfig.presets = newValue;
      this._markDirty('presets', true);
    }
  }

  // ==================== Getter/Setter - 散布配置 (🔴 rebuild) ====================

  get scatterEnabled() {
    return this.layerConfig.scatter?.enabled ?? true;
  }

  set scatterEnabled(value) {
    const newValue = Boolean(value);
    if (this.layerConfig.scatter.enabled !== newValue) {
      this.layerConfig.scatter.enabled = newValue;
      this._markDirty('scatterEnabled', true);
    }
  }

  get count() {
    return this.layerConfig.scatter?.count ?? 5000;
  }

  set count(value) {
    const newValue = Number(value);
    if (this.layerConfig.scatter.count !== newValue) {
      this.layerConfig.scatter.count = newValue;
      this._markDirty('count', true);
    }
  }

  get radius() {
    return this.layerConfig.scatter?.radius ?? 10000;
  }

  set radius(value) {
    const newValue = Number(value);
    if (this.layerConfig.scatter.radius !== newValue) {
      this.layerConfig.scatter.radius = newValue;
      this._markDirty('radius', true);
    }
  }

  get minRadius() {
    return this.layerConfig.scatter?.minRadius ?? 50;
  }

  set minRadius(value) {
    const newValue = Number(value);
    if (this.layerConfig.scatter.minRadius !== newValue) {
      this.layerConfig.scatter.minRadius = newValue;
      this._markDirty('minRadius', true);
    }
  }

  get seed() {
    return this.layerConfig.scatter?.seed;
  }

  set seed(value) {
    const newValue = value !== undefined ? Number(value) : undefined;
    if (this.layerConfig.scatter.seed !== newValue) {
      this.layerConfig.scatter.seed = newValue;
      this._markDirty('seed', true);
    }
  }

  get scaleMin() {
    return this.layerConfig.scatter?.scale?.min ?? 0.85;
  }

  set scaleMin(value) {
    const newValue = Number(value);
    if (this.layerConfig.scatter.scale.min !== newValue) {
      this.layerConfig.scatter.scale.min = newValue;
      this._markDirty('scaleMin', true);
    }
  }

  get scaleMax() {
    return this.layerConfig.scatter?.scale?.max ?? 1.25;
  }

  set scaleMax(value) {
    const newValue = Number(value);
    if (this.layerConfig.scatter.scale.max !== newValue) {
      this.layerConfig.scatter.scale.max = newValue;
      this._markDirty('scaleMax', true);
    }
  }

  get scaleMode() {
    return this.layerConfig.scatter?.scale?.mode ?? 'uniform';
  }

  set scaleMode(value) {
    if (this.layerConfig.scatter.scale.mode !== value) {
      this.layerConfig.scatter.scale.mode = value;
      this._markDirty('scaleMode', true);
    }
  }

  get scaleCurve() {
    return this.layerConfig.scatter?.scale?.curve ?? 'linear';
  }

  set scaleCurve(value) {
    if (this.layerConfig.scatter.scale.curve !== value) {
      this.layerConfig.scatter.scale.curve = value;
      this._markDirty('scaleCurve', true);
    }
  }

  get rotation() {
    return this.layerConfig.scatter?.rotation ?? 'randomY';
  }

  set rotation(value) {
    if (this.layerConfig.scatter.rotation !== value) {
      this.layerConfig.scatter.rotation = value;
      this._markDirty('rotation', true);
    }
  }

  get distribution() {
    return this.layerConfig.scatter?.distribution ?? 'disk';
  }

  set distribution(value) {
    if (this.layerConfig.scatter.distribution !== value) {
      this.layerConfig.scatter.distribution = value;
      this._markDirty('distribution', true);
    }
  }

  get polygon() {
    return this.layerConfig.scatter?.polygon;
  }

  set polygon(value) {
    this.layerConfig.scatter.polygon = value;
    this._markDirty('polygon', true);
  }

  get curve() {
    return this.layerConfig.scatter?.curve;
  }

  set curve(value) {
    this.layerConfig.scatter.curve = value;
    this._markDirty('curve', true);
  }

  // ==================== Getter/Setter - 表面贴合 (🔴 rebuild) ====================

  get surfaceEnabled() {
    return this.layerConfig.scatter?.surface?.enabled ?? false;
  }

  set surfaceEnabled(value) {
    const newValue = Boolean(value);
    if (this.layerConfig.scatter.surface.enabled !== newValue) {
      this.layerConfig.scatter.surface.enabled = newValue;
      this._markDirty('surfaceEnabled', true);
    }
  }

  get surfaceDirection() {
    return this.layerConfig.scatter?.surface?.direction ?? 'down';
  }

  set surfaceDirection(value) {
    if (this.layerConfig.scatter.surface.direction !== value) {
      this.layerConfig.scatter.surface.direction = value;
      this._markDirty('surfaceDirection', true);
    }
  }

  get surfaceOffset() {
    return this.layerConfig.scatter?.surface?.offset ?? 0;
  }

  set surfaceOffset(value) {
    const newValue = Number(value);
    if (this.layerConfig.scatter.surface.offset !== newValue) {
      this.layerConfig.scatter.surface.offset = newValue;
      this._markDirty('surfaceOffset', true);
    }
  }

  get surfaceMaxDistance() {
    return this.layerConfig.scatter?.surface?.maxDistance ?? 5000;
  }

  set surfaceMaxDistance(value) {
    const newValue = Number(value);
    if (this.layerConfig.scatter.surface.maxDistance !== newValue) {
      this.layerConfig.scatter.surface.maxDistance = newValue;
      this._markDirty('surfaceMaxDistance', true);
    }
  }

  get surfaceTargets() {
    return this.layerConfig.scatter?.surface?.targets;
  }

  set surfaceTargets(value) {
    this.layerConfig.scatter.surface.targets = Array.isArray(value) ? value : undefined;
    this._markDirty('surfaceTargets', true);
  }

  get surfaceAlignToNormal() {
    return this.layerConfig.scatter?.surface?.alignToNormal ?? false;
  }

  set surfaceAlignToNormal(value) {
    const newValue = Boolean(value);
    if (this.layerConfig.scatter.surface.alignToNormal !== newValue) {
      this.layerConfig.scatter.surface.alignToNormal = newValue;
      this._markDirty('surfaceAlignToNormal', true);
    }
  }

  get surfaceMaxTilt() {
    return this.layerConfig.scatter?.surface?.maxTilt ?? 45;
  }

  set surfaceMaxTilt(value) {
    const newValue = Number(value);
    if (this.layerConfig.scatter.surface.maxTilt !== newValue) {
      this.layerConfig.scatter.surface.maxTilt = newValue;
      this._markDirty('surfaceMaxTilt', true);
    }
  }

  get surfaceSmoothNormal() {
    return this.layerConfig.scatter?.surface?.smoothNormal ?? false;
  }

  set surfaceSmoothNormal(value) {
    const newValue = Boolean(value);
    if (this.layerConfig.scatter.surface.smoothNormal !== newValue) {
      this.layerConfig.scatter.surface.smoothNormal = newValue;
      this._markDirty('surfaceSmoothNormal', true);
    }
  }

  get surfaceTargetMode() {
    return this.layerConfig.scatter?.surface?.targetMode ?? 'all';
  }

  set surfaceTargetMode(value) {
    if (this.layerConfig.scatter.surface.targetMode !== value) {
      this.layerConfig.scatter.surface.targetMode = value;
      this._markDirty('surfaceTargetMode', true);
    }
  }

  get surfaceLayers() {
    return this.layerConfig.scatter?.surface?.layers ?? ['Default', 'Terrain'];
  }

  set surfaceLayers(value) {
    this.layerConfig.scatter.surface.layers = Array.isArray(value) ? value : [];
    this._markDirty('surfaceLayers', true);
  }


  // ==================== Getter/Setter - LOD 配置 (🟡 update) ====================

  get lod0Distance() {
    return this.layerConfig.lod?.lod0Distance ?? 100;
  }

  set lod0Distance(value) {
    const newValue = Number(value);
    if (this.layerConfig.lod.lod0Distance !== newValue) {
      this.layerConfig.lod.lod0Distance = newValue;
      this._markDirty('lod0Distance', false);
    }
  }

  get lod1Distance() {
    return this.layerConfig.lod?.lod1Distance ?? 300;
  }

  set lod1Distance(value) {
    const newValue = Number(value);
    if (this.layerConfig.lod.lod1Distance !== newValue) {
      this.layerConfig.lod.lod1Distance = newValue;
      this._markDirty('lod1Distance', false);
    }
  }

  get lod2Distance() {
    return this.layerConfig.lod?.lod2Distance ?? 800;
  }

  set lod2Distance(value) {
    const newValue = Number(value);
    if (this.layerConfig.lod.lod2Distance !== newValue) {
      this.layerConfig.lod.lod2Distance = newValue;
      this._markDirty('lod2Distance', false);
    }
  }

  get impostorDistance() {
    return this.layerConfig.lod?.impostorDistance ?? 2000;
  }

  set impostorDistance(value) {
    const newValue = Number(value);
    if (this.layerConfig.lod.impostorDistance !== newValue) {
      this.layerConfig.lod.impostorDistance = newValue;
      this._markDirty('impostorDistance', false);
    }
  }

  get cullDistance() {
    return this.layerConfig.lod?.cullDistance ?? 5000;
  }

  set cullDistance(value) {
    const newValue = Number(value);
    if (this.layerConfig.lod.cullDistance !== newValue) {
      this.layerConfig.lod.cullDistance = newValue;
      this._markDirty('cullDistance', false);
    }
  }

  get hysteresis() {
    return this.layerConfig.lod?.hysteresis ?? 30;
  }

  set hysteresis(value) {
    const newValue = Number(value);
    if (this.layerConfig.lod.hysteresis !== newValue) {
      this.layerConfig.lod.hysteresis = newValue;
      this._markDirty('hysteresis', false);
    }
  }

  get transitionMode() {
    return this.layerConfig.lod?.transitionMode ?? 'fade';
  }

  set transitionMode(value) {
    if (this.layerConfig.lod.transitionMode !== value) {
      this.layerConfig.lod.transitionMode = value;
      this._markDirty('transitionMode', false);
    }
  }

  get transitionDuration() {
    return this.layerConfig.lod?.transitionDuration ?? 0.3;
  }

  set transitionDuration(value) {
    const newValue = Number(value);
    if (this.layerConfig.lod.transitionDuration !== newValue) {
      this.layerConfig.lod.transitionDuration = newValue;
      this._markDirty('transitionDuration', false);
    }
  }

  get screenSizeLod() {
    return this.layerConfig.lod?.screenSizeLod ?? false;
  }

  set screenSizeLod(value) {
    const newValue = Boolean(value);
    if (this.layerConfig.lod.screenSizeLod !== newValue) {
      this.layerConfig.lod.screenSizeLod = newValue;
      this._markDirty('screenSizeLod', false);
    }
  }

  // ==================== Getter/Setter - Impostor 配置 ====================
  // 纹理生成相关 (🔴 rebuild)，渲染参数 (🟡 update)

  get textureSize() {
    return this.layerConfig.impostor?.textureSize ?? 2048;
  }

  set textureSize(value) {
    const newValue = Number(value);
    if (this.layerConfig.impostor.textureSize !== newValue) {
      this.layerConfig.impostor.textureSize = newValue;
      this._markDirty('textureSize', true);
    }
  }

  get spritesPerSide() {
    return this.layerConfig.impostor?.spritesPerSide ?? 24;
  }

  set spritesPerSide(value) {
    const newValue = Number(value);
    if (this.layerConfig.impostor.spritesPerSide !== newValue) {
      this.layerConfig.impostor.spritesPerSide = newValue;
      this._markDirty('spritesPerSide', true);
    }
  }

  get useHemiOctahedron() {
    return this.layerConfig.impostor?.useHemiOctahedron ?? true;
  }

  set useHemiOctahedron(value) {
    const newValue = Boolean(value);
    if (this.layerConfig.impostor.useHemiOctahedron !== newValue) {
      this.layerConfig.impostor.useHemiOctahedron = newValue;
      this._markDirty('useHemiOctahedron', true);
    }
  }

  get alphaClamp() {
    return this.layerConfig.impostor?.alphaClamp ?? 0.12;
  }

  set alphaClamp(value) {
    const newValue = Number(value);
    if (this.layerConfig.impostor.alphaClamp !== newValue) {
      this.layerConfig.impostor.alphaClamp = newValue;
      this._markDirty('alphaClamp', false);
    }
  }

  get cameraFactor() {
    return this.layerConfig.impostor?.cameraFactor ?? 1.0;
  }

  set cameraFactor(value) {
    const newValue = Number(value);
    if (this.layerConfig.impostor.cameraFactor !== newValue) {
      this.layerConfig.impostor.cameraFactor = newValue;
      this._markDirty('cameraFactor', false);
    }
  }

  get impostorShadowMode() {
    return this.layerConfig.impostor?.shadowMode ?? 'receive';
  }

  set impostorShadowMode(value) {
    if (this.layerConfig.impostor.shadowMode !== value) {
      this.layerConfig.impostor.shadowMode = value;
      this._markDirty('impostorShadowMode', false);
    }
  }

  get impostorDither() {
    return this.layerConfig.impostor?.dither ?? true;
  }

  set impostorDither(value) {
    const newValue = Boolean(value);
    if (this.layerConfig.impostor.dither !== newValue) {
      this.layerConfig.impostor.dither = newValue;
      this._markDirty('impostorDither', true);
    }
  }

  get impostorNormalMap() {
    return this.layerConfig.impostor?.normalMap ?? true;
  }

  set impostorNormalMap(value) {
    const newValue = Boolean(value);
    if (this.layerConfig.impostor.normalMap !== newValue) {
      this.layerConfig.impostor.normalMap = newValue;
      this._markDirty('impostorNormalMap', true);
    }
  }

  get impostorDepthWrite() {
    return this.layerConfig.impostor?.depthWrite ?? false;
  }

  set impostorDepthWrite(value) {
    const newValue = Boolean(value);
    if (this.layerConfig.impostor.depthWrite !== newValue) {
      this.layerConfig.impostor.depthWrite = newValue;
      this._markDirty('impostorDepthWrite', false);
    }
  }

  get impostorDoubleSided() {
    return this.layerConfig.impostor?.doubleSided ?? true;
  }

  set impostorDoubleSided(value) {
    const newValue = Boolean(value);
    if (this.layerConfig.impostor.doubleSided !== newValue) {
      this.layerConfig.impostor.doubleSided = newValue;
      this._markDirty('impostorDoubleSided', false);
    }
  }

  // ==================== Getter/Setter - 可见性与剔除 (🟡 update) ====================

  get frustumCulling() {
    return this.layerConfig.visibility?.frustumCulling ?? true;
  }

  set frustumCulling(value) {
    const newValue = Boolean(value);
    if (this.layerConfig.visibility.frustumCulling !== newValue) {
      this.layerConfig.visibility.frustumCulling = newValue;
      this._markDirty('frustumCulling', false);
    }
  }

  get cullMargin() {
    return this.layerConfig.visibility?.cullMargin ?? 1.1;
  }

  set cullMargin(value) {
    const newValue = Number(value);
    if (this.layerConfig.visibility.cullMargin !== newValue) {
      this.layerConfig.visibility.cullMargin = newValue;
      this._markDirty('cullMargin', false);
    }
  }

  get occlusionCulling() {
    return this.layerConfig.visibility?.occlusionCulling ?? false;
  }

  set occlusionCulling(value) {
    const newValue = Boolean(value);
    if (this.layerConfig.visibility.occlusionCulling !== newValue) {
      this.layerConfig.visibility.occlusionCulling = newValue;
      this._markDirty('occlusionCulling', false);
    }
  }

  get occlusionDelay() {
    return this.layerConfig.visibility?.occlusionDelay ?? 2;
  }

  set occlusionDelay(value) {
    const newValue = Number(value);
    if (this.layerConfig.visibility.occlusionDelay !== newValue) {
      this.layerConfig.visibility.occlusionDelay = newValue;
      this._markDirty('occlusionDelay', false);
    }
  }

  get fadeEnabled() {
    return this.layerConfig.visibility?.fade?.enabled ?? true;
  }

  set fadeEnabled(value) {
    const newValue = Boolean(value);
    if (this.layerConfig.visibility.fade.enabled !== newValue) {
      this.layerConfig.visibility.fade.enabled = newValue;
      this._markDirty('fadeEnabled', false);
    }
  }

  get fadeStart() {
    return this.layerConfig.visibility?.fade?.start ?? 4000;
  }

  set fadeStart(value) {
    const newValue = Number(value);
    if (this.layerConfig.visibility.fade.start !== newValue) {
      this.layerConfig.visibility.fade.start = newValue;
      this._markDirty('fadeStart', false);
    }
  }

  get fadeEnd() {
    return this.layerConfig.visibility?.fade?.end ?? 5000;
  }

  set fadeEnd(value) {
    const newValue = Number(value);
    if (this.layerConfig.visibility.fade.end !== newValue) {
      this.layerConfig.visibility.fade.end = newValue;
      this._markDirty('fadeEnd', false);
    }
  }

  get fadeCurve() {
    return this.layerConfig.visibility?.fade?.curve ?? 'linear';
  }

  set fadeCurve(value) {
    if (this.layerConfig.visibility.fade.curve !== value) {
      this.layerConfig.visibility.fade.curve = value;
      this._markDirty('fadeCurve', false);
    }
  }

  get densityFalloff() {
    return this.layerConfig.visibility?.densityFalloff?.enabled ?? false;
  }

  set densityFalloff(value) {
    const newValue = Boolean(value);
    if (this.layerConfig.visibility.densityFalloff.enabled !== newValue) {
      this.layerConfig.visibility.densityFalloff.enabled = newValue;
      this._markDirty('densityFalloff', false);
    }
  }

  get densityFalloffStart() {
    return this.layerConfig.visibility?.densityFalloff?.start ?? 2000;
  }

  set densityFalloffStart(value) {
    const newValue = Number(value);
    if (this.layerConfig.visibility.densityFalloff.start !== newValue) {
      this.layerConfig.visibility.densityFalloff.start = newValue;
      this._markDirty('densityFalloffStart', false);
    }
  }

  get densityMin() {
    return this.layerConfig.visibility?.densityFalloff?.min ?? 0.3;
  }

  set densityMin(value) {
    const newValue = Number(value);
    if (this.layerConfig.visibility.densityFalloff.min !== newValue) {
      this.layerConfig.visibility.densityFalloff.min = newValue;
      this._markDirty('densityMin', false);
    }
  }


  // ==================== Getter/Setter - LOD 配置 (🟡 update) ====================

  get lod0Distance() {
    return this.layerConfig.lod?.lod0Distance ?? 100;
  }

  set lod0Distance(value) {
    const newValue = Number(value);
    if (this.layerConfig.lod.lod0Distance !== newValue) {
      this.layerConfig.lod.lod0Distance = newValue;
      this._markDirty('lod0Distance', false);
    }
  }

  get lod1Distance() {
    return this.layerConfig.lod?.lod1Distance ?? 300;
  }

  set lod1Distance(value) {
    const newValue = Number(value);
    if (this.layerConfig.lod.lod1Distance !== newValue) {
      this.layerConfig.lod.lod1Distance = newValue;
      this._markDirty('lod1Distance', false);
    }
  }

  get lod2Distance() {
    return this.layerConfig.lod?.lod2Distance ?? 800;
  }

  set lod2Distance(value) {
    const newValue = Number(value);
    if (this.layerConfig.lod.lod2Distance !== newValue) {
      this.layerConfig.lod.lod2Distance = newValue;
      this._markDirty('lod2Distance', false);
    }
  }

  get impostorDistance() {
    return this.layerConfig.lod?.impostorDistance ?? 2000;
  }

  set impostorDistance(value) {
    const newValue = Number(value);
    if (this.layerConfig.lod.impostorDistance !== newValue) {
      this.layerConfig.lod.impostorDistance = newValue;
      this._markDirty('impostorDistance', false);
    }
  }

  get cullDistance() {
    return this.layerConfig.lod?.cullDistance ?? 5000;
  }

  set cullDistance(value) {
    const newValue = Number(value);
    if (this.layerConfig.lod.cullDistance !== newValue) {
      this.layerConfig.lod.cullDistance = newValue;
      this._markDirty('cullDistance', false);
    }
  }

  get hysteresis() {
    return this.layerConfig.lod?.hysteresis ?? 30;
  }

  set hysteresis(value) {
    const newValue = Number(value);
    if (this.layerConfig.lod.hysteresis !== newValue) {
      this.layerConfig.lod.hysteresis = newValue;
      this._markDirty('hysteresis', false);
    }
  }

  get transitionMode() {
    return this.layerConfig.lod?.transitionMode ?? 'fade';
  }

  set transitionMode(value) {
    if (this.layerConfig.lod.transitionMode !== value) {
      this.layerConfig.lod.transitionMode = value;
      this._markDirty('transitionMode', false);
    }
  }

  get transitionDuration() {
    return this.layerConfig.lod?.transitionDuration ?? 0.3;
  }

  set transitionDuration(value) {
    const newValue = Number(value);
    if (this.layerConfig.lod.transitionDuration !== newValue) {
      this.layerConfig.lod.transitionDuration = newValue;
      this._markDirty('transitionDuration', false);
    }
  }

  get screenSizeLod() {
    return this.layerConfig.lod?.screenSizeLod ?? false;
  }

  set screenSizeLod(value) {
    const newValue = Boolean(value);
    if (this.layerConfig.lod.screenSizeLod !== newValue) {
      this.layerConfig.lod.screenSizeLod = newValue;
      this._markDirty('screenSizeLod', false);
    }
  }

  // ==================== Getter/Setter - Impostor 配置 ====================
  // 纹理生成相关 (🔴 rebuild)，渲染参数 (🟡 update)

  get textureSize() {
    return this.layerConfig.impostor?.textureSize ?? 2048;
  }

  set textureSize(value) {
    const newValue = Number(value);
    if (this.layerConfig.impostor.textureSize !== newValue) {
      this.layerConfig.impostor.textureSize = newValue;
      this._markDirty('textureSize', true);
    }
  }

  get spritesPerSide() {
    return this.layerConfig.impostor?.spritesPerSide ?? 24;
  }

  set spritesPerSide(value) {
    const newValue = Number(value);
    if (this.layerConfig.impostor.spritesPerSide !== newValue) {
      this.layerConfig.impostor.spritesPerSide = newValue;
      this._markDirty('spritesPerSide', true);
    }
  }

  get useHemiOctahedron() {
    return this.layerConfig.impostor?.useHemiOctahedron ?? true;
  }

  set useHemiOctahedron(value) {
    const newValue = Boolean(value);
    if (this.layerConfig.impostor.useHemiOctahedron !== newValue) {
      this.layerConfig.impostor.useHemiOctahedron = newValue;
      this._markDirty('useHemiOctahedron', true);
    }
  }

  get alphaClamp() {
    return this.layerConfig.impostor?.alphaClamp ?? 0.12;
  }

  set alphaClamp(value) {
    const newValue = Number(value);
    if (this.layerConfig.impostor.alphaClamp !== newValue) {
      this.layerConfig.impostor.alphaClamp = newValue;
      this._markDirty('alphaClamp', false);
    }
  }

  get cameraFactor() {
    return this.layerConfig.impostor?.cameraFactor ?? 1.0;
  }

  set cameraFactor(value) {
    const newValue = Number(value);
    if (this.layerConfig.impostor.cameraFactor !== newValue) {
      this.layerConfig.impostor.cameraFactor = newValue;
      this._markDirty('cameraFactor', false);
    }
  }

  get impostorShadowMode() {
    return this.layerConfig.impostor?.shadowMode ?? 'receive';
  }

  set impostorShadowMode(value) {
    if (this.layerConfig.impostor.shadowMode !== value) {
      this.layerConfig.impostor.shadowMode = value;
      this._markDirty('impostorShadowMode', false);
    }
  }

  get impostorDither() {
    return this.layerConfig.impostor?.dither ?? true;
  }

  set impostorDither(value) {
    const newValue = Boolean(value);
    if (this.layerConfig.impostor.dither !== newValue) {
      this.layerConfig.impostor.dither = newValue;
      this._markDirty('impostorDither', true);
    }
  }

  get impostorNormalMap() {
    return this.layerConfig.impostor?.normalMap ?? true;
  }

  set impostorNormalMap(value) {
    const newValue = Boolean(value);
    if (this.layerConfig.impostor.normalMap !== newValue) {
      this.layerConfig.impostor.normalMap = newValue;
      this._markDirty('impostorNormalMap', true);
    }
  }

  get impostorDepthWrite() {
    return this.layerConfig.impostor?.depthWrite ?? false;
  }

  set impostorDepthWrite(value) {
    const newValue = Boolean(value);
    if (this.layerConfig.impostor.depthWrite !== newValue) {
      this.layerConfig.impostor.depthWrite = newValue;
      this._markDirty('impostorDepthWrite', false);
    }
  }

  get impostorDoubleSided() {
    return this.layerConfig.impostor?.doubleSided ?? true;
  }

  set impostorDoubleSided(value) {
    const newValue = Boolean(value);
    if (this.layerConfig.impostor.doubleSided !== newValue) {
      this.layerConfig.impostor.doubleSided = newValue;
      this._markDirty('impostorDoubleSided', false);
    }
  }

  // ==================== Getter/Setter - 可见性与剔除 (🟡 update) ====================

  get frustumCulling() {
    return this.layerConfig.visibility?.frustumCulling ?? true;
  }

  set frustumCulling(value) {
    const newValue = Boolean(value);
    if (this.layerConfig.visibility.frustumCulling !== newValue) {
      this.layerConfig.visibility.frustumCulling = newValue;
      this._markDirty('frustumCulling', false);
    }
  }

  get cullMargin() {
    return this.layerConfig.visibility?.cullMargin ?? 1.1;
  }

  set cullMargin(value) {
    const newValue = Number(value);
    if (this.layerConfig.visibility.cullMargin !== newValue) {
      this.layerConfig.visibility.cullMargin = newValue;
      this._markDirty('cullMargin', false);
    }
  }

  get occlusionCulling() {
    return this.layerConfig.visibility?.occlusionCulling ?? false;
  }

  set occlusionCulling(value) {
    const newValue = Boolean(value);
    if (this.layerConfig.visibility.occlusionCulling !== newValue) {
      this.layerConfig.visibility.occlusionCulling = newValue;
      this._markDirty('occlusionCulling', false);
    }
  }

  get occlusionDelay() {
    return this.layerConfig.visibility?.occlusionDelay ?? 2;
  }

  set occlusionDelay(value) {
    const newValue = Number(value);
    if (this.layerConfig.visibility.occlusionDelay !== newValue) {
      this.layerConfig.visibility.occlusionDelay = newValue;
      this._markDirty('occlusionDelay', false);
    }
  }

  get fadeEnabled() {
    return this.layerConfig.visibility?.fade?.enabled ?? true;
  }

  set fadeEnabled(value) {
    const newValue = Boolean(value);
    if (this.layerConfig.visibility.fade.enabled !== newValue) {
      this.layerConfig.visibility.fade.enabled = newValue;
      this._markDirty('fadeEnabled', false);
    }
  }

  get fadeStart() {
    return this.layerConfig.visibility?.fade?.start ?? 4000;
  }

  set fadeStart(value) {
    const newValue = Number(value);
    if (this.layerConfig.visibility.fade.start !== newValue) {
      this.layerConfig.visibility.fade.start = newValue;
      this._markDirty('fadeStart', false);
    }
  }

  get fadeEnd() {
    return this.layerConfig.visibility?.fade?.end ?? 5000;
  }

  set fadeEnd(value) {
    const newValue = Number(value);
    if (this.layerConfig.visibility.fade.end !== newValue) {
      this.layerConfig.visibility.fade.end = newValue;
      this._markDirty('fadeEnd', false);
    }
  }

  get fadeCurve() {
    return this.layerConfig.visibility?.fade?.curve ?? 'linear';
  }

  set fadeCurve(value) {
    if (this.layerConfig.visibility.fade.curve !== value) {
      this.layerConfig.visibility.fade.curve = value;
      this._markDirty('fadeCurve', false);
    }
  }

  get densityFalloff() {
    return this.layerConfig.visibility?.densityFalloff?.enabled ?? false;
  }

  set densityFalloff(value) {
    const newValue = Boolean(value);
    if (this.layerConfig.visibility.densityFalloff.enabled !== newValue) {
      this.layerConfig.visibility.densityFalloff.enabled = newValue;
      this._markDirty('densityFalloff', false);
    }
  }

  get densityFalloffStart() {
    return this.layerConfig.visibility?.densityFalloff?.start ?? 2000;
  }

  set densityFalloffStart(value) {
    const newValue = Number(value);
    if (this.layerConfig.visibility.densityFalloff.start !== newValue) {
      this.layerConfig.visibility.densityFalloff.start = newValue;
      this._markDirty('densityFalloffStart', false);
    }
  }

  get densityMin() {
    return this.layerConfig.visibility?.densityFalloff?.min ?? 0.3;
  }

  set densityMin(value) {
    const newValue = Number(value);
    if (this.layerConfig.visibility.densityFalloff.min !== newValue) {
      this.layerConfig.visibility.densityFalloff.min = newValue;
      this._markDirty('densityMin', false);
    }
  }


  // ==================== Getter/Setter - 风效配置 (🟡 update) ====================

  get windEnabled() {
    return this.layerConfig.wind?.enabled ?? true;
  }

  set windEnabled(value) {
    const newValue = Boolean(value);
    if (this.layerConfig.wind.enabled !== newValue) {
      this.layerConfig.wind.enabled = newValue;
      this._markDirty('windEnabled', false);
    }
  }

  get windStrength() {
    return this.layerConfig.wind?.strength ?? 1.0;
  }

  set windStrength(value) {
    const newValue = Number(value);
    if (this.layerConfig.wind.strength !== newValue) {
      this.layerConfig.wind.strength = newValue;
      this._markDirty('windStrength', false);
    }
  }

  get windDirection() {
    return this.layerConfig.wind?.direction ?? 45;
  }

  set windDirection(value) {
    const newValue = Number(value);
    if (this.layerConfig.wind.direction !== newValue) {
      this.layerConfig.wind.direction = newValue;
      this._markDirty('windDirection', false);
    }
  }

  get windSpeed() {
    return this.layerConfig.wind?.speed ?? 5.0;
  }

  set windSpeed(value) {
    const newValue = Number(value);
    if (this.layerConfig.wind.speed !== newValue) {
      this.layerConfig.wind.speed = newValue;
      this._markDirty('windSpeed', false);
    }
  }

  get trunkSway() {
    return this.layerConfig.wind?.trunkSway ?? 0.3;
  }

  set trunkSway(value) {
    const newValue = Number(value);
    if (this.layerConfig.wind.trunkSway !== newValue) {
      this.layerConfig.wind.trunkSway = newValue;
      this._markDirty('trunkSway', false);
    }
  }

  get branchSway() {
    return this.layerConfig.wind?.branchSway ?? 0.8;
  }

  set branchSway(value) {
    const newValue = Number(value);
    if (this.layerConfig.wind.branchSway !== newValue) {
      this.layerConfig.wind.branchSway = newValue;
      this._markDirty('branchSway', false);
    }
  }

  get swayFrequency() {
    return this.layerConfig.wind?.frequency ?? 1.2;
  }

  set swayFrequency(value) {
    const newValue = Number(value);
    if (this.layerConfig.wind.frequency !== newValue) {
      this.layerConfig.wind.frequency = newValue;
      this._markDirty('swayFrequency', false);
    }
  }

  get turbulence() {
    return this.layerConfig.wind?.turbulence ?? 0.5;
  }

  set turbulence(value) {
    const newValue = Number(value);
    if (this.layerConfig.wind.turbulence !== newValue) {
      this.layerConfig.wind.turbulence = newValue;
      this._markDirty('turbulence', false);
    }
  }

  get animationMode() {
    return this.layerConfig.wind?.animationMode ?? 'vertex';
  }

  set animationMode(value) {
    if (this.layerConfig.wind.animationMode !== value) {
      this.layerConfig.wind.animationMode = value;
      this._markDirty('animationMode', false);
    }
  }

  get animationWeightChannel() {
    return this.layerConfig.wind?.weightChannel ?? 'vertexColor';
  }

  set animationWeightChannel(value) {
    if (this.layerConfig.wind.weightChannel !== value) {
      this.layerConfig.wind.weightChannel = value;
      this._markDirty('animationWeightChannel', false);
    }
  }

  // ==================== Getter/Setter - 材质覆盖 (🟡 update) ====================

  get colorVariation() {
    return this.layerConfig.material?.colorVariation?.enabled ?? true;
  }

  set colorVariation(value) {
    const newValue = Boolean(value);
    if (this.layerConfig.material.colorVariation.enabled !== newValue) {
      this.layerConfig.material.colorVariation.enabled = newValue;
      this._markDirty('colorVariation', false);
    }
  }

  get hueShift() {
    return this.layerConfig.material?.colorVariation?.hueShift ?? 0;
  }

  set hueShift(value) {
    const newValue = Number(value);
    if (this.layerConfig.material.colorVariation.hueShift !== newValue) {
      this.layerConfig.material.colorVariation.hueShift = newValue;
      this._markDirty('hueShift', false);
    }
  }

  get saturation() {
    return this.layerConfig.material?.colorVariation?.saturation ?? 1.0;
  }

  set saturation(value) {
    const newValue = Number(value);
    if (this.layerConfig.material.colorVariation.saturation !== newValue) {
      this.layerConfig.material.colorVariation.saturation = newValue;
      this._markDirty('saturation', false);
    }
  }

  get brightnessVariation() {
    return this.layerConfig.material?.colorVariation?.brightnessRange ?? 0.1;
  }

  set brightnessVariation(value) {
    const newValue = Number(value);
    if (this.layerConfig.material.colorVariation.brightnessRange !== newValue) {
      this.layerConfig.material.colorVariation.brightnessRange = newValue;
      this._markDirty('brightnessVariation', false);
    }
  }

  get seasonEnabled() {
    return this.layerConfig.material?.season?.enabled ?? false;
  }

  set seasonEnabled(value) {
    const newValue = Boolean(value);
    if (this.layerConfig.material.season.enabled !== newValue) {
      this.layerConfig.material.season.enabled = newValue;
      this._markDirty('seasonEnabled', false);
    }
  }

  get season() {
    return this.layerConfig.material?.season?.current ?? 'summer';
  }

  set season(value) {
    if (this.layerConfig.material.season.current !== value) {
      this.layerConfig.material.season.current = value;
      this._markDirty('season', false);
    }
  }

  get seasonTransition() {
    return this.layerConfig.material?.season?.transitionSpeed ?? 1.0;
  }

  set seasonTransition(value) {
    const newValue = Number(value);
    if (this.layerConfig.material.season.transitionSpeed !== newValue) {
      this.layerConfig.material.season.transitionSpeed = newValue;
      this._markDirty('seasonTransition', false);
    }
  }

  get autumnColor() {
    return this.layerConfig.material?.season?.autumnColor ?? '#FF8C00';
  }

  set autumnColor(value) {
    if (this.layerConfig.material.season.autumnColor !== value) {
      this.layerConfig.material.season.autumnColor = value;
      this._markDirty('autumnColor', false);
    }
  }

  get winterLeafLoss() {
    return this.layerConfig.material?.season?.winterLeafLoss ?? 0.8;
  }

  set winterLeafLoss(value) {
    const newValue = Number(value);
    if (this.layerConfig.material.season.winterLeafLoss !== newValue) {
      this.layerConfig.material.season.winterLeafLoss = newValue;
      this._markDirty('winterLeafLoss', false);
    }
  }

  get alphaMode() {
    return this.layerConfig.material?.alphaMode ?? 'alphaTest';
  }

  set alphaMode(value) {
    if (this.layerConfig.material.alphaMode !== value) {
      this.layerConfig.material.alphaMode = value;
      this._markDirty('alphaMode', false);
    }
  }

  get alphaThreshold() {
    return this.layerConfig.material?.alphaThreshold ?? 0.5;
  }

  set alphaThreshold(value) {
    const newValue = Number(value);
    if (this.layerConfig.material.alphaThreshold !== newValue) {
      this.layerConfig.material.alphaThreshold = newValue;
      this._markDirty('alphaThreshold', false);
    }
  }

  get doubleSided() {
    return this.layerConfig.material?.doubleSided ?? true;
  }

  set doubleSided(value) {
    const newValue = Boolean(value);
    if (this.layerConfig.material.doubleSided !== newValue) {
      this.layerConfig.material.doubleSided = newValue;
      this._markDirty('doubleSided', false);
    }
  }

  get receiveShadow() {
    return this.layerConfig.material?.receiveShadow ?? true;
  }

  set receiveShadow(value) {
    const newValue = Boolean(value);
    if (this.layerConfig.material.receiveShadow !== newValue) {
      this.layerConfig.material.receiveShadow = newValue;
      this._markDirty('receiveShadow', false);
    }
  }

  get castShadow() {
    return this.layerConfig.material?.castShadow ?? true;
  }

  set castShadow(value) {
    const newValue = Boolean(value);
    if (this.layerConfig.material.castShadow !== newValue) {
      this.layerConfig.material.castShadow = newValue;
      this._markDirty('castShadow', false);
    }
  }

  get aoStrength() {
    return this.layerConfig.material?.aoStrength ?? 0.5;
  }

  set aoStrength(value) {
    const newValue = Number(value);
    if (this.layerConfig.material.aoStrength !== newValue) {
      this.layerConfig.material.aoStrength = newValue;
      this._markDirty('aoStrength', false);
    }
  }

  get subsurface() {
    return this.layerConfig.material?.subsurface ?? 0.3;
  }

  set subsurface(value) {
    const newValue = Number(value);
    if (this.layerConfig.material.subsurface !== newValue) {
      this.layerConfig.material.subsurface = newValue;
      this._markDirty('subsurface', false);
    }
  }

  get wetness() {
    return this.layerConfig.material?.wetness ?? 0;
  }

  set wetness(value) {
    const newValue = Number(value);
    if (this.layerConfig.material.wetness !== newValue) {
      this.layerConfig.material.wetness = newValue;
      this._markDirty('wetness', false);
    }
  }

  get snowCoverage() {
    return this.layerConfig.material?.snowCoverage ?? 0;
  }

  set snowCoverage(value) {
    const newValue = Number(value);
    if (this.layerConfig.material.snowCoverage !== newValue) {
      this.layerConfig.material.snowCoverage = newValue;
      this._markDirty('snowCoverage', false);
    }
  }


  // ==================== Getter/Setter - 性能配置 (🟡 update) ====================

  get gpuInstancing() {
    return this.layerConfig.performance?.gpuInstancing ?? true;
  }

  set gpuInstancing(value) {
    const newValue = Boolean(value);
    if (this.layerConfig.performance.gpuInstancing !== newValue) {
      this.layerConfig.performance.gpuInstancing = newValue;
      this._markDirty('gpuInstancing', false);
    }
  }

  get batchSize() {
    return this.layerConfig.performance?.batchSize ?? 1000;
  }

  set batchSize(value) {
    const newValue = Number(value);
    if (this.layerConfig.performance.batchSize !== newValue) {
      this.layerConfig.performance.batchSize = newValue;
      this._markDirty('batchSize', false);
    }
  }

  get dynamicBatching() {
    return this.layerConfig.performance?.dynamicBatching ?? true;
  }

  set dynamicBatching(value) {
    const newValue = Boolean(value);
    if (this.layerConfig.performance.dynamicBatching !== newValue) {
      this.layerConfig.performance.dynamicBatching = newValue;
      this._markDirty('dynamicBatching', false);
    }
  }

  get mergeStatic() {
    return this.layerConfig.performance?.mergeStatic ?? false;
  }

  set mergeStatic(value) {
    const newValue = Boolean(value);
    if (this.layerConfig.performance.mergeStatic !== newValue) {
      this.layerConfig.performance.mergeStatic = newValue;
      this._markDirty('mergeStatic', false);
    }
  }

  get useWorker() {
    return this.layerConfig.performance?.worker?.enabled ?? true;
  }

  set useWorker(value) {
    const newValue = Boolean(value);
    if (this.layerConfig.performance.worker.enabled !== newValue) {
      this.layerConfig.performance.worker.enabled = newValue;
      this._markDirty('useWorker', false);
    }
  }

  get workerCount() {
    return this.layerConfig.performance?.worker?.count ?? 4;
  }

  set workerCount(value) {
    const newValue = Number(value);
    if (this.layerConfig.performance.worker.count !== newValue) {
      this.layerConfig.performance.worker.count = newValue;
      this._markDirty('workerCount', false);
    }
  }

  get taskQueueSize() {
    return this.layerConfig.performance?.worker?.taskQueueSize ?? 100;
  }

  set taskQueueSize(value) {
    const newValue = Number(value);
    if (this.layerConfig.performance.worker.taskQueueSize !== newValue) {
      this.layerConfig.performance.worker.taskQueueSize = newValue;
      this._markDirty('taskQueueSize', false);
    }
  }

  get updateMode() {
    return this.layerConfig.performance?.update?.mode ?? 'everyFrame';
  }

  set updateMode(value) {
    if (this.layerConfig.performance.update.mode !== value) {
      this.layerConfig.performance.update.mode = value;
      this._markDirty('updateMode', false);
    }
  }

  get updateInterval() {
    return this.layerConfig.performance?.update?.interval ?? 100;
  }

  set updateInterval(value) {
    const newValue = Number(value);
    if (this.layerConfig.performance.update.interval !== newValue) {
      this.layerConfig.performance.update.interval = newValue;
      this._markDirty('updateInterval', false);
    }
  }

  get frustumUpdateInterval() {
    return this.layerConfig.performance?.update?.frustumInterval ?? 100;
  }

  set frustumUpdateInterval(value) {
    const newValue = Number(value);
    if (this.layerConfig.performance.update.frustumInterval !== newValue) {
      this.layerConfig.performance.update.frustumInterval = newValue;
      this._markDirty('frustumUpdateInterval', false);
    }
  }

  get lodUpdateInterval() {
    return this.layerConfig.performance?.update?.lodInterval ?? 500;
  }

  set lodUpdateInterval(value) {
    const newValue = Number(value);
    if (this.layerConfig.performance.update.lodInterval !== newValue) {
      this.layerConfig.performance.update.lodInterval = newValue;
      this._markDirty('lodUpdateInterval', false);
    }
  }

  get textureCompression() {
    return this.layerConfig.performance?.memory?.textureCompression ?? true;
  }

  set textureCompression(value) {
    const newValue = Boolean(value);
    if (this.layerConfig.performance.memory.textureCompression !== newValue) {
      this.layerConfig.performance.memory.textureCompression = newValue;
      this._markDirty('textureCompression', false);
    }
  }

  get geometrySharing() {
    return this.layerConfig.performance?.memory?.geometrySharing ?? true;
  }

  set geometrySharing(value) {
    const newValue = Boolean(value);
    if (this.layerConfig.performance.memory.geometrySharing !== newValue) {
      this.layerConfig.performance.memory.geometrySharing = newValue;
      this._markDirty('geometrySharing', false);
    }
  }

  get lazyProxy() {
    return this.layerConfig.performance?.memory?.lazyProxy ?? true;
  }

  set lazyProxy(value) {
    const newValue = Boolean(value);
    if (this.layerConfig.performance.memory.lazyProxy !== newValue) {
      this.layerConfig.performance.memory.lazyProxy = newValue;
      this._markDirty('lazyProxy', false);
    }
  }

  get cacheImpostor() {
    return this.layerConfig.performance?.memory?.cacheImpostor ?? true;
  }

  set cacheImpostor(value) {
    const newValue = Boolean(value);
    if (this.layerConfig.performance.memory.cacheImpostor !== newValue) {
      this.layerConfig.performance.memory.cacheImpostor = newValue;
      this._markDirty('cacheImpostor', false);
    }
  }

  get maxCacheSize() {
    return this.layerConfig.performance?.memory?.maxCacheSize ?? 50;
  }

  set maxCacheSize(value) {
    const newValue = Number(value);
    if (this.layerConfig.performance.memory.maxCacheSize !== newValue) {
      this.layerConfig.performance.memory.maxCacheSize = newValue;
      this._markDirty('maxCacheSize', false);
    }
  }

  // ==================== Getter/Setter - 调试配置 (🟢 immediate) ====================

  get showBounds() {
    return this.layerConfig.debug?.showBounds ?? false;
  }

  set showBounds(value) {
    this.layerConfig.debug.showBounds = Boolean(value);
    this._applyDebugConfig();
  }

  get showLodColors() {
    return this.layerConfig.debug?.showLodColors ?? false;
  }

  set showLodColors(value) {
    this.layerConfig.debug.showLodColors = Boolean(value);
    this._applyDebugConfig();
  }

  get showScatterArea() {
    return this.layerConfig.debug?.showScatterArea ?? false;
  }

  set showScatterArea(value) {
    this.layerConfig.debug.showScatterArea = Boolean(value);
    this._applyDebugConfig();
  }

  get showRays() {
    return this.layerConfig.debug?.showRays ?? false;
  }

  set showRays(value) {
    this.layerConfig.debug.showRays = Boolean(value);
    this._applyDebugConfig();
  }

  get showNormals() {
    return this.layerConfig.debug?.showNormals ?? false;
  }

  set showNormals(value) {
    this.layerConfig.debug.showNormals = Boolean(value);
    this._applyDebugConfig();
  }

  get showWindDirection() {
    return this.layerConfig.debug?.showWindDirection ?? false;
  }

  set showWindDirection(value) {
    this.layerConfig.debug.showWindDirection = Boolean(value);
    this._applyDebugConfig();
  }

  get showStats() {
    return this.layerConfig.debug?.showStats ?? false;
  }

  set showStats(value) {
    this.layerConfig.debug.showStats = Boolean(value);
    this._applyDebugConfig();
  }

  get statsPosition() {
    return this.layerConfig.debug?.statsPosition ?? 'topRight';
  }

  set statsPosition(value) {
    this.layerConfig.debug.statsPosition = value;
    this._applyDebugConfig();
  }

  get logLevel() {
    return this.layerConfig.debug?.logLevel ?? 'warn';
  }

  set logLevel(value) {
    this.layerConfig.debug.logLevel = value;
    this._applyDebugConfig();
  }

  get performanceLog() {
    return this.layerConfig.debug?.performanceLog ?? false;
  }

  set performanceLog(value) {
    this.layerConfig.debug.performanceLog = Boolean(value);
    this._applyDebugConfig();
  }

  /**
   * 立即应用调试配置
   * @private
   */
  _applyDebugConfig() {
    if (this.system) {
      this.system.setDebugOptions?.(this.layerConfig.debug);
    }
  }


  // ==================== 生命周期方法 ====================

  deserialize(data) {
    this.ensureNode(data);
    this._pendingComplete = data?.complete ?? this._pendingComplete;
    super.deserialize(data);

    // 重新提取配置
    this._mergeConfig(this.extractLayerConfig(data));
    this._vegetationType = data?.vegetationType ?? this._vegetationType;

    this.applySystemConfig();
  }

  get isReady() {
    return super.isReady && !!this.system && this.system.initialized;
  }

  applySystemConfig() {
    this._pendingConfig = this.layerConfig ?? {};

    if (this.app?.sceneInitializing && this.app?.eventsManger) {
      this._registerSceneLoading();
      return;
    }

    this.initializeSystem(this._pendingConfig);
  }

  initializeSystem(config) {
    const initStart = performance.now();
    console.log(`[VegetationProxy] 🚀 开始初始化植被系统 - 图层: "${this.layerId}"`);
    
    this._removeSceneLoading();
    this._clearInstanceProxies();
    
    if (this.node?.markPending) {
      this.node.markPending();
    }

    // 验证配置
    try {
      ConfigValidator.validateLayerConfig(config, this.layerId);
      const suggestions = ConfigValidator.getSuggestions(config);
      if (suggestions.length > 0) {
        console.info(`[VegetationProxy] 💡 优化建议:`, suggestions);
      }
    } catch (error) {
      console.error(`[VegetationProxy] ⚠️ 配置验证失败:`, error.message);
    }

    const manager = VegetationSystemManager.getInstance(this.app);
    const entry = manager.getOrCreateSystem({
      app: this.app,
      scene: this.node,
      camera: this.app?.activeCamera,
      renderer: this.app?.renderer,
      baseConfig: {
        enableMetrics: true,
        useWorker: this.layerConfig.performance?.worker?.enabled ?? true
      }
    });
    this.system = entry.system;

    this._initPromise = manager
      .registerLayer(this.layerId, config)
      .then(() => {
        console.log(`[VegetationProxy] 🎉 初始化完成！耗时: ${(performance.now() - initStart).toFixed(2)}ms`);
        this._handleReady();
      })
      .catch(error => {
        console.error('[VegetationProxy] ❌ 初始化失败', error);
      });
  }

  _handleReady() {
    if (this.node?.markReady) {
      this.node.markReady();
    }
    this._createInstanceProxies();
    this._flushPendingComplete();
    // 保存初始配置作为"已应用"状态
    this._lastAppliedConfig = JSON.parse(JSON.stringify(this.layerConfig));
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
      this.initializeSystem(this._pendingConfig ?? this.layerConfig ?? {});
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

  // ==================== 配置管理方法 ====================

  /**
   * 获取完整配置
   */
  getConfig() {
    return JSON.parse(JSON.stringify(this.layerConfig));
  }

  /**
   * 设置完整配置（会标记所有属性为 dirty）
   */
  setConfig(config) {
    this._mergeConfig(config);
    this._dirtyFlags.needsRebuild = true;
    this._dirtyFlags.changedProps.add('fullConfig');
  }

  /**
   * 导出配置为 JSON 字符串
   */
  exportConfig() {
    return JSON.stringify(this.layerConfig, null, 2);
  }

  /**
   * 从 JSON 字符串导入配置
   */
  importConfig(jsonString) {
    try {
      const config = JSON.parse(jsonString);
      this.setConfig(config);
      return true;
    } catch (error) {
      console.error('[VegetationProxy] Import config failed:', error);
      return false;
    }
  }

  /**
   * 重置为默认配置
   */
  resetToDefault() {
    this.layerConfig = this._createDefaultConfig();
    this._dirtyFlags.needsRebuild = true;
    this._dirtyFlags.changedProps.add('resetToDefault');
  }

  /**
   * 获取统计信息
   */
  getStats() {
    const manager = VegetationSystemManager.getInstance(this.app);
    const stats = manager.getStats();
    return stats?.layers?.[this.layerId] || null;
  }

  /**
   * 获取实时统计（用于 UI 显示）
   */
  getRuntimeStats() {
    const layerState = this.system?.layerStates?.get(this.layerId);
    if (!layerState) return null;

    return {
      totalInstances: this._totalInstanceCount || 0,
      visibleInstances: layerState.visibleCount || 0,
      lod0Count: layerState.lod0Count || 0,
      lod1Count: layerState.lod1Count || 0,
      lod2Count: layerState.lod2Count || 0,
      impostorCount: layerState.impostorCount || 0,
      culledCount: layerState.culledCount || 0,
      drawCalls: layerState.drawCalls || 0,
      triangles: layerState.triangles || 0,
      memoryUsage: layerState.memoryUsage || 0,
      updateTime: layerState.updateTime || 0
    };
  }


  // ==================== 实例管理方法 ====================

  /**
   * 为每个植被实例创建代理（懒加载模式）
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

    this._clearInstanceProxies();

    const { instanceReferences, scatterInstances } = layerState;
    if (!instanceReferences || instanceReferences.size === 0) {
      if (!layerState.spawnComplete) {
        this._scheduleInstanceProxyCreation();
        return;
      }
      console.info(`[VegetationLayerProxy] No instances for layer "${this.layerId}"`);
      return;
    }

    this._instanceReferences = instanceReferences;
    this._scatterInstances = scatterInstances;
    this._totalInstanceCount = instanceReferences.size;

    console.info(`[VegetationLayerProxy] Registered ${this._totalInstanceCount} instances (lazy loading)`);
  }

  /**
   * 创建单个实例代理
   * @private
   */
  _createSingleInstanceProxy(instanceId, reference, scatterInstances) {
    const proxyId = `${this.layerId}_instance_${instanceId}`;
    if (this.instanceProxies.has(proxyId)) return;

    let scatterData = null;
    if (scatterInstances) {
      if (scatterInstances[instanceId]?.id === instanceId) {
        scatterData = scatterInstances[instanceId];
      } else {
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

    this.instanceProxies.set(proxyId, instanceProxy);
  }

  /**
   * 延迟创建实例代理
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
        requestAnimationFrame(checkAndCreate);
      }
    };

    requestAnimationFrame(checkAndCreate);
  }

  /**
   * 通过实例 ID 获取代理（懒加载）
   */
  getInstance(instanceId) {
    let proxy = this.instanceProxies.get(instanceId);
    if (proxy) return proxy;

    const match = instanceId.match(/_instance_(\d+)$/);
    if (match) {
      const index = parseInt(match[1], 10);
      return this._lazyCreateInstanceProxy(index);
    }
    return undefined;
  }

  /**
   * 通过索引获取代理（懒加载）
   */
  getInstanceByIndex(index) {
    const proxyId = `${this.layerId}_instance_${index}`;
    let proxy = this.instanceProxies.get(proxyId);
    if (proxy) return proxy;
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

    this._createSingleInstanceProxy(index, reference, this._scatterInstances);
    return this.instanceProxies.get(`${this.layerId}_instance_${index}`);
  }

  /**
   * 获取所有实例代理
   */
  getAllInstances(forceCreate = false) {
    if (forceCreate && this._instanceReferences) {
      this._batchCreateAllProxies();
    }
    return this.instanceProxies;
  }

  /**
   * 遍历所有实例
   */
  forEachInstance(callback, options = { lazy: true }) {
    if (options.lazy && this._instanceReferences) {
      this._instanceReferences.forEach((reference, index) => {
        const proxy = this.getInstanceByIndex(index);
        if (proxy) {
          callback(proxy, `${this.layerId}_instance_${index}`);
        }
      });
    } else {
      this.instanceProxies.forEach(callback);
    }
  }

  /**
   * 获取实例数量
   */
  getInstanceCount() {
    return this._totalInstanceCount || this.instanceProxies.size;
  }

  /**
   * 获取已创建的代理数量
   */
  getCreatedProxyCount() {
    return this.instanceProxies.size;
  }

  /**
   * 批量异步创建所有代理
   * @private
   */
  async _batchCreateAllProxies() {
    if (!this._instanceReferences || this._batchCreating) return;
    this._batchCreating = true;

    const BATCH_SIZE = 100;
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
        if (typeof requestIdleCallback !== 'undefined') {
          requestIdleCallback(processBatch);
        } else {
          setTimeout(processBatch, 0);
        }
      } else {
        this._batchCreating = false;
        console.info(`[VegetationLayerProxy] Batch creation complete: ${this.instanceProxies.size} proxies`);
      }
    };

    if (typeof requestIdleCallback !== 'undefined') {
      requestIdleCallback(processBatch);
    } else {
      setTimeout(processBatch, 0);
    }
  }

  _registerInstanceProxy(instanceId, instanceProxy) {
    this.instanceProxies.set(instanceId, instanceProxy);
  }

  addInstanceToChildren(instanceId) {
    const proxy = this.instanceProxies.get(instanceId);
    if (proxy && !this.children.includes(proxy)) {
      this.add(proxy);
    }
  }

  _unregisterInstanceProxy(instanceId) {
    const proxy = this.instanceProxies.get(instanceId);
    if (proxy) {
      this.instanceProxies.delete(instanceId);
      const index = this.children.indexOf(proxy);
      if (index !== -1) {
        this.children.splice(index, 1);
      }
    }
  }

  _clearInstanceProxies() {
    this.instanceProxies.forEach((proxy, id) => {
      this._unregisterInstanceProxy(id);
    });
    this.instanceProxies.clear();
    this._instanceReferences = null;
    this._scatterInstances = null;
    this._totalInstanceCount = 0;
    this._batchCreating = false;
  }

  // ==================== 覆盖 LayerProxy 方法 ====================

  set visible(value) {
    super.visible = value;
  }

  get visible() {
    return super.visible;
  }

  remove() {
    this._clearInstanceProxies();
    this.disposeSystem();
  }

  removeFromParent() {
    this._clearInstanceProxies();
    this.disposeSystem();
    super.removeFromParent();
  }

  // ==================== 兼容性方法（保留旧 API）====================

  /**
   * @deprecated 使用 apply() 代替
   */
  async rebuildLayer() {
    console.warn('[VegetationProxy] rebuildLayer() is deprecated, use apply() instead');
    this._dirtyFlags.needsRebuild = true;
    return this.apply();
  }

  /**
   * @deprecated 使用 apply() 代替
   */
  async updateLayerConfig(partialConfig) {
    console.warn('[VegetationProxy] updateLayerConfig() is deprecated, use setters + apply() instead');
    this._mergeConfig(partialConfig);
    this._dirtyFlags.needsUpdate = true;
    return this.apply();
  }

  /**
   * @deprecated 使用 setConfig() + apply() 代替
   */
  async updateConfig(config, rebuild = true) {
    console.warn('[VegetationProxy] updateConfig() is deprecated, use setConfig() + apply() instead');
    this.setConfig(config);
    if (rebuild) {
      this._dirtyFlags.needsRebuild = true;
    }
    return this.apply();
  }

  /**
   * @deprecated 使用 apply() 代替
   */
  async smartUpdate(changes) {
    console.warn('[VegetationProxy] smartUpdate() is deprecated, use setters + apply() instead');
    this._mergeConfig(changes);
    
    for (const key of Object.keys(changes)) {
      if (VegetationLayerProxy.REBUILD_PROPS.has(key)) {
        this._dirtyFlags.needsRebuild = true;
        break;
      }
    }
    if (!this._dirtyFlags.needsRebuild) {
      this._dirtyFlags.needsUpdate = true;
    }
    
    return this.apply();
  }
}

// 导出
export { VegetationLayerProxy as default, VegetationLayerProxy };
export const VegetationProxy = VegetationLayerProxy;
