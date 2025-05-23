import { FullScreenQuad } from 'three/examples/jsm/postprocessing/Pass.js';
import { skyCommonUniforms, scatteringUniforms, vertexShader } from './common';
import { Matrix4, Vector4 } from 'three';
import { fogUniforms } from './fog';

export const cloudOptionUniforms = {
  // 云密度乘数
  densityMultiplier: { value: null },

  // 云层高度和厚度
  uLowestCloudAltitude: { value: null },
  uCloudThickness: { value: null },

  // 卷云覆盖数据
  CirrusCoverageData: { value: null },

  // 形状相关参数
  uShapeFactor: { value: null },
  uShapeScale: { value: null },
  uShapeOffset: { value: null },

  // 侵蚀相关参数
  uErosionFactor: { value: null },
  uErosionScale: { value: null },

  // 风速和方向相关
  uWindSpeed: { value: null },
  verticalShapeWindSpeed: { value: null },
  verticalErosionWindSpeed: { value: null },
  uWindDirection: { value: null },

  // 散射颜色
  scatteringTint: { value: null },

  // 步进采样数量
  uPrimaryStepsCount: { value: null },
  uLightStepsCount: { value: null },

  // 闪电相关
  lightningPositions: { value: null },
  lightningStrengths: { value: null },
  lightningRanges: { value: null }
};

