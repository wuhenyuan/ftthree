/* eslint-disable no-use-before-define */
import * as THREE from 'three';
import { getBarkTexture, getLeafTexture } from '../../lib/textures';
import { createGrassMaterial } from '../grass/GrassStandard';
import { applyWindBending } from '../shader/applyWindBending';

/**
 * 记录材质描述、实际材质对象以及引用计数。
 */
const registry = new Map();

/**
 * 默认材质描述，避免缺失时渲染失败。
 */
const DEFAULT_DESCRIPTORS = [
  {
    id: 'branch_default',
    type: 'branch',
    shader: 'branchPhong',
    params: {
      color: 0xffffff,
      windWeight: 0.0,
      flatShading: false,
    },
    textures: {
      map: 'bark:oak:color',
      normalMap: 'bark:oak:normal',
      aoMap: 'bark:oak:ao',
      roughnessMap: 'bark:oak:roughness',
    },
  },
  {
    id: 'leaf_default',
    type: 'leaf',
    shader: 'leafPhong',
    params: {
      color: 0xffffff,
      alphaTest: 0.01,
      windWeight: 1.0,
    },
    textures: {
      map: 'leaf:oak',
    },
  },
];

const grassTextureCache = new Map();
// eslint-disable-next-line no-unused-vars
const grassTextureLoader = new THREE.TextureLoader();

/**
 * 根据描述信息构建 THREE 材质实例。
 */
function createMaterial(descriptor) {
  switch (descriptor.type) {
    case 'branch': {
      const mat = new THREE.MeshPhongMaterial({
        name: descriptor.id,
        flatShading: descriptor.params.flatShading,
        color: new THREE.Color(descriptor.params.color),
      });

      if (descriptor.textures) {
        // 统一解析纹理路径，基于 bark 系列的贴图集。
        const { map, aoMap, normalMap, roughnessMap } = descriptor.textures;
        if (map) mat.map = resolveTexture(map, descriptor.type);
        if (aoMap) mat.aoMap = resolveTexture(aoMap, descriptor.type);
        if (normalMap) mat.normalMap = resolveTexture(normalMap, descriptor.type);
        if (roughnessMap) {
          const phong = mat;
          phong.roughnessMap = resolveTexture(roughnessMap, descriptor.type);
        }
      }

      mat.userData = { ...mat.userData, __shared: true, descriptorId: descriptor.id };
      applyWindBending(mat, {
        weight: descriptor.params.windWeight ?? 0,
        intensity: descriptor.params.windIntensity ?? descriptor.params.windWeight ?? 0,
      });
      return mat;
    }
    case 'leaf': {
      const mat = new THREE.MeshStandardMaterial({
        name: descriptor.id,
        color: new THREE.Color(descriptor.params.color),
        alphaTest:0.2,
        side: THREE.DoubleSide,
        // 深度测试和写入
        depthTest: true,
        depthWrite: true,
      });


      if (descriptor.textures?.map) {
        // 叶片材质仅需要漫反射贴图。
        mat.map = resolveTexture(descriptor.textures.map, descriptor.type);
        if (mat.map) {
          // 确保颜色空间正确
          mat.map.colorSpace = THREE.SRGBColorSpace;
          // 使用 mipmap 保证远处平滑
          mat.map.minFilter = THREE.LinearMipmapLinearFilter;
          mat.map.magFilter = THREE.LinearFilter;
          mat.map.generateMipmaps = true;
          // 提高各向异性过滤，减少斜视角度的模糊
          // mat.map.anisotropy = 16;
          mat.map.needsUpdate = true;
        }
      }

      mat.userData = { ...mat.userData, __shared: true, descriptorId: descriptor.id };
      applyWindBending(mat, {
        weight: descriptor.params.windWeight ?? 1,
        intensity: descriptor.params.windIntensity ?? descriptor.params.windWeight ?? 1,
      });
      return mat;
    }
    case 'grass': {
      const color = new THREE.Color(descriptor.params.color);
      const texture = descriptor.textures?.map ? resolveTexture(descriptor.textures.map, descriptor.type) ?? undefined : undefined;
      const mat = createGrassMaterial({
        grassColor: color,
        texture,
        windIntensity: descriptor.params.windIntensity ?? descriptor.params.windWeight ?? 1.5,
      });
      mat.userData = { ...mat.userData, __shared: true, descriptorId: descriptor.id };
      return mat;
    }
    default:
      return new THREE.MeshBasicMaterial({ color: descriptor.params.color });
  }
}

