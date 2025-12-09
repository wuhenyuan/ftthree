import {
  WebGLRenderTarget,
  NearestFilter,
  Color,
  NoBlending,
  RGBADepthPacking,
  EventDispatcher,
  HalfFloatType,
  WebGLMultipleRenderTargets,
  ClampToEdgeWrapping,
  RGBAFormat,
  DepthTexture,
  FloatType,
  DepthFormat,
  MeshNormalMaterial,
  Layers,
  ShaderMaterial,
  MeshBasicMaterial,
  BackSide,
  Texture,
  Matrix3
} from 'three';
import { Layers as LayerEnum } from '../../enum';
import { _onAfterRender } from '../sky/const';
import depthNormalShader from './depthNormalShader';
import { _materialNeedUpdate } from '../../events';

// Impostor 顶点着色器所需的 shader chunks
// 简化版：只计算顶点投影，但计算 UV 和权重用于 alpha 剔除
const impostorDepthParsVertex = /* glsl */`
uniform mat4 transform;
uniform float spritesPerSide;

// Impostor varyings 用于 fragment shader 的 alpha 剔除
flat varying vec4 vSpritesWeight;
flat varying vec2 vSprite1;
flat varying vec2 vSprite2;
flat varying vec2 vSprite3;
varying vec2 vSpriteUV1;
varying vec2 vSpriteUV2;
varying vec2 vSpriteUV3;

vec2 encodeDirection(vec3 direction) {
  #ifdef EZ_USE_HEMI_OCTAHEDRON
  vec3 octahedron = direction / dot(direction, sign(direction));
  return vec2(1.0 + octahedron.x + octahedron.z, 1.0 + octahedron.z - octahedron.x) * 0.5;
  #else
  vec3 n = direction / (abs(direction.x) + abs(direction.y) + abs(direction.z));
  vec2 enc = n.xz;
  if (n.y < 0.0) {
    enc = (1.0 - abs(enc.yx)) * sign(enc.xy);
  }
  return enc * 0.5 + 0.5;
  #endif
}

vec3 decodeDirection(vec2 gridIndex, vec2 spriteCountMinusOne) {
  vec2 gridUV = gridIndex / spriteCountMinusOne;
  #ifdef EZ_USE_HEMI_OCTAHEDRON
  vec3 position = vec3(gridUV.x - gridUV.y, 0.0, -1.0 + gridUV.x + gridUV.y);
  position.y = 1.0 - abs(position.x) - abs(position.z);
  #else
  vec2 f = gridUV * 2.0 - 1.0;
  vec3 position = vec3(f.x, f.y, 1.0 - abs(f.x) - abs(f.y));
  float t = clamp(-position.z, 0.0, 1.0);
  position.x += position.x >= 0.0 ? -t : t;
  position.y += position.y >= 0.0 ? -t : t;
  position.z += t;
  #endif
  return normalize(position);
}

void computePlaneBasis(vec3 normal, out vec3 tangent, out vec3 bitangent) {
  vec3 up = vec3(0.0, 1.0, 0.0);
  if(normal.y > 0.999) up = vec3(-1.0, 0.0, 0.0);
  #ifndef EZ_USE_HEMI_OCTAHEDRON
  if(normal.y < -0.999) up = vec3(1.0, 0.0, 0.0);
  #endif
  tangent = normalize(cross(up, normal));
  bitangent = cross(normal, tangent);
}

vec3 projectVertex(vec3 normal, vec3 pos) {
  vec3 x, y;
  computePlaneBasis(normal, x, y);
  return x * pos.x + y * pos.y;
}

void computeSpritesWeight(vec2 gridFract) {
  vSpritesWeight = vec4(min(1.0 - gridFract.x, 1.0 - gridFract.y), abs(gridFract.x - gridFract.y), min(gridFract.x, gridFract.y), ceil(gridFract.x - gridFract.y));
}

vec2 projectToPlaneUV(vec3 normal, vec3 tangent, vec3 bitangent, vec3 cameraPosition, vec3 viewDir) {
  float denom = dot(viewDir, normal);
  float t = -dot(cameraPosition, normal) / denom;
  vec3 hit = cameraPosition + viewDir * t;
  vec2 uv = vec2(dot(tangent, hit), dot(bitangent, hit));
  return uv + 0.5;
}
`;