export const cloudTrace = {
  uniforms: {
    // ...UniformsUtils.clone(scatteringUniforms),
    // ...UniformsUtils.clone(cloudOptionUniforms),
    // ...UniformsUtils.clone( fogUniforms ),

    ...fogUniforms,
    ...skyCommonUniforms,
    ...scatteringUniforms,
    ...cloudOptionUniforms,
    uResolution: { value: null },
    iTime: { value: null },
    cameraPos: { value: null },
    cameraTarget: { value: null },
    cameraFov: { value: null },
    cameraUp: { value: null },
    cameraClip: { value: null },
    mainLightDirection: { value: null },
    sunColor: { value: null },
    SunOnGroundColor: { value: null },
    mainLightIntensity: { value: null },
    aerialPerspectiveEnabled: { value: null },
    uTemporalFrameIndex: { value: null },
    uSubPixelIndex: { value: null },
    needReprojection: { value: null },
    renderForReflection: { value: null },
    useRightHandedSystem: { value: null },

    tSampler: { value: null },
    msSampler: { value: null },
    Worley128RGBA: { value: null },
    ErosionNoiseR: { value: null },
    CirrusRGB: { value: null },
    DensityRGB: { value: null },
    uBlueNoise: { value: null },
    uDistantSkyLut: { value: null },
    volumetricFogLUT: { value: null }
  },
  vertexShader,

  fragmentShader: /* glsl */ `precision highp float;
precision highp sampler3D;
#ifdef _RENDER_FOR_SKY
 layout(location = 1) out vec4 CloudsDepth;
#endif
varying vec2 vUV;
uniform vec2 uResolution;
uniform float iTime;
uniform vec3 cameraPos;
uniform vec3 cameraTarget;
uniform vec3 cameraUp;
uniform float cameraFov;
uniform float cameraBeta;
uniform vec2 cameraClip;
uniform vec3 sunColor;
uniform vec3 mainLightDirection;
uniform float mainLightIntensity;
uniform vec3 SunOnGroundColor;
uniform int uTemporalFrameIndex;
uniform int uSubPixelIndex;
uniform bool renderForReflection;
uniform bool aerialPerspectiveEnabled;
uniform bool needReprojection;
uniform float useRightHandedSystem;
#include <SkyUtities>
#include <AtmosphereCommon>
uniform sampler2D uDistantSkyLut;
#include <HeightFogCommon>
uniform sampler2D uBlueNoise;
const float haltons[16] = float[](0.,0.5,0.25,0.75,0.125,0.625,0.375,0.875,0.0625,0.5625,0.3125,0.8125,0.1875,0.6875,0.4375,0.9375);
float ComputeJitterOffset(vec2 uv, uint sampleIndex){
 float blueNoise = texture(uBlueNoise, uv).r;
 return smoothstep(0.,2.,blueNoise + haltons[sampleIndex]);
}
#include <CloudTraceLib>
CloudRayInfo BuildCloudInfo(vec3 direction, vec3 origin, float jitterOffset)
{
 CloudRayInfo info;
 
 info.jitterOffset = jitterOffset;
 info.depthValue = 1.;
 
 float isOccluded = info.depthValue != 1. ? 1.0 : 0.0;
 
 info.direction = direction;
 
 info.maxRayLength = MAX_CLOUD_DISTANCE_INSIDE;
 info.originWS = origin.xyz;
 
 info.toEarthCenter = getAbsoluteAltitude(info.originWS + vec3(0, _EarthRadius, 0));
 
 
 
 
 
 if (info.toEarthCenter < _EarthRadius)
 info.insideClouds = -2.0;
 else if (info.toEarthCenter <= (uLowestCloudAltitude + _EarthRadius)){
 info.insideClouds = -1.0;
 }
 else if (info.toEarthCenter > (_HighestCloudAltitude + _EarthRadius)){
 info.insideClouds = 1.0f;
 info.maxRayLength = MAX_CLOUD_DISTANCE_OUTSIDE;
 }
 else{
 info.maxRayLength = MAX_CLOUD_DISTANCE_MIDDLE;
 info.insideClouds = 0.0;
 }
 return info;
}
void mainImage( out vec4 fragColor, in vec2 fragCoord )
{
 gAerialPerspectiveEnabled = aerialPerspectiveEnabled;
 _LightColor = sunColor;
 _LightDirection = mainLightDirection;
 _LightIntensity = mainLightIntensity;
 vec3 camDir = normalize(cameraTarget - cameraPos);
 float camFOVHeight = cameraFov;
 float camHeightScale = tan(camFOVHeight/2.0);;
 float camWidthScale = camHeightScale*uResolution.x/uResolution.y;
 vec3 camRight = normalize(cross(cameraUp, camDir));
//  if(cameraBeta < 0.) {
//  camRight = normalize(cross(camDir, cameraUp));
//  }
 
 float cameraZenithCos = dot(camDir,vec3(0.0, 1.0, 0.0));
 if(cameraZenithCos == 1.){
 camRight = normalize(cross(vec3(0.0, 0.0, -1.0), camDir));
 }else if(cameraZenithCos == -1.){
 camRight = normalize(cross(vec3(0.0, 0.0, 1.0), camDir));
 }
 vec3 camUp = normalize(cross(camDir, camRight));
 vec2 uv = fragCoord.xy / uResolution.xy;
 vec2 xy = 2.0 * uv - 1.0;
 vec3 rayDir = normalize(camDir + camRight*xy.x*useRightHandedSystem*camWidthScale + camUp*xy.y*camHeightScale);
 
 float offset = 0.;
 if(!renderForReflection){
 
 
 
 
 
 
 
 
 
 offset = ComputeJitterOffset(uv, uint(uTemporalFrameIndex));
 }
 CloudRayInfo info = BuildCloudInfo(rayDir, cameraPos, offset);
 if(renderForReflection){
 
 PrimaryStepsCount = PrimaryStepsCount / 4 ;
 }
 if(renderForReflection){
 
 LightStepsCount = LightStepsCount / 2;
 }
 if(info.insideClouds > -0.5){
 
 
 MaxMarchingDistance *= 3.;
 }
 CloudResult result = RaymarchingForCloud(info, renderForReflection);
 
 fragColor = vec4(result.inScattering, result.transmittance);
 #ifdef _RENDER_FOR_SKY
 
 
 
 
 
 float cloudMinDistance = result.meanDistance;
 float cloudMinDepth = DistanceToLinearDepth(cloudMinDistance,cameraClip.x,cameraClip.y);
 CloudsDepth = vec4(cloudMinDepth,0.,0.,1.);
 #else
 
 fragColor.a = 1.-fragColor.a;
// fragColor = vec4(1.0);
 #endif
}
void main() {
 prepareVolumetricCloudUtities();
 vec3 cameraPosKm = cameraPos/1e3;
 viewPos += cameraPosKm;
 float viewPosHeight = getAbsoluteAltitude(viewPos);
 if(viewPosHeight < EarthBottomRadiusKm){
 viewPos.y = EarthBottomRadiusKm + 0.01;
 }
 vec4 color = vec4(1e20);
 _FadeInStart = max((_HighestCloudAltitude - uLowestCloudAltitude) * 0.2f, cameraClip.x);
 vec2 windVector = 2.77778f * iTime * uWindSpeed.x * -uWindDirection;
 _WindVector += windVector;
 VerticalShapeWindOffset = -uWindSpeed.y * iTime * 0.277778f;
 VerticalErosionWindOffset = -uWindSpeed.z * iTime * 0.277778f;
 mainImage( color, gl_FragCoord.xy );
 gl_FragColor = color;
}`
};

