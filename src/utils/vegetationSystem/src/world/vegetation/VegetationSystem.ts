/*
 * @Author: ooco 80620808+bigbigbig2@users.noreply.github.com
 * @Date: 2025-10-29 11:24:14
 * @LastEditors: ooco 80620808+bigbigbig2@users.noreply.github.com
 * @LastEditTime: 2025-11-10 16:35:00
 * @FilePath: \octahedral-impostor-maind:\111\113\example\vegetationSystem\src\world\vegetation\VegetationSystem.ts
 * @Description: VegetationSystem orchestrator（layered configuration）
 */

import * as THREE from 'three';
// @ts-ignore
import { TreePreset } from '../../../lib/index.js';
import { InstancedMesh2 } from '../../../lib/instanced-mesh';
import TemplateCache from './resources/TemplateCache';
import ResourceManager from './resources/ResourceManager';
import ScatterManager, { ScatterInstance } from './scatter/ScatterManager';
import InstancedMeshAdapter, { type InstancedMeshReference } from './instancing/InstancedMeshAdapter';
import type { TemplateHandle, LODLevel } from './resources/types';

export interface VegetationScatterConfig {
  enabled?: boolean;
  count?: number;
  radius?: number;
  minRadius?: number;
  seed?: number;
  scale?: {
    min: number;
    max: number;
  };
  rotation?: 'aligned' | 'randomY';
  distribution?: 'disk' | 'rect';
  areaSize?: {
    width: number;
    height: number;
  };
  origin?: THREE.Vector3 | { x: number; y: number; z: number };
}

export interface VegetationLayerConfig {
  presets?: string[];
  scatter?: VegetationScatterConfig;
  visibility?: {
    bvhMargin?: number;
  };
  lod?: {
    impostorDistance?: number;
    hysteresis?: number;
  };
  impostor?: {
    spritesPerSide?: number;
    textureSize?: number;
    alphaClamp?: number;
    useHemiOctahedron?: boolean;
    cameraFactor?: number;
    baseMaterial?: new () => THREE.Material;
  };
}

export interface VegetationSystemConfig {
  layers?: Record<string, VegetationLayerConfig>;
  presets?: string[];
  scatter?: VegetationScatterConfig;
  visibility?: {
    bvhMargin?: number;
  };
  lod?: {
    impostorDistance?: number;
    hysteresis?: number;
  };
  impostor?: {
    spritesPerSide?: number;
    textureSize?: number;
    alphaClamp?: number;
    useHemiOctahedron?: boolean;
    cameraFactor?: number;
    baseMaterial?: new () => THREE.Material;
  };
  enableMetrics?: boolean;
}

export interface VegetationSystemOptions {
  app: any;
  config?: VegetationSystemConfig;
}

export interface VegetationLayerStats {
  instanceCount: number;
  visibleCount: number;
  drawCalls: number;
  lod0Count: number;
  lod2Count: number;
}

export interface VegetationSystemStats {
  ready: boolean;
  instanceCount: number;
  visibleCount: number;
  drawCalls: number;
  lod0Count: number;
  lod2Count: number;
  lastFrameTime: number;
  layers: Record<string, VegetationLayerStats>;
}

interface NormalizedScatterConfig {
  enabled: boolean;
  count: number;
  radius: number;
  minRadius: number;
  seed?: number;
  scale: {
    min: number;
    max: number;
  };
  rotation: 'aligned' | 'randomY';
  distribution: 'disk' | 'rect';
  areaSize?: {
    width: number;
    height: number;
  };
  origin?: THREE.Vector3 | { x: number; y: number; z: number };
}

interface NormalizedImpostorConfig {
  spritesPerSide: number;
  textureSize: number;
  alphaClamp: number;
  useHemiOctahedron: boolean;
  cameraFactor?: number;
  baseMaterial: new () => THREE.Material;
}

