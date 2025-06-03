import { skyCommonUniforms, scatteringUniforms, vertexShader } from './common';

/**
 * 天空、云、雾通用Uniform
 */
export const commonFogUniforms = {
  ExponentialFogParameters: { value: null },
  ExponentialFogParameters2: { value: null },
  ExponentialFogParameters3: { value: null },
  ExponentialFogColorParameter: { value: null },
  InscatteringLightDirection: { value: null },
  DirectionalInscatteringColor: { value: null },
  gridZParams: { value: null },
  lutDepth: { value: 256 },
  viewProjectionForFog: { value: null },
  volumetricFogEnabled: { value: null }
};

export const fogUniforms = {
  ...commonFogUniforms,
  tileCount: { value: null },
  uResolution: { value: null },
  extinctionScale: { value: null },
  volumetricFogColor: { value: null },
  jitterOffsets: { value: null },
  sunLightColor: { value: null },
  sunLightDirection: { value: null },
  cameraPos: { value: null },
  invertedViewProjection: { value: null },
  view: { value: null },
  projection: { value: null },
  shadowMap: { value: null },
  shadowMapCSM: { value: null },
  shadowMapTransform: { value: null },
  shadowMapTransformCSM0: { value: null },
  shadowMapTransformCSM1: { value: null },
  shadowMapTransformCSM2: { value: null },
  shadowMapTransformCSM3: { value: null },
  viewSpaceFrustumsZ: { value: null },
  depthValues: { value: null },
  cascadedNum: { value: null },
  historyViewProjection: { value: null },
  historyTiledLUT: { value: null },
  fogColor: { value: null }
};

export const volumetricFogIntegrationUniforms = {
  sliceOffset: { value: null },
  tileCount: { value: null },
  uResolution: { value: null },
  gridZParams: { value: null },
  invertedViewProjection: { value: null },
  projection: { value: null },
  lastSliceSampler: { value: null },
  tiledVolumetricFogLUT: { value: null }
};