export const cloudReprojection = {
  uniforms: {
    uResolution: { value: null },
    iTime: { value: null },
    cameraPos: { value: null },
    cameraTarget: { value: null },
    cameraFov: { value: null },
    cameraUp: { value: null },
    cameraClip: { value: null },
    uTemporalFrameIndex: { value: null },
    uSubPixelIndex: { value: null },
    viewProjection: { value: null },
    previousViewProjection: { value: null },
    shouldReproject: { value: null },
    historySimilarity: { value: null },
    useRightHandedSystem: { value: null },

    LastCloudLightingTexture: { value: null },
    LastCloudInfoTexture: { value: null },
    CurrentCloudLightingTexture: { value: null },
    CurrentCloudDepthTexture: { value: null }
  },
  vertexShader,
  fragmentShader: /* glsl */ `precision highp float;
precision highp sampler3D;
layout(location = 1) out vec4 ReprojectionInfoOutput;
#include <SkyUtities>
#include <BilateralUpsample>
#define _TemporalAccumulationFactor 0.95
uniform vec2 uResolution;
uniform float iTime;
uniform vec3 cameraPos;
uniform vec3 cameraTarget;
uniform vec3 cameraUp;
uniform float cameraFov;
uniform float cameraBeta;
uniform vec2 cameraClip;
uniform mat4 viewProjection;
uniform mat4 previousViewProjection;
uniform bool shouldReproject;
uniform float historySimilarity;
uniform float useRightHandedSystem; 
#include <CloudUpsampleLib>
void mainImage( out vec4 fragColor, in vec2 fragCoord )
{
 vec3 camDir = normalize(cameraTarget - cameraPos);
 float camFOVHeight = cameraFov;
 float camHeightScale = tan(camFOVHeight/2.0);;
 float camWidthScale = camHeightScale*uResolution.x/uResolution.y;
 vec3 camRight = normalize(cross(cameraUp, camDir));
//  if(cameraBeta < 0.) {
//  camRight = normalize(cross(camDir, cameraUp));
//  }
 
 float cameraZenithCos = dot(camDir,vec3(0.0, 1.0, 0.0));
 if(cameraZenithCos == 1.){
 camRight = normalize(cross(vec3(0.0, 0.0, -1.0), camDir));
 }else if(cameraZenithCos == -1.){
 camRight = normalize(cross(vec3(0.0, 0.0, 1.0), camDir));
 }
 vec3 camUp = normalize(cross(camDir, camRight));
 vec2 uv = fragCoord.xy / uResolution.xy;
 vec2 xy = 2.0 * uv - 1.0;
 vec3 rayDir = normalize(camDir + camRight*xy.x*useRightHandedSystem*camWidthScale + camUp*xy.y*camHeightScale);
 vec2 _IntermediateScreenSize = uResolution.xy;
 ivec2 intermediateCoord = ivec2(fragCoord);
 ivec2 traceCoord = intermediateCoord / 2;
 if(!shouldReproject){
 traceCoord = intermediateCoord;
 }
 float currentCloudDepth = texelFetch(CurrentCloudDepthTexture, traceCoord, 0).x;
 vec3 positionWS = cameraPos + currentCloudDepth * (cameraClip.y - cameraClip.x) * rayDir;
 vec4 worldPos = vec4(positionWS,1.);
 vec4 prevClipPos = previousViewProjection * worldPos;
 vec4 curClipPos = viewProjection * worldPos;
 vec3 previousPositionCS = (prevClipPos.xyz / prevClipPos.w)*0.5 + 0.5;
 vec3 positionCS = (curClipPos.xyz / curClipPos.w)*0.5 + 0.5;
 vec2 motionVector = positionCS.xy - previousPositionCS.xy;
 vec2 historyCoord = (vec2(intermediateCoord.xy) + 0.5) - motionVector * _IntermediateScreenSize.xy;
 vec2 clampedHistoryCoord = clamp(historyCoord, vec2(0.0), _IntermediateScreenSize.xy - 0.5f);
 vec2 clampedHistoryUV = clampedHistoryCoord / _IntermediateScreenSize.xy;
 vec4 previousResult = texelFetch(LastCloudLightingTexture, ivec2(clampedHistoryCoord), 0);
 vec2 previousInfo = texelFetch(LastCloudInfoTexture, ivec2(clampedHistoryCoord), 0).xy;
 
 float previousCloudDepth = previousInfo.x;
 float previousSampleCount = previousInfo.y;
 
 bool validHistory = previousSampleCount >= 0.5f;
 
 if(historyCoord.x < 0.0 || historyCoord.x >= _IntermediateScreenSize.x || historyCoord.y < 0.0 || historyCoord.y >= _IntermediateScreenSize.y)
 {
 validHistory = false;
 }
 
 float currentDepth = 1.;
 
 float linearPrevDepth = 1.;
 float linearCurrentDepth = currentDepth;
 
 if (abs(linearPrevDepth - linearCurrentDepth) > linearCurrentDepth * 0.2)
 {
 validHistory = false;
 }
 if(historySimilarity < 0.99999) {
 validHistory = false;
 }
 float validityFactor = 1.0;
 
 vec4 lightingMin = vec4(FLT_MAX, FLT_MAX, FLT_MAX, 1.0);
 vec4 lightingMax = vec4(0., 0., 0., 0.0);
 float cloudNeighborhood = 0.0f;
 for (int y = -1; y <= 1; ++y)
 {
 for (int x = -1; x <= 1; ++x)
 {
 vec4 cloudLigting = texelFetch(CurrentCloudLightingTexture, traceCoord + ivec2(x, y), 0);
 lightingMin = min(lightingMin, cloudLigting);
 lightingMax = max(lightingMax, cloudLigting);
 
 
 if(cloudLigting.w < 1.){
 cloudNeighborhood += 1.0;
 }
 }
 }
 
 previousResult = ClipCloudsToRegion(previousResult, lightingMin, lightingMax, validityFactor);
 int localIndex = (intermediateCoord.x & 1) + (intermediateCoord.y & 1) * 2;
 int currentIndex = ComputeCheckerBoardIndex(intermediateCoord / 2, uSubPixelIndex);
 if (localIndex == currentIndex){
 
 float accumulationFactor = 0.0;
 float sampleCount = 1.0;
 if (validHistory && cloudNeighborhood != 0.0f)
 {
 
 accumulationFactor = previousSampleCount >= 16.0 ? 0.94117647058 : (previousSampleCount / (previousSampleCount + 1.0));
 accumulationFactor *= _TemporalAccumulationFactor * validityFactor * historySimilarity;
 sampleCount = min(previousSampleCount + 1.0, 16.0);
 }
 
 previousResult = accumulationFactor * previousResult + (1.0 - accumulationFactor) * texelFetch(CurrentCloudLightingTexture, traceCoord, 0);
 previousSampleCount = sampleCount;
 
 
 previousCloudDepth = previousResult.w == 1.0 ? 1. : currentCloudDepth;
 }
 else
 {
 
 previousSampleCount *= validityFactor * historySimilarity;
 
 
 if (!validHistory)
 {
 
 NeighborhoodUpsampleData3x3 upsampleData;
 FillCloudReprojectionNeighborhoodData(traceCoord, localIndex, upsampleData);
 
 float rejectNeighborhood = 0.0f;
 int closestNeighbor = 4;
 OverrideMaskValues(currentDepth, upsampleData, rejectNeighborhood, closestNeighbor);
 
 previousSampleCount = 1.0f - rejectNeighborhood;
 if (rejectNeighborhood == 1.0f)
 {
 
 previousResult = vec4(0.0, 0.0, 0.0, 1.0);
 previousSampleCount = 0.0f;
 }
 else
 {
 
 previousSampleCount = 1.0f;
 previousResult = BilUpColor3x3(currentDepth, upsampleData);
 
 if (EvaluateRegionEmptiness(upsampleData) == 1.0)
 previousResult = vec4(0, 0, 0, 1);
 }
 previousCloudDepth = texelFetch(CurrentCloudDepthTexture, traceCoord + IndexToLocalOffsetCoords[closestNeighbor], 0).x;
 }
 }
 
 previousResult.w = saturate(previousResult.w);
 fragColor = previousResult;
 ReprojectionInfoOutput = vec4(previousCloudDepth,previousSampleCount,1.,1.);
}
void main() {
 vec4 color = vec4(1e20);
 mainImage( color, gl_FragCoord.xy );
 gl_FragColor = color;
}`
};

