/* eslint-disable import/named */
import * as THREE from 'three';
import { acquireMaterial, releaseMaterial, registerDescriptors } from './MaterialRegistry';
import { createOctahedralImpostorMaterial } from '../impostor/octahedral';


const geometryLoader = new THREE.BufferGeometryLoader();



const geometryCache = new Map();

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
];

function cloneTextureForBaking(texture, prop) {
  if (!texture) {
    return null;
  }

  const cloned = texture.clone();
  cloned.minFilter = THREE.LinearMipmapLinearFilter;
  cloned.magFilter = THREE.LinearFilter;
  cloned.generateMipmaps = true;
  cloned.anisotropy = texture.anisotropy;

  if (prop === 'map' || prop === 'emissiveMap') {
    cloned.colorSpace = THREE.SRGBColorSpace;
  } else {
    cloned.colorSpace = texture.colorSpace;
  }

  cloned.needsUpdate = true;
  return cloned;
}

function cloneMaterialForBaking(material) {
  if (!material) {
    return undefined;
  }

  const cloned = material.clone();
  const clonedAny = cloned;
  const sourceAny = material;

  BAKING_TEXTURE_PROPS.forEach((prop) => {
    const originalTexture = sourceAny[prop];
    if (originalTexture && originalTexture.isTexture) {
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



async function loadGeometryFromPath(pathOrUrl) {
  if (!pathOrUrl) {
    return undefined;
  }

  if (geometryCache.has(pathOrUrl)) {
    const entry = geometryCache.get(pathOrUrl);
    entry.refCount += 1;
    return entry.geometry;
  }

  const response = await fetch(pathOrUrl);
  if (!response.ok) {
    console.warn('[ResourceManager] Failed to fetch geometry', pathOrUrl, response.statusText);
    return undefined;
  }

  const json = await response.json();
  const geometry = geometryLoader.parse(json);
  geometry.computeBoundingSphere();

  geometryCache.set(pathOrUrl, {
    geometry,
    refCount: 1,
  });

  return geometry;
}


export class ResourceManager {

  loaded = new Map();

  renderer;

  impostorOptions;

  impostorCache = new Map();

  static handleKey(handle, lod) {
    return `${handle.preset}::${handle.variant}::${lod}`;
  }

  constructor(renderer, options) {
    this.renderer = renderer;
    this.impostorOptions = {
      spritesPerSide: options?.spritesPerSide ?? 16,
      textureSize: options?.textureSize ?? 1024,
      alphaClamp: options?.alphaClamp ?? 0.3,
      useHemiOctahedron: options?.useHemiOctahedron ?? true,
      cameraFactor: options?.cameraFactor ?? 1.0,
      baseMaterial: options?.baseMaterial ?? THREE.MeshStandardMaterial
    };
  }

  setImpostorOptions(options) {
    if (!options) {
      return;
    }
    this.impostorOptions = {
      spritesPerSide: options.spritesPerSide ?? this.impostorOptions.spritesPerSide,
      textureSize: options.textureSize ?? this.impostorOptions.textureSize,
      alphaClamp: options.alphaClamp ?? this.impostorOptions.alphaClamp,
      useHemiOctahedron: options.useHemiOctahedron ?? this.impostorOptions.useHemiOctahedron,
      cameraFactor: options.cameraFactor ?? this.impostorOptions.cameraFactor,
      baseMaterial:
        options.baseMaterial ?? this.impostorOptions.baseMaterial ?? THREE.MeshStandardMaterial
    };
    this.clearImpostorCache();
  }


  async loadTemplate(handle, lod = 0) {
    const key = ResourceManager.handleKey(handle, lod);
    const cached = this.loaded.get(key);
    if (cached) {
      cached.refCount += 1;
      return cached;
    }

    if (handle.materialDescriptors?.length) {
      registerDescriptors(handle.materialDescriptors);
    }

    const lodEntry =
      handle.lodMap?.[lod] ??
      (lod === 0
        ? {
            resources: handle.resources,
            inMemory: handle.inMemory
          }
        : undefined);

    if (!lodEntry) {
      throw new Error(`[ResourceManager] Missing LOD ${lod} resources for preset ${handle.preset}`);
    }

    const isImpostorLod = lod === 2 && !!handle.impostor;

    let branchGeometry;
    let branchSource = 'cache';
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

    let leafGeometry;
    let leafSource = 'cache';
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
        handle.boundingSphere.center[2]
      ),
      handle.boundingSphere.radius
    );

    let branchMaterial;
    let leafMaterial;
    if (!isImpostorLod) {
      if (branchGeometry) {
        branchMaterial = acquireMaterial(handle.materialIds.branch);
      }
      if (leafGeometry && handle.materialIds.leaf) {
        leafMaterial = acquireMaterial(handle.materialIds.leaf);
      }
    }

    let impostorMaterial;
    let impostorTextures;
    let impostorKey;
    if (isImpostorLod) {
      const asset = await this.acquireImpostorAsset(handle);
      impostorMaterial = asset.material;
      impostorTextures = asset.textures;
      impostorKey = asset.key;
    }

    const entry = {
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
      impostorKey
    };

    this.loaded.set(key, entry);
    return entry;
  }


  async acquireImpostorAsset(handle) {
    const cacheKey = `${handle.preset}::${handle.variant}`;
    const existing = this.impostorCache.get(cacheKey);
    if (existing) {
      existing.refCount += 1;
      return existing;
    }

    const baseResource = await this.loadTemplate(handle, 0);
    try {
      const logColorSpace = (material, label) => {
        const tex = material?.map;
      };
      logColorSpace(baseResource.branchMaterial, 'branchMaterial');
      logColorSpace(baseResource.leafMaterial, 'leafMaterial');

      const group = new THREE.Group();
      const disposableMaterials = [];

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
        handle.boundingSphere.center[2]
      );
      const scale = handle.boundingSphere.radius * 2;

      let baseMaterialType = THREE.MeshStandardMaterial;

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

      if (this.impostorOptions.baseMaterial) {
        baseMaterialType = this.impostorOptions.baseMaterial;
      }

      const impostorStart = performance.now();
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
        cameraFactor: this.impostorOptions.cameraFactor
      });
      const renderCount = this.impostorOptions.spritesPerSide * this.impostorOptions.spritesPerSide;
      console.log(`[ResourceManager]       - 渲染 impostor 图集: ${(performance.now() - impostorStart).toFixed(2)}ms (${renderCount} 次渲染, ${this.impostorOptions.textureSize}x${this.impostorOptions.textureSize})`);

      const finalSourceMaterial = baseResource.branchMaterial || baseResource.leafMaterial;
      if (finalSourceMaterial) {
        const sourceMat = finalSourceMaterial;

        if ('color' in material && 'color' in sourceMat) {
          // 运行时 impostor 材质的 color 应该设为白色，避免双重乘法
          material.color.setHex(0xffffff);
        }

        const usesBakedOrm = !!material.ezImpostorDefines?.EZ_USE_ORM;

        if (!usesBakedOrm && sourceMat.aoMap) {
          material.aoMap = sourceMat.aoMap;
          material.aoMapIntensity = sourceMat.aoMapIntensity ?? 1;
        }

        if (
          material instanceof THREE.MeshStandardMaterial &&
          finalSourceMaterial instanceof THREE.MeshStandardMaterial
        ) {
          material.roughness = usesBakedOrm ? 1.0 : (sourceMat.roughness ?? 0.9);
          material.metalness = usesBakedOrm ? 1.0 : (sourceMat.metalness ?? 0.0);
          material.emissive.copy(sourceMat.emissive);
          material.emissiveIntensity = sourceMat.emissiveIntensity ?? 1.0;
          material.envMap = sourceMat.envMap;
          material.envMapIntensity = sourceMat.envMapIntensity ?? 1.0;
        }

        if (
          material instanceof THREE.MeshPhongMaterial &&
          finalSourceMaterial instanceof THREE.MeshPhongMaterial
        ) {
          material.shininess = sourceMat.shininess;
          material.specular.copy(sourceMat.specular);
          material.emissive.copy(sourceMat.emissive);
          if ('reflectivity' in sourceMat) {
            material.reflectivity = sourceMat.reflectivity;
          }
        }
      } else {
        // eslint-disable-next-line no-lonely-if
        if ('color' in material) {
          material.color.setHex(0xffffff);
        }
      }

      disposableMaterials.forEach(mat => mat.dispose());

      const asset = {
        key: cacheKey,
        material,
        textures: {
          albedo: atlas.albedo,
          normalDepth: atlas.normalDepth,
          orm: atlas.orm
        },
        renderTarget: atlas.renderTarget,
        refCount: 1
      };

      // eslint-disable-next-line no-param-reassign
      handle.impostor = {
        type: 'octahedral',
        spritesPerSide: this.impostorOptions.spritesPerSide,
        textureSize: this.impostorOptions.textureSize,
        alphaClamp: this.impostorOptions.alphaClamp,
        useHemiOctahedron: this.impostorOptions.useHemiOctahedron
      };

      this.impostorCache.set(cacheKey, asset);
      return asset;
    } finally {
      this.releaseTemplate(handle, 0);
    }
  }

  releaseImpostorAsset(key) {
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

  clearImpostorCache() {
    this.impostorCache.forEach(asset => {
      asset.material.dispose();
      asset.textures.albedo.dispose();
      asset.textures.normalDepth.dispose();
      asset.textures.orm.dispose();
      asset.renderTarget.dispose();
    });
    this.impostorCache.clear();

    const keysToRemove = [];
    this.loaded.forEach((entry, key) => {
      if (entry.lod === 2) {
        keysToRemove.push(key);
      }
    });

    keysToRemove.forEach(key => {
      this.loaded.delete(key);
    });
  }

  /**
   * 閲婃斁妯℃澘璧勬簮锛屽紩鐢ㄨ鏁板綊闆舵椂浼氬悓姝ユ竻鐞嗗嚑浣曚笌鏉愯川銆?
   */
  releaseTemplate(handle, lod = 0) {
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


  clear() {
    this.loaded.forEach(entry => {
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

    geometryCache.forEach(cacheEntry => {
      cacheEntry.geometry.dispose();
    });
    geometryCache.clear();

    this.clearImpostorCache();
  }
}

export default ResourceManager;




