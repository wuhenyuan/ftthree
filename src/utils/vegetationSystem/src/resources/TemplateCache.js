/* eslint-disable no-await-in-loop */
/* eslint-disable no-restricted-syntax */
/**
 * TemplateCache - 植被模板缓存管理器
 * 
 * 职责：
 * 1. 基于 Tree 生成器创建树木几何模板
 * 2. 管理材质描述符并注册到全局材质池
 * 3. 维护模板句柄（TemplateHandle）供后续资源加载
 */

import * as THREE from 'three';
import { Tree } from '../../lib/tree';
import { createGrassClusterTemplate, createGrassBillboardGeometry } from '../grass/GrassStandard';
import { registerDescriptors } from './MaterialRegistry';
// eslint-disable-next-line import/no-unresolved
import grassTexture from '../../../../assets/texture/grass.jpg';

// ============================================================
// 接口定义
// ============================================================

/**
 * TemplateCache 构造参数
 */

/**
 * 将预设名称转为文件系统友好的路径段
 * 例如：'Oak Medium' → 'oak_medium'
 * @param name 原始预设名称
 * @returns 规范化后的名称（小写+下划线）
 */
function slugifyPreset(name) {
  return name.trim().toLowerCase().replace(/\s+/g, '_');
}

const GRASS_TEXTURE_URL = grassTexture;
let grassTexturePromise = null;
const grassTextureLoader = new THREE.TextureLoader();

const DEFAULT_GRASS_IMPOSTOR_OPTIONS = {
  type: 'octahedral',
  spritesPerSide: 24,
  textureSize: 4096,
  alphaClamp: 0.08,
  useHemiOctahedron: true,
  cameraFactor: 1.1,
  baseMaterial: THREE.MeshStandardMaterial,
};


async function loadGrassTexture() {
  if (typeof window !== 'undefined' && window.__VEGETATION_GRASS_TEXTURE__) {
    return window.__VEGETATION_GRASS_TEXTURE__;
  }

  if (!grassTexturePromise) {
    grassTexturePromise = grassTextureLoader.loadAsync(GRASS_TEXTURE_URL).then((texture) => {
      texture.wrapS = THREE.RepeatWrapping;
      texture.wrapT = THREE.RepeatWrapping;
      texture.colorSpace = THREE.SRGBColorSpace;
      texture.anisotropy = 4;
      texture.needsUpdate = true;
      if (typeof window !== 'undefined') {
        window.__VEGETATION_GRASS_TEXTURE__ = texture;
      }
      return texture;
    }).catch((error) => {
      console.warn('[TemplateCache] Failed to load grass texture, fallback to solid color', error);
      const data = new Uint8Array([0x4a, 0x55, 0x2c, 0xff]);
      const fallback = new THREE.DataTexture(data, 1, 1, THREE.RGBAFormat);
      fallback.colorSpace = THREE.SRGBColorSpace;
      fallback.needsUpdate = true;
      if (typeof window !== 'undefined') {
        window.__VEGETATION_GRASS_TEXTURE__ = fallback;
      }
      return fallback;
    });
  }
  return grassTexturePromise;
}

// ============================================================
// 材质描述符生成
// ============================================================

/**
 * 从 Tree 实例中提取材质参数并构建 MaterialDescriptor
 * 
 * 设计思路：
 * - 每个预设生成唯一的材质 ID（branch:预设:贴图类型）
 * - 枝干材质支持 PBR 贴图（color/normal/ao/roughness）
 * - 叶片材质使用 alpha 测试实现镂空效果
 * - 生成的描述符会注册到 MaterialRegistry 供全局共享
 * 
 * @param preset 预设名称（用于生成唯一材质 ID）
 * @param tree Tree 实例（包含 bark/leaves 参数）
 * @returns 包含材质 ID 映射和描述符数组
 */
