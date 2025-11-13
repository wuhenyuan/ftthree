import * as THREE from 'three';
import type { TemplateHandle, TemplateResource, LODLevel, TemplateLODEntry } from './types';
import { acquireMaterial, releaseMaterial, registerDescriptors } from './MaterialRegistry';
import { createOctahedralImpostorMaterial } from '../impostor/octahedral';

/**
 * BufferGeometryLoader 实例，用于将 JSON 数据反序列化为 THREE 几何。
 */
const geometryLoader = new THREE.BufferGeometryLoader();

/**
 * 几何缓存条目，记录几何体本身与引用计数。
 */
type GeometryCacheEntry = {
  geometry: THREE.BufferGeometry;
  refCount: number;
};

/**
 * ResourceManager 内部存储的模板资源信息，附带引用计数与来源标记。
 */
interface ResourceEntry extends TemplateResource {
  refCount: number;
  branchSource: 'cache' | 'memory';
  leafSource: 'cache' | 'memory';
  impostorKey?: string;
}

/**
 * 维护按路径索引的几何缓存，避免重复解析与内存浪费。
 */
const geometryCache = new Map<string, GeometryCacheEntry>();

const BAKING_TEXTURE_PROPS = [
  'map',
  'alphaMap',
  'normalMap',
  'bumpMap',
  'displacementMap',
  'roughnessMap',
  'metalnessMap',
  'emissiveMap',
  'specularMap',
  'aoMap',
] as const;

function cloneTextureForBaking(texture: THREE.Texture | null | undefined, prop: string): THREE.Texture | null {
  if (!texture) {
    return null;
  }

  const cloned = texture.clone();
  cloned.minFilter = THREE.LinearMipmapLinearFilter;
  cloned.magFilter = THREE.LinearFilter;
  cloned.generateMipmaps = true;
  cloned.anisotropy = texture.anisotropy;

  // 颜色贴图使用 sRGB，其余沿用原设置
  if (prop === 'map' || prop === 'emissiveMap') {
    cloned.colorSpace = THREE.SRGBColorSpace;
  } else {
    cloned.colorSpace = texture.colorSpace;
  }

  cloned.needsUpdate = true;
  return cloned;
}

function cloneMaterialForBaking(material?: THREE.Material): THREE.Material | undefined {
  if (!material) {
    return undefined;
  }

  const cloned = material.clone();
  const clonedAny = cloned as any;
  const sourceAny = material as any;

  BAKING_TEXTURE_PROPS.forEach((prop) => {
    const originalTexture = sourceAny[prop] as THREE.Texture | undefined;
    if (originalTexture && (originalTexture as any).isTexture) {
      clonedAny[prop] = cloneTextureForBaking(originalTexture, prop);
    }
  });

  if (sourceAny.color?.isColor && clonedAny.color?.isColor) {
    clonedAny.color.copy(sourceAny.color);
  }
  if (sourceAny.specular?.isColor && clonedAny.specular?.isColor) {
    clonedAny.specular.copy(sourceAny.specular);
  }
  if (sourceAny.emissive?.isColor && clonedAny.emissive?.isColor) {
    clonedAny.emissive.copy(sourceAny.emissive);
  }

  cloned.needsUpdate = true;
  return cloned;
}

export interface OctahedralImpostorOptions {
  spritesPerSide: number;
  textureSize: number;
  alphaClamp: number;
  useHemiOctahedron: boolean;
  cameraFactor?: number;
  baseMaterial?: new () => THREE.Material;
}

interface OctahedralImpostorAsset {
  key: string;
  material: THREE.Material;
  textures: {
    albedo: THREE.Texture;
    normalDepth: THREE.Texture;
    orm: THREE.Texture;
  };
  renderTarget: THREE.WebGLRenderTarget;
  refCount: number;
}

/**
 * 根据 URL 加载几何（浏览器环境通过 fetch 获取），并附带引用计数。
 * 注意：当前仅支持内存模式，pathOrUrl 参数保留但实际不会被使用（因为路径始终为 null）。
 */