const impostorDepthVertex = /* glsl */`
vec2 spritesMinusOne = vec2(spritesPerSide - 1.0);

#if defined USE_INSTANCING || defined USE_EZ_INSTANCING_INDIRECT
mat4 instanceMatrix2 = instanceMatrix * transform;
vec3 cameraPosLocal = (inverse(instanceMatrix2 * modelMatrix) * vec4(cameraPosition, 1.0)).xyz;
#else
vec3 cameraPosLocal = (inverse(modelMatrix) * vec4(cameraPosition, 1.0)).xyz;
#endif

vec3 cameraDir = normalize(cameraPosLocal);
vec3 projectedVertex = projectVertex(cameraDir, position);
vec3 viewDirLocal = normalize(projectedVertex - cameraPosLocal);

// 计算 sprite 选择和 UV 用于 alpha 剔除
vec2 grid = encodeDirection(cameraDir) * spritesMinusOne;
vec2 gridFloor = min(floor(grid), spritesMinusOne);
vec2 gridFract = fract(grid);

computeSpritesWeight(gridFract);

vSprite1 = gridFloor;
vSprite2 = min(vSprite1 + mix(vec2(0.0, 1.0), vec2(1.0, 0.0), vSpritesWeight.w), spritesMinusOne);
vSprite3 = min(vSprite1 + vec2(1.0), spritesMinusOne);

vec3 spriteNormal1 = decodeDirection(vSprite1, spritesMinusOne);
vec3 spriteNormal2 = decodeDirection(vSprite2, spritesMinusOne);
vec3 spriteNormal3 = decodeDirection(vSprite3, spritesMinusOne);

vec3 planeX1, planeY1, planeX2, planeY2, planeX3, planeY3;
computePlaneBasis(spriteNormal1, planeX1, planeY1);
computePlaneBasis(spriteNormal2, planeX2, planeY2);
computePlaneBasis(spriteNormal3, planeX3, planeY3);

vSpriteUV1 = projectToPlaneUV(spriteNormal1, planeX1, planeY1, cameraPosLocal, viewDirLocal);
vSpriteUV2 = projectToPlaneUV(spriteNormal2, planeX2, planeY2, cameraPosLocal, viewDirLocal);
vSpriteUV3 = projectToPlaneUV(spriteNormal3, planeX3, planeY3, cameraPosLocal, viewDirLocal);

vec4 mvPosition = vec4(projectedVertex, 1.0);

#if defined USE_INSTANCING || defined USE_EZ_INSTANCING_INDIRECT
    mvPosition = instanceMatrix2 * mvPosition;
#endif

mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;
`;

const depthShader = {
  uniforms: {
    nearClip: { value: null },
    farClip: { value: null },
    tDepth: { value: null },
    uOutputNormal: { value: false }
  },
  vertexShader: /* glsl */ ``,
  fragmentShader: /* glsl */ ``
};

// Impostor 深度渲染的 fragment shader 参数和 alpha 剔除逻辑
const impostorDepthParsFragment = /* glsl */`
// Impostor 深度渲染的 varyings
flat varying vec4 vSpritesWeight;
flat varying vec2 vSprite1;
flat varying vec2 vSprite2;
flat varying vec2 vSprite3;
varying vec2 vSpriteUV1;
varying vec2 vSpriteUV2;
varying vec2 vSpriteUV3;

uniform float spritesPerSide;
uniform float alphaClamp;

vec2 getUV(vec2 uv_f, vec2 frame, float frame_size) {
  vec2 uv = frame_size * (frame + clamp(uv_f, vec2(0.0), vec2(1.0)));
  return uv;
}
`;

const impostorDepthMapFragment = /* glsl */`
// Impostor alpha 剔除：采样多个 sprite 并根据 alphaClamp 剔除
float spriteSize = 1.0 / spritesPerSide;

vec2 uv1 = getUV(vSpriteUV1, vSprite1, spriteSize);
vec2 uv2 = getUV(vSpriteUV2, vSprite2, spriteSize);
vec2 uv3 = getUV(vSpriteUV3, vSprite3, spriteSize);

vec4 sprite1, sprite2, sprite3;
float test = 1.0 - alphaClamp;

if (vSpritesWeight.x >= test) {
  sprite1 = texture2D(map, uv1);
  if (sprite1.a <= alphaClamp) discard;
  sprite2 = texture2D(map, uv2);
  sprite3 = texture2D(map, uv3);
} else if (vSpritesWeight.y >= test) {
  sprite2 = texture2D(map, uv2);
  if (sprite2.a <= alphaClamp) discard;
  sprite1 = texture2D(map, uv1);
  sprite3 = texture2D(map, uv3);
} else if (vSpritesWeight.z >= test) {
  sprite3 = texture2D(map, uv3);
  if (sprite3.a <= alphaClamp) discard;
  sprite1 = texture2D(map, uv1);
  sprite2 = texture2D(map, uv2);
} else {
  sprite1 = texture2D(map, uv1);
  sprite2 = texture2D(map, uv2);
  sprite3 = texture2D(map, uv3);
}

vec4 blendedColor = sprite1 * vSpritesWeight.x + sprite2 * vSpritesWeight.y + sprite3 * vSpritesWeight.z;
if (blendedColor.a <= alphaClamp) discard;
diffuseColor *= blendedColor;
`;

const DEPTH_CLEAR_COLOR = new Color(0xff0000);
const NORMAL_CLEAR_COLOR = new Color(0x7777ff);

const _updateSet = new Set();

/**
 * 娓叉煋妯″紡
 */
const RENDER_MODE = {
  Depth: 1,
  Normal: 2,
  Both: 3,
  Custom: 4
};

// 瑕嗙洊棰滆壊锛屽簲璇ュ彧闇€瑕佺‘瀹炲搴旂殑side
const occlusionMaterial = new MeshBasicMaterial({
  color: 0xffffff
});

let oldClearAlpha;
let oldAutoClear;
let oldBackground;
let oldMatrixWorldAutoUpdate;
let oldShadowMapEnabled;
const visibilityCache = new Map();

// 用于存储材质和源材质的映射关系，避免循环引用
const _depthSourceMaterialMap = new WeakMap();