function createMaterialDescriptors(preset, tree) {
  const slug = slugifyPreset(preset);
  // 从 Tree 配置中提取贴图类型（如 'oak', 'pine'）
  const barkType = String(tree.options.bark.type || 'oak').toLowerCase();
  const leafType = String(tree.options.leaves.type || 'oak').toLowerCase();

  // 构造唯一材质 ID（格式：类型:预设:贴图）
  const branchId = `branch:${slug}:${barkType}`;
  const leafId = `leaf:${slug}:${leafType}`;

  // 枝干材质描述符（Phong 着色）
  const branchDescriptor = {
    id: branchId,
    type: 'branch',
    shader: 'branchPhong',
    params: {
      color: tree.options.bark.tint,          // 基础色调
      flatShading: Boolean(tree.options.bark.flatShading), // 平面着色（低多边形风格）
      windWeight: 0,                          // 风力影响权重（枝干不受风摆动）
    },
    // 仅当 bark.textured 为 true 时加载 PBR 贴图
    textures: tree.options.bark.textured
      ? {
          map: `bark:${barkType}:color`,           // 漫反射贴图
          normalMap: `bark:${barkType}:normal`,    // 法线贴图
          aoMap: `bark:${barkType}:ao`,            // 环境光遮蔽
          roughnessMap: `bark:${barkType}:roughness`, // 粗糙度贴图
        }
      : undefined,
  };

  // 叶片材质描述符（双面渲染 + alpha 测试）
  const leafDescriptor = {
    id: leafId,
    type: 'leaf',
    shader: 'leafPhong',
    params: {
      color: tree.options.leaves.tint,         // 叶片色调
      alphaTest: tree.options.leaves.alphaTest, // 透明度裁剪阈值（镂空效果）
      windWeight: 1,                           // 叶片完全受风力影响
    },
    textures: {
      map: `leaf:${leafType}`, // 叶片贴图（包含 alpha 通道）
    },
  };

  return {
    materialIds: {
      branch: branchId,
      leaf: leafId,
    },
    descriptors: [branchDescriptor, leafDescriptor],
  };
}

/**
 * 构造单个 LOD 层级的资源条目
 * 
 * @param resources 资源路径描述（始终为 null，仅保留兼容性）
 * @param branchGeometry 枝干几何
 * @param leafGeometry 叶片几何
 * @returns LOD 条目对象
 */
function createLodEntry(
  resources,
  branchGeometry,
  leafGeometry,
) {
  return {
    resources,
    // 内存模式：直接保存几何引用
    inMemory: branchGeometry || leafGeometry
      ? {
          branchGeometry,
          leafGeometry,
        }
      : undefined,
  };
}

// ============================================================
// TemplateCache 类定义
// ============================================================

/**
 * 植被模板缓存管理器
 * 
 * 核心功能：
 * 1. prepare() - 批量准备模板（生成）
 * 2. generateTemplate() - 调用 Tree 生成几何
 * 3. getHandle() - 获取指定预设/变体的句柄
 * 4. clear() - 清理所有缓存
 * 
 * 内部维护：
 * - handles Map：按 "preset::variant" 索引所有模板句柄
 */
export default class TemplateCache {
  /** 所有已准备模板的索引表 */
  handles = new Map();

  /**
   * 构造函数
   * @param options 配置参数（可选，保留接口兼容性）
   */
  // eslint-disable-next-line no-useless-constructor, no-unused-vars
  constructor(options = {}) {
    // 当前仅支持内存缓存模式
  }

  /**
   * 生成模板句柄的唯一键
   * @param preset 预设名称
   * @param variant 变体索引
   * @returns 格式为 "preset::variant" 的字符串键
   */
  static handleKey(preset, variant) {
    return `${preset}::${variant}`;
  }

  isGrassPreset(preset) {
    return preset.toLowerCase().startsWith('grass');
  }

