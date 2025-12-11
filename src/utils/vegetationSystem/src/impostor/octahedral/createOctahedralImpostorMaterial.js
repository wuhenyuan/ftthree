/* eslint-disable no-nested-ternary */
/* eslint-disable import/prefer-default-export */
import * as THREE from 'three';
import { createTextureAtlas } from './createTextureAtlas';
import {
  impostorMapFragment,
  impostorNormalFragmentBegin,
  impostorParamsFragment,
  impostorParamsVertex,
  impostorVertex
} from './shaderChunks';

/**
 * @param parameters
 */
export function createOctahedralImpostorMaterial(parameters) {
  if (!parameters) {
    throw new Error('createOctahedralImpostorMaterial: parameters is required.');
  }
  if (!parameters.baseType) {
    throw new Error('createOctahedralImpostorMaterial: baseType is required.');
  }
  if (parameters.useHemiOctahedron == null) {
    throw new Error('createOctahedralImpostorMaterial: useHemiOctahedron is required.');
  }

  // 颜色补偿参数 - 用于微调剩余的轻微色差
  // 主要问题（双重乘法）已修复，这里只是微调
  const colorGain = parameters.colorGain
    ? parameters.colorGain.isVector3
      ? parameters.colorGain.clone()
      : new THREE.Vector3(
          parameters.colorGain.x ?? parameters.colorGain[0] ?? 1.16,
          parameters.colorGain.y ?? parameters.colorGain[1] ?? 1.16,
          parameters.colorGain.z ?? parameters.colorGain[2] ?? 1.16
        )
    : new THREE.Vector3(1.16, 1.16, 1.16);
  const colorGamma = parameters.colorGamma ?? 0.99;
  const colorSaturation = parameters.colorSaturation ?? 1.67;

  const atlas = createTextureAtlas(parameters);

  // Debug renderer exposure/tonemapping to compare with atlas (no tonemapping baked)
  const exposure =
    parameters.renderer?.toneMappingExposure ?? parameters.renderer?.renderer?.toneMappingExposure;
  if (exposure !== undefined) {
    console.info('[Impostor] renderer toneMappingExposure', exposure);
  }

  // eslint-disable-next-line new-cap
  const material = new parameters.baseType();
  material.isOctahedralImpostorMaterial = true;
  material.transparent = parameters.transparent ?? false;
  material.map = atlas.albedo;
  material.normalMap = atlas.normalDepth;

  // Runtime material uses sRGB texture since we manually encoded to sRGB in the atlas shader
  // Mipmap 璁剧疆锛氬鏋滃彂鐜拌繙澶勯鑹插彉娣℃垨鍙樻殫锛屽彲浠ュ皾璇曠鐢?mipmap
  const useMipmaps = parameters.useMipmaps ?? true;
  
  atlas.albedo.minFilter = useMipmaps ? THREE.LinearMipmapLinearFilter : THREE.LinearFilter;
  atlas.albedo.magFilter = THREE.LinearFilter;
  atlas.albedo.generateMipmaps = useMipmaps;
  atlas.albedo.colorSpace = THREE.LinearSRGBColorSpace;
  atlas.albedo.anisotropy = 16;
  atlas.albedo.needsUpdate = true;

  atlas.orm.minFilter = useMipmaps ? THREE.LinearMipmapLinearFilter : THREE.LinearFilter;
  atlas.orm.magFilter = THREE.LinearFilter;
  atlas.orm.generateMipmaps = useMipmaps;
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
    transform: {
      value: new THREE.Matrix4().makeScale(scale, scale, scale).setPosition(translation)
    },
    ezColorGain: { value: colorGain },
    ezColorGamma: { value: colorGamma },
    ezColorSaturation: { value: colorSaturation }
  };
  material.userData.ezImpostorColor = {
    gain: colorGain,
    gamma: colorGamma,
    saturation: colorSaturation
  };

  if (material instanceof THREE.MeshStandardMaterial) {
    material.ezImpostorDefines.EZ_USE_ORM = true;
    material.ezImpostorUniforms.ezOrmMap = { value: atlas.orm };
    material.roughnessMap = undefined;
    material.metalnessMap = undefined;
    material.aoMap = undefined;
    material.needsUpdate = true;
    console.log('[Impostor] Using baked ORM, material roughness/metalness will be multiplied with baked values');
  }

  // eslint-disable-next-line no-use-before-define
  overrideMaterialCompilation(material);

  return { material, atlas };
}

/**
 * @param material
 */
function overrideMaterialCompilation(material) {
  const onBeforeCompileBase = material.onBeforeCompile;

  material.onBeforeCompile = (shader, renderer) => {
    shader.defines = { ...shader.defines, ...material.ezImpostorDefines };
    shader.uniforms = { ...shader.uniforms, ...material.ezImpostorUniforms };

    shader.vertexShader = shader.vertexShader
      .replace('#include <clipping_planes_pars_vertex>', impostorParamsVertex)
      .replace('#include <project_vertex>', impostorVertex);

    const usesOrm = !!material.ezImpostorDefines?.EZ_USE_ORM;

    shader.fragmentShader = shader.fragmentShader
      .replace(
        'vec4 diffuseColor = vec4( diffuse, opacity );',
        `${impostorMapFragment}
 vec4 diffuseColor = vec4( diffuse, opacity );`
      )
      .replace('#include <clipping_planes_pars_fragment>', impostorParamsFragment)
      .replace('#include <normal_fragment_begin>', `${impostorNormalFragmentBegin}`)
      .replace('#include <normal_fragment_maps>', '// #include <normal_fragment_maps>')
      .replace('#include <map_fragment>', 'diffuseColor *= blendedColor;');

    if (usesOrm) {
      shader.fragmentShader = shader.fragmentShader
        .replace(
          '#include <roughnessmap_fragment>',
          '#include <roughnessmap_fragment>\n#ifdef EZ_USE_ORM\nroughnessFactor = clamp(roughnessFactor * ezRoughnessSample, 0.0, 1.0);\n#endif'
        )
        .replace(
          '#include <metalnessmap_fragment>',
          '#include <metalnessmap_fragment>\n#ifdef EZ_USE_ORM\nmetalnessFactor = clamp(metalnessFactor * ezMetalnessSample, 0.0, 1.0);\n#endif'
        )
        .replace(
          '#include <aomap_fragment>',
          '#include <aomap_fragment>\n#ifdef EZ_USE_ORM\n#ifdef USE_AOMAP\nambientOcclusion = clamp(ezOcclusionSample, 0.0, 1.0);\n#else\nfloat ambientOcclusion = clamp(ezOcclusionSample, 0.0, 1.0);\n#endif\n#endif'
        );
    } else {
      shader.fragmentShader = shader.fragmentShader.replace(
        '#include <aomap_fragment>',
        '#include <aomap_fragment>'
      );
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