interface NormalizedLayerConfig {
  presets: string[];
  scatter: NormalizedScatterConfig;
  visibility?: {
    bvhMargin?: number;
  };
  lod: {
    impostorDistance: number;
    hysteresis: number;
  };
  impostor: NormalizedImpostorConfig;
}

interface VegetationLayerState {
  name: string;
  config: NormalizedLayerConfig;
  resourceManager: ResourceManager;
  activePresets: string[];
  preparedTemplates: TemplateHandle[];
  templateHandleMap: Map<string, TemplateHandle>;
  scatterManager: ScatterManager | null;
  scatterInstances: ScatterInstance[];
  instancedAdapter: InstancedMeshAdapter | null;
  instanceReferences: Map<string, InstancedMeshReference>;
}

export class VegetationSystem {
  private app: any;
  private config: VegetationSystemConfig;
  private templateCache: TemplateCache;
  private renderer: THREE.WebGLRenderer;

  private layerStates = new Map<string, VegetationLayerState>();
  private layerOrder: string[] = [];

  private elapsedTime = 0;
  private statsUpdateTimer = 0;
  private cameraDirection = new THREE.Vector3();

  private initialized = false;
  private stats: VegetationSystemStats = {
    ready: false,
    instanceCount: 0,
    visibleCount: 0,
    drawCalls: 0,
    lod0Count: 0,
    lod2Count: 0,
    lastFrameTime: 0,
    layers: {},
  };

  constructor(options: VegetationSystemOptions) {
    this.app = options.app;
    this.config = { ...(options.config ?? {}) };

    this.templateCache = new TemplateCache();
    const renderer = this.getRenderer();
    if (!renderer) {
      throw new Error('[VegetationSystem] Renderer is required for impostor generation.');
    }
    this.renderer = renderer;

    this.initializeLayers();
  }

  async init(): Promise<void> {
    if (this.initialized) {
      return;
    }
    await this.rebuild();
    this.stats.ready = true;
    this.initialized = true;
  }

  update(deltaTime: number): void {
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

  dispose(): void {
    if (!this.initialized) {
      return;
    }

    const scene = this.getScene();
    this.layerStates.forEach((layer) => this.disposeLayer(layer, scene ?? undefined, true));
    this.layerStates.clear();
    this.layerOrder = [];

    this.templateCache.clear();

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
      layers: {},
    };
  }

  updateConfig(partial: Partial<VegetationSystemConfig>): void {
    if (!partial) {
      return;
    }

    this.mergeSystemConfig(partial);
    this.initializeLayers();

    if (!this.initialized) {
      return;
    }

    this.rebuild().catch((error) => {
      console.error('[VegetationSystem] Failed to rebuild vegetation system', error);
    });
  }

  getStats(): VegetationSystemStats {
    const layerStats = Object.fromEntries(
      Object.entries(this.stats.layers).map(([key, value]) => [key, { ...value }]),
    );
    return {
      ...this.stats,
      layers: layerStats,
    };
  }

