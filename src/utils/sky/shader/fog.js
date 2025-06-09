import { Matrix4 } from 'three';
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
  historyViewProjection: { value: new Matrix4() },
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
// 检查是否支持 GL_EXT_draw_buffers 扩展，该扩展允许在 Fragment Shader 中向多个颜色附件写入数据（即 MRT）
#ifdef GL_EXT_draw_buffers
// 如果支持，则启用该扩展
#extension GL_EXT_draw_buffers : require
#endif

// 声明 Fragment Shader 的输出。
// layout(location = 0) 指定从索引 0 开始输出。
// out highp vec4 glFragData[8] 声明一个包含 8 个 vec4 类型的输出数组。
// 每个 vec4 将对应一个不同的渲染目标（颜色附件），用于存储不同深度切片的积分结果。
layout(location = 0) out highp vec4 glFragData[8];

// 从顶点着色器传入的纹理坐标 (通常是屏幕空间的 UV)
varying vec2 vUV;



uniform vec2 tileCount;             // 体积查找表 (LUT) 的瓦片数量 (x: 列数, y: 行数)
uniform vec3 uResolution;           // 体积查找表 (LUT) 的分辨率 (x: 宽度, y: 高度, z: 深度/切片数)
uniform float sliceOffset;          // 当前处理的起始深度切片索引的偏移量
uniform sampler2D tiledVolumetricFogLUT;  // 存储了体积查找表 (LUT)，每个纹素存储了某个空间位置的散射和消光信息
uniform sampler2D lastSliceSampler;  // 上一轮积分结果的采样器，用于处理跨多轮积分的情况 (当 sliceOffset > 0 时)
uniform vec3 gridZParams;            // 体积网格 Z 方向的分布参数 (用于将深度切片索引转换为场景深度)
uniform mat4 invertedViewProjection; // 相机的逆 View-Projection 矩阵，用于将 NDC 坐标转换回世界坐标
uniform mat4 projection;             // 相机的 Projection 矩阵，用于将视图空间坐标转换到裁剪空间



float convertToDeviceZ( float sceneDepth ) {
    // 这里的 projection[2][2] 和 projection[3][2] 需要和 three.js 的投影矩阵一致
    // 下面是 OpenGL 的标准公式
    return (projection[2][2] * sceneDepth + projection[3][2]) / (projection[2][3] * sceneDepth + projection[3][3]);
}


float computeDepthFromZSlice( float zSlice ) {
 float sliceDepth = ( exp2( zSlice / gridZParams.z ) - gridZParams.y ) / gridZParams.x;
 return sliceDepth;
}


vec3 computeCellCenterWorldPosition( in vec3 gridCoord, in vec3 cellOffset, out float sceneDepth ) {
 vec2 volumeUV = ( gridCoord.xy + cellOffset.xy ) / uResolution.xy;
 vec2 volumeNDC = volumeUV * 2.0 - 1.0;
 sceneDepth = computeDepthFromZSlice( gridCoord.z + cellOffset.z );
 // Try negating sceneDepth assuming computeDepthFromZSlice gives positive distance
 float tileDeviceZ = convertToDeviceZ( sceneDepth );
 vec4 centerPosition = invertedViewProjection * vec4( volumeNDC, tileDeviceZ * 2.0 - 1.0, 1.0 );
 return centerPosition.xyz / centerPosition.w;
}

vec3 computeCellCenterWorldPosition( vec3 gridCoord, vec3 cellOffset ) {
 float sceneDepth; // 声明一个局部变量用于接收场景深度 (但不返回)
 return computeCellCenterWorldPosition( gridCoord, cellOffset, sceneDepth );
}
vec4 sampleFromTiledMap( sampler2D tiledMap, vec2 uvInSlice, float zSlice ) {
 float rowIndex = floor( zSlice / tileCount.x );
 float columnIndex = zSlice - rowIndex * tileCount.x;
 vec2 newUV = ( vec2( columnIndex, rowIndex ) + uvInSlice ) / tileCount;
 return texture2D( tiledVolumetricFogLUT, newUV );
}

// vec4 getIntergrationResult( vec3 gridCoord ) {
//   float zSlice = gridCoord.z; // 获取当前切片索引