export const volumetricFogIntegrationFragmentShader = /*glsl */ `
#ifdef GL_EXT_draw_buffers
#extension GL_EXT_draw_buffers : require
#endif

layout(location = 0) out highp vec4 glFragData[8];
varying vec2 vUV;
uniform float sliceOffset;
uniform vec2 tileCount;
uniform sampler2D tiledVolumetricFogLUT;
uniform sampler2D lastSliceSampler;
uniform vec3 uResolution;
uniform vec3 gridZParams;
uniform mat4 invertedViewProjection;
uniform mat4 projection;
float convertToDeviceZ( float sceneDepth ) {
 return ( projection[2][2] + projection[3][2] / sceneDepth ) * 0.5 + 0.5;
}
float computeDepthFromZSlice( float zSlice ) {
 float sliceDepth = ( exp2( zSlice / gridZParams.z ) - gridZParams.y ) / gridZParams.x;
 return sliceDepth;
}
vec3 computeCellCenterWorldPosition( in vec3 gridCoord, in vec3 cellOffset, out float sceneDepth ) {
 vec2 volumeUV = ( gridCoord.xy + cellOffset.xy ) / uResolution.xy;
 vec2 volumeNDC = volumeUV * 2.0 - 1.0;
 sceneDepth = computeDepthFromZSlice( gridCoord.z + cellOffset.z );
 float tileDeviceZ = convertToDeviceZ( sceneDepth );
 vec4 centerPosition = invertedViewProjection * vec4( volumeNDC, tileDeviceZ * 2.0 - 1.0, 1.0 );
 return centerPosition.xyz / centerPosition.w;
}
vec3 computeCellCenterWorldPosition( vec3 gridCoord, vec3 cellOffset ) {
 float sceneDepth;
 return computeCellCenterWorldPosition( gridCoord, cellOffset, sceneDepth );
}
vec4 sampleFromTiledMap( sampler2D tiledMap, vec2 uvInSlice, float zSlice ) {
 float rowIndex = floor( zSlice / tileCount.x );
 float columnIndex = zSlice - rowIndex * tileCount.x;
 vec2 newUV = ( vec2( columnIndex, rowIndex ) + uvInSlice ) / tileCount;
 return texture2D( tiledVolumetricFogLUT, newUV );
}
// vec4 getIntergrationResult( vec3 gridCoord ) {
//  float zSlice = gridCoord.z;
//  vec3 previousCellPosition_world;
//  if ( abs( zSlice ) < 1e-5 ) {
//  previousCellPosition_world = computeCellCenterWorldPosition( vec3( gridCoord.xy, 0.0 ), vec3( 0.5, 0.5, 0.0 ) );
//  } else {
//  previousCellPosition_world = computeCellCenterWorldPosition( vec3( gridCoord.xy, zSlice - 1.0 ), vec3( 0.5 ) );
//  }
//  vec3 position_world = computeCellCenterWorldPosition( vec3( gridCoord.xy, zSlice ), vec3( 0.5 ) );
//  float stepLength = length( previousCellPosition_world - position_world );
//  vec4 scatteringAndExtinction = sampleFromTiledMap( tiledVolumetricFogLUT, vUV, zSlice );
//  vec3 scattering = scatteringAndExtinction.rgb;
//  float extinction = scatteringAndExtinction.w;
//  float transmittance = exp( -extinction * stepLength );
//  vec3 scatteringIntegratedOverSlice = scattering * ( 1.0 - transmittance ) / max( extinction, 1e-5 );
// //  return vec4( scatteringIntegratedOverSlice, transmittance ); // 透明无效果
//  return scatteringAndExtinction; // 调试：有效果
// }


vec4 getIntergrationResult( vec3 gridCoord ) {
    float zSlice = gridCoord.z;
    vec3 previousCellPosition_world;
    if ( abs( zSlice ) < 1e-5 ) {
        previousCellPosition_world = computeCellCenterWorldPosition( vec3( gridCoord.xy, 0.0 ), vec3( 0.5, 0.5, 0.0 ) );
    } else {
        previousCellPosition_world = computeCellCenterWorldPosition( vec3( gridCoord.xy, zSlice - 1.0 ), vec3( 0.5 ) );
    }
    vec3 position_world = computeCellCenterWorldPosition( vec3( gridCoord.xy, zSlice ), vec3( 0.5 ) );
    float stepLength = length( previousCellPosition_world - position_world );
    vec4 scatteringAndExtinction = sampleFromTiledMap( tiledVolumetricFogLUT, vUV, zSlice );
    vec3 scattering = scatteringAndExtinction.rgb;
    float extinction = scatteringAndExtinction.w;
    
    // 添加调试输出
    if (extinction < 0.0001) {
        extinction = 0.5; // 使用一个默认值
    }
    
    float transmittance = exp( -extinction * stepLength );
    vec3 scatteringIntegratedOverSlice = scattering * ( 1.0 - transmittance ) / max( extinction, 1e-5 );
    
    // 添加调试输出
    if (length(scatteringIntegratedOverSlice) < 0.0001) {
        scatteringIntegratedOverSlice = scattering; // 使用原始散射值
    }
    
    return vec4( scatteringIntegratedOverSlice, transmittance );
}



void main() {
 glFragData[0] = getIntergrationResult( vec3( round( vUV * uResolution.xy ), sliceOffset ) );
 if ( sliceOffset != 0.0 ) {
  vec4 lastSliceColor = texture2D( lastSliceSampler, vUV );
  glFragData[0].rgb = glFragData[0].rgb * lastSliceColor.a + lastSliceColor.rgb;
  glFragData[0].a *= lastSliceColor.a;
 }
 glFragData[1] = getIntergrationResult( vec3( round( vUV * uResolution.xy ), sliceOffset + 1.0 ) );
 glFragData[1].rgb = glFragData[1].rgb * glFragData[0].a + glFragData[0].rgb;
 glFragData[1].a *= glFragData[0].a;
 glFragData[2] = getIntergrationResult( vec3( round( vUV * uResolution.xy ), sliceOffset + 2.0 ) );
 glFragData[2].rgb = glFragData[2].rgb * glFragData[1].a + glFragData[1].rgb;
 glFragData[2].a *= glFragData[1].a;
 glFragData[3] = getIntergrationResult( vec3( round( vUV * uResolution.xy ), sliceOffset + 3.0 ) );
 glFragData[3].rgb = glFragData[3].rgb * glFragData[2].a + glFragData[2].rgb;
 glFragData[3].a *= glFragData[2].a;
 glFragData[4] = getIntergrationResult( vec3( round( vUV * uResolution.xy ), sliceOffset + 4.0 ) );
 glFragData[4].rgb = glFragData[4].rgb * glFragData[3].a + glFragData[3].rgb;
 glFragData[4].a *= glFragData[3].a;
 glFragData[5] = getIntergrationResult( vec3( round( vUV * uResolution.xy ), sliceOffset + 5.0 ) );
 glFragData[5].rgb = glFragData[5].rgb * glFragData[4].a + glFragData[4].rgb;
 glFragData[5].a *= glFragData[4].a;
 glFragData[6] = getIntergrationResult( vec3( round( vUV * uResolution.xy ), sliceOffset + 6.0 ) );
 glFragData[6].rgb = glFragData[6].rgb * glFragData[5].a + glFragData[5].rgb;
 glFragData[6].a *= glFragData[5].a;
 glFragData[7] = getIntergrationResult( vec3( round( vUV * uResolution.xy ), sliceOffset + 7.0 ) );
 glFragData[7].rgb = glFragData[7].rgb * glFragData[6].a + glFragData[6].rgb;
 glFragData[7].a *= glFragData[6].a;
}
`;