const TRANSFORM_UNIFORM_FIELDS = [
  'mapTransform',
  'alphaMapTransform',
  'lightMapTransform',
  'aoMapTransform',
  'bumpMapTransform',
  'normalMapTransform',
  'displacementMapTransform'
];

function ensureTransformUniforms(targetUniforms, sourceUniforms) {
  const uniforms = targetUniforms ?? {};
  const fallback = sourceUniforms ?? {};

  // eslint-disable-next-line no-restricted-syntax
  for (const field of TRANSFORM_UNIFORM_FIELDS) {
    if (!uniforms[field]) {
      const source = fallback[field];
      const value = source?.value?.clone ? source.value.clone() : new Matrix3();
      uniforms[field] = { value };
    }
  }

  return uniforms;
}

function ensureTextureChannels(material) {
  if (!material) return;

  const textures = [
    material.map,
    material.alphaMap,
    material.displacementMap,
    material.lightMap,
    material.aoMap
  ];

  // eslint-disable-next-line no-restricted-syntax
  for (const texture of textures) {
    if (texture && (texture.channel === undefined || texture.channel === null)) {
      texture.channel = 0;
    }

    if (texture && !texture.matrix) {
      texture.matrix = new Matrix3().identity();
      texture.matrixAutoUpdate = false;
    }
  }
}


export default class DepthNormalRenderer extends EventDispatcher {
  constructor(scene, camera, renderer, app) {
    super();
    this.app = app;
    this.scene = scene;
    this.camera = camera;
    this.renderer = renderer;

    this._enabled = true;
    this.depthCounter = 0;
    this.normalCounter = 0;
    this.renderMode = RENDER_MODE.Depth;

    this._ignoreMeshList = [];

    // const msaa = app.sceneOpts.environment?.postprocessing?.postEffect?.msaa;
    // this._samples = msaa?.enable ? msaa.samples : 0;
    // 鏁堟灉鏆傛椂涓嶆槑鏄撅紝鍏堜笉鍚敤
    this._samples = 0;

    this._depthOnlyRT = new WebGLRenderTarget(1, 1, {
      type: HalfFloatType,
      minFilter: NearestFilter,
      magFilter: NearestFilter,
      samples: this._samples
    });

    this.baseDepthTexture = new DepthTexture();
    this.baseDepthTexture.format = DepthFormat;
    this.baseDepthTexture.type = FloatType;
    // this.baseDepthTexture.type = UnsignedIntType;
    this._normalOnlyRT = new WebGLRenderTarget(1, 1, {
      type: HalfFloatType,
      minFilter: NearestFilter,
      magFilter: NearestFilter,
      samples: this._samples
    });

    this._depthOnlyRT.depthTexture = this.baseDepthTexture;
    this._normalOnlyRT.depthTexture = this.baseDepthTexture;

    this.currentRenderTarget = this._depthOnlyRT;

    // this.baseDepthMaterial = new MeshDepthMaterial();
    depthNormalShader.uniforms = { ...depthNormalShader.uniforms, ...depthShader.uniforms };
    this.baseDepthMaterial = new ShaderMaterial({
      ...depthNormalShader
    });
    this.baseDepthMaterial.isMeshDepthMaterial = true;
    // this.baseDepthMaterial.isShaderMaterial = true;
    this.baseDepthMaterial.depthPacking = RGBADepthPacking; // 灏嗘繁搴︿俊鎭墦鍖呭埌 RGBA 绾圭悊涓?
    this.baseDepthMaterial.blending = NoBlending;

    this.baseNormalMaterial = new MeshNormalMaterial();

    this.bindOnBeforeCompile(this.baseDepthMaterial, this.baseDepthMaterial);
    this.bindOnBeforeCompile(this.baseNormalMaterial, this.baseNormalMaterial);

    this.currentMaterial = this.baseDepthMaterial;

    this._oldClearColor = new Color();
    this._depthMaterialCache = {};
    this._normalMaterialCache = {};
    this._mrtMaterialCache = {};
    this._overrideMaterialCache = {};
    this.currentmaterialCache = this._depthMaterialCache;
    const { size } = this.app;
    this.normalLayer = new Layers();
    this.normalLayer.set(LayerEnum.ao);
    this.resize(size[0], size[1]);
    // this.bindOnBeforeCompile(this.baseDepthMaterial);
    this.bindOnBeforeRender(this.baseDepthMaterial);
    this.bindGetCurrentMaterial(this.baseDepthMaterial);

    this.bindGetNormalCurrentMaterial(this.baseNormalMaterial);
    this.bindMaterialDoubleSide(this.baseNormalMaterial);
    this.bindMaterialDoubleSide(this.baseDepthMaterial);
  }

  set enabled(value) {
    this._enabled = value;
  }

  get enabled() {
    // 闇€瑕佹繁搴﹀氨鍚敤
    return this._enabled && (this._enableDepth || this._enableNormal);
  }

  set enableDepthBuffer(value) {
    if (this._enableDepth === value) return;
    this._enableDepth = value;
  }

  get enableDepthBuffer() {
    return this._enableDepth;
  }

  set enableNormalBuffer(value) {
    if (this._enableNormal === value) return;
    this._setOutputNormal(value);
    // 鍒囨崲鎴恗rt
    // this._switch(value);
  }

  get enableNormalBuffer() {
    return this._enableNormal;
  }