export const cloudUpscale = {
  uniforms: {
    ...skyCommonUniforms,
    uResolution: { value: null },
    iTime: { value: null },
    cameraPos: { value: null },
    cameraTarget: { value: null },
    cameraUp: { value: null },
    cameraFov: { value: null },
    cameraClip: { value: null },
    uTemporalFrameIndex: { value: null },
    uSubPixelIndex: { value: null },
    shouldUpscale: { value: null },

    _VolumetricCloudsTexture: { value: null },
    CloudInfoTexture: { value: null },
    SceneDepthTexture: { value: null }
  },
  vertexShader,
  fragmentShader: /* glsl */ `uniform vec2 uResolution;
uniform float iTime;
uniform vec3 cameraPos;
uniform vec3 cameraTarget;
uniform vec3 cameraUp;
uniform float cameraFov;
uniform bool shouldUpscale;
uniform sampler2D SceneDepthTexture;
layout(location = 1) out vec4 CloudsDepth;
#include <SkyUtities>
#include <AtmosphereCommon>
#include <BilateralUpsample>
#include <CloudUpsampleLib>
vec4 upscaleCloud(ivec3 finalCoord, out float cloudDepth){
 ivec2 halfResCoord = ivec2(finalCoord.xy) / 2;
 
 if (finalCoord.x >= int(uResolution.x) || finalCoord.y >= int(uResolution.y))
 return vec4(0.0, 0.0, 0.0, 1.0);
 
 float highDepth = 1.;
 
 int subRegionIndex = (finalCoord.x & 1) + (finalCoord.y & 1) * 2;
 
 NeighborhoodUpsampleData3x3 upsampleData;
 FillCloudUpscaleNeighborhoodData(halfResCoord, subRegionIndex, upsampleData);
 
 float rejectedNeighborhood = 0.0;
 int closestNeighbor = 4;
 OverrideMaskValues(highDepth, upsampleData, rejectedNeighborhood, closestNeighbor);
 
 vec4 currentClouds = BilUpColor3x3(highDepth, upsampleData);
 
 if (rejectedNeighborhood == 1.0f)
 currentClouds = vec4(0.0, 0.0, 0.0, 1.0);
 
 currentClouds.w = saturate(currentClouds.w);
 
 if (EvaluateRegionEmptiness(upsampleData) == 1.0)
 currentClouds = vec4(0, 0, 0, 1);
 cloudDepth = currentClouds.w != 1.0 ? EvaluateUpscaledCloudDepth(halfResCoord, upsampleData) : 1.;
 return currentClouds;
}
void mainImage( out vec4 fragColor, in vec3 fragCoord )
{
 float cloudDepth = 1.;
 if(shouldUpscale){
 vec4 cloud = upscaleCloud(ivec3(fragCoord),cloudDepth);
 fragColor = cloud;
 }else{
 fragColor = texelFetch(_VolumetricCloudsTexture, ivec2(fragCoord.xy), 0);
 cloudDepth = texelFetch(CloudInfoTexture, ivec2(fragCoord.xy), 0).x;
 }
 CloudsDepth = vec4(cloudDepth,0.,0.,1.);
}
void main() {
 vec3 cameraPosKm = cameraPos/1e3;
 viewPos += cameraPosKm;
 float viewPosHeight = getAbsoluteAltitude(viewPos);
 if(viewPosHeight < EarthBottomRadiusKm){
 
 viewPos.y = EarthBottomRadiusKm + 0.01;
 }
 vec4 color = vec4(1e20);
 mainImage( color, gl_FragCoord.xyz );
 gl_FragColor = color;
}`
};

