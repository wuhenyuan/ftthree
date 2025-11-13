import * as THREE from 'three';
import { createTextureAtlas, CreateTextureAtlasParams } from './createTextureAtlas';
import { impostorMapFragment, impostorNormalFragmentBegin, impostorParamsFragment, impostorParamsVertex, impostorVertex } from './shaderChunks';

export type OctahedralImpostorDefinesKeys = 'EZ_USE_HEMI_OCTAHEDRON' | 'EZ_USE_NORMAL' | 'EZ_USE_ORM' | 'EZ_TRANSPARENT';
export type OctahedralImpostorDefines = { [key in OctahedralImpostorDefinesKeys]?: boolean };

export interface OctahedralImpostorUniforms {
  spritesPerSide: THREE.IUniform<number>;
  alphaClamp: THREE.IUniform<number>;
  transform: THREE.IUniform<THREE.Matrix4>;
  ezOrmMap?: THREE.IUniform<THREE.Texture>;
}

export type MaterialConstructor<T extends THREE.Material> = new () => T;

export interface OctahedralImpostorMaterialOptions {
  transparent?: boolean;
  alphaClamp?: number;
  scale?: number;
  translation?: THREE.Vector3;
}

export interface CreateOctahedralImpostorParams<T extends THREE.Material> extends CreateTextureAtlasParams, OctahedralImpostorMaterialOptions {
  baseType: MaterialConstructor<T>;
}

declare module 'three' {
  interface Material extends OctahedralImpostorMaterialOptions {
    isOctahedralImpostorMaterial?: boolean;
    ezImpostorUniforms?: OctahedralImpostorUniforms;
    ezImpostorDefines?: OctahedralImpostorDefines;
  }
}

export function createOctahedralImpostorMaterial<T extends THREE.Material>(parameters: CreateOctahedralImpostorParams<T>): {
  material: T;
  atlas: ReturnType<typeof createTextureAtlas>;
} {
  if (!parameters) {
    throw new Error('createOctahedralImpostorMaterial: parameters is required.');
  }
  if (!parameters.baseType) {
    throw new Error('createOctahedralImpostorMaterial: baseType is required.');
  }
  if (parameters.useHemiOctahedron == null) {
    throw new Error('createOctahedralImpostorMaterial: useHemiOctahedron is required.');
  }

  const atlas = createTextureAtlas(parameters);

  const material = new parameters.baseType();
  material.isOctahedralImpostorMaterial = true;
  material.transparent = parameters.transparent ?? false;
  (material as any).map = atlas.albedo;
  (material as any).normalMap = atlas.normalDepth;

  // 运行时材质使用 sRGB 贴图以匹配 PBR 材质（MeshStandardMaterial）的颜色空间期望
  atlas.albedo.minFilter = THREE.LinearMipmapLinearFilter;
  atlas.albedo.magFilter = THREE.LinearFilter;
  atlas.albedo.generateMipmaps = true;
  atlas.albedo.colorSpace = THREE.SRGBColorSpace;
  atlas.albedo.anisotropy = 16;  // 提高各向异性过滤
  atlas.albedo.needsUpdate = true;

  atlas.orm.minFilter = THREE.LinearMipmapLinearFilter;
  atlas.orm.magFilter = THREE.LinearFilter;
  atlas.orm.generateMipmaps = true;
  atlas.orm.colorSpace = THREE.LinearSRGBColorSpace;
  atlas.orm.needsUpdate = true;

  material.ezImpostorDefines = {};

  if (parameters.useHemiOctahedron) material.ezImpostorDefines.EZ_USE_HEMI_OCTAHEDRON = true;
  if (parameters.transparent) material.ezImpostorDefines.EZ_TRANSPARENT = true;
  material.ezImpostorDefines.EZ_USE_NORMAL = true;

  const scale = parameters.scale ?? 1;
  const translation = parameters.translation ?? new THREE.Vector3();
  const spritesPerSide = parameters.spritesPerSide ?? 16;
  const alphaClamp = parameters.alphaClamp ?? 0.4;

  material.ezImpostorUniforms = {
    spritesPerSide: { value: spritesPerSide },
    alphaClamp: { value: alphaClamp },
    transform: { value: new THREE.Matrix4().makeScale(scale, scale, scale).setPosition(translation) },
  };

  if (material instanceof THREE.MeshStandardMaterial) {
    material.ezImpostorDefines.EZ_USE_ORM = true;
    material.ezImpostorUniforms.ezOrmMap = { value: atlas.orm };
    material.roughnessMap = undefined;
    material.metalnessMap = undefined;
    (material as any).aoMap = undefined;
    material.needsUpdate = true;
  }

  overrideMaterialCompilation(material);

  return { material: material as T, atlas };
}

function overrideMaterialCompilation(material: THREE.Material): void {
  const onBeforeCompileBase = material.onBeforeCompile;

  material.onBeforeCompile = (shader, renderer) => {
    shader.defines = { ...shader.defines, ...material.ezImpostorDefines };
    shader.uniforms = { ...shader.uniforms, ...material.ezImpostorUniforms };

    shader.vertexShader = shader.vertexShader
      .replace('#include <clipping_planes_pars_vertex>', impostorParamsVertex)
      .replace('#include <project_vertex>', impostorVertex);

    const usesOrm = !!material.ezImpostorDefines?.EZ_USE_ORM;

    shader.fragmentShader = shader.fragmentShader
      .replace('vec4 diffuseColor = vec4( diffuse, opacity );', `${impostorMapFragment}
 vec4 diffuseColor = vec4( diffuse, opacity );`)
      .replace('#include <clipping_planes_pars_fragment>', impostorParamsFragment)
      .replace('#include <normal_fragment_begin>', `${impostorNormalFragmentBegin}`)
      .replace('#include <normal_fragment_maps>', '// #include <normal_fragment_maps>')
      .replace('#include <map_fragment>', 'diffuseColor *= blendedColor;');

    if (usesOrm) {
      shader.fragmentShader = shader.fragmentShader
        .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n#ifdef EZ_USE_ORM\nroughnessFactor = clamp(roughnessFactor * ezRoughnessSample, 0.0, 1.0);\n#endif')
        .replace('#include <metalnessmap_fragment>', '#include <metalnessmap_fragment>\n#ifdef EZ_USE_ORM\nmetalnessFactor = clamp(metalnessFactor * ezMetalnessSample, 0.0, 1.0);\n#endif')
        .replace('#include <aomap_fragment>', '#include <aomap_fragment>\n#ifdef EZ_USE_ORM\n#ifdef USE_AOMAP\nambientOcclusion = clamp(ezOcclusionSample, 0.0, 1.0);\n#else\nfloat ambientOcclusion = clamp(ezOcclusionSample, 0.0, 1.0);\n#endif\n#endif');
    } else {
      shader.fragmentShader = shader.fragmentShader.replace('#include <aomap_fragment>', '#include <aomap_fragment>');
    }

    onBeforeCompileBase?.call(material, shader, renderer);
  };

  const customProgramCacheKeyBase = material.customProgramCacheKey;

  material.customProgramCacheKey = () => {
    const hemiOcta = !!material.ezImpostorDefines?.EZ_USE_HEMI_OCTAHEDRON;
    const useNormal = !!material.ezImpostorDefines?.EZ_USE_NORMAL;
    const useOrm = !!material.ezImpostorDefines?.EZ_USE_ORM;
    const transparent = !!material.transparent;
    const baseKey = customProgramCacheKeyBase ? customProgramCacheKeyBase.call(material) : '';
    return `ez_${hemiOcta}_${transparent}_${useNormal}_${useOrm}_${baseKey}`;
  };
}