  bindGetNormalCurrentMaterial(material) {
    const that = this;
    material.getCurrentMaterial = object => {
      let result = that.baseNormalMaterial;
      const objectMaterial = object.material;
      if (!that.normalLayer.test(object.layers)) {
        result = occlusionMaterial;
      }
      if (objectMaterial.side === BackSide) {
        const key = objectMaterial.uuid;
        let cachedMaterial = this.currentmaterialCache[key];
        if (cachedMaterial === undefined) {
          cachedMaterial = material.clone();
          this.bindOnBeforeCompile(cachedMaterial, this.baseDepthMaterial);
          this.currentmaterialCache[key] = cachedMaterial;
        }
        result = cachedMaterial;
      }
      result.side = objectMaterial.side;
      return result;
    };
  }

  bindMaterialDoubleSide(material) {
    material.onBeforeCompile = (parameters, renderer) => {
      parameters.doubleSided = true;
    };
  }

  // 性能优化：是否在深度渲染时跳过 InstancedMesh2 (植被系统)
  // 设置为 true 可以大幅提升性能，但云/雾效果可能无法正确遮挡植被
  skipInstancedMesh2InDepth = false;

  bindGetCurrentMaterial(material) {
    material.getCurrentMaterial = object => {
      let result = this.baseDepthMaterial;
      const objectMaterial = object.material;
      if (objectMaterial.getCurrentMaterial) {
        return objectMaterial.getCurrentMaterial();
      }

      // 检测是否是 InstancedMesh2
      const { isInstancedMesh2 } = object;
      // 检测是否是 Impostor 材质（八面体）
      const isImpostor = objectMaterial.isOctahedralImpostorMaterial;

      // 性能优化：跳过 InstancedMesh2 的深度渲染
      if (isInstancedMesh2 && this.skipInstancedMesh2InDepth) {
        return null;
      }

      if (
        (objectMaterial.displacementMap && objectMaterial.displacementScale !== 0) ||
        (objectMaterial.alphaMap && objectMaterial.alphaTest > 0) ||
        (objectMaterial.map && objectMaterial.alphaTest > 0) ||
        objectMaterial.side === BackSide ||
        isInstancedMesh2
      ) {
        // 为 InstancedMesh2 使用独立的缓存 key，Impostor 需要额外标记
        let key = isInstancedMesh2
          ? `${objectMaterial.uuid}_im2_${object.id}`
          : objectMaterial.uuid;
        if (isImpostor) {
          key += '_impostor';
        }

        let cachedMaterial = this.currentmaterialCache[key];
        if (cachedMaterial === undefined) {
          cachedMaterial = material.clone();
          this.bindOnBeforeCompile(cachedMaterial, this.baseDepthMaterial, isImpostor, objectMaterial);

          cachedMaterial.depthPacking = material.depthPacking;
          cachedMaterial.map = material.map;
          cachedMaterial.isMeshDepthMaterial = true;

          cachedMaterial.defines = { ...material.defines };
          // 深拷贝 uniforms，确保每个缓存材质有独立的 uniform 对象
          cachedMaterial.uniforms = {};
          Object.keys(material.uniforms).forEach(uniformKey => {
            const src = material.uniforms[uniformKey];
            // 拷贝 value，避免共享引用
            cachedMaterial.uniforms[uniformKey] = {
              value: src.value?.clone ? src.value.clone() : src.value
            };
          });
          // this.bindOnBeforeCompile(cachedMaterial);
          this.bindOnBeforeRender(cachedMaterial);
          this.currentmaterialCache[key] = cachedMaterial;
          cachedMaterial.name = `${objectMaterial.name}cacheMateria`;

          // 标记是否是 Impostor 深度材质
          if (isImpostor) {
            cachedMaterial._isImpostorDepthMaterial = true;
          }
        }

        if (_updateSet.size > 0 && _updateSet.has(objectMaterial.uuid)) {
          // cachedMaterial.alphaMap = objectMaterial.alphaMap;
          // cachedMaterial.map = objectMaterial.map;
          cachedMaterial.needsUpdate = true;
          // if (!cachedMaterial.map) {
          //   cachedMaterial.uniforms.map.value = null;
          // }
          // if (!cachedMaterial.alphaMap) {
          //   cachedMaterial.uniforms.alphaMap.value = null;
          // }
          _updateSet.delete(objectMaterial.uuid);
        }

        // InstancedMesh2 支持: 添加必要的 defines 和 uniforms
        // shader 代码注入由 InstancedMesh2 自己的 onBeforeRender -> patchMaterial -> _onBeforeCompile 处理
        if (isInstancedMesh2) {
          if (!cachedMaterial.defines) cachedMaterial.defines = {};
          if (!cachedMaterial.defines.USE_EZ_INSTANCING_INDIRECT) {
            cachedMaterial.defines.USE_EZ_INSTANCING_INDIRECT = '';
            cachedMaterial.needsUpdate = true;
          }
          // 性能优化：添加 DEPTH_PASS 标记，让植被跳过风吹动画计算
          if (!cachedMaterial.defines.DEPTH_PASS) {
            cachedMaterial.defines.DEPTH_PASS = '';
          }
          if (!cachedMaterial.uniforms) cachedMaterial.uniforms = {};
          // 避免每帧创建新对象，只更新 value
          if (!cachedMaterial.uniforms.matricesTexture) {
            cachedMaterial.uniforms.matricesTexture = { value: null };
          }
          cachedMaterial.uniforms.matricesTexture.value = object.matricesTexture;

          // 性能优化：标记这是专属于某个 InstancedMesh2 的深度材质
          // 这样 InstancedMesh2 可以保持 patch 状态，不需要每帧 unpatch/repatch
          // eslint-disable-next-line no-param-reassign
          cachedMaterial._isDepthMaterialForInstancedMesh2 = true;
        }

        // Impostor（八面体）支持：复制必要的 uniforms 和 defines
        if (isImpostor && objectMaterial.ezImpostorUniforms) {
          if (!cachedMaterial.uniforms) cachedMaterial.uniforms = {};
          // 复制 impostor 的关键 uniforms
          if (objectMaterial.ezImpostorUniforms.transform) {
            cachedMaterial.uniforms.transform = objectMaterial.ezImpostorUniforms.transform;
          }
          if (objectMaterial.ezImpostorUniforms.spritesPerSide) {
            cachedMaterial.uniforms.spritesPerSide = objectMaterial.ezImpostorUniforms.spritesPerSide;
          }
          if (objectMaterial.ezImpostorUniforms.alphaClamp) {
            cachedMaterial.uniforms.alphaClamp = objectMaterial.ezImpostorUniforms.alphaClamp;
          }
          // 复制 impostor 的 defines
          if (objectMaterial.ezImpostorDefines) {
            if (!cachedMaterial.defines) cachedMaterial.defines = {};
            if (objectMaterial.ezImpostorDefines.EZ_USE_HEMI_OCTAHEDRON) {
              cachedMaterial.defines.EZ_USE_HEMI_OCTAHEDRON = '';
            }
          }
        }

        result = cachedMaterial;
      }

      result.visible = objectMaterial.visible;
      result.wireframe = objectMaterial.wireframe;

      result.side = objectMaterial.side;

      result.alphaMap = objectMaterial.alphaMap;
      result.alphaTest = objectMaterial.alphaTest;
      result.map = objectMaterial.map;
      result.displacementMap = objectMaterial.displacementMap;
      ensureTextureChannels(result);

      // 同步 map 和 alphaTest 到 uniforms，这对 ShaderMaterial 是必需的
      if (result.uniforms) {
        const hasMapAndAlphaTest = objectMaterial.map && objectMaterial.alphaTest > 0;
        
        // 同步 useAlphaTest uniform
        if (result.uniforms.useAlphaTest !== undefined) {
          result.uniforms.useAlphaTest.value = hasMapAndAlphaTest;
        }
        
        // 同步 map uniform
        if (result.uniforms.map !== undefined) {
          result.uniforms.map.value = objectMaterial.map;
        }
        
        // 同步 alphaTest uniform
        if (result.uniforms.alphaTest !== undefined) {
          result.uniforms.alphaTest.value = objectMaterial.alphaTest || 0;
        }
        
        // 同步 mapTransform uniform（如果贴图有 matrix）
        if (result.uniforms.mapTransform !== undefined && objectMaterial.map?.matrix) {
          result.uniforms.mapTransform.value.copy(objectMaterial.map.matrix);
        }
        
        result.uniformsNeedUpdate = true;
      }

      result.clippingPlanes = objectMaterial.clippingPlanes ?? null;
      result.clipIntersection = objectMaterial.clipIntersection;

      result.displacementScale = objectMaterial.displacementScale;
      result.displacementBias = objectMaterial.displacementBias;

      result.wireframeLinewidth = objectMaterial.wireframeLinewidth;
      result.linewidth = objectMaterial.linewidth;

      result.transparent = objectMaterial.transparent;
      result.opacity = objectMaterial.opacity;

      const outputNormal = this.normalLayer.test(object.layers);
      if (result.uniforms.uOutputNormal.value !== outputNormal) {
        result.uniforms.uOutputNormal.value = outputNormal;
        result.uniformsNeedUpdate = true;
      }

      return result;
    };
  }