export const clouds = {
  uniforms: {
    uResolution: { value: null },
    iTime: { value: null },
    cameraPos: { value: null },
    cameraTarget: { value: null },
    cameraUp: { value: null },
    cameraFov: { value: null },
    cameraClip: { value: null },
    uTemporalFrameIndex: { value: null },
    uSubPixelIndex: { value: null },
    shouldUpscale: { value: null },

    SceneDepthTexture: { value: null },
    _CloudDepthTexture: { value: null },
    _CloudLightingTexture: { value: null }
  },

  vertexShader,

  fragmentShader: /* glsl */ `uniform vec3 cameraPos;
uniform vec3 cameraTarget;
uniform vec3 cameraUp;
uniform float cameraFov;
uniform vec2 cameraClip;
uniform sampler2D SceneDepthTexture;
uniform sampler2D _CloudDepthTexture;
uniform sampler2D _CloudLightingTexture;
#include <SkyUtities>
#include <AtmosphereCommon>
// #include <prePassDeclaration>[SCENE_MRT_COUNT]
void mainImage( out vec4 fragColor, in vec3 fragCoord )
{
 float depth = texelFetch(SceneDepthTexture, ivec2(fragCoord.xy),0).x;
 vec4 cloudLighting = texelFetch(_CloudLightingTexture, ivec2(fragCoord.xy),0);
 float cloudDepth = texelFetch(_CloudDepthTexture, ivec2(fragCoord.xy),0).r;
 float altitude = getAbsoluteAltitude(viewPos);
 bool inspace = altitude > EarthTopRadiusKm;
 
 if(!inspace && (cloudDepth < depth || depth > 0.9999)){
 
 fragColor = cloudLighting;
 
 fragColor.a = 1. - cloudLighting.a;
 
 float altitudePercent = ( altitude - EarthBottomRadiusKm ) / ( EarthTopRadiusKm - EarthBottomRadiusKm ); 
 float visibility = 1.0 - smoothstep( 0.5, 1.0, altitudePercent );
 fragColor *= visibility;
 }else{
 fragColor = vec4(0.,0.,0.,0.);
 }
}
void main() {
 vec3 cameraPosKm = cameraPos/1e3;
 viewPos += cameraPosKm;
 float viewPosHeight = getAbsoluteAltitude(viewPos);
 if(viewPosHeight < EarthBottomRadiusKm){
 
 viewPos.y = EarthBottomRadiusKm + 0.01;
 }
 vec4 color = vec4(1e20);
 mainImage( color, gl_FragCoord.xyz );

 gl_FragColor = color;
//  #ifdef PREPASS
//  gl_FragData[0] = gl_FragColor;
//  #ifdef PREPASS_DEPTH
//  gl_FragData[PREPASS_DEPTH_INDEX].z = color.a;
//  #endif
//  #endif
}`
};