//   // 计算当前切片单元中心的世界坐标
//   vec3 position_world = computeCellCenterWorldPosition( vec3( gridCoord.xy, zSlice ), vec3( 0.5 ) );
//   vec3 previousCellPosition_world;
//   // 如果是第一个切片 (zSlice 接近 0)，则计算其与相机位置或一个基准点之间的步长
//   // 否则，计算当前切片中心与前一个切片中心之间的步长
//   if ( abs( zSlice ) < 1e-5 ) {
//   // 对于第一个切片，步长起点可能需要特殊处理，这里使用了稍微不同的偏移
//   previousCellPosition_world = computeCellCenterWorldPosition( vec3( gridCoord.xy, 0.0 ), vec3( 0.5, 0.5, 0.0 ) );
//   } else {
//   // 对于后续切片，步长起点是前一个切片 (zSlice - 1.0) 的中心
//   previousCellPosition_world = computeCellCenterWorldPosition( vec3( gridCoord.xy, zSlice - 1.0 ), vec3( 0.5 ) );
//   }

//   // 计算当前切片中心与前一个点之间的步长 (在世界空间中的距离)
//   float stepLength = length( previousCellPosition_world - position_world );

//   // 从体积查找表中采样当前切片的散射和消光信息
//   vec4 scatteringAndExtinction = sampleFromTiledMap( tiledVolumetricFogLUT, vUV, zSlice );
//   vec3 scattering = scatteringAndExtinction.rgb; // 散射系数
//   float extinction = scatteringAndExtinction.w; // 消光系数

//   // 计算在该步长内的透射率 (光线穿过该单元后剩余的比例)
//   // 使用 Beer-Lambert 定律: Transmittance = exp(-extinction * distance)
//   float transmittance = exp( -extinction * stepLength );

//   // 计算在该步长内累积的散射光
//   // 这是一个简化的积分：Scattering_integrated = scattering * (1 - Transmittance) / extinction
//   // 使用 max(extinction, 1e-5) 避免除以零
//   vec3 scatteringIntegratedOverSlice = scattering * ( 1.0 - transmittance ) / max( extinction, 1e-5 );

//   // 返回该切片的积分结果：RGB 存储累积散射光，A 存储透射率
//   return vec4( scatteringIntegratedOverSlice, transmittance );

//   // return vec4(
//   //   extinction * 0.1,   // R: extinction
//   //   stepLength * 0.1,   // G: stepLength
//   //   transmittance,      // B: transmittance
//   //   1.0                 // A: 固定不透明
//   // );
// }

vec4 getIntergrationResult( vec3 gridCoord ) {
    float zSlice = gridCoord.z;
    float sceneDepth = computeDepthFromZSlice(zSlice);
    // 映射 sceneDepth 到颜色（可用 sceneDepth * 0.01，便于观察）
    return vec4(sceneDepth * 0.01, sceneDepth * 0.001, sceneDepth * 0.0001, 1.0);
}