  private async rebuild(): Promise<void> {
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

  private async rebuildLayer(scene: THREE.Scene, layer: VegetationLayerState): Promise<void> {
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

    const requests = layer.activePresets.map((preset) => ({ preset }));
    layer.preparedTemplates = await this.templateCache.prepare(requests);
    layer.templateHandleMap.clear();
    layer.preparedTemplates.forEach((handle) => {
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

    const presetCounts = new Map<string, number>();
    layer.scatterInstances.forEach((instance) => {
      presetCounts.set(instance.preset, (presetCounts.get(instance.preset) ?? 0) + 1);
    });

    const capacities = layer.activePresets.map((preset) => ({
      preset,
      lod: 0 as LODLevel,
      count: Math.max(1, presetCounts.get(preset) ?? 0),
    }));

    layer.instancedAdapter = new InstancedMeshAdapter(this.renderer, layer.resourceManager);
    await layer.instancedAdapter.init({
      presets: layer.activePresets,
      templateHandles: layer.templateHandleMap,
      scene,
      capacities,
      lod: {
        impostorDistance: layer.config.lod.impostorDistance,
        hysteresis: layer.config.lod.hysteresis,
      },
      visibility: {
        bvhMargin: layer.config.visibility?.bvhMargin,
      },
    });

    this.spawnAllInstances(layer);
  }

  private spawnAllInstances(layer: VegetationLayerState): void {
    if (!layer.instancedAdapter) {
      return;
    }

    this.clearInstances(layer);

    const newReferences = new Map<string, InstancedMeshReference>();
    layer.scatterInstances.forEach((instance) => {
      const reference = layer.instancedAdapter?.allocateInstance(
        instance.preset,
        0,
        instance.position,
        instance.rotation,
        instance.scale,
      );
      if (reference) {
        newReferences.set(instance.id, reference);
      }
    });
    layer.instanceReferences = newReferences;
  }

  private clearInstances(layer: VegetationLayerState): void {
    if (!layer.instanceReferences.size || !layer.instancedAdapter) {
      layer.instanceReferences.clear();
      return;
    }
    layer.instanceReferences.forEach((reference) => {
      layer.instancedAdapter?.freeInstance(reference);
    });
    layer.instanceReferences.clear();
  }

  private generateScatter(layer: VegetationLayerState): void {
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
      origin: scatter.origin,
    });
    layer.scatterInstances = layer.scatterManager.generate();
  }

  private updateStatsFromBuffers(): void {
    let totalInstances = 0;
    let totalVisible = 0;
    let totalDrawCalls = 0;
    let totalLod0 = 0;
    let totalLod2 = 0;

    const layerStats: Record<string, VegetationLayerStats> = {};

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
        lod2Count: lod2,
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

  private resolveActivePresets(config: NormalizedLayerConfig): string[] {
    if (config.presets.length > 0) {
      return Array.from(new Set(config.presets));
    }
    return Object.keys(TreePreset);
  }

  private initializeLayers(): void {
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

  private createLayerState(name: string, config: NormalizedLayerConfig): VegetationLayerState {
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
      instanceReferences: new Map(),
    };
  }

  private disposeLayer(layer: VegetationLayerState, scene?: THREE.Scene, disposeResources = false): void {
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

  private releaseLayerResources(layer: VegetationLayerState): void {
    if (!layer.preparedTemplates.length) {
      return;
    }
    layer.preparedTemplates.forEach((handle) => {
      layer.resourceManager.releaseTemplate(handle, 0);
      if (handle.lodMap?.[2]) {
        layer.resourceManager.releaseTemplate(handle, 2);
      }
    });
    layer.preparedTemplates = [];
    layer.templateHandleMap.clear();
  }

  private buildNormalizedLayers(): Map<string, NormalizedLayerConfig> {
    const layers = new Map<string, NormalizedLayerConfig>();
    const layersConfig = this.config.layers ?? { default: {} };

    const baseLayer: VegetationLayerConfig = {
      presets: this.config.presets,
      scatter: this.config.scatter,
      visibility: this.config.visibility,
      lod: this.config.lod,
      impostor: this.config.impostor,
    };

    Object.entries(layersConfig).forEach(([name, layerConfig]) => {
      const merged = this.mergeLayerConfig(baseLayer, layerConfig ?? {});
      const normalized = this.normalizeLayerConfig(merged);
      layers.set(name, normalized);
    });

    return layers;
  }

  private mergeLayerConfig(base: VegetationLayerConfig, override: VegetationLayerConfig): VegetationLayerConfig {
    const result: VegetationLayerConfig = {
      presets: override.presets ?? base.presets,
      scatter: this.mergeScatterConfig(base.scatter, override.scatter),
      visibility: { ...(base.visibility ?? {}), ...(override.visibility ?? {}) },
      lod: { ...(base.lod ?? {}), ...(override.lod ?? {}) },
      impostor: { ...(base.impostor ?? {}), ...(override.impostor ?? {}) },
    };
    return result;
  }

  private mergeSystemConfig(partial: Partial<VegetationSystemConfig>): void {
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

  private mergeScatterConfig(
    base?: VegetationScatterConfig,
    override?: VegetationScatterConfig,
  ): VegetationScatterConfig | undefined {
    if (!base && !override) {
      return undefined;
    }
    const result: VegetationScatterConfig = { ...(base ?? {}) };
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

  private normalizeLayerConfig(config: VegetationLayerConfig): NormalizedLayerConfig {
    const scatter = this.normalizeScatterConfig(config.scatter);
    const impostor = this.normalizeImpostorConfig(config.impostor);
    const lod = {
      impostorDistance: config.lod?.impostorDistance ?? 0,
      hysteresis: config.lod?.hysteresis ?? 30,
    };
    return {
      presets: config.presets ? [...config.presets] : [],
      scatter,
      visibility: config.visibility ? { ...config.visibility } : undefined,
      lod,
      impostor,
    };
  }

  private normalizeScatterConfig(scatter?: VegetationScatterConfig): NormalizedScatterConfig {
    const config = scatter ?? {};
    return {
      enabled: config.enabled ?? true,
      count: config.count ?? 5000,
      radius: config.radius ?? 10000,
      minRadius: config.minRadius ?? 50,
      seed: config.seed,
      scale: {
        min: config.scale?.min ?? 0.85,
        max: config.scale?.max ?? 1.25,
      },
      rotation: config.rotation ?? 'randomY',
      distribution: config.distribution ?? 'disk',
      areaSize: config.areaSize ? { width: config.areaSize.width, height: config.areaSize.height } : undefined,
      origin: config.origin,
    };
  }

  private normalizeImpostorConfig(impostor?: VegetationLayerConfig['impostor']): NormalizedImpostorConfig {
    const config = impostor ?? {};
    return {
      spritesPerSide: config.spritesPerSide ?? 24,
      textureSize: config.textureSize ?? 2048,
      alphaClamp: config.alphaClamp ?? 0.12,
      useHemiOctahedron: config.useHemiOctahedron ?? true,
      cameraFactor: config.cameraFactor,
      baseMaterial: config.baseMaterial ?? THREE.MeshStandardMaterial,
    };
  }

  private updateCustomUniforms(): void {
    const camera = this.getCamera();
    if (!camera?.getWorldDirection) {
      return;
    }

    camera.getWorldDirection(this.cameraDirection);

    this.layerStates.forEach((layer) => {
      if (!layer.instancedAdapter) {
        return;
      }
      const group = layer.instancedAdapter.getGroup();
      group.traverse((object) => {
        if (!(object instanceof InstancedMesh2)) {
          return;
        }
        const materials = Array.isArray(object.material) ? object.material : [object.material];
        materials.forEach((material) => {
          if (!material) {
            return;
          }
          const uniforms = (material as any)?.userData?.customUniforms;
          if (!uniforms) {
            return;
          }
          if (uniforms.time) {
            uniforms.time.value = this.elapsedTime;
          }
          if (uniforms.camDir?.value) {
            (uniforms.camDir.value as THREE.Vector3).copy(this.cameraDirection);
          }
        });
      });
    });
  }

  private getRenderer(): THREE.WebGLRenderer | null {
    return this.app.renderer;

  }

  private getScene(): THREE.Scene | null {
    const rendererWrapper = (this.app as any)?.renderer;
    if (!rendererWrapper) {
      return null;
    }
    return this.app.scene;
  }

  private getCamera(): THREE.Camera | null {
    const rendererWrapper = (this.app as any)?.renderer;
    if (!rendererWrapper) {
      return null;
    }
    return this.app.activeCamera
  }
}

export default VegetationSystem;