  bindDepthGetCurrentMaterial(material) {
    material.getCurrentMaterial = object => {
      let result = material;
      const objectMaterial = object.material;

      if (
        (objectMaterial.displacementMap && objectMaterial.displacementScale !== 0) ||
        (objectMaterial.alphaMap && objectMaterial.alphaTest > 0) ||
        (objectMaterial.map && objectMaterial.alphaTest > 0)
      ) {
        const key = objectMaterial.uuid;

        let cachedMaterial = this._overrideMaterialCache[key];
        if (cachedMaterial === undefined) {
          cachedMaterial = material.clone();
          this.bindOnBeforeCompile(cachedMaterial);
          this._overrideMaterialCache[key] = cachedMaterial;
        }

        result = cachedMaterial;
      }

      result.visible = objectMaterial.visible;
      result.wireframe = objectMaterial.wireframe;

      // const currentSide =
      //   material.shadowSide !== null ? material.shadowSide : shadowSide[material.side];

      const currentSide = material.side;

      // const isBackSide = currentSide === BackSide;
      // const preIsBackSide = result.side === BackSide;
      result.side = currentSide;
      // if (preIsBackSide !== isBackSide) {
      // result.needsUpdate = true;
      // }

      result.alphaMap = objectMaterial.alphaMap;
      result.alphaTest = objectMaterial.alphaTest;
      result.map = objectMaterial.map;
      result.displacementMap = objectMaterial.displacementMap;
      ensureTextureChannels(result);

      result.clipShadows = material.clipShadows;
      result.clippingPlanes = material.clippingPlanes ?? null;
      result.clipIntersection = material.clipIntersection;

      result.displacementScale = objectMaterial.displacementScale;
      result.displacementBias = objectMaterial.displacementBias;

      result.wireframeLinewidth = objectMaterial.wireframeLinewidth;
      result.linewidth = objectMaterial.linewidth;

      return result;
    };
  }

