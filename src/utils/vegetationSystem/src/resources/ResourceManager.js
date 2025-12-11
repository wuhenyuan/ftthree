/* eslint-disable import/named */
import * as THREE from 'three';
import { acquireMaterial, releaseMaterial, registerDescriptors } from './MaterialRegistry';
import { createOctahedralImpostorMaterial } from '../impostor/octahedral';

/**
 * BufferGeometryLoader 瀹炰緥锛岀敤浜庡皢 JSON 鏁版嵁鍙嶅簭鍒楀寲涓?THREE 鍑犱綍銆?
 */
const geometryLoader = new THREE.BufferGeometryLoader();

/**
 * 鍑犱綍缂撳瓨鏉＄洰锛岃褰曞嚑浣曚綋鏈韩涓庡紩鐢ㄨ鏁般€?
 */

/**
 * 缁存姢鎸夎矾寰勭储寮曠殑鍑犱綍缂撳瓨锛岄伩鍏嶉噸澶嶈В鏋愪笌鍐呭瓨娴垂銆?
 */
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

  // 棰滆壊璐村浘浣跨敤 sRGB锛屽叾浣欐部鐢ㄥ師璁剧疆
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


/**
 * 鏍规嵁 URL 鍔犺浇鍑犱綍锛堟祻瑙堝櫒鐜閫氳繃 fetch 鑾峰彇锛夛紝骞堕檮甯﹀紩鐢ㄨ鏁般€?
 * 娉ㄦ剰锛氬綋鍓嶄粎鏀寔鍐呭瓨妯″紡锛宲athOrUrl 鍙傛暟淇濈暀浣嗗疄闄呬笉浼氳浣跨敤锛堝洜涓鸿矾寰勫缁堜负 null锛夈€?
 */
async function loadGeometryFromPath(pathOrUrl) {
  // 濡傛灉璺緞涓?null锛堝唴瀛樻ā寮忥級锛岀洿鎺ヨ繑鍥?undefined
  if (!pathOrUrl) {
    return undefined;
  }

  if (geometryCache.has(pathOrUrl)) {
    const entry = geometryCache.get(pathOrUrl);
    entry.refCount += 1;
    return entry.geometry;
  }

  // 娴忚鍣ㄧ幆澧冮€氳繃 fetch 鑾峰彇璧勬簮锛堜粎鐢ㄤ簬鍏煎鎬э紝瀹為檯涓嶄細琚皟鐢級
  const response = await fetch(pathOrUrl);
  if (!response.ok) {
    console.warn('[ResourceManager] Failed to fetch geometry', pathOrUrl, response.statusText);
    return undefined;
  }

  const json = await response.json();
  const geometry = geometryLoader.parse(json);
  geometry.computeBoundingSphere();

  // 棣栨鍔犺浇鏃跺啓鍏ョ紦瀛橈紝骞惰褰曞紩鐢ㄨ鏁般€?
  geometryCache.set(pathOrUrl, {
    geometry,
    refCount: 1,
  });

  return geometry;
}

/**
 * ResourceManager 璐熻矗鍔犺浇銆佺紦瀛樺苟寮曠敤璁℃暟姣忎釜鏍戞ā鏉跨殑鍑犱綍涓庢潗璐ㄣ€?
 */