async function loadGeometryFromPath(pathOrUrl: string | null): Promise<THREE.BufferGeometry | undefined> {
  // 如果路径为 null（内存模式），直接返回 undefined
  if (!pathOrUrl) {
    return undefined;
  }

  if (geometryCache.has(pathOrUrl)) {
    const entry = geometryCache.get(pathOrUrl)!;
    entry.refCount += 1;
    return entry.geometry;
  }

  // 浏览器环境通过 fetch 获取资源（仅用于兼容性，实际不会被调用）
  const response = await fetch(pathOrUrl);
  if (!response.ok) {
    console.warn('[ResourceManager] Failed to fetch geometry', pathOrUrl, response.statusText);
    return undefined;
  }

  const json = await response.json();
  const geometry = geometryLoader.parse(json);
  geometry.computeBoundingSphere();

  // 首次加载时写入缓存，并记录引用计数。
  geometryCache.set(pathOrUrl, {
    geometry,
    refCount: 1,
  });

  return geometry;
}

/**
 * ResourceManager 负责加载、缓存并引用计数每个树模板的几何与材质。
 */
export class ResourceManager {
  /**
   * 已加载模板的索引表，key 由预设/变体/LOD 组合而成。
   */
  private loaded = new Map<string, ResourceEntry>();
  private renderer: THREE.WebGLRenderer;
  private impostorOptions: OctahedralImpostorOptions;
  private impostorCache = new Map<string, OctahedralImpostorAsset>();

  private static handleKey(handle: TemplateHandle, lod: LODLevel) {
    return `${handle.preset}::${handle.variant}::${lod}`;
  }

  constructor(renderer: THREE.WebGLRenderer, options?: Partial<OctahedralImpostorOptions>) {
    this.renderer = renderer;
    this.impostorOptions = {
      spritesPerSide: options?.spritesPerSide ?? 16,
      textureSize: options?.textureSize ?? 1024,
      alphaClamp: options?.alphaClamp ?? 0.3,
      useHemiOctahedron: options?.useHemiOctahedron ?? true,
      cameraFactor: options?.cameraFactor ?? 1.0,
      // 默认使用 MeshStandardMaterial（PBR 材质，光照更真实）
      baseMaterial: options?.baseMaterial ?? THREE.MeshStandardMaterial,
    };
  }

  setImpostorOptions(options?: Partial<OctahedralImpostorOptions>): void {
    if (!options) {
      return;
    }
    this.impostorOptions = {
      spritesPerSide: options.spritesPerSide ?? this.impostorOptions.spritesPerSide,
      textureSize: options.textureSize ?? this.impostorOptions.textureSize,
      alphaClamp: options.alphaClamp ?? this.impostorOptions.alphaClamp,
      useHemiOctahedron: options.useHemiOctahedron ?? this.impostorOptions.useHemiOctahedron,
      cameraFactor: options.cameraFactor ?? this.impostorOptions.cameraFactor,
      // 如果用户指定了 baseMaterial，使用用户指定的；否则保持默认的 MeshStandardMaterial
      baseMaterial: options.baseMaterial ?? this.impostorOptions.baseMaterial ?? THREE.MeshStandardMaterial,
    };
    this.clearImpostorCache();
  }