export const cloudShadowTexture = {
  uniforms: {
    // ...UniformsUtils.clone(cloudOptionUniforms),
    ...cloudOptionUniforms,
    ...skyCommonUniforms,
    iTime: { value: null },
    sunDirection: { value: null },
    sunColor: { value: null },
    SunOnGroundColor: { value: null },
    cameraPos: { value: null },
    cameraClip: { value: null },
    _ShadowResolution: { value: null },
    _CloudsShadowScale: { value: null },
    _CloudShadowSunOrigin: { value: null },
    _CloudShadowSunForward: { value: null },
    _CloudShadowSunRight: { value: null },
    _CloudShadowSunUp: { value: null },
    sunDirection: { value: null },
    useRightHandedSystem: { value: null },

    Worley128RGBA: { value: null },
    ErosionNoiseR: { value: null },
    CirrusRGB: { value: null },
    DensityRGB: { value: null }
  },
  vertexShader,

  fragmentShader: /*glsl*/ `precision highp float;
precision highp sampler3D;
varying vec2 vUV;
uniform float iTime;
uniform vec2 _ShadowResolution;
uniform vec2 _CloudsShadowScale;
uniform vec3 _CloudShadowSunOrigin;
uniform vec3 _CloudShadowSunForward;
uniform vec2 cameraClip;
uniform vec3 cameraPos;
uniform vec3 sunDirection;
uniform vec3 sunColor;
uniform vec3 SunOnGroundColor;
uniform vec3 mainLightDirection;
uniform float mainLightIntensity;
uniform int uTemporalFrameIndex;
uniform int uSubPixelIndex;
uniform sampler2D uDistantSkyLut;
uniform float useRightHandedSystem;
#include <SkyUtities>
#include <AtmosphereCommon>
#include <HeightFogCommon>
#include <CloudTraceLib>
void mainImage(out vec4 fragColor, in vec2 fragCoord) {
    _LightDirection = sunDirection;
    _LightColor = sunColor * 5.;

    vec2 uv = fragCoord.xy / (_ShadowResolution - 1.);
    uv = uv * 2. - 1.;
    vec3 _CloudShadowSunRight = normalize(cross(vec3(0.0, 1.0, 0.0), _CloudShadowSunForward));
    vec3 _CloudShadowSunUp = normalize(cross(_CloudShadowSunForward, _CloudShadowSunRight));

    vec3 rayOriginWS = _CloudShadowSunOrigin.xyz + (uv.x * _CloudShadowSunRight.xyz * useRightHandedSystem * _CloudsShadowScale.x + uv.y * _CloudShadowSunUp.xyz * _CloudsShadowScale.y);
    vec3 rayDirection = _CloudShadowSunForward.xyz;
//  rayDirection.y *= useRightHandedSystem;
    fragColor = RaymarchingForCloudShadow(rayOriginWS, rayDirection);
}
void main() {
    prepareVolumetricCloudUtities();
    vec4 color = vec4(1e20);
    
    _FadeInStart = max((_HighestCloudAltitude - uLowestCloudAltitude) * 0.2, cameraClip.x);
    vec2 windVector = 2.77778 * iTime * uWindSpeed.x * -uWindDirection;
    _WindVector += windVector;
    VerticalShapeWindOffset = -uWindSpeed.y * iTime * 0.277778f;
    VerticalErosionWindOffset = -uWindSpeed.z * iTime * 0.277778f;
    mainImage(color, gl_FragCoord.xy);
    gl_FragColor = color;
}`
};

