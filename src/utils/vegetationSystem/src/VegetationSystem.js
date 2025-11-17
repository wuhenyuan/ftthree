/* eslint-disable import/no-named-as-default */
/* eslint-disable no-param-reassign */
/* eslint-disable no-await-in-loop */
/* eslint-disable no-restricted-syntax */
/* eslint-disable lines-between-class-members */

import * as THREE from 'three';
// @ts-ignore
// eslint-disable-next-line import/extensions
import { TreePreset } from '../lib/presets/index';
import { InstancedMesh2 } from '../lib/instanced-mesh';
import TemplateCache from './resources/TemplateCache';
import ResourceManager from './resources/ResourceManager';
import ScatterManager from './scatter/ScatterManager';
import InstancedMeshAdapter from './instancing/InstancedMeshAdapter';

const sharedTemplateCaches = new WeakMap();

/**
 * Acquire a shared TemplateCache for the given app and key.
 *  @param {Object} app - The application instance.
 *  @param {string} key - The shared cache key.
 *  @returns {Object|null} The shared TemplateCache entry or null if not found.
 */
function acquireSharedTemplateCache(app, key) {
  if (!app || !key) {
    return null;
  }
  let map = sharedTemplateCaches.get(app);
  if (!map) {
    map = new Map();
    sharedTemplateCaches.set(app, map);
  }
  let entry = map.get(key);
  if (!entry) {
    entry = { cache: new TemplateCache(), refCount: 0 };
    map.set(key, entry);
  }
  entry.refCount += 1;
  return entry;
}

function releaseSharedTemplateCache(app, key) {
  if (!app || !key) {
    return;
  }
  const map = sharedTemplateCaches.get(app);
  if (!map) {
    return;
  }
  const entry = map.get(key);
  if (!entry) {
    return;
  }
  entry.refCount -= 1;
  if (entry.refCount <= 0) {
    if (entry.cache?.clear) {
      entry.cache.clear();
    }
    map.delete(key);
  }
}

export default class VegetationSystem {
  app;
  config;
  templateCache;
  renderer;
  sceneOverride;
  cameraOverride;
  rendererOverride;
  sharedCacheKey;
  sharedCacheEntry;
  ownsTemplateCache;

  layerStates = new Map();
  layerOrder = [];
  elapsedTime = 0;
  statsUpdateTimer = 0;
  cameraDirection = new THREE.Vector3();

  initialized = false;
  stats = {
    ready: false,
    instanceCount: 0,
    visibleCount: 0,
    drawCalls: 0,
    lod0Count: 0,
    lod2Count: 0,
    lastFrameTime: 0,
    layers: {}
  };

  constructor(options) {
    this.app = options.app;
    this.config = { ...(options.config ?? {}) };
    this.sceneOverride = options.scene ?? null;
    this.cameraOverride = options.camera ?? null;
    this.rendererOverride = options.renderer ?? null;

    this.sharedCacheKey = options.sharedCacheKey;
    this.sharedCacheEntry = null;
    this.ownsTemplateCache = false;

    if (options.templateCache) {
      this.templateCache = options.templateCache;
    } else if (this.sharedCacheKey) {
      this.sharedCacheEntry = acquireSharedTemplateCache(this.app, this.sharedCacheKey);
      this.templateCache = this.sharedCacheEntry?.cache ?? new TemplateCache();
      this.ownsTemplateCache = !this.sharedCacheEntry;
    } else {
      this.templateCache = new TemplateCache();
      this.ownsTemplateCache = true;
    }
    const renderer = this.getRenderer();
    if (!renderer) {
      throw new Error('[VegetationSystem] Renderer is required for impostor generation.');
    }
    this.renderer = renderer;

    this.initializeLayers();
  }

  async init() {
    if (this.initialized) {
      return;
    }
    await this.rebuild();
    this.stats.ready = true;
    this.initialized = true;
  }

  update(deltaTime) {
    if (!this.initialized) {
      return;
    }
    this.elapsedTime += deltaTime;
    this.statsUpdateTimer += deltaTime;

    if (this.statsUpdateTimer >= 0.25) {
      this.updateStatsFromBuffers();
      this.statsUpdateTimer = 0;
    }

    this.stats.lastFrameTime = deltaTime;
    this.updateCustomUniforms();
  }