export const fogFragmentShader = `precision highp float;
precision highp sampler2DArray;
const float PI = 3.1415926535898;
const float DARKNESS = 0.1;
const float _EarthRadius = 6360000.0;
varying vec2 vUV;
uniform vec2 tileCount;
uniform vec3 uResolution;
uniform vec4 ExponentialFogParameters; 
uniform vec4 ExponentialFogParameters2; 
uniform vec4 ExponentialFogParameters3; 
uniform vec4 ExponentialFogColorParameter;
uniform float extinctionScale;
uniform vec3 volumetricFogColor;
uniform vec3 jitterOffsets[4];
uniform vec3 sunLightColor;
uniform vec3 sunLightDirection;
uniform vec3 cameraPos;
uniform vec3 gridZParams;
uniform mat4 invertedViewProjection;
uniform mat4 view;
uniform mat4 projection;
uniform mat4 shadowMapTransform;
uniform mat4 shadowMapTransformCSM0;
uniform mat4 shadowMapTransformCSM1;
uniform mat4 shadowMapTransformCSM2;
uniform mat4 shadowMapTransformCSM3;
uniform vec4 viewSpaceFrustumsZ;
uniform vec2 depthValues;
uniform float cascadedNum;
uniform sampler2D shadowMap;
uniform sampler2DArray shadowMapCSM;
uniform sampler2D historyTiledLUT;
uniform mat4 historyViewProjection;
float convertToDeviceZ( float sceneDepth ) {
 return ( projection[2][2] + projection[3][2] / sceneDepth ) * 0.5 + 0.5;
}
float computeDepthFromZSlice( float zSlice ) {
 float sliceDepth = ( exp2( zSlice / gridZParams.z ) - gridZParams.y ) / gridZParams.x;
 return sliceDepth;
}
vec3 computeCellCenterWorldPosition( in vec3 gridCoord, in vec3 cellOffset, out float sceneDepth ) {
 vec2 volumeUV = ( gridCoord.xy + cellOffset.xy ) / uResolution.xy;
 vec2 volumeNDC = volumeUV * 2.0 - 1.0;
 sceneDepth = computeDepthFromZSlice( gridCoord.z + cellOffset.z );
 float tileDeviceZ = convertToDeviceZ( sceneDepth );
 vec4 centerPosition = invertedViewProjection * vec4( volumeNDC, tileDeviceZ * 2.0 - 1.0, 1.0 );
 return centerPosition.xyz / centerPosition.w;

  // gl_FragColor = vec4(sceneDepth / 10000.0, sceneDepth / 10000.0, sceneDepth / 10000.0, 1.0);
  // return vec3(0.0);
}
vec3 computeCellCenterWorldPosition( vec3 gridCoord, vec3 cellOffset ) {
 float sceneDepth;
 return computeCellCenterWorldPosition( gridCoord, cellOffset, sceneDepth );
}
bool everyInRange( vec3 vector, float min, float max ) {
 return vector.x >= min && vector.x <= max && vector.y >= min && vector.y <= max && vector.z >= min && vector.z <= max;
}
float computeZSliceFromDepth( float depth ) {
 return log2( depth * gridZParams.x + gridZParams.y ) * gridZParams.z;
}
// vec3 computeVolumnUVFromWorldPos( vec3 worldPosition, mat4 viewProjection ) {
//  vec4 position_NDC = viewProjection * vec4( worldPosition, 1.0 );
//  vec3 res;
//  res.xy = position_NDC.xy / position_NDC.w;
//  res.xy = res.xy * 0.5 + vec2( 0.5 );

//  vec4 posView = view * vec4(worldPosition, 1.0);
// float viewDepth = -posView.z; // Three.js 相机看向 -Z
// res.z = computeZSliceFromDepth(viewDepth) / uResolution.z;

// // gl_FragColor = vec4(viewDepth / 1000.0, viewDepth / 1000.0, viewDepth / 1000.0, 1.0);
//  res.z = computeZSliceFromDepth( position_NDC.w ) / uResolution.z;
//  return res;
// }

vec3 computeVolumnUVFromWorldPos( vec3 worldPosition, mat4 viewProjection ) {
 vec4 position_NDC = viewProjection * vec4( worldPosition, 1.0 );
 vec3 res;
 res.xy = position_NDC.xy / position_NDC.w;
 res.xy = res.xy * 0.5 + vec2( 0.5 );
 res.z = computeZSliceFromDepth( position_NDC.w ) / uResolution.z;
 return res;
}
float henyeyGreensteinPhase( float cosTheta ) {
 
 float g = 0.2;
	float numer = 1.0 - g * g;
	float denom = 1.0 + g * g + 2.0 * g * cosTheta;
	return numer / ( 4.0 * PI * denom * sqrt( denom ) );
}
float getLuminance( vec3 linearColor ) {
 return dot( linearColor, vec3( 0.3, 0.59, 0.11 ) );
}
float getShadowFactor( vec3 pos ) {
 if ( cascadedNum > 0.0 ) {
 return 1.0;
 }
 vec4 posFromSun = shadowMapTransform * vec4( pos, 1.0 );
 posFromSun /= posFromSun.w;
 vec2 uv = 0.5 * posFromSun.xy + vec2( 0.5 );
 if ( uv.x < 0. || uv.x > 1.0 || uv.y < 0. || uv.y > 1.0 ) {
 return 1.0;
 }
 float depthMetric = ( posFromSun.z + depthValues.x ) / depthValues.y;
 float shadowPixelDepth = clamp( depthMetric, 0., 1.0 );
 float shadow = texture2D( shadowMap, uv ).r;
 if ( shadowPixelDepth > shadow ) {
 float mask = smoothstep( 1.0, 1.00000012, clamp( dot( posFromSun.xy, posFromSun.xy ), 0.0, 1.0 ) );
 return mix( DARKNESS, 1.0, mask );
 }
 return 1.0;
}
float getShadowFactorCSM( vec3 pos ) {
 if ( cascadedNum == 0.0 ) {
 return 1.0;
 }
 vec4 position_view = view * vec4( pos, 1.0 );
 position_view /= position_view.w;
 float startIdx = -1.0;
 for ( float i = 0.0; i < cascadedNum; i = i + 1.0 ) {
 float diff;
 if ( i == 0.0 ) {
 diff = viewSpaceFrustumsZ.x - position_view.z;
 } else if ( i == 1.0 ) {
 diff = viewSpaceFrustumsZ.y - position_view.z;
 } else if ( i == 2.0 ) {
 diff = viewSpaceFrustumsZ.z - position_view.z;
 } else if ( i == 3.0 ) {
 diff = viewSpaceFrustumsZ.w - position_view.z;
 }
 if ( diff >= 0.0 ) {
 startIdx = i;
 break;
 }
 }
 float shadow = 1.0;
 if ( startIdx >= 0.0 ) {
 vec4 posFromSun;
 if ( startIdx == 0.0 ) {
 posFromSun = shadowMapTransformCSM0 * vec4( pos, 1.0 );
 } else if ( startIdx == 1.0 ) {
 posFromSun = shadowMapTransformCSM1 * vec4( pos, 1.0 );
 } else if ( startIdx == 2.0 ) {
 posFromSun = shadowMapTransformCSM2 * vec4( pos, 1.0 );
 } else if ( startIdx == 3.0 ) {
 posFromSun = shadowMapTransformCSM3 * vec4( pos, 1.0 );
 }
 posFromSun /= posFromSun.w;
 vec2 uv = 0.5 * posFromSun.xy + vec2( 0.5 );
 vec3 uvLayer = vec3( uv.x, uv.y, startIdx );
 float depthMetric = ( posFromSun.z + depthValues.x ) / depthValues.y;
 float shadowPixelDepth = clamp( depthMetric, 0., 1.0 );
 float _shadow = texture2D( shadowMapCSM, uvLayer ).r;
 if ( shadowPixelDepth > _shadow ) {
 float mask = smoothstep( 1.0, 1.00000012, clamp( dot( posFromSun.xy, posFromSun.xy ), 0.0, 1.0 ) );
 shadow = mix( DARKNESS, 1.0, mask );
 }
 }
 if ( startIdx + 1.0 < cascadedNum ) {
 vec4 posFromSun;
 float layerShadow = 1.0;
 if ( startIdx == 0.0 ) {
 posFromSun = shadowMapTransformCSM1 * vec4( pos, 1.0 );
 } else if ( startIdx == 1.0 ) {
 posFromSun = shadowMapTransformCSM2 * vec4( pos, 1.0 );
 } else if ( startIdx == 2.0 ) {
 posFromSun = shadowMapTransformCSM3 * vec4( pos, 1.0 );
 }
 posFromSun /= posFromSun.w;
 vec2 uv = 0.5 * posFromSun.xy + vec2( 0.5 );
 vec3 uvLayer = vec3( uv.x, uv.y, startIdx + 1.0 );
 float depthMetric = ( posFromSun.z + depthValues.x ) / depthValues.y;
 float shadowPixelDepth = clamp( depthMetric, 0., 1.0 );
 float _shadow = texture2D( shadowMapCSM, uvLayer ).r;
 if ( shadowPixelDepth > _shadow ) {
 float mask = smoothstep( 1.0, 1.00000012, clamp( dot( posFromSun.xy, posFromSun.xy ), 0.0, 1.0 ) );
 layerShadow = mix( DARKNESS, 1.0, mask );
 shadow = mix( shadow, layerShadow, 0.1 );
 }
 }
 return shadow;
}
vec4 getVolumetricFogResult( vec3 gridCoord, float sampleIndex ) {
 
 vec3 cellCenterPosition_world = computeCellCenterWorldPosition( gridCoord, vec3 ( 0.5 ) );
 float globalDensityFirst = ExponentialFogParameters3.x * exp2( -ExponentialFogParameters.y * max( 0.0, cellCenterPosition_world.y - ExponentialFogParameters3.y ) );
 float globalDensitySecond = ExponentialFogParameters2.z * exp2( -ExponentialFogParameters2.y * max( 0.0, cellCenterPosition_world.y - ExponentialFogParameters2.w ) );
 float globalDensity = globalDensityFirst + globalDensitySecond;
 vec3 albedo = volumetricFogColor;
 float matchHeightFogFactor = 0.5;
 float extinction = max( globalDensity * extinctionScale * matchHeightFogFactor, 0.0 );
 vec3 scattering = albedo * extinction;
 float absorption = max( extinction - getLuminance( scattering ), 0.0 );
 
 float sceneDepth;
 vec3 jitter = jitterOffsets[int(sampleIndex)];
 vec3 jitteredCellPosition_world = computeCellCenterWorldPosition( gridCoord, jitter, sceneDepth );
 float cameraVectorLength = length( jitteredCellPosition_world - cameraPosition );
 vec3 normalizedCameraVector = ( jitteredCellPosition_world - cameraPosition ) / cameraVectorLength;

 
 
// vec3 lightScattering = sunLightColor * shadowFactor * henyeyGreensteinPhase( dot( sunLightDirection, normalizedCameraVector ) );
vec3 lightScattering = sunLightColor * henyeyGreensteinPhase( dot( sunLightDirection, normalizedCameraVector ) );
 vec4 scatteringAndExtinction = vec4( lightScattering * scattering, extinction );
 return scatteringAndExtinction;

//  extinction = 0.5;
//  scattering = volumetricFogColor * extinction;
//   return vec4(scattering, extinction);
}
void main() {
 vec2 columnRowIndex = floor( vUV * tileCount );
 float zSlice = columnRowIndex.y * tileCount.x + columnRowIndex.x;
 vec2 uvInSlice = vUV * tileCount - columnRowIndex;
 vec2 uvCoord = floor( uvInSlice * uResolution.xy );
 vec3 gridCoord = vec3( uvCoord, zSlice );
 vec3 cellCenterPosition_world = computeCellCenterWorldPosition( gridCoord, vec3 ( 0.5 ) );
 vec3 historyUV = computeVolumnUVFromWorldPos( cellCenterPosition_world, historyViewProjection );
 float historyAlpha = 0.9;
 if ( !everyInRange( historyUV, 0.0, 1.0 ) ) {
 
 historyAlpha = 0.0;
 }
 float numSuperSamples = historyAlpha < 0.001 ? 4.0 : 1.0;
 vec4 volumetricFogResult = vec4( 0.0 );
 for ( float i = 0.0; i < numSuperSamples; i += 1.0 ) {
 volumetricFogResult += getVolumetricFogResult( gridCoord, i );
 }
 volumetricFogResult /= numSuperSamples;
 if ( historyAlpha == 0.0 ) { //测试——》全都为零
  gl_FragColor = volumetricFogResult; 
  // gl_FragColor = vec4(historyUV,1.0);  // 一格一格的小渐变矩形
  // gl_FragColor = vec4(historyUV.z, historyUV.z, historyUV.z, 1.0);
  // gl_FragColor = vec4(zSlice / uResolution.z, zSlice / uResolution.z, zSlice / uResolution.z, 1.0);
 return;
 }
 float historyZSlice = floor( historyUV.z * uResolution.z );
 vec2 historyCoord = vec2( mod( historyZSlice, tileCount.x ), floor( historyZSlice / tileCount.x ) );
 vec2 historyTiledUV = ( historyCoord + historyUV.xy ) / tileCount;
 vec4 historyVolumetricFogResult = texture2D( historyTiledLUT, historyTiledUV );
 gl_FragColor = mix( volumetricFogResult, historyVolumetricFogResult, historyAlpha );
}

`;