/**
 * 按材质类型与纹理 id 返回贴图资源。
 */
function resolveTexture(id, type) {
  if (type === 'branch' && id.startsWith('bark:')) {
    const [, barkType, channel] = id.split(':');
    // 根据通道类型返回不同材质贴图。
    if (channel === 'color') return getBarkTexture(barkType, 'color');
    if (channel === 'normal') return getBarkTexture(barkType, 'normal', new THREE.Vector2(1, 1));
    if (channel === 'ao') return getBarkTexture(barkType, 'ao', new THREE.Vector2(1, 1));
    if (channel === 'roughness') return getBarkTexture(barkType, 'roughness', new THREE.Vector2(1, 1));
  }

  if (type === 'leaf' && id.startsWith('leaf:')) {
    const [, leafType] = id.split(':');
    // 叶片贴图由 leaf 库统一管理。
    return getLeafTexture(leafType);
  }

  if (type === 'grass' && id === 'grass:default') {
    if (typeof window !== 'undefined' && window.__VEGETATION_GRASS_TEXTURE__) {
      return window.__VEGETATION_GRASS_TEXTURE__;
    }
    if (!grassTextureCache.has(id)) {
      const data = new Uint8Array([0x4a, 0x55, 0x2c, 0xff]);
      const fallback = new THREE.DataTexture(data, 1, 1, THREE.RGBAFormat);
      fallback.colorSpace = THREE.SRGBColorSpace;
      fallback.needsUpdate = true;
      grassTextureCache.set(id, fallback);
    }
    return grassTextureCache.get(id) ?? null;
  }

  return null;
}

/**
 * 批量注册材质描述，若已存在则跳过。
 */
export function registerDescriptors(descriptors) {
  descriptors.forEach((descriptor) => {
    if (!registry.has(descriptor.id)) {
      const material = createMaterial(descriptor);
      registry.set(descriptor.id, {
        descriptor,
        material,
        refCount: 0,
      });
    }
  });
}

/**
 * 初始化默认材质描述。
 */
export function initDefaultDescriptors() {
  registerDescriptors(DEFAULT_DESCRIPTORS);
}

/**
 * 根据 id 获取材质实例，同时增加引用计数。
 */
export function acquireMaterial(id) {
  let entry = registry.get(id);
  if (!entry) {
    // 对于未注册的 id，退回到默认枝干材质。
    const fallback = DEFAULT_DESCRIPTORS[0];
    entry = registry.get(fallback.id);
  }

  if (!entry) {
    throw new Error(`Material descriptor ${id} not registered`);
  }

  entry.refCount += 1;
  return entry.material;
}

/**
 * 释放材质引用，临时材质在引用归零后会被销毁。
 */
export function releaseMaterial(id) {
  const entry = registry.get(id);
  if (!entry) {
    return;
  }

  entry.refCount = Math.max(0, entry.refCount - 1);
  if (entry.refCount === 0 && entry.descriptor.id.startsWith('temporary:')) {
    // 临时材质由运行时生成，用完即释放。
    entry.material.dispose();
    registry.delete(id);
  }
}

/**
 * 清理所有注册材质，通常在应用退出时调用。
 */
export function clearMaterials() {
  registry.forEach((entry) => {
    entry.material.dispose();
  });
  registry.clear();
}

// 初始化默认材质，确保系统启动即具备基础材质。
initDefaultDescriptors();

