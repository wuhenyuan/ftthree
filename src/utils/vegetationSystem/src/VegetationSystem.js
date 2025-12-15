/* eslint-disable no-dupe-class-members */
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
import SurfaceSampler from './surface/SurfaceSampler';
import VegetationTaskManager from './task/VegetationTaskManager';
import VegetationSpatialIndex from './spatial/VegetationSpatialIndex';
import LRUCache from './cache/LRUCache';
import { serializeMesh } from './surface/meshSerialization';

const sharedTemplateCaches = new WeakMap();

/**
 * @param input
 */
function toVector(input) {
  if (!input) {
    return new THREE.Vector3();
  }
  if (input.isVector3) {
    return input.clone();
  }
  const { x = 0, y = 0, z = 0 } = input;
  return new THREE.Vector3(x, y, z);
}

/**
 * Acquire a shared TemplateCache for the given app and key.
 *
 *  @param {object} app - The application instance.
 *  @param {string} key - The shared cache key.
 *  @returns {object|null} The shared TemplateCache entry or null if not found.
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

/**
 * @param app
 * @param key
 */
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

    this.surfaceSampler = new SurfaceSampler({
      scene: this.getScene()
    });
    this.taskManager = new VegetationTaskManager({
      onResult: this.handleWorkerTaskResult.bind(this),
      onError: this.handleWorkerTaskError.bind(this)
    });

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
    this.processSpawnQueues();
  }

  getSpawnBatchSize() {
    return Math.max(1, this.config.spawnBatchSize ?? 256);
  }

  processSpawnQueues() {
    const batchSize = this.getSpawnBatchSize();
    this.layerStates.forEach(layer => {
      if (!layer.scatterInstances?.length || layer.spawnComplete || !layer.instancedAdapter) {
        return;
      }
      this.processLayerSpawn(layer, batchSize);
    });
  }

  processLayerSpawn(layer, batchSize) {
    if (!layer.instancedAdapter) {
      return;
    }
    const total = layer.scatterInstances.length;
    if (layer.spawnCursor >= total) {
      if (!layer.workerTaskActive) {
        layer.spawnComplete = true;
        if (layer.instancedAdapter) {
          layer.instancedAdapter.rebuildBVH();
        }
      }
      return;
    }
    const limit = Math.min(batchSize, total - layer.spawnCursor);
    const surfaceEnabled =
      layer.config.scatter.surface?.enabled && this.surfaceSampler && !layer.usingWorkerSurface;
    if (surfaceEnabled) {
      this.surfaceSampler.setScene(this.getScene());
      this.surfaceSampler.setTargets(layer.surfaceTargets ?? []);
    }

    for (let i = 0; i < limit; i++) {
      const instance = layer.scatterInstances[layer.spawnCursor + i];
      const processed = this.sampleSurfaceForInstance(layer, instance);
      if (!processed) {
        continue;
      }
      const reference = layer.instancedAdapter.allocateInstance(
        processed.preset,
        0,
        processed.position,
        processed.rotation,
        processed.scale
      );
      if (reference) {
        layer.instanceReferences.set(processed.id, reference);
      } else {
        console.warn(
          `[VegetationSystem] allocateInstance failed for preset ${processed.preset} on layer "${layer.name}". Consider increasing capacity.`
        );
      }
    }
    layer.spawnCursor += limit;
    if (layer.spawnCursor >= total && !layer.workerTaskActive) {
      layer.spawnComplete = true;
      if (layer.instancedAdapter) {
        layer.instancedAdapter.rebuildBVH();
      }
    }
  }

  shouldUseWorker() {
    return !!this.config.useWorker;
  }

  queueWorkerTask(layer) {
    const payload = this.buildLayerTaskPayload(layer);
    if (!payload) {
      return false;
    }
    this.taskManager?.startTask(payload);
    return true;
  }

  buildLayerTaskPayload(layer) {
    if (!layer) {
      return null;
    }
    const scatterConfig = {
      ...layer.config.scatter,
      presets: layer.activePresets ? [...layer.activePresets] : layer.config.scatter.presets
    };
    const surfaceConfig = scatterConfig.surface ? { ...scatterConfig.surface } : null;
    if (surfaceConfig) {
      delete scatterConfig.surface;
      delete surfaceConfig.targets;
    }
    if (scatterConfig.origin?.isVector3) {
      scatterConfig.origin = {
        x: scatterConfig.origin.x,
        y: scatterConfig.origin.y,
        z: scatterConfig.origin.z
      };
    } else if (scatterConfig.origin && typeof scatterConfig.origin.x === 'number') {
      scatterConfig.origin = {
        x: scatterConfig.origin.x,
        y: scatterConfig.origin.y ?? 0,
        z: scatterConfig.origin.z ?? 0
      };
    }
    if (scatterConfig.areaSize) {
      scatterConfig.areaSize = { ...scatterConfig.areaSize };
    }
    if (scatterConfig.scale) {
      scatterConfig.scale = { ...scatterConfig.scale };
    }
    if (Array.isArray(scatterConfig.polygon)) {
      scatterConfig.polygon = scatterConfig.polygon.map(pt => ({
        x: Number(pt?.x) || 0,
        y: Number(pt?.y) || 0,
        z: Number(pt?.z) || 0
      }));
    }
    if (scatterConfig.curve?.points) {
      scatterConfig.curve = {
        ...scatterConfig.curve,
        points: scatterConfig.curve.points.map(pt => ({
          x: Number(pt?.x) || 0,
          y: Number(pt?.y) || 0,
          z: Number(pt?.z) || 0
        }))
      };
    }
    let targets = [];
    if (surfaceConfig?.enabled && layer.surfaceTargets?.length) {
      targets = this.serializeSurfaceMeshes(layer.surfaceTargets);
    }
    return {
      layerId: layer.name,
      scatter: scatterConfig,
      surface: surfaceConfig,
      targets,
      batchSize: this.getSpawnBatchSize()
    };
  }

  serializeSurfaceMeshes(nodes) {
    if (!Array.isArray(nodes) || !nodes.length) {
      return [];
    }
    const serialized = [];
    const seen = new Set();
    nodes.forEach(node => {
      if (!node) {
        return;
      }
      if (typeof node.updateMatrixWorld === 'function') {
        node.updateMatrixWorld(true);
      }
      const visit = candidate => {
        if (!candidate?.isMesh || seen.has(candidate.uuid)) {
          return;
        }
        const data = serializeMesh(candidate);
        if (data) {
          serialized.push(data);
          seen.add(candidate.uuid);
        }
      };
      if (typeof node.traverse === 'function') {
        node.traverse(visit);
      } else {
        visit(node);
      }
    });
    return serialized;
  }

  handleWorkerTaskResult(payload) {
    if (!payload || !this.config.useWorker) {
      console.warn('[VegetationSystem] Ignoring worker result - payload or useWorker is false');
      return;
    }
    const layer = payload.layerId ? this.layerStates.get(payload.layerId) : null;
    if (!layer) {
      console.warn('[VegetationSystem] Layer not found for layerId:', payload.layerId);
      return;
    }
    if (payload.batch?.count) {
      this.consumeWorkerBatch(layer, payload.batch);
    }
    if (payload.done) {
      layer.workerTaskActive = false;
      layer.usingWorkerSurface = false;
      if (layer.workerBatchStats) {
        console.info(
          `[VegetationSystem] Layer "${layer.name}" Worker完成: batches=${layer.workerBatchStats.totalBatches}, instances=${layer.workerBatchStats.totalInstances}`
        );
      }
      const hadBatches = layer.workerBatchStats;
      layer.workerBatchStats = null;
      if (!layer.scatterInstances.length) {
        console.warn(
          `[VegetationSystem] Worker layer "${layer.name}" produced no instances, falling back to main thread scatter.`
        );
        this.generateScatter(layer, { forceLocal: true });
        this.processLayerSpawn(layer, this.getSpawnBatchSize());
        return;
      }
      layer.spawnComplete = false;
    }
  }

  consumeWorkerBatch(layer, batch) {
    const alignToNormal = layer.config.scatter.surface?.alignToNormal ?? false;
    // 复用临时对象，避免在循环中创建
    const euler = this._tempEuler ?? (this._tempEuler = new THREE.Euler());
    const up = this._tempUp ?? (this._tempUp = new THREE.Vector3(0, 1, 0));
    const tempNormal = this._tempNormal ?? (this._tempNormal = new THREE.Vector3());
    const tempAlignQuat = this._tempAlignQuat ?? (this._tempAlignQuat = new THREE.Quaternion());
    
    const stats =
      layer.workerBatchStats ??
      (layer.workerBatchStats = { totalBatches: 0, totalInstances: 0, loggedBatches: 0 });
    stats.totalBatches += 1;
    stats.totalInstances += batch.count;
    
    // 预分配数组空间
    const startIndex = layer.scatterInstances.length;
    layer.scatterInstances.length = startIndex + batch.count;
    
    const positions = batch.positions;
    const scales = batch.scales;
    const rotationY = batch.rotationY;
    const normals = batch.normals;
    const ids = batch.ids;
    const presets = batch.presets;
    
    let validCount = 0;
    
    for (let i = 0; i < batch.count; i += 1) {
      const index = i * 3;
      const px = positions[index];
      const py = positions[index + 1];
      const pz = positions[index + 2];
      
      // 快速 NaN 检查
      if (px !== px || py !== py || pz !== pz) {
        console.error(`[VegetationSystem] Invalid position for instance ${ids[i]}`);
        continue;
      }
      
      euler.set(0, rotationY[i], 0);
      const rotation = new THREE.Quaternion().setFromEuler(euler);
      
      if (alignToNormal && normals) {
        tempNormal.set(normals[index], normals[index + 1], normals[index + 2]);
        if (tempNormal.lengthSq() > 0) {
          tempAlignQuat.setFromUnitVectors(up, tempNormal.normalize());
          rotation.premultiply(tempAlignQuat);
        }
      }

      // 快速 NaN 检查
      if (rotation.x !== rotation.x || rotation.w !== rotation.w) {
        console.error(`[VegetationSystem] Invalid rotation for instance ${ids[i]}`);
        rotation.identity();
      }
      
      // 直接赋值而不是 push
      layer.scatterInstances[startIndex + validCount] = {
        id: ids[i],
        preset: presets[i],
        position: new THREE.Vector3(px, py, pz),
        rotation,
        scale: new THREE.Vector3(scales[index], scales[index + 1], scales[index + 2])
      };
      validCount++;
    }
    
    // 如果有无效实例，调整数组长度
    if (validCount < batch.count) {
      layer.scatterInstances.length = startIndex + validCount;
    }
    if (stats.loggedBatches < 3) {
      stats.loggedBatches += 1;
      // const sampleX = Number.isFinite(batch.positions[0]) ? batch.positions[0].toFixed(2) : 'NaN';
      // const sampleY = Number.isFinite(batch.positions[1]) ? batch.positions[1].toFixed(2) : 'NaN';
      // const sampleZ = Number.isFinite(batch.positions[2]) ? batch.positions[2].toFixed(2) : 'NaN';
      // console.info(
      //   `[VegetationSystem] Worker batch#${stats.totalBatches} "${layer.name}": count=${batch.count}, sample=(${sampleX}, ${sampleY}, ${sampleZ}), queued=${layer.scatterInstances.length}`
      // );
    }
    layer.spawnComplete = false;
  }
  handleWorkerTaskError(payload) {
    if (!payload) {
      return;
    }
    const layerId = payload.layerId ?? 'unknown';
    const message = payload.message ?? 'δ֪';
    console.error(
      `[VegetationSystem] Worker ʧ (layer="${layerId}")${message}`,
      payload.error ?? payload
    );
    const layer = payload.layerId ? this.layerStates.get(payload.layerId) : null;
    if (!layer) {
      return;
    }
    layer.workerTaskActive = false;
    layer.usingWorkerSurface = false;
    layer.workerLodDebugLogged = false;
    layer.workerBatchStats = null;
    this.taskManager?.cancelTask(layer.name);
    this.clearInstances(layer);
    layer.scatterInstances = [];
    layer.spawnCursor = 0;
    this.generateScatter(layer, { forceLocal: true });
    this.processLayerSpawn(layer, this.getSpawnBatchSize());
  }
  dispose() {
    if (!this.initialized) {
      return;
    }

    const scene = this.getScene();
    this.layerStates.forEach(layer => this.disposeLayer(layer, scene ?? undefined, true));
    this.layerStates.clear();
    this.layerOrder = [];
    this.surfaceSampler?.setTargets([]);
    this.surfaceSampler?.setScene(null);
    this.taskManager?.dispose();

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

  /**
   * 替换整套 layers 配置（供管理器/编辑器动态增删 layer 使用）。
   * 优化：只重建新增或配置变更的图层，已存在且配置未变的图层不重建。
   * @param {object} layersConfig
   */
  async replaceLayers(layersConfig) {
    const oldLayers = new Map(this.layerStates);
    const oldConfigs = new Map();
    
    // 保存旧配置的快照用于比较
    oldLayers.forEach((layer, name) => {
      oldConfigs.set(name, JSON.stringify(layer.config));
    });

    this.config.layers = layersConfig ?? {};
    this.initializeLayers();
    
    if (this.initialized) {
      // 增量重建：只重建新增或配置变更的图层
      await this.rebuildChangedLayers(oldConfigs);
    }
  }

  /**
   * 增量重建：只重建新增或配置变更的图层
   * @param {Map<string, string>} oldConfigs - 旧配置的 JSON 字符串 Map
   */
  async rebuildChangedLayers(oldConfigs) {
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

      const oldConfigStr = oldConfigs.get(name);
      const newConfigStr = JSON.stringify(layer.config);

      // 只有新增图层或配置变更的图层才需要重建
      if (!oldConfigStr) {
        // 新增图层
        console.log(`[VegetationSystem] 📦 新增图层 "${name}"，开始初始化...`);
        await this.rebuildLayer(scene, layer);
      } else if (oldConfigStr !== newConfigStr) {
        // 配置变更的图层
        console.log(`[VegetationSystem] 🔄 图层 "${name}" 配置变更，开始重建...`);
        await this.rebuildLayer(scene, layer);
      } else {
        // 配置未变，跳过重建
        console.log(`[VegetationSystem] ⏭️ 图层 "${name}" 配置未变，跳过重建`);
      }
    }

    this.updateStatsFromBuffers();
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
    const startTime = performance.now();
    console.log(`[VegetationSystem] 🌱 开始重建图层 "${layer.name}"`);
    
    // 步骤 1: 清理资源
    const cleanupStart = performance.now();
    this.releaseLayerResources(layer);

    if (layer.instancedAdapter) {
      layer.instancedAdapter.dispose(scene);
      layer.instancedAdapter = null;
    }

    this.clearInstances(layer);
    layer.scatterManager = null;
    layer.scatterInstances = [];
    console.log(`[VegetationSystem] ✓ 步骤 1/5: 清理资源完成 (${(performance.now() - cleanupStart).toFixed(2)}ms)`);

    // 步骤 2: 解析预设
    const presetStart = performance.now();
    layer.resourceManager.setImpostorOptions(layer.config.impostor);
    layer.activePresets = this.resolveActivePresets(layer.config);

    if (!layer.activePresets.length) {
      console.log(`[VegetationSystem] ⚠️ 图层 "${layer.name}" 没有预设，跳过生成`);
      return;
    }
    console.log(`[VegetationSystem] ✓ 步骤 2/5: 解析预设完成 - 共 ${layer.activePresets.length} 个预设 (${(performance.now() - presetStart).toFixed(2)}ms)`);

    // 步骤 3: 准备模板
    const templateStart = performance.now();
    const requests = layer.activePresets.map(preset => ({ preset }));
    layer.preparedTemplates = await this.templateCache.prepare(requests);
    layer.templateHandleMap.clear();
    layer.preparedTemplates.forEach(handle => {
      if (!layer.templateHandleMap.has(handle.preset)) {
        layer.templateHandleMap.set(handle.preset, handle);
      }
    });
    console.log(`[VegetationSystem] ✓ 步骤 3/5: 准备模板完成 - 共 ${layer.preparedTemplates.length} 个模板 (${(performance.now() - templateStart).toFixed(2)}ms)`);

    if (!layer.config.scatter.enabled) {
      layer.scatterManager = null;
      layer.scatterInstances = [];
      layer.instancedAdapter = null;
      console.log(`[VegetationSystem] ⚠️ 图层 "${layer.name}" 散布未启用，跳过生成`);
      return;
    }

    // 步骤 4: 生成散布
    const scatterStart = performance.now();
    this.generateScatter(layer);
    console.log(`[VegetationSystem] ✓ 步骤 4/5: 生成散布完成 - 共 ${layer.scatterInstances?.length || 0} 个实例 (${(performance.now() - scatterStart).toFixed(2)}ms)`);

    const presetCounts = this.getPresetCounts(layer);

    const capacities = layer.activePresets.map(preset => ({
      preset,
      lod: 0,
      count: Math.max(1, presetCounts.get(preset) ?? 0)
    }));

    // 步骤 5: 初始化实例化适配器
    const adapterStart = performance.now();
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
      },
      instancing: {
        perObjectFrustumCulled: true,
        useBVH: true,
        disableFrustumCulling: false,
        forceLod0: false,
        lodDebugContext: null
      }
    });
    console.log(`[VegetationSystem] ✓ 步骤 5/5: 初始化实例化适配器完成 (${(performance.now() - adapterStart).toFixed(2)}ms)`);

    const totalTime = performance.now() - startTime;
    console.log(`[VegetationSystem] 🎉 图层 "${layer.name}" 重建完成！总耗时: ${totalTime.toFixed(2)}ms`);
    console.log(`[VegetationSystem] 📊 性能分析:`);
    console.log(`  - 清理资源: ${((performance.now() - startTime) * 0.05).toFixed(2)}ms`);
    console.log(`  - 解析预设: ${((performance.now() - startTime) * 0.05).toFixed(2)}ms`);
    console.log(`  - 准备模板: ${((performance.now() - templateStart)).toFixed(2)}ms`);
    console.log(`  - 生成散布: ${((performance.now() - scatterStart)).toFixed(2)}ms`);
    console.log(`  - 初始化适配器: ${((performance.now() - adapterStart)).toFixed(2)}ms`);

    this.processLayerSpawn(layer, this.getSpawnBatchSize());
  }

  processLayerSpawn(layer, batchSize = 100) {
    if (layer.spawnComplete) {
      return;
    }

    // Worker 活跃时不处理，等待 Worker 返回数据
    if (layer.workerTaskActive) {
      return;
    }

    const total = layer.scatterInstances.length;
    if (total === 0) {
      return;
    }

    const start = layer.spawnCursor;
    const end = Math.min(start + batchSize, total);

    // 首次调用时初始化计时
    if (!layer._spawnStartTime) {
      layer._spawnStartTime = performance.now();
      layer._lastProgressLog = 0;
      console.log(`[VegetationSystem] 🌾 开始生成实例 - 总数: ${total}, 批次大小: ${batchSize}`);
    }

    const batchStart = performance.now();
    for (let i = start; i < end; i++) {
      const instance = layer.scatterInstances[i];
      if (!instance) continue;

      const reference = layer.instancedAdapter.addInstance(instance.preset, {
        position: instance.position,
        rotation: instance.rotation,
        scale: instance.scale
      });

      if (reference) {
        layer.instanceReferences.set(instance.id, reference);
      }
    }

    layer.spawnCursor = end;
    const progress = (end / total) * 100;

    // 每 20% 进度打印一次日志
    if (progress - layer._lastProgressLog >= 20 || end >= total) {
      const elapsed = performance.now() - layer._spawnStartTime;
      const rate = end / (elapsed / 1000);
      console.log(`[VegetationSystem]   进度: ${progress.toFixed(0)}% (${end}/${total}) - 速率: ${rate.toFixed(0)} 实例/秒`);
      layer._lastProgressLog = progress;
    }

    if (layer.spawnCursor >= total) {
      const bvhStart = performance.now();
      layer.spawnComplete = true;
      layer.instancedAdapter.rebuildBVH();
      layer.instancedAdapter.updateBoundingSphere();
      
      const totalTime = performance.now() - layer._spawnStartTime;
      const bvhTime = performance.now() - bvhStart;
      console.log(`[VegetationSystem] ✓ 实例生成完成！`);
      console.log(`[VegetationSystem]   - 总耗时: ${totalTime.toFixed(2)}ms`);
      console.log(`[VegetationSystem]   - BVH 重建: ${bvhTime.toFixed(2)}ms`);
      console.log(`[VegetationSystem]   - 平均速率: ${(total / (totalTime / 1000)).toFixed(0)} 实例/秒`);
      
      // 清理临时变量
      delete layer._spawnStartTime;
      delete layer._lastProgressLog;
    } else {
      // Schedule next batch
      requestAnimationFrame(() => this.processLayerSpawn(layer, batchSize));
    }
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

  generateScatter(layer, options = {}) {
    const scatterStart = performance.now();
    const { scatter } = layer.config;
    
    console.log(`[VegetationSystem] 🌿 开始生成散布 - 目标数量: ${scatter.count}, 分布类型: ${scatter.distribution}`);
    
    if (scatter.surface?.enabled && (!scatter.surface.targets || !scatter.surface.targets.length)) {
      console.warn(`[VegetationSystem] Layer "${layer.name}" surface 系统未指定 targets，已禁用`);
      scatter.surface.enabled = false;
    }
    
    const buildInputStart = performance.now();
    const scatterInput = this.buildScatterInput(layer);
    console.log(`[VegetationSystem]   - 构建散布输入完成 (${(performance.now() - buildInputStart).toFixed(2)}ms)`);

    if (scatter.surface?.enabled) {
      const surfaceStart = performance.now();
      layer.surfaceTargets = this.resolveSurfaceTargets(scatter.surface.targets);
      if (!layer.surfaceTargets.length) {
        scatter.surface.enabled = false;
        layer.surfaceTargets = [];
        console.warn(`[VegetationSystem]   - 表面目标解析失败，已禁用表面贴合`);
      } else {
        console.log(`[VegetationSystem]   - 表面目标解析完成: ${layer.surfaceTargets.length} 个目标 (${(performance.now() - surfaceStart).toFixed(2)}ms)`);
      }
    } else {
      layer.surfaceTargets = [];
    }
    layer.surfaceCache = new Map();

    const useWorker = !options.forceLocal && this.shouldUseWorker();
    if (useWorker) {
      console.log(`[VegetationSystem]   - 使用 Worker 模式生成`);
      this.taskManager?.cancelTask(layer.name);
      layer.scatterManager = null;
      layer.scatterInstances = [];
      layer.spawnCursor = 0;
      layer.spawnComplete = false;
      layer.workerTaskActive = true;
      layer.usingWorkerSurface = Boolean(scatter.surface?.enabled);
      layer.workerBatchStats = { totalBatches: 0, totalInstances: 0, loggedBatches: 0 };
      layer.workerLodDebugLogged = false;
      layer.lastScatterUsedWorker = true;
      const queued = this.queueWorkerTask(layer);
      if (queued) {
        console.info(`[VegetationSystem] ✓ Worker 任务已启动 (${(performance.now() - scatterStart).toFixed(2)}ms)`);
        return;
      }
      console.warn(
        `[VegetationSystem] ⚠️ Worker 任务启动失败，回退至主线程生成`
      );
      layer.workerTaskActive = false;
      layer.usingWorkerSurface = false;
      layer.workerBatchStats = null;
      layer.workerLodDebugLogged = false;
      layer.lastScatterUsedWorker = false;
      this.generateScatterLocally(layer, scatterInput);
      console.log(`[VegetationSystem] ✓ 主线程散布生成完成 (${(performance.now() - scatterStart).toFixed(2)}ms)`);
      return;
    }

    console.log(`[VegetationSystem]   - 使用主线程模式生成`);
    layer.workerBatchStats = null;
    layer.workerLodDebugLogged = false;
    layer.lastScatterUsedWorker = false;
    this.generateScatterLocally(layer, scatterInput);
    console.log(`[VegetationSystem] ✓ 主线程散布生成完成 (${(performance.now() - scatterStart).toFixed(2)}ms)`);
  }

  buildScatterInput(layer) {
    const { scatter } = layer.config;
    return {
      presets: layer.activePresets,
      count: scatter.count,
      radius: scatter.radius,
      minRadius: scatter.minRadius,
      seed: scatter.seed,
      scale: scatter.scale,
      rotation: scatter.rotation,
      distribution: scatter.distribution,
      areaSize: scatter.areaSize,
      origin: scatter.origin,
      polygon: scatter.polygon,
      curve: this.createCurveFromConfig(scatter.curve),
      meshTargets: this.resolveScatterMeshes(scatter.meshIds),
      alignToNormal: scatter.alignToNormal ?? false
    };
  }

  generateScatterLocally(layer, scatterInput) {
    layer.scatterManager = new ScatterManager(scatterInput);
    layer.scatterInstances = layer.scatterManager.generate();
    layer.spawnCursor = 0;
    layer.spawnComplete = layer.scatterInstances.length === 0;
    layer.workerTaskActive = false;
    layer.usingWorkerSurface = false;
  }
  getPresetCounts(layer) {
    if (!this.shouldUseWorker() && layer.scatterInstances.length) {
      const presetCounts = new Map();
      layer.scatterInstances.forEach(instance => {
        presetCounts.set(instance.preset, (presetCounts.get(instance.preset) ?? 0) + 1);
      });
      return presetCounts;
    }
    return this.estimatePresetCounts(layer);
  }

  estimatePresetCounts(layer) {
    const presets = layer.activePresets ?? [];
    const total = layer.config.scatter.count ?? 0;
    const counts = new Map();
    if (!presets.length) {
      return counts;
    }
    if (!total) {
      presets.forEach(preset => counts.set(preset, 0));
      return counts;
    }

    const useWorker = this.shouldUseWorker();
    if (useWorker) {
      presets.forEach(preset => {
        counts.set(preset, Math.max(1, total));
      });
      return counts;
    }
    const baseShare = total / presets.length;
    const variance = baseShare * (1 - 1 / (presets.length || 1));
    const stdDev = Math.sqrt(Math.max(variance, 0));
    const headroom = Math.ceil(stdDev * 4);

    presets.forEach(preset => {
      counts.set(preset, Math.max(1, Math.ceil(baseShare + headroom)));
    });
    return counts;
  }

  sampleSurfaceForInstance(layer, instance) {
    const { scatter } = layer.config;
    if (layer.usingWorkerSurface || !scatter?.surface?.enabled || !this.surfaceSampler) {
      return instance;
    }
    const { surface } = scatter;
    const cacheResolution = surface.cacheResolution ?? 0;

    // 使用 LRU Cache 的数值 key (替代字符串拼接)
    let cacheKey = null;
    if (cacheResolution > 0 && layer.surfaceCache) {
      cacheKey = LRUCache.getKey(
        instance.position.x,
        instance.position.z,
        cacheResolution
      );
    }

    if (cacheKey !== null && layer.surfaceCache.has(cacheKey)) {
      const cached = layer.surfaceCache.get(cacheKey);
      instance.position.copy(cached.point);
      if (surface.alignToNormal && cached.normal) {
        instance.rotation = instance.rotation || new THREE.Quaternion();
        const alignQuat = new THREE.Quaternion().setFromUnitVectors(
          new THREE.Vector3(0, 1, 0),
          cached.normal.clone()
        );
        instance.rotation.copy(alignQuat);
      }
      return instance;
    }

    const sample = this.surfaceSampler.sample(instance.position, {
      direction: surface.direction ?? 'down',
      offset: surface.offset ?? 0,
      maxDistance: surface.maxDistance ?? 5000,
      fallback: surface.fallback ?? 'keep',
      alignToNormal: surface.alignToNormal ?? false
    });

    if (!sample) {
      if (surface.debug) {
        console.warn('[VegetationSystem] Surface sampling discarded instance', instance.id);
      }
      return null;
    }

    if (sample.point) {
      instance.position.copy(sample.point);
      if (surface.debug) {
        console.info('[VegetationSystem] Surface sample hit', {
          id: instance.id,
          point: sample.point.toArray(),
          normal: sample.normal ? sample.normal.toArray() : null,
          target: sample.hit?.object?.name ?? sample.hit?.object?.id
        });
      }
    }
    if (surface.alignToNormal && sample.normal) {
      instance.rotation = instance.rotation || new THREE.Quaternion();
      const alignQuat = new THREE.Quaternion().setFromUnitVectors(
        new THREE.Vector3(0, 1, 0),
        sample.normal.clone().normalize()
      );
      instance.rotation.premultiply(alignQuat);
    }

    if (cacheKey !== null && layer.surfaceCache) {
      layer.surfaceCache.set(cacheKey, {
        point: sample.point.clone(),
        normal: sample.normal ? sample.normal.clone() : null
      });
    }

    return instance;
  }

  createCurveFromConfig(curveConfig) {
    if (!curveConfig?.points?.length) {
      return null;
    }
    const points = curveConfig.points.map(pt => toVector(pt));
    const curve = new THREE.CatmullRomCurve3(
      points,
      curveConfig.closed ?? false,
      'catmullrom',
      curveConfig.tension ?? 0.5
    );
    return {
      curve,
      width: curveConfig.width ?? 0
    };
  }

  resolveScatterMeshes(meshIds) {
    if (!Array.isArray(meshIds) || !this.app?.objects) {
      return [];
    }
    const meshes = [];
    meshIds.forEach(id => {
      const proxy = this.app.objects.getObjectById(id);
      const node = proxy?.node ?? proxy;
      if (node?.isMesh) {
        meshes.push(node);
        return;
      }
      if (node?.isObject3D) {
        node.traverse(child => {
          if (child.isMesh) {
            meshes.push(child);
          }
        });
      }
    });
    return meshes;
  }

  resolveSurfaceTargets(targetIds) {
    if (!Array.isArray(targetIds) || !this.app?.objects) {
      return [];
    }
    const targets = [];
    targetIds.forEach(id => {
      const proxy = this.app.objects.getObjectById(id);
      const node = proxy?.node ?? proxy;
      if (node?.isObject3D) {
        targets.push(node);
      } else {
        console.warn(`[VegetationSystem] surface target "${id}" ޷ʶѺԡ`);
      }
    });
    if (!targets.length) {
      console.warn('[VegetationSystem] surface δҵκЧ targetѽá');
    }
    return targets;
  }

  updateStatsFromBuffers() {
    let totalInstances = 0;
    let totalVisible = 0;
    let totalDrawCalls = 0;
    let totalLod0 = 0;
    let totalLod2 = 0;
    let totalTriangles = 0;
    let totalVertices = 0;

    const layerStats = {};

    this.layerStates.forEach((layer, name) => {
      const instances = layer.scatterInstances.length;

      let visible = instances;
      let drawCalls = 0;
      let lod0 = instances;
      let lod2 = 0;
      let triangleCount = 0;
      let vertexCount = 0;

      if (layer.instancedAdapter) {
        const usage = layer.instancedAdapter.getUsageStats();
        visible = usage.instances;
        drawCalls = usage.drawCalls;
        lod0 = usage.lodBreakdown[0] ?? 0;
        lod2 = usage.lodBreakdown[2] ?? 0;
        triangleCount = usage.triangleCount ?? 0;
        vertexCount = usage.vertexCount ?? 0;
        if (layer.lastScatterUsedWorker && !layer.workerTaskActive && usage.instances > 0) {
          if (!layer.workerLodDebugLogged && lod0 === 0) {
            this.logWorkerLodDiagnostics(layer, usage);
          } else if (!layer.workerLodDebugLogged) {
            this.detectWorkerLodAnomaly(layer);
          }
        }
      }

      layerStats[name] = {
        instanceCount: instances,
        visibleCount: visible,
        drawCalls,
        lod0Count: lod0,
        lod2Count: lod2,
        triangleCount,
        vertexCount
      };

      totalInstances += instances;
      totalVisible += visible;
      totalDrawCalls += drawCalls;
      totalLod0 += lod0;
      totalLod2 += lod2;
      totalTriangles += triangleCount;
      totalVertices += vertexCount;
    });

    this.stats.instanceCount = totalInstances;
    this.stats.visibleCount = totalVisible;
    this.stats.drawCalls = totalDrawCalls;
    this.stats.lod0Count = totalLod0;
    this.stats.lod2Count = totalLod2;
    this.stats.triangleCount = totalTriangles;
    this.stats.vertexCount = totalVertices;
    this.stats.layers = layerStats;
    this.stats.ready = this.initialized;
  }

  logWorkerLodDiagnostics(layer, usage) {
    if (layer.workerLodDebugLogged) {
      return;
    }
    const adapter = layer.instancedAdapter;
    if (!adapter) {
      return;
    }
    const stats = usage ?? adapter.getUsageStats();
    if ((stats.lodBreakdown?.[0] ?? 0) > 0 || stats.instances === 0) {
      return;
    }
    const camera = this.getCamera();
    const cameraPosition = camera?.position
      ? camera.position.toArray().map(value => Number(value.toFixed(2)))
      : null;
    const samples = this.collectWorkerSampleDetails(layer, { limit: 5, includeLodState: true });
    console.warn(
      `[VegetationSystem] Worker LOD 诊断: "${layer.name}" LOD0 可见为 0（instances=${stats.instances
      }, LOD2=${stats.lodBreakdown?.[2] ?? 0})`,
      {
        cameraPosition,
        samples
      }
    );
    layer.workerLodDebugLogged = true;
  }

  detectWorkerLodAnomaly(layer) {
    if (!layer.instancedAdapter) {
      return;
    }
    const impostorDistance = layer.config.lod?.impostorDistance ?? 0;
    if (!impostorDistance) {
      return;
    }
    const nearSamples = this.collectWorkerSampleDetails(layer, {
      limit: 5,
      nearDistance: impostorDistance * 0.9,
      includeLodState: true
    });
    const anomalies = nearSamples.filter(
      sample => sample.distanceToCamera !== null && sample.lodState && !sample.lodState.lod0
    );
    if (!anomalies.length) {
      return;
    }
    // console.warn(
    //   `[VegetationSystem] Worker LOD 异常: "${layer.name}" 近距离实例仍在 impostor（impostorDistance=${impostorDistance})`,
    //   {
    //     samples: anomalies
    //   }
    // );
    layer.workerLodDebugLogged = true;
  }

  collectWorkerSampleDetails(layer, options = {}) {
    const adapter = layer.instancedAdapter;
    const camera = this.getCamera();
    if (!adapter?.presets?.size || !layer.instanceReferences?.size) {
      return [];
    }
    const samples = [];
    const maxSamples = options.limit ?? 5;
    const nearDistance = options.nearDistance ?? null;
    const includeLodState = options.includeLodState ?? false;
    const position = new THREE.Vector3();
    const iterator = layer.instanceReferences.values();
    while (samples.length < maxSamples) {
      const next = iterator.next();
      if (next.done) {
        break;
      }
      const reference = next.value;
      const entry = adapter.presets.get(reference.preset);
      if (!entry?.lod0) {
        continue;
      }
      entry.lod0.getPositionAt(reference.index, position);
      const distance = camera && camera.position ? position.distanceTo(camera.position) : null;
      if (nearDistance && distance !== null && distance > nearDistance) {
        continue;
      }
      const sample = {
        preset: reference.preset,
        index: reference.index,
        position: position.toArray().map(value => Number(value.toFixed(2))),
        distanceToCamera: distance !== null ? Number(distance.toFixed(2)) : null
      };
      if (includeLodState) {
        sample.lodState = this.getReferenceLodState(entry, reference.index);
      }
      samples.push(sample);
    }
    return samples;
  }

  getReferenceLodState(entry, index) {
    return {
      lod0: this.isInstanceRendered(entry.lod0, index),
      impostor: this.isInstanceRendered(entry.impostor, index)
    };
  }

  isInstanceRendered(mesh, index) {
    if (!mesh?.instanceIndex) {
      return false;
    }
    const { array } = mesh.instanceIndex;
    const count = mesh._count ?? mesh.count ?? 0;
    for (let i = 0; i < count; i += 1) {
      if (array[i] === index) {
        return true;
      }
    }
    return false;
  }

  resolveActivePresets(config) {
    if (config.presets.length > 0) {
      // 支持字符串数组或对象数组（从对象中提取 model 字段）
      const presetNames = config.presets.map(preset => 
        typeof preset === 'string' ? preset : preset.model
      );
      return Array.from(new Set(presetNames));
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
        // 新图层：创建新的 layer state
        layer = this.createLayerState(name, config);
        this.layerStates.set(name, layer);
      } else {
        // 已存在的图层：只更新配置引用，不清除 impostor 缓存
        // 注意：不调用 setImpostorOptions，因为它会清除 impostor 缓存
        // 如果 impostor 配置真的变了，会在 rebuildChangedLayers 中处理
        const oldConfigStr = JSON.stringify(layer.config);
        const newConfigStr = JSON.stringify(config);
        
        if (oldConfigStr !== newConfigStr) {
          // 配置变更：更新配置，但不清除 impostor 缓存（留给 rebuildLayer 处理）
          layer.config = config;
          layer.activePresets = this.resolveActivePresets(config);
        }
        // 配置未变：什么都不做，保持原状
      }
    });
  }

  createLayerState(name, config) {
    const resourceManager = new ResourceManager(this.renderer, config.impostor);

    // 计算空间索引的网格大小(基于散布半径)
    const scatterRadius = config.scatter?.radius ?? 1000;
    const cellSize = Math.max(50, scatterRadius / 20);

    // 计算 Surface Cache 的大小
    const cacheSize = config.scatter?.surface?.cacheSize ?? 1000;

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
      instanceReferences: new Map(),
      spatialIndex: new VegetationSpatialIndex({ cellSize }), // 添加空间索引
      spawnCursor: 0,
      spawnComplete: false,
      surfaceTargets: [],
      surfaceCache: new LRUCache(cacheSize), // 使用 LRU Cache
      workerTaskActive: false,
      usingWorkerSurface: false,
      lastScatterUsedWorker: false,
      workerLodDebugLogged: false,
      workerBatchStats: null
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
    layer.spawnCursor = 0;
    layer.spawnComplete = false;
    layer.surfaceTargets = [];
    if (layer.surfaceCache) {
      layer.surfaceCache.clear();
    } else {
      layer.surfaceCache = new LRUCache(1000);
    }

    // 清理空间索引
    if (layer.spatialIndex) {
      layer.spatialIndex.clear();
    }

    this.taskManager?.cancelTask(layer.name);
    layer.instanceReferences.clear();

    if (disposeResources) {
      layer.resourceManager.clear();
    }
    layer.workerTaskActive = false;
    layer.usingWorkerSurface = false;
    layer.lastScatterUsedWorker = false;
    layer.workerLodDebugLogged = false;
    layer.workerBatchStats = null;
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
    const polygon = Array.isArray(config.polygon)
      ? config.polygon.map(pt => ({
        x: Number(pt?.x) || 0,
        y: Number(pt?.y) || 0,
        z: Number(pt?.z) || 0
      }))
      : undefined;
    const curve =
      config.curve?.points?.length > 1
        ? {
          points: config.curve.points.map(pt => ({
            x: Number(pt?.x) || 0,
            y: Number(pt?.y) || 0,
            z: Number(pt?.z) || 0
          })),
          width: config.curve.width ?? 0,
          closed: config.curve.closed ?? false,
          tension: config.curve.tension ?? 0.5
        }
        : undefined;
    const surface = config.surface
      ? {
        enabled: config.surface.enabled ?? true,
        direction: config.surface.direction ?? 'down',
        offset: config.surface.offset ?? config.surface.startHeight ?? 0,
        maxDistance: config.surface.maxDistance ?? 5000,
        targets: Array.isArray(config.surface.targets) ? [...config.surface.targets] : undefined,
        fallback: config.surface.fallback ?? 'keep',
        alignToNormal: config.surface.alignToNormal ?? false,
        debug: config.surface.debug ?? false,
        cacheResolution: config.surface.cacheResolution ?? 0
      }
      : undefined;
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
      origin: config.origin,
      polygon,
      curve,
      meshIds: Array.isArray(config.meshIds) ? [...config.meshIds] : undefined,
      alignToNormal: config.alignToNormal ?? false,
      surface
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