// Fragment Shader 主函数
void main() {
    glFragData[0] = getIntergrationResult( vec3( round( vUV * uResolution.xy ), sliceOffset + 0.0 ) );
    glFragData[1] = getIntergrationResult( vec3( round( vUV * uResolution.xy ), sliceOffset + 1.0 ) );
    glFragData[2] = getIntergrationResult( vec3( round( vUV * uResolution.xy ), sliceOffset + 2.0 ) );
    glFragData[3] = getIntergrationResult( vec3( round( vUV * uResolution.xy ), sliceOffset + 3.0 ) );
    glFragData[4] = getIntergrationResult( vec3( round( vUV * uResolution.xy ), sliceOffset + 4.0 ) );
    glFragData[5] = getIntergrationResult( vec3( round( vUV * uResolution.xy ), sliceOffset + 5.0 ) );
    glFragData[6] = getIntergrationResult( vec3( round( vUV * uResolution.xy ), sliceOffset + 6.0 ) );
    glFragData[7] = getIntergrationResult( vec3( round( vUV * uResolution.xy ), sliceOffset + 7.0 ) );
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
// uniform vec3 cameraPosition;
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

// 将线性场景深度（sceneDepth）转换为设备空间深度（NDC中的Z值）
float convertToDeviceZ( float sceneDepth ) {
  return (projection[2][2] * sceneDepth + projection[3][2]) / (projection[2][3] * sceneDepth + projection[3][3]);
}

// 根据Z层级（zSlice）计算出线性深度值
// zSlice 表示体积光体素中Z方向上的层编号
// gridZParams 包含的是用于对数分布计算的参数（x=scale, y=bias, z=invLogFactor）
float computeDepthFromZSlice( float zSlice ) {
  float sliceDepth = ( exp2( zSlice / gridZParams.z ) - gridZParams.y ) / gridZParams.x;
  return sliceDepth;
}

// 计算某个体素中心在世界空间中的位置，输出其对应的场景深度
vec3 computeCellCenterWorldPosition( in vec3 gridCoord, in vec3 cellOffset, out float sceneDepth ) {
  // 计算体素在UV空间的坐标（在每个体素单元内部居中）
  vec2 volumeUV = ( gridCoord.xy + cellOffset.xy ) / uResolution.xy;
  // 映射到NDC空间（[-1,1]）
  vec2 volumeNDC = volumeUV * 2.0 - 1.0;
  // 获取当前Z层对应的线性深度
  sceneDepth = computeDepthFromZSlice( gridCoord.z + cellOffset.z );
  // 将深度映射到NDC空间
  float tileDeviceZ = convertToDeviceZ( sceneDepth );

  // 使用逆视图投影矩阵将NDC转换回世界坐标
  vec4 centerPosition = invertedViewProjection * vec4( volumeNDC, tileDeviceZ * 2.0 - 1.0, 1.0 );
  return centerPosition.xyz / centerPosition.w;
}

vec3 computeCellCenterWorldPosition( vec3 gridCoord, vec3 cellOffset ) {
 float sceneDepth;
 return computeCellCenterWorldPosition( gridCoord, cellOffset, sceneDepth );
}

// 判断一个三维向量的所有分量是否都在指定区间内
bool everyInRange( vec3 vector, float min, float max ) {
  return vector.x >= min && vector.x <= max && vector.y >= min && vector.y <= max && vector.z >= min && vector.z <= max;
}


// 根据线性深度反推Z层编号（zSlice）
float computeZSliceFromDepth( float depth ) {
  return log2( depth * gridZParams.x + gridZParams.y ) * gridZParams.z;
}

// 将世界坐标映射到体积雾纹理中的UV坐标（含Z层编号）
vec3 computeVolumnUVFromWorldPos( vec3 worldPosition, mat4 viewProjection ) {
  vec4 position_NDC = viewProjection * vec4( worldPosition, 1.0 );
  vec3 res;
  res.xy = position_NDC.xy / position_NDC.w;
  res.xy = res.xy * 0.5 + vec2( 0.5 ); // 映射到[0,1]范围
  res.z = computeZSliceFromDepth( position_NDC.w ) / uResolution.z; // 归一化的zSlice
  return res;
}


// Henyey-Greenstein 相函数，用于模拟光在粒子上的各向异性散射
float henyeyGreensteinPhase( float cosTheta ) {
  float g = 0.2; // 向前散射系数
  float numer = 1.0 - g * g;
  float denom = 1.0 + g * g + 2.0 * g * cosTheta;
  return numer / ( 4.0 * PI * denom * sqrt( denom ) );
}

// 计算线性色的亮度（人眼感知的平均亮度）
float getLuminance( vec3 linearColor ) {
  return dot( linearColor, vec3( 0.3, 0.59, 0.11 ) );
}

//阴影计算（普通 Shadow Map）
float getShadowFactor( vec3 pos ) {
  if ( cascadedNum > 0.0 ) return 1.0;

  vec4 posFromSun = shadowMapTransform * vec4( pos, 1.0 );
  posFromSun /= posFromSun.w;

  vec2 uv = 0.5 * posFromSun.xy + vec2( 0.5 );
  if ( uv.x < 0. || uv.x > 1.0 || uv.y < 0. || uv.y > 1.0 ) return 1.0;

  float depthMetric = ( posFromSun.z + depthValues.x ) / depthValues.y;
  float shadowPixelDepth = clamp( depthMetric, 0., 1.0 );
  float shadow = texture2D( shadowMap, uv ).r;

  if ( shadowPixelDepth > shadow ) {
    float mask = smoothstep( 1.0, 1.00000012, clamp( dot( posFromSun.xy, posFromSun.xy ), 0.0, 1.0 ) );
    return mix( DARKNESS, 1.0, mask );
  }

  return 1.0;
}

//阴影计算（CSM：分层阴影）
float getShadowFactorCSM( vec3 pos ) {
  if ( cascadedNum == 0.0 ) return 1.0;

  vec4 position_view = view * vec4( pos, 1.0 );
  position_view /= position_view.w;

  float startIdx = -1.0;
  for ( float i = 0.0; i < cascadedNum; i = i + 1.0 ) {
    float diff;
    if ( i == 0.0 ) diff = viewSpaceFrustumsZ.x - position_view.z;
    else if ( i == 1.0 ) diff = viewSpaceFrustumsZ.y - position_view.z;
    else if ( i == 2.0 ) diff = viewSpaceFrustumsZ.z - position_view.z;
    else if ( i == 3.0 ) diff = viewSpaceFrustumsZ.w - position_view.z;

    if ( diff >= 0.0 ) {
      startIdx = i;
      break;
    }
  }

  float shadow = 1.0;
  if ( startIdx >= 0.0 ) {
    vec4 posFromSun;
    if ( startIdx == 0.0 ) posFromSun = shadowMapTransformCSM0 * vec4( pos, 1.0 );
    else if ( startIdx == 1.0 ) posFromSun = shadowMapTransformCSM1 * vec4( pos, 1.0 );
    else if ( startIdx == 2.0 ) posFromSun = shadowMapTransformCSM2 * vec4( pos, 1.0 );
    else if ( startIdx == 3.0 ) posFromSun = shadowMapTransformCSM3 * vec4( pos, 1.0 );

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

  // 跨层采样：融合下一层CSM结果以平滑边缘
  if ( startIdx + 1.0 < cascadedNum ) {
    vec4 posFromSun;
    float layerShadow = 1.0;

    if ( startIdx == 0.0 ) posFromSun = shadowMapTransformCSM1 * vec4( pos, 1.0 );
    else if ( startIdx == 1.0 ) posFromSun = shadowMapTransformCSM2 * vec4( pos, 1.0 );
    else if ( startIdx == 2.0 ) posFromSun = shadowMapTransformCSM3 * vec4( pos, 1.0 );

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
  // 计算体素中心在世界坐标系中的位置
  vec3 cellCenterPosition_world = computeCellCenterWorldPosition( gridCoord, vec3(0.5) );

  // 两种指数雾模型的叠加，用于模拟不同高度层的雾密度
  float globalDensityFirst = ExponentialFogParameters3.x * exp2( -ExponentialFogParameters.y * max( 0.0, cellCenterPosition_world.y - ExponentialFogParameters3.y ) );
  float globalDensitySecond = ExponentialFogParameters2.z * exp2( -ExponentialFogParameters2.y * max( 0.0, cellCenterPosition_world.y - ExponentialFogParameters2.w ) );
  float globalDensity = globalDensityFirst + globalDensitySecond;

  // 计算散射系数和吸收系数
  vec3 albedo = volumetricFogColor;
  float extinction = max( globalDensity * extinctionScale * 0.5, 0.0 );
  vec3 scattering = albedo * extinction;
  float absorption = max( extinction - getLuminance( scattering ), 0.0 );

  // 采样偏移（用于超采样/去噪）
  float sceneDepth;
  vec3 jitter = jitterOffsets[int(sampleIndex)];
  vec3 jitteredCellPosition_world = computeCellCenterWorldPosition( gridCoord, jitter, sceneDepth );

  // 从摄像机指向该点的向量（归一化）
  float cameraVectorLength = length( jitteredCellPosition_world - cameraPosition );
  vec3 normalizedCameraVector = ( jitteredCellPosition_world - cameraPosition ) / cameraVectorLength;

  // 计算阴影
  float shadowFactor = (cascadedNum == 0.0) 
    ? getShadowFactor( jitteredCellPosition_world )
    : getShadowFactorCSM( jitteredCellPosition_world );

  // 最终光散射贡献（考虑了方向性相函数和阴影）
  vec3 lightScattering = sunLightColor * shadowFactor * henyeyGreensteinPhase( dot( sunLightDirection, normalizedCameraVector ) );
  vec4 scatteringAndExtinction = vec4( lightScattering * scattering, extinction );

  return scatteringAndExtinction;
}

void main() {
  // 计算当前像素在 tile 网格中的行列索引（tileCount 表示 tile 列数和行数）
  vec2 columnRowIndex = floor( vUV * tileCount );

    // 根据行列索引计算当前像素在 3D 网格中的 Z slice 索引
  float zSlice = columnRowIndex.y * tileCount.x + columnRowIndex.x;

  // 获取当前像素在当前 tile 中的局部 UV 坐标（0~1 范围）
  vec2 uvInSlice = vUV * tileCount - columnRowIndex;

  // 将 tile 中的局部 UV 坐标转为整数的像素坐标（单位：像素）
  vec2 uvCoord = floor( uvInSlice * uResolution.xy );

  // 构造当前体积雾 cell 的 3D 网格坐标（x, y 为平面像素坐标，z 为切片索引）
  vec3 gridCoord = vec3( uvCoord, zSlice );

  // 根据当前网格坐标计算该 cell 的世界空间中心点位置
  vec3 cellCenterPosition_world = computeCellCenterWorldPosition(gridCoord, vec3(0.5));

  // 将世界空间坐标转换到上一次帧的体积雾 UV 坐标（0~1 范围）
  vec3 historyUV = computeVolumnUVFromWorldPos(cellCenterPosition_world, historyViewProjection);

  // 默认历史雾的权重
  float historyAlpha = 0.9;

  // 如果历史UV越界了（不在 [0, 1] 范围内），就放弃历史数据
  if ( !everyInRange( historyUV, 0.0, 1.0 ) ) {
      historyAlpha = 0.0;
  }

  // 如果没有历史值就做 4x 超采样，否则 1x 采样
  float numSuperSamples = historyAlpha < 0.001 ? 4.0 : 1.0;
    
  // 当前帧的体积雾颜色累积值
  vec4 volumetricFogResult = vec4( 0.0 );
  for ( float i = 0.0; i < numSuperSamples; i += 1.0 ) {
      volumetricFogResult += getVolumetricFogResult( gridCoord, i );
  }

  // 平均超采样结果
  volumetricFogResult /= numSuperSamples;
  
  if ( historyAlpha == 0.0 ) {
    gl_FragColor = volumetricFogResult;
      // gl_FragColor = vec4(volumetricFogResult.aaa, 1.0); 
    return;

  }
    // 计算历史数据中使用的 Z slice 索引（转换回 tile 格式）
  float historyZSlice = floor(historyUV.z * uResolution.z);

  // 计算历史 tile 中的 tile 行列坐标
  vec2 historyCoord = vec2(mod(historyZSlice, tileCount.x), floor(historyZSlice / tileCount.x));

  // 计算历史 LUT 的 tile UV 坐标
  vec2 historyTiledUV = (historyCoord + historyUV.xy) / tileCount;

  // 读取历史帧的体积雾结果
  vec4 historyVolumetricFogResult = texture2D(historyTiledLUT, historyTiledUV);

  // 混合当前帧和历史帧的雾数据，实现时间稳定性
  gl_FragColor = mix(volumetricFogResult, historyVolumetricFogResult, historyAlpha);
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
  }
  // } else if (inspace && depth < 1.) {
  //       // if (!inspace || depth > 1.) {
  //       //     numScatteringStepsF = 0.;
  //       // }
  //       // vec3 transmittance2;
  //       // inscattering = raymarchScatteringOutside(tSampler, msSampler, viewPos, rayDir, sunDirection, numScatteringStepsF, transmittance2);
  //       // transmittance = transmittance2.r;
  //   }

  //   if ( cameraPositionKm.y >= 0. ) {
  //     vec4 HeightFogInscatteringAndTransmittance;
      
  //     float f = cameraClip.y, n = cameraClip.x;
  //     float d = depth * ( f - n ) + n;
  //     float z = ( f + n - 2. * n * f / d ) / 2. / ( f - n ) + 0.5;
  //     vec3 position_clip = vec3( vUV, z ) * 2.0 - vec3( 1.0 );
  //     vec4 position_world = invertedViewProjection * vec4( position_clip, 1.0 );
  //     position_world /= position_world.w;
  //     HeightFogInscatteringAndTransmittance = calculateHeightFogWithCoord( rayDir * tMaxKm * 1e3, vec3( uv, d ) );
  //     transmittance *= HeightFogInscatteringAndTransmittance.a;
      
  //     inscattering = HeightFogInscatteringAndTransmittance.rgb + inscattering * HeightFogInscatteringAndTransmittance.a;
  //     if ( depth > 1. ) {
  //       transmittance = 1.0;
  //       inscattering = vec3( 0.0 );
  //     }
  //   }



  // 最终输出颜色
  gl_FragColor = vec4(inscattering, 1.0 - transmittance);
  // gl_FragColor = vec4(inscattering, transmittance);
}`;