  dispose() {
    if (!this.initialized) {
      return;
    }

    const scene = this.getScene();
    this.layerStates.forEach(layer => this.disposeLayer(layer, scene ?? undefined, true));
    this.layerStates.clear();
    this.layerOrder = [];

    if (this.ownsTemplateCache && this.templateCache) {
      this.templateCache.clear();
    }
    if (this.sharedCacheEntry) {
      releaseSharedTemplateCache(this.app, this.sharedCacheKey);
      this.sharedCacheEntry = null;
    }

    this.elapsedTime = 0;
    this.statsUpdateTimer = 0;
    this.initialized = false;
    this.stats = {
      ready: false,
      instanceCount: 0,
      visibleCount: 0,
      drawCalls: 0,
      lod0Count: 0,
      lod2Count: 0,
      lastFrameTime: 0,
      layers: {}
    };
  }

  updateConfig(partial) {
    if (!partial) {
      return;
    }

    this.mergeSystemConfig(partial);
    this.initializeLayers();

    if (!this.initialized) {
      return;
    }

    this.rebuild().catch(error => {
      console.error('[VegetationSystem] Failed to rebuild vegetation system', error);
    });
  }

  getStats() {
    const layerStats = Object.fromEntries(
      Object.entries(this.stats.layers).map(([key, value]) => [key, { ...value }])
    );
    return {
      ...this.stats,
      layers: layerStats
    };
  }

  async rebuild() {
    const scene = this.getScene();
    if (!scene) {
      console.warn('[VegetationSystem] Scene is not available, skip rebuild');
      return;
    }

    for (const name of this.layerOrder) {
      const layer = this.layerStates.get(name);
      if (!layer) {
        continue;
      }
      await this.rebuildLayer(scene, layer);
    }

    this.updateStatsFromBuffers();
  }

  async rebuildLayer(scene, layer) {
    this.releaseLayerResources(layer);

    if (layer.instancedAdapter) {
      layer.instancedAdapter.dispose(scene);
      layer.instancedAdapter = null;
    }

    this.clearInstances(layer);
    layer.scatterManager = null;
    layer.scatterInstances = [];

    layer.resourceManager.setImpostorOptions(layer.config.impostor);
    layer.activePresets = this.resolveActivePresets(layer.config);

    if (!layer.activePresets.length) {
      return;
    }

    const requests = layer.activePresets.map(preset => ({ preset }));
    layer.preparedTemplates = await this.templateCache.prepare(requests);
    layer.templateHandleMap.clear();
    layer.preparedTemplates.forEach(handle => {
      if (!layer.templateHandleMap.has(handle.preset)) {
        layer.templateHandleMap.set(handle.preset, handle);
      }
    });

    if (!layer.config.scatter.enabled) {
      layer.scatterManager = null;
      layer.scatterInstances = [];
      layer.instancedAdapter = null;
      return;
    }

    this.generateScatter(layer);

    const presetCounts = new Map();
    layer.scatterInstances.forEach(instance => {
      presetCounts.set(instance.preset, (presetCounts.get(instance.preset) ?? 0) + 1);
    });

    const capacities = layer.activePresets.map(preset => ({
      preset,
      lod: 0,
      count: Math.max(1, presetCounts.get(preset) ?? 0)
    }));

    layer.instancedAdapter = new InstancedMeshAdapter(this.renderer, layer.resourceManager);
    await layer.instancedAdapter.init({
      presets: layer.activePresets,
      templateHandles: layer.templateHandleMap,
      scene,
      capacities,
      lod: {
        impostorDistance: layer.config.lod.impostorDistance,
        hysteresis: layer.config.lod.hysteresis
      },
      visibility: {
        bvhMargin: layer.config.visibility?.bvhMargin
      }
    });

    this.spawnAllInstances(layer);
  }

  spawnAllInstances(layer) {
    if (!layer.instancedAdapter) {
      return;
    }

    this.clearInstances(layer);

    const newReferences = new Map();
    layer.scatterInstances.forEach(instance => {
      const reference = layer.instancedAdapter?.allocateInstance(
        instance.preset,
        0,
        instance.position,
        instance.rotation,
        instance.scale
      );
      if (reference) {
        newReferences.set(instance.id, reference);
      }
    });
    layer.instanceReferences = newReferences;
  }

  clearInstances(layer) {
    if (!layer.instanceReferences.size || !layer.instancedAdapter) {
      layer.instanceReferences.clear();
      return;
    }
    layer.instanceReferences.forEach(reference => {
      layer.instancedAdapter?.freeInstance(reference);
    });
    layer.instanceReferences.clear();
  }

  generateScatter(layer) {
    // eslint-disable-next-line prefer-destructuring
    const scatter = layer.config.scatter;
    layer.scatterManager = new ScatterManager({
      presets: layer.activePresets,
      count: scatter.count,
      radius: scatter.radius,
      minRadius: scatter.minRadius,
      seed: scatter.seed,
      scale: scatter.scale,
      rotation: scatter.rotation,
      distribution: scatter.distribution,
      areaSize: scatter.areaSize,
      origin: scatter.origin
    });
    layer.scatterInstances = layer.scatterManager.generate();
  }