export class ResourceManager {
  /**
   * 宸插姞杞芥ā鏉跨殑绱㈠紩琛紝key 鐢遍璁?鍙樹綋/LOD 缁勫悎鑰屾垚銆?
   */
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
      // 榛樿浣跨敤 MeshStandardMaterial锛圥BR 鏉愯川锛屽厜鐓ф洿鐪熷疄锛?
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
      // 濡傛灉鐢ㄦ埛鎸囧畾浜?baseMaterial锛屼娇鐢ㄧ敤鎴锋寚瀹氱殑锛涘惁鍒欎繚鎸侀粯璁ょ殑 MeshStandardMaterial
      baseMaterial:
        options.baseMaterial ?? this.impostorOptions.baseMaterial ?? THREE.MeshStandardMaterial
    };
    this.clearImpostorCache();
  }

  /**
   * 鍔犺浇鎸囧畾妯℃澘璧勬簮锛岃嫢鍛戒腑缂撳瓨鍒欏鍔犲紩鐢ㄨ鏁板悗鐩存帴杩斿洖銆?
   */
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

  /**
   * 鑾峰彇鍏潰浣撳亣妯″瀷璧勬簮锛岃嫢鍛戒腑缂撳瓨鍒欏鍔犲紩鐢ㄨ鏁板悗鐩存帴杩斿洖銆?
   */
  async acquireImpostorAsset(handle) {
    const cacheKey = `${handle.preset}::${handle.variant}`;
    const existing = this.impostorCache.get(cacheKey);
    if (existing) {
      existing.refCount += 1;
      return existing;
    }

    const baseResource = await this.loadTemplate(handle, 0);
    try {
      // Debug: log colorSpace of source textures to diagnose sRGB/Linear mismatches
      const logColorSpace = (material, label) => {
        const tex = material?.map;
        if (tex) {
          // console.info(
          //   `[Impostor Bake] ${label} map colorSpace=${tex.colorSpace} name=${tex.name ?? tex.uuid}`
          // );
        } else {
          console.info(`[Impostor Bake] ${label} map: none`);
        }
      };
      logColorSpace(baseResource.branchMaterial, 'branchMaterial');
      logColorSpace(baseResource.leafMaterial, 'leafMaterial');

      const group = new THREE.Group();
      const disposableMaterials = [];

      // 涓虹儤鐒欓樁娈靛垱寤洪珮淇濈湡鏉愯川鍓湰锛岄伩鍏嶈繍琛屾椂鏉愯川鐨勯噰鏍蜂紭鍖栧奖鍝嶇粨鏋?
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

      // 纭畾鍩虹鏉愯川绫诲瀷锛氫娇鐢ㄩ鐣欐潗璐ㄦ垨鍘熸ā鍨嬬殑鏉愯川绫诲瀷
      // 榛樿浣跨敤 MeshStandardMaterial锛圥BR 鏉愯川锛屽厜鐓ф洿鐪熷疄锛?
      let baseMaterialType = THREE.MeshStandardMaterial;

      // 浼樺厛妫€鏌ラ鐣欐潗璐ㄦ垨鍘熸ā鍨嬬殑鏉愯川绫诲瀷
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

      // 濡傛灉鐢ㄦ埛鏄惧紡鎸囧畾浜?baseMaterial锛屼娇鐢ㄧ敤鎴锋寚瀹氱殑锛堜紭鍏堢骇鏈€楂橈級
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
        cameraFactor: this.impostorOptions.cameraFactor
      });

      // 澶嶅埗棰勭暀鏉愯川鎴栧師妯″瀷鐨勬潗璐ㄥ睘鎬у埌 impostor 鏉愯川锛岀‘淇濆厜鐓ф晥鏋滀竴鑷?
      // aoMap 搴旇鍦ㄨ繍琛屾椂鐢辨潗璐ㄨ嚜鍔ㄥ簲鐢紝鑰屼笉鏄儤鐒欏埌 albedo 涓?
      const finalSourceMaterial = baseResource.branchMaterial || baseResource.leafMaterial;
      console.info('[Impostor Bake] source material type/envMap', { preset: handle.preset, type: finalSourceMaterial?.constructor?.name, hasEnv: !!finalSourceMaterial?.envMap });
      if (finalSourceMaterial) {
        const sourceMat = finalSourceMaterial;

        // 棣栧厛澶嶅埗鍩虹棰滆壊锛岀‘淇濇潗璐ㄦ湁姝ｇ‘鐨勯鑹?
        if ('color' in material && 'color' in sourceMat) {
          // 关键修复：烘焙时 atlas 已经包含了 material.color
          // 运行时 impostor 材质的 color 应该设为白色，避免双重乘法
          console.log('[Impostor] Source material color:', {
            preset: handle.preset,
            hex: '#' + sourceMat.color.getHexString()
          });
          material.color.setHex(0xffffff);
          console.log('[Impostor] Impostor material color set to white to avoid double multiplication');
        }

        // 澶嶅埗 aoMap 鍒拌繍琛屾椂鏉愯川锛岃繖鏍?MeshPhongMaterial 浼氳嚜鍔ㄥ簲鐢ㄥ畠
        const usesBakedOrm = !!material.ezImpostorDefines?.EZ_USE_ORM;

        if (!usesBakedOrm && sourceMat.aoMap) {
          material.aoMap = sourceMat.aoMap;
          material.aoMapIntensity = sourceMat.aoMapIntensity ?? 1;
        }

        // 澶嶅埗 Standard 鏉愯川鐗瑰畾灞炴€э紙PBR锛?
        if (
          material instanceof THREE.MeshStandardMaterial &&
          finalSourceMaterial instanceof THREE.MeshStandardMaterial
        ) {
          // 濡傛灉浣跨敤浜嗙儤鐒欑殑 ORM锛屽熀纭€鍊煎簲璁句负 1.0锛屽洜涓虹儤鐒欑殑 ORM 宸茬粡鍖呭惈浜嗗畬鏁寸殑鍊?
          // 杩欐牱鍙互閬垮厤鍙岄噸涔樻硶瀵艰嚧鐨勯敊璇?
          material.roughness = usesBakedOrm ? 1.0 : (sourceMat.roughness ?? 0.9);
          material.metalness = usesBakedOrm ? 1.0 : (sourceMat.metalness ?? 0.0);
          console.log('[Impostor] Material properties:', {
            usesBakedOrm,
            roughness: material.roughness,
            metalness: material.metalness,
            sourceRoughness: sourceMat.roughness,
            sourceMetalness: sourceMat.metalness
          });
          material.emissive.copy(sourceMat.emissive);
          material.emissiveIntensity = sourceMat.emissiveIntensity ?? 1.0;
          // 澶嶅埗鐜璐村浘鐩稿叧
          if (sourceMat.envMap) {
            console.info('[Impostor Bake] source envMap detected', {
              preset: handle.preset,
              envMap: sourceMat.envMap?.uuid ?? sourceMat.envMap,
              envMapIntensity: sourceMat.envMapIntensity
            });
            material.envMap = sourceMat.envMap;
            material.envMapIntensity = sourceMat.envMapIntensity ?? 1.0;
            console.info('[Impostor Bake] envMap applied to impostor material', {
              preset: handle.preset,
              envMap: material.envMap?.uuid ?? material.envMap,
              envMapIntensity: material.envMapIntensity
            });
          } else {
            console.info('[Impostor Bake] source material has NO envMap', { preset: handle.preset });
          }
        }

        // 澶嶅埗 Phong 鏉愯川鐗瑰畾灞炴€?
        if (
          material instanceof THREE.MeshPhongMaterial &&
          finalSourceMaterial instanceof THREE.MeshPhongMaterial
        ) {
          material.shininess = sourceMat.shininess;
          material.specular.copy(sourceMat.specular);
          material.emissive.copy(sourceMat.emissive);
          // 澶嶅埗鐜鍏夊弽灏勭郴鏁?
          if ('reflectivity' in sourceMat) {
            material.reflectivity = sourceMat.reflectivity;
          }
        }
      } else {
        // 濡傛灉娌℃湁婧愭潗璐紝鑷冲皯璁剧疆涓€涓粯璁ょ殑鐧借壊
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

  /**
   * 娓呯┖鎵€鏈夊姞杞界殑璧勬簮缂撳瓨锛岄€氬父鍦ㄧ郴缁熼噸缃垨閫€鍑烘椂璋冪敤銆?
   */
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