  /**
   * 批量准备模板句柄（公共 API）
   * 
   * 处理流程：
   * 1. 遍历所有请求和变体
   * 2. 检查内存缓存 → 生成新模板
   * 3. 将句柄存入 handles Map 并返回
   * 
   * 使用示例：
   * ```ts
   * const handles = await cache.prepare([
   *   { preset: 'Oak_Medium', variants: 3, seeds: [123, 456, 789] },
   *   { preset: 'Pine_Large', variants: 1 }
   * ]);
   * ```
   * 
   * @param requests 模板请求数组
   * @returns 所有成功准备的模板句柄数组
   */
  async prepare(requests) {
    const prepareStart = performance.now();
    const results = [];
    const totalVariants = requests.reduce((sum, req) => sum + (req.variants ?? 1), 0);
    let processedVariants = 0;
    let cachedCount = 0;
    let generatedCount = 0;

    console.log(`[TemplateCache] 🔧 开始准备模板 - 共 ${requests.length} 个预设, ${totalVariants} 个变体`);

    for (const request of requests) {
      const variants = request.variants ?? 1;
      const presetStart = performance.now();
      
      for (let variantIndex = 0; variantIndex < variants; variantIndex++) {
        const key = TemplateCache.handleKey(request.preset, variantIndex);
        let handle = this.handles.get(key);

        if (!handle) {
          const genStart = performance.now();
          const seed = request.seeds?.[variantIndex] ?? Math.floor(Math.random() * 1000000);
          handle = await this.generateTemplate({
            preset: request.preset,
            variant: variantIndex,
            seed,
          });
          generatedCount++;
          console.log(`[TemplateCache]   - 生成模板: ${request.preset} (变体 ${variantIndex}) - ${(performance.now() - genStart).toFixed(2)}ms`);
        } else {
          cachedCount++;
        }

        if (handle) {
          results.push(handle);
        }
        
        processedVariants++;
        if (totalVariants > 1 && processedVariants % Math.max(1, Math.floor(totalVariants / 5)) === 0) {
          const progress = ((processedVariants / totalVariants) * 100).toFixed(0);
          console.log(`[TemplateCache]   进度: ${progress}% (${processedVariants}/${totalVariants})`);
        }
      }
      
      if (variants > 0) {
        console.log(`[TemplateCache]   - 预设 "${request.preset}" 完成 (${variants} 个变体, ${(performance.now() - presetStart).toFixed(2)}ms)`);
      }
    }

    const totalTime = performance.now() - prepareStart;
    console.log(`[TemplateCache] ✓ 模板准备完成 - 总耗时: ${totalTime.toFixed(2)}ms`);
    console.log(`[TemplateCache]   - 缓存命中: ${cachedCount}, 新生成: ${generatedCount}`);

    return results;
  }

  /**
   * 获取指定预设和变体的模板句柄
   * @param preset 预设名称
   * @param variant 变体索引
   * @returns 模板句柄（如不存在返回 undefined）
   */
  getHandle(preset, variant) {
    return this.handles.get(TemplateCache.handleKey(preset, variant));
  }

  /**
   * 清空所有缓存的模板句柄
   * 注意：不会释放几何/材质资源，需配合 ResourceManager.clear() 使用
   */
  clear() {
    this.handles.clear();
  }