  updateStatsFromBuffers() {
    let totalInstances = 0;
    let totalVisible = 0;
    let totalDrawCalls = 0;
    let totalLod0 = 0;
    let totalLod2 = 0;

    const layerStats = {};

    this.layerStates.forEach((layer, name) => {
      const instances = layer.scatterInstances.length;

      let visible = instances;
      let drawCalls = 0;
      let lod0 = instances;
      let lod2 = 0;

      if (layer.instancedAdapter) {
        const usage = layer.instancedAdapter.getUsageStats();
        visible = usage.instances;
        drawCalls = usage.drawCalls;
        lod0 = usage.lodBreakdown[0] ?? 0;
        lod2 = usage.lodBreakdown[2] ?? 0;
      }

      layerStats[name] = {
        instanceCount: instances,
        visibleCount: visible,
        drawCalls,
        lod0Count: lod0,
        lod2Count: lod2
      };

      totalInstances += instances;
      totalVisible += visible;
      totalDrawCalls += drawCalls;
      totalLod0 += lod0;
      totalLod2 += lod2;
    });

    this.stats.instanceCount = totalInstances;
    this.stats.visibleCount = totalVisible;
    this.stats.drawCalls = totalDrawCalls;
    this.stats.lod0Count = totalLod0;
    this.stats.lod2Count = totalLod2;
    this.stats.layers = layerStats;
    this.stats.ready = this.initialized;
  }

  resolveActivePresets(config) {
    if (config.presets.length > 0) {
      return Array.from(new Set(config.presets));
    }
    return Object.keys(TreePreset);
  }

  initializeLayers() {
    const normalizedLayers = this.buildNormalizedLayers();
    const scene = this.getScene();

    this.layerStates.forEach((layer, name) => {
      if (!normalizedLayers.has(name)) {
        this.disposeLayer(layer, scene ?? undefined, true);
        this.layerStates.delete(name);
      }
    });

    this.layerOrder = [];

    normalizedLayers.forEach((config, name) => {
      this.layerOrder.push(name);
      let layer = this.layerStates.get(name);
      if (!layer) {
        layer = this.createLayerState(name, config);
        this.layerStates.set(name, layer);
      } else {
        layer.config = config;
        layer.resourceManager.setImpostorOptions(config.impostor);
        layer.activePresets = this.resolveActivePresets(config);
      }
    });
  }

  createLayerState(name, config) {
    const resourceManager = new ResourceManager(this.renderer, config.impostor);
    return {
      name,
      config,
      resourceManager,
      activePresets: this.resolveActivePresets(config),
      preparedTemplates: [],
      templateHandleMap: new Map(),
      scatterManager: null,
      scatterInstances: [],
      instancedAdapter: null,
      instanceReferences: new Map()
    };
  }

  disposeLayer(layer, scene, disposeResources = false) {
    this.releaseLayerResources(layer);
    this.clearInstances(layer);

    if (layer.instancedAdapter) {
      layer.instancedAdapter.dispose(scene);
      layer.instancedAdapter = null;
    }

    layer.scatterManager = null;
    layer.scatterInstances = [];
    layer.instanceReferences.clear();

    if (disposeResources) {
      layer.resourceManager.clear();
    }
  }

  releaseLayerResources(layer) {
    if (!layer.preparedTemplates.length) {
      return;
    }
    layer.preparedTemplates.forEach(handle => {
      layer.resourceManager.releaseTemplate(handle, 0);
      if (handle.lodMap?.[2]) {
        layer.resourceManager.releaseTemplate(handle, 2);
      }
    });
    layer.preparedTemplates = [];
    layer.templateHandleMap.clear();
  }

  buildNormalizedLayers() {
    const layers = new Map();
    const layersConfig = this.config.layers ?? { default: {} };

    const baseLayer = {
      presets: this.config.presets,
      scatter: this.config.scatter,
      visibility: this.config.visibility,
      lod: this.config.lod,
      impostor: this.config.impostor
    };

    Object.entries(layersConfig).forEach(([name, layerConfig]) => {
      const merged = this.mergeLayerConfig(baseLayer, layerConfig ?? {});
      const normalized = this.normalizeLayerConfig(merged);
      layers.set(name, normalized);
    });

    return layers;
  }

  mergeLayerConfig(base, override) {
    const result = {
      presets: override.presets ?? base.presets,
      scatter: this.mergeScatterConfig(base.scatter, override.scatter),
      visibility: { ...(base.visibility ?? {}), ...(override.visibility ?? {}) },
      lod: { ...(base.lod ?? {}), ...(override.lod ?? {}) },
      impostor: { ...(base.impostor ?? {}), ...(override.impostor ?? {}) }
    };
    return result;
  }