export const fogMaterialUniforms = {
  uResolution: { value: null },
  mainLightIntensity: { value: null },
  iTime: { vlaue: null },
  cameraPos: { value: null },
  cameraTarget: { value: null },
  cameraUp: { value: null },
  cameraFov: { value: null },
  cameraBeta: { value: null },
  mainLightDirection: { value: null },
  sunColor: { value: null },
  SunOnGroundColor: { value: null },
  cameraClip: { value: null },
  aerialPerspectiveEnabled: { value: null },
  invertedViewProjection: { value: null },

  //samplers
  tSampler: { value: null },
  msSampler: { value: null },
  depthSampler: { value: null },
  uDistantSkyLut: { value: null },
  aerialPerspectiveLUT: { value: null },
  volumetricFogLUT: { value: null },

  ...skyCommonUniforms,
  ...scatteringUniforms,
  ...fogUniforms
};

export const fogMaterialFragmentShader = /* glsl */ `

// 使用高精度采样器3D
precision highp sampler3D;

// 传入的UV坐标
varying vec2 vUV;

// 分辨率参数
uniform vec2 uResolution;

// LUT（查找表）相关纹理
uniform sampler3D aerialPerspectiveLUT;
uniform sampler2D tSampler;
uniform sampler2D msSampler;
uniform sampler2D depthSampler;
uniform sampler2D uDistantSkyLut;

// 是否启用体积雾
uniform bool aerialPerspectiveEnabled;

// 相机相关参数
uniform mat4 invertedViewProjection;
uniform float mainLightIntensity;
uniform float iTime;
uniform vec3 cameraPos;
uniform vec3 cameraTarget;
uniform vec3 cameraUp;
uniform float cameraFov;
uniform float cameraBeta;
uniform vec2 cameraClip;

// 光照相关参数
uniform vec3 mainLightDirection;
uniform vec3 sunColor;
uniform vec3 SunOnGroundColor;

// 引入公共方法
#include <SkyUtities>
#include <AtmosphereCommon>
#include <HeightFogCommon>

void main() {
  // 将相机位置转换为千米单位
  vec3 cameraPositionKm = cameraPos / 1e3;
  viewPos += cameraPositionKm;

  // 获取当前位置的高度
  float viewPosHeight = getAbsoluteAltitude(viewPos);

  // 如果低于地球表面半径，将位置抬高到地面以上
  if (viewPosHeight < EarthBottomRadiusKm) {
    viewPos.y = EarthBottomRadiusKm + 0.01;
  }

  float transmittance = 1.0; // 透过率
  vec3 inscattering = vec3(0.0); // 散射光

  // 计算相机方向
  vec3 camDir = normalize(cameraTarget - cameraPos);

  // 根据相机FOV计算视场比例
  float camFOVHeight = cameraFov;
  float camHeightScale = tan(camFOVHeight / 2.0);
  float camWidthScale = camHeightScale * uResolution.x / uResolution.y;

  // 计算相机的右方向和上方向
  vec3 camRight = normalize(cross(cameraUp, camDir));
  // if (cameraBeta < 0.0) {
  //   camRight = normalize(cross(camDir, cameraUp));
  // }

  // 处理相机正上方和正下方的特殊情况
  float cameraZenithCos = dot(camDir, vec3(0.0, 1.0, 0.0));
  if (cameraZenithCos == 1.0) {
    camRight = normalize(cross(vec3(0.0, 0.0, -1.0), camDir));
  } else if (cameraZenithCos == -1.0) {
    camRight = normalize(cross(vec3(0.0, 0.0, 1.0), camDir));
  }

  vec3 camUp = normalize(cross(camDir, camRight));

  // 计算像素UV坐标
  vec2 uv = gl_FragCoord.xy / uResolution.xy;
  vec2 xy = 2.0 * uv - 1.0;

  // 计算光线方向
  vec3 rayDir = normalize(camDir + camRight * xy.x * camWidthScale * (-1.0) + camUp * xy.y * camHeightScale);

  // 使用深度贴图计算真实深度
  vec2 depthSamplerSize = ceil(uResolution.xy / 2.0);
  float depth = texture(depthSampler, (gl_FragCoord.xy / 2.0 + vec2(0.5)) / depthSamplerSize).r;

  // 对深度值进行4个方向的最小化处理，减少噪点
  if (depth > 0.0 && depth < 1.0) {
    vec2 baseDepthUV = (floor(gl_FragCoord.xy / 2.0) + vec2(0.5)) / depthSamplerSize;
    depth = min(depth, texture(depthSampler, baseDepthUV + vec2(1.0, 0.0) / depthSamplerSize.xy).r);
    depth = min(depth, texture(depthSampler, baseDepthUV + vec2(-1.0, 0.0) / depthSamplerSize.xy).r);
    depth = min(depth, texture(depthSampler, baseDepthUV + vec2(0.0, 1.0) / depthSamplerSize.xy).r);
    depth = min(depth, texture(depthSampler, baseDepthUV + vec2(0.0, -1.0) / depthSamplerSize.xy).r);
  }

  // 将线性深度转换为实际距离

  float cameraZ = LinearDepthToDistance(depth, cameraClip.x, cameraClip.y);
  // float cameraZ = depth * (cameraClip.y - cameraClip.x) - cameraClip.x;
  bool inspace = getAbsoluteAltitude(viewPos) > EarthTopRadiusKm;
  float cameraZKm = cameraZ / 1e3;
  float tMaxKm = cameraZKm;
  float numScatteringStepsF = float(numScatteringSteps);

  // 判断是否在空间中以及是否启用体积雾
  if (depth < 1.0) {
      vec4 aerialPerspective = vec4(0.0, 0.0, 0.0, 1.0);
      if (tMaxKm < 1.0) {
        aerialPerspective = mix(vec4(0.0, 0.0, 0.0, 1.0), texture(aerialPerspectiveLUT, vec3(vUV, 0.0)), tMaxKm );
      } else if (tMaxKm < 30.0) {
        aerialPerspective = texture(aerialPerspectiveLUT, vec3(vUV, (tMaxKm - 1.0) / 31.0));
        // aerialPerspective = texture(aerialPerspectiveLUT, vec3(vUV, tMaxKm - 1.0));

        // aerialPerspective = vec4(1.0);

      } else {
        aerialPerspective = raymarchScattering(tSampler, msSampler, viewPos, rayDir, mainLightDirection, tMaxKm, numScatteringStepsF);
      }
      aerialPerspective.rgb *= mainLightIntensity;
      transmittance *= aerialPerspective.a;
      inscattering += aerialPerspective.rgb;
  } else if (inspace && depth < 1.) {
        // if (!inspace || depth > 1.) {
        //     numScatteringStepsF = 0.;
        // }
        // vec3 transmittance2;
        // inscattering = raymarchScatteringOutside(tSampler, msSampler, viewPos, rayDir, sunDirection, numScatteringStepsF, transmittance2);
        // transmittance = transmittance2.r;
    }

    if ( cameraPositionKm.y >= 0. ) {
      vec4 HeightFogInscatteringAndTransmittance;
      
      float f = cameraClip.y, n = cameraClip.x;
      float d = depth * ( f - n ) + n;
      float z = ( f + n - 2. * n * f / d ) / 2. / ( f - n ) + 0.5;
      vec3 position_clip = vec3( vUV, z ) * 2.0 - vec3( 1.0 );
      vec4 position_world = invertedViewProjection * vec4( position_clip, 1.0 );
      position_world /= position_world.w;
      HeightFogInscatteringAndTransmittance = calculateHeightFogWithCoord( rayDir * tMaxKm * 1e3, vec3( uv, d ) );
      transmittance *= HeightFogInscatteringAndTransmittance.a;
      
      inscattering = HeightFogInscatteringAndTransmittance.rgb + inscattering * HeightFogInscatteringAndTransmittance.a;
      if ( depth > 1. ) {
        transmittance = 1.0;
        inscattering = vec3( 0.0 );
      }
    }



  // 最终输出颜色
  gl_FragColor = vec4(inscattering, 1.0 - transmittance);
  // gl_FragColor = vec4(inscattering, transmittance);
}`;