  /**
   * 加载指定模板资源，若命中缓存则增加引用计数后直接返回。
   */
  async loadTemplate(handle: TemplateHandle, lod: LODLevel = 0): Promise<TemplateResource> {
    const key = ResourceManager.handleKey(handle, lod);
    const cached = this.loaded.get(key);
    if (cached) {
      cached.refCount += 1;
      return cached;
    }

    if (handle.materialDescriptors?.length) {
      registerDescriptors(handle.materialDescriptors);
    }

    const lodEntry: TemplateLODEntry | undefined = handle.lodMap?.[lod] ?? (lod === 0
      ? {
          resources: handle.resources,
          inMemory: handle.inMemory,
        }
      : undefined);

    if (!lodEntry) {
      throw new Error(`[ResourceManager] Missing LOD ${lod} resources for preset ${handle.preset}`);
    }

    const isImpostorLod = lod === 2 && !!handle.impostor;

    let branchGeometry: THREE.BufferGeometry | undefined;
    let branchSource: 'cache' | 'memory' = 'cache';
    if (!isImpostorLod) {
      if (lodEntry.resources.branchGeometryPath) {
        branchGeometry = await loadGeometryFromPath(lodEntry.resources.branchGeometryPath);
      } else if (lodEntry.inMemory?.branchGeometry) {
        branchGeometry = lodEntry.inMemory.branchGeometry.clone();
        branchSource = 'memory';
      }
      if (branchGeometry && !branchGeometry.boundingSphere) {
        branchGeometry.computeBoundingSphere();
      }
    }

    let leafGeometry: THREE.BufferGeometry | undefined;
    let leafSource: 'cache' | 'memory' = 'cache';
    if (!isImpostorLod) {
      if (lodEntry.resources.leafGeometryPath) {
        leafGeometry = await loadGeometryFromPath(lodEntry.resources.leafGeometryPath);
      } else if (lodEntry.inMemory?.leafGeometry) {
        leafGeometry = lodEntry.inMemory.leafGeometry.clone();
        leafSource = 'memory';
      }
      if (leafGeometry && !leafGeometry.boundingSphere) {
        leafGeometry.computeBoundingSphere();
      }
    }

    const boundingSphere = new THREE.Sphere(
      new THREE.Vector3(
        handle.boundingSphere.center[0],
        handle.boundingSphere.center[1],
        handle.boundingSphere.center[2],
      ),
      handle.boundingSphere.radius,
    );

    let branchMaterial: THREE.Material | undefined;
    let leafMaterial: THREE.Material | undefined;
    if (!isImpostorLod) {
      if (branchGeometry) {
        branchMaterial = acquireMaterial(handle.materialIds.branch);
      }
      if (leafGeometry && handle.materialIds.leaf) {
        leafMaterial = acquireMaterial(handle.materialIds.leaf);
      }
    }

    let impostorMaterial: THREE.Material | undefined;
    let impostorTextures: { albedo: THREE.Texture; normalDepth: THREE.Texture; orm: THREE.Texture } | undefined;
    let impostorKey: string | undefined;
    if (isImpostorLod) {
      const asset = await this.acquireImpostorAsset(handle);
      impostorMaterial = asset.material;
      impostorTextures = asset.textures;
      impostorKey = asset.key;
    }

    const entry: ResourceEntry = {
      handle,
      lod,
      branchGeometry,
      leafGeometry,
      branchMaterial,
      leafMaterial,
      impostorMaterial,
      impostorTextures,
      boundingSphere,
      refCount: 1,
      branchSource,
      leafSource,
      impostorKey,
    };

    this.loaded.set(key, entry);
    return entry;
  }