  /**
   * 核心方法：生成新的树木模板
   * 
   * 完整流程：
   * 1. 调用 Tree.generate() 生成 procedural 几何
   * 2. 克隆 LOD0 几何（保留原始精度）
   * 3. 计算联合包围球（枝干+叶片）
   * 4. 提取材质描述符并注册到全局池
   * 5. 构造 TemplateHandle 返回（内存模式）
   * 
   * @param options 生成参数（预设/变体/种子）
   * @param options.quality 质量等级 0-1，默认 0.5（性能优化）
   * @returns 模板句柄（包含几何引用）
   */
  async generateTemplate(options) {
    const key = TemplateCache.handleKey(options.preset, options.variant);
    const cached = this.handles.get(key);
    if (cached) {
      return cached;
    }

    if (this.isGrassPreset(options.preset)) {
      return this.generateGrassTemplate(options);
    }

    const tree = new Tree();
    tree.loadPreset(options.preset);
    tree.options.seed = options.seed;
    // 性能优化：使用 quality 参数控制面数，默认 0.5
    tree.generate({ quality: options.quality ?? 0.5 });

    const branchGeometry = tree.branchesMesh.geometry.clone();
    const leafGeometry = tree.leavesMesh.geometry.clone();

    const combinedSphere = branchGeometry.boundingSphere?.clone() ?? new THREE.Sphere();
    if (leafGeometry.boundingSphere) {
      combinedSphere.union(leafGeometry.boundingSphere);
    }

    const lodResources = {
      0: {
        branchGeometryPath: null,
        leafGeometryPath: null,
      },
      1: {
        branchGeometryPath: null,
        leafGeometryPath: null,
      },
      2: {
        branchGeometryPath: null,
        leafGeometryPath: null,
      },
    };

    const { materialIds, descriptors } = createMaterialDescriptors(options.preset, tree);
    registerDescriptors(descriptors);

    const lodMap = {
      0: createLodEntry(
        lodResources[0],
        branchGeometry,
        leafGeometry,
      ),
      1: createLodEntry(lodResources[1]),
      2: createLodEntry(lodResources[2]),
    };

    const handle = {
      preset: options.preset,
      variant: options.variant,
      seed: options.seed,
      resources: lodResources[0],
      inMemory: lodMap[0]?.inMemory,
      lodMap,
      materialIds,
      materialDescriptors: descriptors,
      boundingSphere: {
        center: combinedSphere.center.toArray(),
        radius: combinedSphere.radius,
      },
      impostor: { ...DEFAULT_GRASS_IMPOSTOR_OPTIONS },
    };

    this.handles.set(key, handle);
    return handle;
  }

  async generateGrassTemplate(options) {
    const key = TemplateCache.handleKey(options.preset, options.variant);
    const cached = this.handles.get(key);
    if (cached) {
      return cached;
    }

    const slug = slugifyPreset(options.preset);
    const grassColor = new THREE.Color('#415428');
    // eslint-disable-next-line no-shadow
    const grassTexture = await loadGrassTexture();
    const template = createGrassClusterTemplate({
      grassColor,
      texture: grassTexture,
      bladesPerCluster: 24,
      clusterRadius: 0.6,
      seed: options.seed,
    });
    const billboardGeometry = createGrassBillboardGeometry({
      grassColor,
      texture: grassTexture,
      clusterRadius: 0.8,
    });

    const {geometry} = template;
    if (!geometry.boundingSphere) {
      geometry.computeBoundingSphere();
    }

    const materialId = `grass:${slug}`;
    const descriptor = {
      id: materialId,
      type: 'grass',
      shader: 'grassPhong',
      params: {
        color: grassColor.getHex(),
        windIntensity: 1.5,
      },
      textures: {
        map: 'grass:default',
      },
    };

    registerDescriptors([descriptor]);

    const lodResources= {
      0: {
        branchGeometryPath: null,
        leafGeometryPath: null,
      },
      1: {
        branchGeometryPath: null,
        leafGeometryPath: null,
      },
      2: {
        branchGeometryPath: null,
        leafGeometryPath: null,
      },
    };

    const lodMap = {
      0: createLodEntry(
        lodResources[0],
        geometry,
      ),
      1: createLodEntry(lodResources[1]),
      2: createLodEntry(
        lodResources[2],
        billboardGeometry,
      ),
    };

    const boundingSphere = geometry.boundingSphere ?? new THREE.Sphere(new THREE.Vector3(), 1);

    const handle = {
      preset: options.preset,
      variant: options.variant,
      seed: options.seed,
      resources: lodResources[0],
      inMemory: lodMap[0]?.inMemory,
      lodMap,
      materialIds: {
        branch: materialId,
        leaf: materialId,
      },
      materialDescriptors: [descriptor],
      boundingSphere: {
        center: boundingSphere.center.toArray(),
        radius: boundingSphere.radius,
      },
      impostor: { ...DEFAULT_GRASS_IMPOSTOR_OPTIONS },
    };

    this.handles.set(key, handle);
    template.material.dispose();
    return handle;
  }
}