  mergeSystemConfig(partial) {
    if (partial.enableMetrics !== undefined) {
      this.config.enableMetrics = partial.enableMetrics;
    }

    if (partial.presets) {
      this.config.presets = [...partial.presets];
    }

    if (partial.scatter) {
      this.config.scatter = this.mergeScatterConfig(this.config.scatter, partial.scatter);
    }

    if (partial.visibility) {
      this.config.visibility = { ...(this.config.visibility ?? {}), ...partial.visibility };
    }

    if (partial.lod) {
      this.config.lod = { ...(this.config.lod ?? {}), ...partial.lod };
    }

    if (partial.impostor) {
      this.config.impostor = { ...(this.config.impostor ?? {}), ...partial.impostor };
    }

    if (partial.layers) {
      const existingLayers = this.config.layers ?? {};
      Object.entries(partial.layers).forEach(([name, layer]) => {
        const current = existingLayers[name] ?? {};
        existingLayers[name] = this.mergeLayerConfig(current, layer ?? {});
      });
      this.config.layers = existingLayers;
    }
  }

  mergeScatterConfig(base, override) {
    if (!base && !override) {
      return undefined;
    }
    const result = { ...(base ?? {}) };
    if (override) {
      Object.assign(result, override);
      if (override.scale) {
        result.scale = { ...(base?.scale ?? {}), ...override.scale };
      }
      if (override.areaSize) {
        result.areaSize = { ...override.areaSize };
      }
    }
    return result;
  }

  normalizeLayerConfig(config) {
    const scatter = this.normalizeScatterConfig(config.scatter);
    const impostor = this.normalizeImpostorConfig(config.impostor);
    const lod = {
      impostorDistance: config.lod?.impostorDistance ?? 0,
      hysteresis: config.lod?.hysteresis ?? 30
    };
    return {
      presets: config.presets ? [...config.presets] : [],
      scatter,
      visibility: config.visibility ? { ...config.visibility } : undefined,
      lod,
      impostor
    };
  }

  normalizeScatterConfig(scatter) {
    const config = scatter ?? {};
    return {
      enabled: config.enabled ?? true,
      count: config.count ?? 5000,
      radius: config.radius ?? 10000,
      minRadius: config.minRadius ?? 50,
      seed: config.seed,
      scale: {
        min: config.scale?.min ?? 0.85,
        max: config.scale?.max ?? 1.25
      },
      rotation: config.rotation ?? 'randomY',
      distribution: config.distribution ?? 'disk',
      areaSize: config.areaSize
        ? { width: config.areaSize.width, height: config.areaSize.height }
        : undefined,
      origin: config.origin
    };
  }

  normalizeImpostorConfig(impostor) {
    const config = impostor ?? {};
    return {
      spritesPerSide: config.spritesPerSide ?? 24,
      textureSize: config.textureSize ?? 2048,
      alphaClamp: config.alphaClamp ?? 0.12,
      useHemiOctahedron: config.useHemiOctahedron ?? true,
      cameraFactor: config.cameraFactor,
      baseMaterial: config.baseMaterial ?? THREE.MeshStandardMaterial
    };
  }

  updateCustomUniforms() {
    const camera = this.getCamera();
    if (!camera?.getWorldDirection) {
      return;
    }

    camera.getWorldDirection(this.cameraDirection);

    this.layerStates.forEach(layer => {
      if (!layer.instancedAdapter) {
        return;
      }
      const group = layer.instancedAdapter.getGroup();
      group.traverse(object => {
        if (!(object instanceof InstancedMesh2)) {
          return;
        }
        const materials = Array.isArray(object.material) ? object.material : [object.material];
        materials.forEach(material => {
          if (!material) {
            return;
          }
          const uniforms = material?.userData?.customUniforms;
          if (!uniforms) {
            return;
          }
          if (uniforms.time) {
            uniforms.time.value = this.elapsedTime;
          }
          if (uniforms.camDir?.value) {
            uniforms.camDir.value.copy(this.cameraDirection);
          }
        });
      });
    });
  }

  getRenderer() {
    if (this.rendererOverride) {
      return this.rendererOverride;
    }
    return this.app?.renderer;
  }

  getScene() {
    if (this.sceneOverride) {
      return this.sceneOverride;
    }
    const rendererWrapper = this.app?.renderer;
    if (!rendererWrapper) {
      return null;
    }
    return this.app.scene;
  }

  getCamera() {
    if (this.cameraOverride) {
      return this.cameraOverride;
    }
    const rendererWrapper = this.app?.renderer;
    if (!rendererWrapper) {
      return null;
    }
    return this.app.activeCamera;
  }
}