  private async acquireImpostorAsset(handle: TemplateHandle): Promise<OctahedralImpostorAsset> {
    const cacheKey = `${handle.preset}::${handle.variant}`;
    const existing = this.impostorCache.get(cacheKey);
    if (existing) {
      existing.refCount += 1;
      return existing;
    }

    const baseResource = await this.loadTemplate(handle, 0);
    try {
      const group = new THREE.Group();
      const disposableMaterials: THREE.Material[] = [];

      // 为烘焙阶段创建高保真材质副本，避免运行时材质的采样优化影响结果
      const branchMaterial = cloneMaterialForBaking(baseResource.branchMaterial);
      const leafMaterial = cloneMaterialForBaking(baseResource.leafMaterial);

      if (baseResource.branchGeometry && branchMaterial) {
        disposableMaterials.push(branchMaterial);
        const mesh = new THREE.Mesh(baseResource.branchGeometry, branchMaterial);
        mesh.castShadow = false;
        mesh.receiveShadow = false;
        group.add(mesh);
      }

      if (baseResource.leafGeometry && leafMaterial) {
        disposableMaterials.push(leafMaterial);
        const mesh = new THREE.Mesh(baseResource.leafGeometry, leafMaterial);
        mesh.castShadow = false;
        mesh.receiveShadow = false;
        group.add(mesh);
      }

      group.updateMatrixWorld(true);

      const center = new THREE.Vector3(
        handle.boundingSphere.center[0],
        handle.boundingSphere.center[1],
        handle.boundingSphere.center[2],
      );
      const scale = handle.boundingSphere.radius * 2;

      // 确定基础材质类型：使用预留材质或原模型的材质类型
      // 默认使用 MeshStandardMaterial（PBR 材质，光照更真实）
      let baseMaterialType: new () => THREE.Material = THREE.MeshStandardMaterial;
      
      // 优先检查预留材质或原模型的材质类型
      const sourceMaterial = baseResource.branchMaterial || baseResource.leafMaterial;
      if (sourceMaterial) {
        if (sourceMaterial instanceof THREE.MeshStandardMaterial) {
          baseMaterialType = THREE.MeshStandardMaterial;
        } else if (sourceMaterial instanceof THREE.MeshPhongMaterial) {
          baseMaterialType = THREE.MeshPhongMaterial;
        } else if (sourceMaterial instanceof THREE.MeshLambertMaterial) {
          baseMaterialType = THREE.MeshLambertMaterial;
        }
      }
      
      // 如果用户显式指定了 baseMaterial，使用用户指定的（优先级最高）
      if (this.impostorOptions.baseMaterial) {
        baseMaterialType = this.impostorOptions.baseMaterial;
      }

      const { material, atlas } = createOctahedralImpostorMaterial({
        renderer: this.renderer,
        target: group,
        useHemiOctahedron: this.impostorOptions.useHemiOctahedron,
        textureSize: this.impostorOptions.textureSize,
        spritesPerSide: this.impostorOptions.spritesPerSide,
        alphaClamp: this.impostorOptions.alphaClamp,
        baseType: baseMaterialType,
        scale,
        translation: center,
        cameraFactor: this.impostorOptions.cameraFactor,
      });

      // 复制预留材质或原模型的材质属性到 impostor 材质，确保光照效果一致
      // aoMap 应该在运行时由材质自动应用，而不是烘焙到 albedo 中
      const finalSourceMaterial = baseResource.branchMaterial || baseResource.leafMaterial;
      if (finalSourceMaterial) {
        const sourceMat = finalSourceMaterial as any;
        
        // 首先复制基础颜色，确保材质有正确的颜色
        if ('color' in material && 'color' in sourceMat) {
          (material as any).color.copy(sourceMat.color);
        }
        
        // 复制 aoMap 到运行时材质，这样 MeshPhongMaterial 会自动应用它
        const usesBakedOrm = !!material.ezImpostorDefines?.EZ_USE_ORM;

        if (!usesBakedOrm && sourceMat.aoMap) {
          (material as any).aoMap = sourceMat.aoMap;
          (material as any).aoMapIntensity = sourceMat.aoMapIntensity ?? 1;
        }
        
        // 复制 Standard 材质特定属性（PBR）
        if (material instanceof THREE.MeshStandardMaterial && finalSourceMaterial instanceof THREE.MeshStandardMaterial) {
          material.roughness = sourceMat.roughness ?? 0.9;
          material.metalness = sourceMat.metalness ?? 0.0;
          material.emissive.copy(sourceMat.emissive);
          material.emissiveIntensity = sourceMat.emissiveIntensity ?? 1.0;
          // 复制环境贴图相关
          if (sourceMat.envMap) {
            material.envMap = sourceMat.envMap;
            material.envMapIntensity = sourceMat.envMapIntensity ?? 1.0;
          }
        }
        
        // 复制 Phong 材质特定属性
        if (material instanceof THREE.MeshPhongMaterial && finalSourceMaterial instanceof THREE.MeshPhongMaterial) {
          material.shininess = sourceMat.shininess;
          material.specular.copy(sourceMat.specular);
          material.emissive.copy(sourceMat.emissive);
          // 复制环境光反射系数
          if ('reflectivity' in sourceMat) {
            (material as any).reflectivity = (sourceMat as any).reflectivity;
          }
        }
      } else {
        // 如果没有源材质，至少设置一个默认的白色
        if ('color' in material) {
          (material as any).color.setHex(0xffffff);
        }
      }

      disposableMaterials.forEach((mat) => mat.dispose());

      const asset: OctahedralImpostorAsset = {
        key: cacheKey,
        material,
        textures: {
          albedo: atlas.albedo,
          normalDepth: atlas.normalDepth,
          orm: atlas.orm,
        },
        renderTarget: atlas.renderTarget,
        refCount: 1,
      };

      handle.impostor = {
        type: 'octahedral',
        spritesPerSide: this.impostorOptions.spritesPerSide,
        textureSize: this.impostorOptions.textureSize,
        alphaClamp: this.impostorOptions.alphaClamp,
        useHemiOctahedron: this.impostorOptions.useHemiOctahedron,
      };

      this.impostorCache.set(cacheKey, asset);
      return asset;
    } finally {
      this.releaseTemplate(handle, 0);
    }
  }