export const cloudShadow = {
  uniforms: {
    invertedLightTransformMatrix: { value: new Matrix4() },
    sunPosition: { value: null },
    sunDirection: { value: null },
    sunRight: { value: null },
    sunUp: { value: null },
    shadowPlaneParam: { value: null },
    cloudAltitude: { value: null },
    scale: { value: null },
    cloudShadowSampler: { value: null },
    useRightHandedSystem: { value: null }
  },
  vertexShader: `
        precision highp float;


        varying vec2 vUV;
        varying vec3 vPositionW;

        uniform mat4 invertedLightTransformMatrix;
        uniform vec3 sunPosition;
        uniform vec3 sunDirection;
        uniform vec4 shadowPlaneParam;
        uniform float cloudAltitude;

        void main() {
          gl_Position = vec4( uv * 2.0 - 1.0, 1.0, 1.0 );
          vec4 worldPosition = invertedLightTransformMatrix * gl_Position;
          worldPosition /= worldPosition.w;
          // 移到 y = cloudAltitude 平面
          worldPosition.xyz += ( cloudAltitude - worldPosition.y ) / sunDirection.y * sunDirection;
          vUV = uv;
          vPositionW = worldPosition.xyz;
        }`,
  fragmentShader: /*glsl */ `
        const float PackUpscale = 256. / 255.;
        const float UnpackDownscale = 255. / 256.;
        const vec3 PackFactors = vec3( 256. * 256. * 256., 256. * 256., 256. );
        const vec4 UnpackFactors = UnpackDownscale / vec4( PackFactors, 1. );
        const float ShiftRight8 = 1. / 256.;
        vec4 packDepthToRGBA( const in float v ) {
            vec4 r = vec4( fract( v * PackFactors ), v );
            r.yzw -= r.xyz * ShiftRight8;
            return r * PackUpscale;
        }

        const float PI = 3.1415926535898;

        varying vec2 vUV;
        varying vec3 vPositionW;

        uniform vec3 sunPosition;
        uniform vec3 sunDirection;
        uniform vec3 sunRight;
        uniform vec3 sunUp;
        uniform vec4 shadowPlaneParam;
        uniform vec2 scale;
        uniform vec2 cameraClip;
        uniform sampler2D cloudShadowSampler;

        float bayerDither2(vec2 _P) {
          return mod(2.0 * _P.y + _P.x + 1.0, 4.0);
        }

        float bayerDither8(vec2 _P) {
          vec2 P1 = mod(_P, 2.0);	              // (P >> 0) & 1
          vec2 P2 = floor(0.5  * mod(_P, 4.0)); // (P >> 1) & 1
          vec2 P4 = floor(0.25 * mod(_P, 8.0)); // (P >> 2) & 1
          return 4.0 * (4.0 * bayerDither2(P1) + bayerDither2(P2)) + bayerDither2(P4);
        }

        float rand( vec2 co ) {
          return fract( sin( dot( co.xy, vec2( 12.9898, 78.233 ) ) ) * 43758.5453 );
        }

        void main() {
          float distanceToPlane = shadowPlaneParam.x * vPositionW.x + shadowPlaneParam.y * vPositionW.y + shadowPlaneParam.z * vPositionW.z + shadowPlaneParam.w;
          distanceToPlane /= dot( shadowPlaneParam.xyz, shadowPlaneParam.xyz );
          vec3 positionOnPlane = vPositionW - sunDirection * distanceToPlane;

          float upFactor, rightFactor;
          if ( sunUp.z * sunRight.x - sunRight.z * sunUp.x != 0.0 ) {
            upFactor = ( ( positionOnPlane.z - sunPosition.z ) * sunRight.x - ( positionOnPlane.x - sunPosition.x ) * sunRight.z ) / ( sunUp.z * sunRight.x - sunRight.z * sunUp.x );
            rightFactor = ( ( positionOnPlane.z - sunPosition.z ) * sunUp.x - ( positionOnPlane.x - sunPosition.x ) * sunUp.z ) / ( sunRight.z * sunUp.x - sunUp.z * sunRight.x );
          } else {
            upFactor = ( ( positionOnPlane.y - sunPosition.y ) * sunRight.x - ( positionOnPlane.x - sunPosition.x ) * sunRight.y ) / ( sunUp.y * sunRight.x - sunRight.y * sunUp.x );
            rightFactor = ( ( positionOnPlane.y - sunPosition.y ) * sunUp.x - ( positionOnPlane.x - sunPosition.x ) * sunUp.y ) / ( sunRight.y * sunUp.x - sunUp.y * sunRight.x );
          }
          rightFactor = rightFactor / scale.x + 0.5;
          upFactor = upFactor / scale.y + 0.5;
          float random = rand( vec2( floor( rightFactor ), floor( upFactor ) ) );
          float upRandom = rand( vec2( floor( rightFactor ), floor( rightFactor ) ) );
          float rightRandom = rand( vec2( floor( upFactor ), floor( upFactor ) ) );
          upFactor = mod( mod( upFactor, 1.0 ) + 1.0, 1.0 );
          rightFactor = mod( mod( rightFactor, 1.0 ) + 1.0, 1.0 );
          upFactor = ( upFactor - 0.5 ) * 0.7 + 0.5;
          rightFactor = ( rightFactor - 0.5 ) * 0.7 + 0.5;

          gl_FragColor = vec4( 1.0, 1.0, 1.0, 1.0 );
          gl_FragDepth = 1.0;

          float rotateRadian = ( random - 0.5 ) * 60.0 / 180.0 * PI;
          float cosRad = cos( rotateRadian ), sinRad = sin( rotateRadian );
          vec2 cloudShadowUV = vec2( rightFactor * cosRad - upFactor * sinRad, upFactor * cosRad + rightFactor * sinRad + upRandom );
          cloudShadowUV.x = mod( mod( cloudShadowUV.x, 1.0 ) + 1.0, 1.0 );
          cloudShadowUV.y = mod( mod( cloudShadowUV.y, 1.0 ) + 1.0, 1.0 );
          cloudShadowUV = vec2( 1.0 - rightFactor, upFactor );
          vec4 cloudShadowColor = texture2D( cloudShadowSampler, cloudShadowUV );

          vec4 debugColor = cloudShadowColor;
          float cloudAlpha = 1.0 - cloudShadowColor.g; //The alpha of the cloud on this pixel.

          float edgeWeakenLevel = 1.0;
          edgeWeakenLevel *= smoothstep( 0.9, 0.7, rightFactor ) * smoothstep( 0.1, 0.3, rightFactor );
          edgeWeakenLevel *= smoothstep( 0.9, 0.7, upFactor ) * smoothstep( 0.1, 0.3, upFactor);
          edgeWeakenLevel *= smoothstep( 1.0, 0.8, cloudShadowUV.x ) * smoothstep( 0.0, 0.2, cloudShadowUV.x );
          edgeWeakenLevel *= smoothstep( 1.0, 0.8, cloudShadowUV.y ) * smoothstep( 0.0, 0.2, cloudShadowUV.y );
          cloudAlpha *= edgeWeakenLevel;

          float cloudMaxAlpha = smoothstep( -0.12, -0.16, sunDirection.y ); // When approaching sunset, gradually reduce the maximum transparency of the cloud.
          bool pixelHaveCloud = cloudShadowColor.r > 0.0;
          bool isCloudAlpha = ( bayerDither8( floor( mod( gl_FragCoord.xy, 8.0 ) ) ) ) / 64.0 >= min( cloudAlpha, cloudMaxAlpha );
          if ( ( pixelHaveCloud || sunDirection.y > -0.12 ) && !isCloudAlpha ) {
            float fakeDepth = 0.0; // 最靠近光源
            gl_FragColor = packDepthToRGBA(fakeDepth);
            gl_FragDepth = fakeDepth;
          } else {
            discard;
          }
        }
      `
};

