/*
 * @Author: ooco 80620808+bigbigbig2@users.noreply.github.com
 * @Date: 2025-10-29 11:33:15
 * @LastEditors: ooco 80620808+bigbigbig2@users.noreply.github.com
 * @LastEditTime: 2025-10-29 17:53:08
 * @FilePath: \1027\example\vegetationSystem\src\world\vegetation\resources\types.ts
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
 */
import type * as THREE from 'three';

/**
 * 目前支持的 LOD 枚举值，后续可以扩展。
 */
export type LODLevel = 0 | 1 | 2;

/**
 * 模板请求信息，用于描述需要生成或加载的预设。
 */
export interface TemplateRequest {
  preset: string;
  variants?: number;
  seeds?: number[];
}

/**
 * 模板句柄，承载了几何、材质等资源的引用信息。
 */
export interface TemplateGeometryResources {
  branchGeometryPath: string | null;
  leafGeometryPath: string | null;
}

export interface TemplateMemoryResources {
  branchGeometry?: THREE.BufferGeometry;
  leafGeometry?: THREE.BufferGeometry;
}

export interface TemplateLODEntry {
  resources: TemplateGeometryResources;
  inMemory?: TemplateMemoryResources;
}

export interface TemplateImpostorDescriptor {
  type: 'octahedral';
  spritesPerSide: number;
  textureSize: number;
  alphaClamp: number;
  useHemiOctahedron: boolean;
  cameraFactor?: number;
  baseMaterial?: new () => THREE.Material;
}

export interface TemplateHandle {
  preset: string; // 预设名称
  variant: number; // 变体索引
  seed: number; // 随机种子
  resources: TemplateGeometryResources; // LOD0 兼容路径
  inMemory?: TemplateMemoryResources; // LOD0 兼容内存缓存
  lodMap?: Partial<Record<LODLevel, TemplateLODEntry>>;
  materialIds: {
    branch: string; // 枝干材质 ID
    leaf: string; // 叶片材质 ID
    impostor?: string;
  };
  materialDescriptors?: MaterialDescriptor[]; // 材质描述
  // 预留的材质副本，专门用于八面体烘焙，确保与原模型材质完全一致
  bakingMaterials?: {
    branch?: THREE.Material;
    leaf?: THREE.Material;
  };
  boundingSphere: {
    center: [number, number, number]; // 包围球中心
    radius: number; // 包围球半径
  };
  impostor?: TemplateImpostorDescriptor | null;
}

/**
 * ResourceManager 返回的模板资源，包含运行时需要的引用。
 */
export interface TemplateResource {
  handle: TemplateHandle;
  lod: LODLevel;
  branchGeometry?: THREE.BufferGeometry;
  leafGeometry?: THREE.BufferGeometry;
  branchMaterial?: THREE.Material;
  leafMaterial?: THREE.Material;
  impostorMaterial?: THREE.Material;
  impostorTextures?: {
    albedo: THREE.Texture;
    normalDepth: THREE.Texture;
    orm: THREE.Texture;
  };
  boundingSphere?: THREE.Sphere;
}

/**
 * 材质描述信息，定义材质类型、着色器及参数。
 */
export interface MaterialDescriptor {
  id: string;
  type: 'branch' | 'leaf' | 'impostor' | 'grass'; // 材质类型 
  shader: 'branchPhong' | 'leafPhong' | 'impostorOcta' | 'grassPhong';
  params: {
    color: number;
    roughness?: number;
    metalness?: number;
    alphaTest?: number;
    windWeight?: number;
    flatShading?: boolean;
    windIntensity?: number;
  };
  textures?: {
    map?: string;
    normalMap?: string;
    aoMap?: string;
    roughnessMap?: string;
  };
}

