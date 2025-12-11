// 八面体植被impostor着色器代码块
export const impostorParamsVertex = /* glsl */ `
#include <clipping_planes_pars_vertex>

uniform mat4 transform;
uniform float spritesPerSide;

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

  if(normal.y > 0.999)
    up = vec3(-1.0, 0.0, 0.0);

  #ifndef EZ_USE_HEMI_OCTAHEDRON
  if(normal.y < -0.999)
    up = vec3(1.0, 0.0, 0.0);
  #endif

  tangent = normalize(cross(up, normal));
  bitangent = cross(normal, tangent);
}

vec3 projectVertex(vec3 normal) {
  vec3 x, y;
  computePlaneBasis(normal, x, y);
  return x * position.x + y * position.y;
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

// 八面体impostor顶点着色器主函数
export const impostorVertex = /* glsl */ `
vec2 spritesMinusOne = vec2(spritesPerSide - 1.0);

#if defined USE_INSTANCING || defined USE_EZ_INSTANCING_INDIRECT
mat4 instanceMatrix2 = instanceMatrix * transform;

vec3 cameraPosLocal = (inverse(instanceMatrix2 * modelMatrix) * vec4(cameraPosition, 1.0)).xyz;
#else
vec3 cameraPosLocal = (inverse(modelMatrix) * vec4(cameraPosition, 1.0)).xyz;
#endif

vec3 cameraDir = normalize(cameraPosLocal);

vec3 projectedVertex = projectVertex(cameraDir);
vec3 viewDirLocal = normalize(projectedVertex - cameraPosLocal);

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

// 八面体impostor片元着色器代码块
export const impostorParamsFragment = /* glsl */ `
#include <clipping_planes_pars_fragment>

uniform float spritesPerSide;
uniform float alphaClamp;
uniform vec3 ezColorGain;
uniform float ezColorGamma;
uniform float ezColorSaturation;

flat varying vec4 vSpritesWeight;
flat varying vec2 vSprite1;
flat varying vec2 vSprite2;
flat varying vec2 vSprite3;
varying vec2 vSpriteUV1;
varying vec2 vSpriteUV2;
varying vec2 vSpriteUV3;

#ifdef EZ_USE_NORMAL
vec3 blendNormals(vec2 uv1, vec2 uv2, vec2 uv3) {
  vec3 normalDepth1 = unpackRGBToNormal(texture2D(normalMap, uv1).rgb);
  vec3 normalDepth2 = unpackRGBToNormal(texture2D(normalMap, uv2).rgb);
  vec3 normalDepth3 = unpackRGBToNormal(texture2D(normalMap, uv3).rgb);

  return normalize(normalDepth1.xyz * vSpritesWeight.x + normalDepth2.xyz * vSpritesWeight.y + normalDepth3.xyz * vSpritesWeight.z);
}
#endif

vec2 getUV(vec2 uv_f, vec2 frame, float frame_size) {
  vec2 uv = frame_size * (frame + clamp(uv_f, vec2(0.0), vec2(1.0)));
  return uv;
}

#ifdef EZ_USE_ORM
uniform sampler2D ezOrmMap;
float ezOcclusionSample = 1.0;
float ezRoughnessSample = 1.0;
float ezMetalnessSample = 1.0;
#endif
`;

// 八面体impostor贴图采样片元着色器代码块
export const impostorMapFragment = /* glsl */ `
float spriteSize = 1.0 / spritesPerSide;

vec2 uv1 = getUV(vSpriteUV1, vSprite1, spriteSize);
vec2 uv2 = getUV(vSpriteUV2, vSprite2, spriteSize);
vec2 uv3 = getUV(vSpriteUV3, vSprite3, spriteSize);

vec4 sprite1, sprite2, sprite3;
float test = 1.0 - alphaClamp;

if (vSpritesWeight.x >=  test) {

  sprite1 = texture(map, uv1);
  if (sprite1.a <= alphaClamp) discard;

  sprite2 = texture(map, uv2);
  sprite3 = texture(map, uv3);

} else if (vSpritesWeight.y >=  test) {

  sprite2 = texture(map, uv2);
  if (sprite2.a <= alphaClamp) discard;

  sprite1 = texture(map, uv1);
  sprite3 = texture(map, uv3);

} else if (vSpritesWeight.z >=  test) {

  sprite3 = texture(map, uv3);
  if (sprite3.a <= alphaClamp) discard;

  sprite1 = texture(map, uv1);
  sprite2 = texture(map, uv2);

} else {

  sprite1 = texture(map, uv1);
  sprite2 = texture(map, uv2);
  sprite3 = texture(map, uv3);

}

vec4 blendedColor = sprite1 * vSpritesWeight.x + sprite2 * vSpritesWeight.y + sprite3 * vSpritesWeight.z;

// 微调亮度/饱和度（可运行时调节），减轻 impostor 偏暗偏黄
// 注意：如果 gain/gamma/saturation 都是 1.0，这段代码不会改变颜色
vec3 colorAdjusted = pow(blendedColor.rgb, vec3(ezColorGamma));
colorAdjusted = clamp(colorAdjusted * ezColorGain, 0.0, 1.0);
vec3 gray = vec3(dot(colorAdjusted, vec3(0.299, 0.587, 0.114)));
colorAdjusted = mix(gray, colorAdjusted, ezColorSaturation);
blendedColor.rgb = clamp(colorAdjusted, 0.0, 1.0);

if (blendedColor.a <= alphaClamp) discard;

#ifdef EZ_USE_ORM
vec4 orm1 = texture(ezOrmMap, uv1);
vec4 orm2 = texture(ezOrmMap, uv2);
vec4 orm3 = texture(ezOrmMap, uv3);
vec4 blendedOrm = orm1 * vSpritesWeight.x + orm2 * vSpritesWeight.y + orm3 * vSpritesWeight.z;
ezOcclusionSample = blendedOrm.r;
ezRoughnessSample = blendedOrm.g;
ezMetalnessSample = blendedOrm.b;
#endif

`;