  unbindGetCurrentMaterial(material) {
    if (material.getCurrentMaterial === undefined) return;
    delete material.getCurrentMaterial;
    delete material.onBeforeRender;
  }

  bindOnBeforeRender(material) {
    material.onBeforeRender = () => {
      if (material.uniforms) {
        material.uniforms.nearClip.value = this.camera.near;
        material.uniforms.farClip.value = this.camera.far;
      }
    };
  }

  bindOnBeforeCompile(material, sourceMaterial = this.baseDepthMaterial, isImpostor = false, originalMaterial = null) {
    // 使用 WeakMap 存储源材质引用，避免存储到 userData 导致循环引用
    _depthSourceMaterialMap.set(material, sourceMaterial);

    material.onBeforeCompile = shader => {
      shader.uniforms ??= {};
      const storedSource = _depthSourceMaterialMap.get(material);
      const sourceUniforms = storedSource?.uniforms ?? sourceMaterial.uniforms;
      shader.uniforms = ensureTransformUniforms(shader.uniforms, sourceUniforms);
      
      // 确保 alpha 测试相关的 uniforms 存在
      if (!shader.uniforms.map) {
        shader.uniforms.map = sourceUniforms?.map ?? { value: null };
      }
      if (!shader.uniforms.alphaTest) {
        shader.uniforms.alphaTest = sourceUniforms?.alphaTest ?? { value: 0 };
      }
      if (!shader.uniforms.useAlphaTest) {
        shader.uniforms.useAlphaTest = sourceUniforms?.useAlphaTest ?? { value: false };
      }
      
      material.uniforms = shader.uniforms;

      // Impostor（八面体）深度材质：注入自定义顶点着色器
      if (isImpostor && originalMaterial?.ezImpostorUniforms) {
        // 添加 impostor 所需的 uniforms
        shader.uniforms.transform = originalMaterial.ezImpostorUniforms.transform;
        shader.uniforms.spritesPerSide = originalMaterial.ezImpostorUniforms.spritesPerSide;
        shader.uniforms.alphaClamp = originalMaterial.ezImpostorUniforms.alphaClamp;

        // 添加 impostor 的 defines
        shader.defines ??= {};
        if (originalMaterial.ezImpostorDefines?.EZ_USE_HEMI_OCTAHEDRON) {
          shader.defines.EZ_USE_HEMI_OCTAHEDRON = '';
        }

        // 注入 impostor 顶点着色器逻辑
        // 替换 clipping_planes_pars_vertex 以添加 impostor 所需的函数
        shader.vertexShader = shader.vertexShader.replace(
          '#include <clipping_planes_pars_vertex>',
          `#include <clipping_planes_pars_vertex>\n${impostorDepthParsVertex}`
        );

        // 替换 project_vertex 以使用 impostor 的顶点变换
        shader.vertexShader = shader.vertexShader.replace(
          '#include <project_vertex>',
          impostorDepthVertex
        );

        // 注入 impostor fragment shader 的 alpha 剔除逻辑
        // 添加 impostor 所需的 varyings 和 uniforms
        shader.fragmentShader = shader.fragmentShader.replace(
          '#include <clipping_planes_pars_fragment>',
          `#include <clipping_planes_pars_fragment>\n${impostorDepthParsFragment}`
        );

        // 替换自定义的 alpha 测试代码为 impostor 的 alpha 剔除逻辑
        // 直接替换 "if (useAlphaTest)" 代码块
        const alphaTestPattern = /\/\/ 自定义 map 采样[\s\S]*?\n\s*if \(useAlphaTest\)[\s\S]*?\n\s*\}/;
        if (alphaTestPattern.test(shader.fragmentShader)) {
          shader.fragmentShader = shader.fragmentShader.replace(alphaTestPattern, impostorDepthMapFragment);
        }
      }

      // 注意：InstancedMesh2 的 shader 代码注入由 InstancedMesh2 自己的 _onBeforeCompile 处理
      // 不需要在这里注入，否则会重复
    };
  }

  addIgnoreMeshList(mesh) {
    if (mesh && !this._ignoreMeshList.includes(mesh)) {
      this._ignoreMeshList.push(mesh);
    }
  }

  render() {
    if (!this.enabled) return;
    if (!this.app.sky.enabled) {
      this.scene.updateMatrixWorld();
    }
    const { renderer } = this;
    // this.scene.overrideMaterial = this.baseDepthMaterial;
    this.scene.overrideMaterial = this.currentMaterial;
    // if (this.uniforms) {
    //   this.uniforms.nearClip.value = this.camera.near;
    //   this.uniforms.farClip.value = this.camera.far;
    // }

    renderer.getClearColor(this._oldClearColor);
    oldClearAlpha = renderer.getClearAlpha();
    oldAutoClear = renderer.autoClear;
    oldBackground = this.scene.background;
    oldMatrixWorldAutoUpdate = this.scene.matrixWorldAutoUpdate;
    oldShadowMapEnabled = renderer.shadowMap.enabled;

    visibilityCache.clear();
    this._ignoreMeshList.forEach(mesh => {
      visibilityCache.set(mesh, mesh.visible);
      // eslint-disable-next-line no-param-reassign
      mesh.visible = false;
    });

    renderer.shadowMap.enabled = false;
    renderer.autoClear = false;
    // renderer.setClearColor(0xff0000);
    renderer.setClearAlpha(1.0);
    this.scene.background = null;
    this.scene.matrixWorldAutoUpdate = false;

    renderer.setRenderTarget(this.currentRenderTarget);

    // 娓呯┖鐢绘澘棰滆壊
    this.clear();

    // todo debugger
    // if (this._enableNormal) debugger;

    renderer.render(this.scene, this.camera);

    this.scene.overrideMaterial = null;
    renderer.setClearColor(this._oldClearColor);
    renderer.setClearAlpha(oldClearAlpha);
    renderer.autoClear = oldAutoClear;
    this.scene.background = oldBackground;
    this.scene.matrixWorldAutoUpdate = oldMatrixWorldAutoUpdate;
    renderer.shadowMap.enabled = oldShadowMapEnabled;
    visibilityCache.forEach((visible, mesh) => {
      // eslint-disable-next-line no-param-reassign
      mesh.visible = visible;
    });

    renderer.setRenderTarget(null);

    this.dispatchEvent(_onAfterRender);
    this.initEvent();
  }

  renderWithOverrides(
    camera,
    renderTarget,
    clearColor,
    material,
    isClearColor = true,
    isClearDepth = true
  ) {
    const { renderer } = this;
    // this.scene.overrideMaterial = this.baseDepthMaterial;
    this.scene.overrideMaterial = material;

    if (material) {
      material.polygonOffset = true;
      material.polygonOffsetFactor = 1.0;
      material.polygonOffsetUnits = 1.0;
    }

    // if (this.uniforms) {
    //   this.uniforms.nearClip.value = this.camera.near;
    //   this.uniforms.farClip.value = this.camera.far;
    // }

    renderer.getClearColor(this._oldClearColor);
    oldClearAlpha = renderer.getClearAlpha();
    oldAutoClear = renderer.autoClear;
    oldBackground = this.scene.background;
    oldMatrixWorldAutoUpdate = this.scene.matrixWorldAutoUpdate;
    oldShadowMapEnabled = renderer.shadowMap.enabled;

    visibilityCache.clear();
    this._ignoreMeshList.forEach(mesh => {
      visibilityCache.set(mesh, mesh.visible);
      // eslint-disable-next-line no-param-reassign
      mesh.visible = false;
    });

    renderer.shadowMap.enabled = false;
    renderer.autoClear = false;
    // renderer.setClearColor(0xff0000);
    renderer.setClearAlpha(1.0);
    this.scene.background = null;
    this.scene.matrixWorldAutoUpdate = false;

    renderer.setRenderTarget(renderTarget);

    // 娓呯┖鐢绘澘棰滆壊
    renderer.setClearColor(clearColor);
    renderer.clear(isClearColor, isClearDepth, true);

    renderer.render(this.scene, camera);

    renderer.setRenderTarget(null);

    this.scene.overrideMaterial = null;
    renderer.setClearColor(this._oldClearColor);
    renderer.setClearAlpha(oldClearAlpha);
    renderer.autoClear = oldAutoClear;
    this.scene.background = oldBackground;
    this.scene.matrixWorldAutoUpdate = oldMatrixWorldAutoUpdate;
    renderer.shadowMap.enabled = oldShadowMapEnabled;
    visibilityCache.forEach((visible, mesh) => {
      // eslint-disable-next-line no-param-reassign
      mesh.visible = visible;
    });
  }

  initEvent() {
    setTimeout(() => {
      if (this.app.memoryMode === 'edit') {
        this.app.events.addEventListener(_materialNeedUpdate.type, ({ material }) => {
          _updateSet.add(material.uuid);
        });
      }
    });
  }

  clear() {
    const { renderer } = this;
    switch (this.renderMode) {
      case RENDER_MODE.Normal:
        renderer.setClearColor(NORMAL_CLEAR_COLOR);
        renderer.clear();
        break;
      case RENDER_MODE.Depth:
        renderer.setClearColor(DEPTH_CLEAR_COLOR);
        renderer.clear();
        break;
      case RENDER_MODE.Custom:
        renderer.setClearColor(this.clearColor ?? 0xffffff);
        renderer.clear();
        break;
      case RENDER_MODE.Both:
        // eslint-disable-next-line no-case-declarations
        renderer.setClearColor(DEPTH_CLEAR_COLOR);
        renderer.clear();
        // eslint-disable-next-line no-case-declarations
        const gl = renderer.getContext();
        gl.clearBufferfv(gl.COLOR, 0, [
          DEPTH_CLEAR_COLOR.r,
          DEPTH_CLEAR_COLOR.g,
          DEPTH_CLEAR_COLOR.b,
          1.0
        ]);
        gl.clearBufferfv(gl.COLOR, 1, [
          NORMAL_CLEAR_COLOR.r,
          NORMAL_CLEAR_COLOR.g,
          NORMAL_CLEAR_COLOR.b,
          1.0
        ]);
        break;
      default:
        break;
    }
  }

  _createMRT() {
    const mrt = new WebGLMultipleRenderTargets(this._widht ?? 1, this._height ?? 1, 2, {
      samples: this._samples
    });
    mrt.depthBuffer = true;
    for (let i = 0, il = mrt.texture.length; i < il; i++) {
      mrt.texture[i].format = RGBAFormat;
      mrt.texture[i].type = HalfFloatType;

      mrt.texture[i].minFilter = NearestFilter;
      mrt.texture[i].magFilter = NearestFilter;
      mrt.texture[i].unpackAlignment = 1;
      // eslint-disable-next-line no-multi-assign
      mrt.texture[i].wrapS = mrt.texture[i].wrapT = ClampToEdgeWrapping;

      mrt.texture[i].needsUpdate = true;
    }
    mrt.depthTexture = this.baseDepthTexture;
    mrt.texture[0] = this._depthOnlyRT.texture;
    mrt.texture[1] = this._normalOnlyRT.texture;
    mrt.texture[0].name = 'depthTexture';
    mrt.texture[1].name = 'normalTexture';
    return mrt;
  }

  _setOutputNormal(enabled) {
    this._enableNormal = enabled;
    if (!this.baseDepthMaterial.defines) this.baseDepthMaterial.defines = {};
    if (enabled) {
      this.baseDepthMaterial.defines.OUTPUT_NORMAL = true;
    } else {
      delete this.baseDepthMaterial.defines.OUTPUT_NORMAL;
    }
    this.baseDepthMaterial.needsUpdate = true;
  }

  resize(width, height) {
    this._pixelRatio = this.renderer.getPixelRatio();
    // eslint-disable-next-line no-param-reassign
    width *= this._pixelRatio;
    // eslint-disable-next-line no-param-reassign
    height *= this._pixelRatio;
    this._widht = width;
    this._height = height;
    // console.log(width, height);
    this._depthOnlyRT.setSize(width, height);
    this._normalOnlyRT.setSize(width, height);
    this._depthNormalMRT?.setSize(width, height);
  }

  /**
   * 璇锋眰娣卞害鍥炬覆鏌?
   */
  requestDepth() {
    this.depthCounter++;
    this.updateRenderState();
  }

  /**
   *  閲婃斁娣卞害鍥炬覆鏌?
   */
  releaseDepth() {
    if (this.depthCounter > 0) {
      this.depthCounter--;
      this.updateRenderState();
    } else {
      console.warn('Depth counter is already at zero.');
    }
  }

  /**
   * 璇锋眰娉曠嚎鍥炬覆鏌?
   */
  requestNormal() {
    this.normalCounter++;
    this.updateRenderState();
  }

  /**
   * 閲婃斁娉曠嚎鍥炬覆鏌?
   */
  releaseNormal() {
    if (this.normalCounter > 0) {
      this.normalCounter--;
      this.updateRenderState();
    } else {
      console.warn('Normal counter is already at zero.');
    }
  }

  updateRenderState() {
    const isDepth = this.depthCounter > 0;
    const isNormal = this.normalCounter > 0;

    // this.enableDepthBuffer = this.depthCounter > 0;
    // this.enableNormalBuffer = this.normalCounter > 0;

    this.renderMode = (isDepth ? 1 : 0) + (isNormal ? 2 : 0);

    switch (this.renderMode) {
      case RENDER_MODE.Normal:
        this.enableDepthBuffer = false;
        this.enableNormalBuffer = true;
        this.currentMaterial = this.baseNormalMaterial;
        this.currentmaterialCache = this._normalMaterialCache;
        this.currentRenderTarget = this._normalOnlyRT;
        break;
      case RENDER_MODE.Depth:
        this.enableDepthBuffer = true;
        this.enableNormalBuffer = false;
        this.currentMaterial = this.baseDepthMaterial;
        this.currentmaterialCache = this._depthMaterialCache;
        this.currentRenderTarget = this._depthOnlyRT;
        break;
      case RENDER_MODE.Both:
        this.enableDepthBuffer = true;
        this.enableNormalBuffer = true;
        this.currentMaterial = this.baseDepthMaterial;
        this.currentmaterialCache = this._mrtMaterialCache;
        if (!this._depthNormalMRT) {
          this._depthNormalMRT = this._createMRT();
        }
        this.currentRenderTarget = this._depthNormalMRT;
        break;
      default:
        this.enableDepthBuffer = false;
        this.enableNormalBuffer = false;
        // this.currentMaterial = this.baseDepthMaterial;
        // this.currentmaterialCache = this._mrtMaterialCache;
        // if (!this._depthNormalMRT) {
        // this._depthNormalMRT = this._createMRT();
        // }
        // this.currentRenderTarget = this._depthNormalMRT;
        break;
    }
  }

  dispose() {
    // 娓呯┖listen
    this._listeners = [];
    this._ignoreMeshList = [];
  }

  getLinearDepthTexture() {
    return this._depthOnlyRT.texture;
  }

  getNonLinearDepthTexture() {
    return this.baseDepthTexture;
  }

  getNormalTexture() {
    return this._normalOnlyRT.texture;
  }
}