  private releaseImpostorAsset(key?: string): void {
    if (!key) {
      return;
    }
    const asset = this.impostorCache.get(key);
    if (!asset) {
      return;
    }
    asset.refCount -= 1;
    if (asset.refCount > 0) {
      return;
    }

    asset.material.dispose();
    asset.textures.albedo.dispose();
    asset.textures.normalDepth.dispose();
    asset.textures.orm.dispose();
    asset.renderTarget.dispose();
    this.impostorCache.delete(key);
  }

  private clearImpostorCache(): void {
    this.impostorCache.forEach((asset) => {
      asset.material.dispose();
      asset.textures.albedo.dispose();
      asset.textures.normalDepth.dispose();
      asset.textures.orm.dispose();
      asset.renderTarget.dispose();
    });
    this.impostorCache.clear();

    const keysToRemove: string[] = [];
    this.loaded.forEach((entry, key) => {
      if (entry.lod === 2) {
        keysToRemove.push(key);
      }
    });

    keysToRemove.forEach((key) => {
      this.loaded.delete(key);
    });
  }

  /**
   * 释放模板资源，引用计数归零时会同步清理几何与材质。
   */
  releaseTemplate(handle: TemplateHandle, lod: LODLevel = 0): void {
    const key = ResourceManager.handleKey(handle, lod);
    const entry = this.loaded.get(key);
    if (!entry) {
      return;
    }

    entry.refCount -= 1;
    if (entry.refCount > 0) {
      return;
    }

    if (entry.branchSource === 'memory') {
      entry.branchGeometry?.dispose();
    } else if (entry.handle.lodMap?.[lod]?.resources.branchGeometryPath) {
      const branchPath = entry.handle.lodMap?.[lod]?.resources.branchGeometryPath;
      if (branchPath) {
        const cacheEntry = geometryCache.get(branchPath);
        if (cacheEntry) {
          cacheEntry.refCount -= 1;
          if (cacheEntry.refCount <= 0) {
            cacheEntry.geometry.dispose();
            geometryCache.delete(branchPath);
          }
        }
      }
    } else if (handle.resources.branchGeometryPath) {
      const cacheEntry = geometryCache.get(handle.resources.branchGeometryPath);
      if (cacheEntry) {
        cacheEntry.refCount -= 1;
        if (cacheEntry.refCount <= 0) {
          cacheEntry.geometry.dispose();
          geometryCache.delete(handle.resources.branchGeometryPath);
        }
      }
    }

    if (entry.leafSource === 'memory') {
      entry.leafGeometry?.dispose();
    } else if (entry.handle.lodMap?.[lod]?.resources.leafGeometryPath) {
      const leafPath = entry.handle.lodMap?.[lod]?.resources.leafGeometryPath;
      if (leafPath) {
        const cacheEntry = geometryCache.get(leafPath);
        if (cacheEntry) {
          cacheEntry.refCount -= 1;
          if (cacheEntry.refCount <= 0) {
            cacheEntry.geometry.dispose();
            geometryCache.delete(leafPath);
          }
        }
      }
    } else if (handle.resources.leafGeometryPath) {
      const cacheEntry = geometryCache.get(handle.resources.leafGeometryPath);
      if (cacheEntry) {
        cacheEntry.refCount -= 1;
        if (cacheEntry.refCount <= 0) {
          cacheEntry.geometry.dispose();
          geometryCache.delete(handle.resources.leafGeometryPath);
        }
      }
    }

    if (entry.branchMaterial) {
      releaseMaterial(handle.materialIds.branch);
    }
    if (entry.leafMaterial) {
      releaseMaterial(handle.materialIds.leaf);
    }

    this.releaseImpostorAsset(entry.impostorKey);
    this.loaded.delete(key);
  }

  /**
   * 清空所有加载的资源缓存，通常在系统重置或退出时调用。
   */
  clear(): void {
    this.loaded.forEach((entry) => {
      if (entry.branchSource === 'memory') {
        entry.branchGeometry?.dispose();
      }
      if (entry.leafSource === 'memory') {
        entry.leafGeometry?.dispose();
      }
      if (entry.branchMaterial) {
        releaseMaterial(entry.handle.materialIds.branch);
      }
      if (entry.leafMaterial) {
        releaseMaterial(entry.handle.materialIds.leaf);
      }
      this.releaseImpostorAsset(entry.impostorKey);
    });
    this.loaded.clear();

    geometryCache.forEach((cacheEntry) => {
      cacheEntry.geometry.dispose();
    });
    geometryCache.clear();

    this.clearImpostorCache();
  }
}

export default ResourceManager;