// 八面体impostor法线计算片元着色器代码块
export const impostorNormalFragmentBegin = /* glsl */ `
vec3 normal = blendNormals(uv1, uv2, uv3);
vec3 nonPerturbedNormal = normal;
`;

// 八面体impostor法线片元着色器代码块
export const atlasVertexShader = /* glsl */ `
// got by merging basic, normal, depth material 
#define NORMAL
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
    varying vec3 vViewPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex> 
#include <normal_pars_vertex> 
#include <color_pars_vertex>
// #include <morphtarget_pars_vertex>
// #include <skinning_pars_vertex>
varying vec2 vHighPrecisionZW;

void main() {
    #include <uv_vertex>
    #include <color_vertex>
    #include <batching_vertex>
    #include <beginnormal_vertex>
//  #include <morphinstance_vertex>
//  #include <morphcolor_vertex>
//  #include <morphnormal_vertex>
//  #include <skinbase_vertex>
//  #include <skinnormal_vertex>
    #include <defaultnormal_vertex>
    #include <normal_vertex> 
    #include <begin_vertex>
//  #include <morphtarget_vertex>
//  #include <skinning_vertex>
    #include <displacementmap_vertex>
    #include <project_vertex>
    vHighPrecisionZW = gl_Position.zw;
}
`;

// 八面体impostor贴图片元着色器代码块
export const atlasFragmentShader = /* glsl */ `
#define NORMAL
uniform vec3 diffuse;
uniform float opacity;
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
    varying vec3 vViewPosition;
#endif
#include <packing>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <common>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <roughnessmap_pars_fragment>
#include <metalnessmap_pars_fragment>
#include <aomap_pars_fragment>
varying vec2 vHighPrecisionZW;

uniform float roughness;
uniform float metalness;

layout(location = 0) out vec4 gAlbedo;
layout(location = 1) out vec4 gNormalDepth;
layout(location = 2) out vec4 gOrm;

void main() {
    vec4 diffuseColor = vec4( diffuse, opacity );
    #include <map_fragment>
    #include <color_fragment>
    #include <alphamap_fragment>
    #include <alphatest_fragment>
    #include <alphahash_fragment>

    gAlbedo = diffuseColor;
    
    #ifdef PREMULTIPLIED_ALPHA
        gAlbedo.rgb *= gAlbedo.a;
    #endif

    if (diffuseColor.a > 0.0) {
        #include <normal_fragment_begin>
        #include <normal_fragment_maps>

        float fragCoordZ = 0.5 * vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ] + 0.5;
        gNormalDepth = vec4( packNormalToRGB( normal ), 1.0 - fragCoordZ );

        float roughnessFactor = roughness;
        #ifdef USE_ROUGHNESSMAP
            vec4 texelRoughness = texture( roughnessMap, vUv );
            roughnessFactor *= texelRoughness.g;
        #endif
        roughnessFactor = clamp(roughnessFactor, 0.0, 1.0);

        float metalnessFactor = metalness;
        #ifdef USE_METALNESSMAP
            vec4 texelMetalness = texture( metalnessMap, vUv );
            metalnessFactor *= texelMetalness.b;
        #endif
        metalnessFactor = clamp(metalnessFactor, 0.0, 1.0);

        float ambientOcclusion = 1.0;
        #ifdef USE_AOMAP
            vec4 aoTexel = texture( aoMap, vUv );
            ambientOcclusion = mix(1.0, aoTexel.r, aoMapIntensity);
        #endif

        gOrm = vec4(ambientOcclusion, roughnessFactor, metalnessFactor, 1.0);
    } else {
        // Fix: Use (0.5, 0.5, 1.0) which unpacks to (0, 0, 1) [Tangent Space Z].
        // This prevents the "glassy" look caused by the previous (0,0,0) normal.
        gNormalDepth = vec4( 0.5, 0.5, 1.0, 0.0 );
        
        gOrm = vec4( 1.0, roughness, metalness, 0.0 );
    }
}
`;

// 清除贴图用的顶点着色器
export const atlasClearVertexShader = /* glsl */ `
precision highp float;
in vec3 position;
void main() {
    gl_Position = vec4( position, 1.0 );
}
`;

// 清除贴图用的片元着色器
export const atlasClearFragmentShader = /* glsl */ `
precision highp float;
layout(location = 0) out vec4 gAlbedo;
layout(location = 1) out vec4 gNormalDepth;
layout(location = 2) out vec4 gOrm;

uniform float roughness;
uniform float metalness;

void main() {
    gAlbedo = vec4( 0.0 );
    // Flat Normal (0,0,1) encoded as (0.5, 0.5, 1.0)
    gNormalDepth = vec4( 0.5, 0.5, 1.0, 0.0 );
    // AO=1, Roughness=material, Metalness=material
    gOrm = vec4( 1.0, roughness, metalness, 0.0 );
}
`;