export const cloudReflection = {
  uniforms: {
    // ...UniformsUtils.clone(scatteringUniforms),
    // ...UniformsUtils.clone(cloudOptionUniforms),
    // ...UniformsUtils.clone(fogUniforms),

    ...fogUniforms,
    ...skyCommonUniforms,
    ...scatteringUniforms,
    ...cloudOptionUniforms,
    uResolution: { value: null },
    iTime: { value: null },
    cameraPos: { value: null },
    cameraTarget: { value: null },
    cameraFov: { value: null },
    cameraUp: { value: null },
    cameraClip: { value: null },
    mainLightDirection: { value: null },
    sunColor: { value: null },
    SunOnGroundColor: { value: null },
    mainLightIntensity: { value: null },
    aerialPerspectiveEnabled: { value: null },
    uTemporalFrameIndex: { value: null },
    uSubPixelIndex: { value: null },
    renderForReflection: { value: null },
    useRightHandedSystem: { value: null },

    tSampler: { value: null },
    msSampler: { value: null },
    Worley128RGBA: { value: null },
    ErosionNoiseR: { value: null },
    CirrusRGB: { value: null },
    DensityRGB: { value: null },
    uBlueNoise: { value: null },
    uDistantSkyLut: { value: null },
    volumetricFogLUT: { value: null }
  },

  vertexShader,
  fragmentShader: /* glsl */ cloudTrace.fragmentShader
};
