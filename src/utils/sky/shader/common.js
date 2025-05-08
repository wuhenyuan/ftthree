import { ShaderChunk } from 'three';
// console.log(ShaderChunk);
window.ShaderChunk = ShaderChunk;
ShaderChunk.SkyUtities = /* glsl */ `#ifndef SKY_UTITIES
#define SKY_UTITIES
#ifndef saturate
 #define saturate(x) clamp( x, 0.0, 1.0 )
#endif
const float PI_sky = 3.141592653589793;
// const float PI2 = PI_sky * 2.0;
#define FLT_EPSILON 1.192092896e-07 
#define FLT_MIN 1.175494351e-38 
#define FLT_MAX 3.402823466e+38 
float FastSign(float x){
 return saturate(x * FLT_MAX + 0.5) * 2.0 - 1.0;
}
vec2 FastSign(vec2 x){
 return saturate(x * FLT_MAX + 0.5) * 2.0 - 1.0;
}
vec3 FastSign(vec3 x){
 return saturate(x * FLT_MAX + 0.5) * 2.0 - 1.0;
}
vec4 FastSign(vec4 x){
 return saturate(x * FLT_MAX + 0.5) * 2.0 - 1.0;
}
float PositivePow(float base, int ipower){
 float power = float(ipower);
 return pow(max(abs(base), float(FLT_EPSILON)), power);
}
float PositivePow(float base, float power){
 return pow(max(abs(base), float(FLT_EPSILON)), power);
}
vec2 PositivePow(vec2 base, vec2 power){
 return pow(max(abs(base), vec2(FLT_EPSILON, FLT_EPSILON)), power);
}
vec3 PositivePow(vec3 base, vec3 power){
 return pow(max(abs(base), vec3(FLT_EPSILON, FLT_EPSILON, FLT_EPSILON)), power);
}
vec4 PositivePow(vec4 base, vec4 power){
 return pow(max(abs(base), vec4(FLT_EPSILON, FLT_EPSILON, FLT_EPSILON, FLT_EPSILON)), power);
}
float Luminance(vec3 linearRgb){
 return dot(linearRgb, vec3(0.2126729, 0.7151522, 0.0721750));
}
float Luminance(vec4 linearRgba){
 return Luminance(linearRgba.rgb);
}
int ComputeCheckerBoardIndex(ivec2 traceCoord, int subPixelIndex){
 int localOffset = (traceCoord.x & 1 + traceCoord.y & 1) & 1;
 int checkerBoardLocation = (subPixelIndex + localOffset) & 0x3;
 return checkerBoardLocation;
}
uvec2 HalfResolutionIndexToOffset(uint index){
 return uvec2(index & 0x1u, index / 2u);
}
ivec2 HalfResolutionIndexToOffset(int index){
 return ivec2(index & 0x1, index / 2);
}
float Max3(float a,float b,float c){
 return max(max(a,b),c);
}
float LinearDepthToDistance(float depth, float near, float far){
 return depth*(far-near) + near;
}
float DistanceToLinearDepth(float distance,float near, float far){
 return (distance - near)/(far-near);
}
uniform bool isEarth3D;
float getAbsoluteAltitude(vec3 pos){
 if (isEarth3D) {
 return length(pos);
 } else {
 return pos.y;
 }
}
#endif`;

ShaderChunk.AtmosphereCommon = /* glsl */ `
#define POSITIVE_INFINITY (float(0x7F800000))
#define NEGATIVE_INFINITY (float(0xFF800000))
#define METER_TO_CENTIMETER 100.0f
#define CENTIMETER_TO_METER (1.0f / METER_TO_CENTIMETER)
#define KILOMETER_TO_METER 1000.0f
#define METER_TO_KILOMETER (1.0f / KILOMETER_TO_METER)
#define KILOMETER_TO_CENTIMETER (KILOMETER_TO_METER * METER_TO_CENTIMETER)
#define CENTIMETER_TO_KILOMETER (1.0f / KILOMETER_TO_CENTIMETER)
#include <SkyUtities>
const float EarthBottomRadiusKm = 6360.0f;
const float EarthTopRadiusKm = 6420.0f;
uniform float gEarthRayleighScaleHeight;
uniform float gEarthMieScaleHeight;
const float _EarthRadius = EarthBottomRadiusKm * KILOMETER_TO_METER;
uniform float gRayleighScatteringScale;
const float RayleighScatteringScaleFactor = 0.0331;
const vec3 RayleighScatteringScale = vec3(0.005802f, 0.013558f, 0.033100f);
const float RayleighAbsorptionScale = 0.0;
const float MieScatteringScaleFactor = 1.0;
uniform float gMieScatteringScale;
const float MieAbsorptionScale = 1.0;
uniform float gMieAbsorptionScale;
uniform float gMieAnisotropy;
const vec3 OzoneAbsorptionScale = vec3(0.000650f, 0.001881f, 0.000085f);
const int numScatteringSteps = 32;
vec3 viewPos = vec3(0.0, EarthBottomRadiusKm, 0.0);
const vec2 tLUTRes = vec2(256.0, 64.0);
const vec2 msLUTRes = vec2(32.0, 32.0);
const vec2 distantLUTRes = vec2(32.0, 1.0);
const vec2 skyLUTRes = vec2(200.0, 200.0);
const vec3 groundAlbedo = vec3(0.3);
float getMiePhase(float cosTheta) {
 const float scale = 3.0/(8.0*PI_sky);
 float num = (1.0-gMieAnisotropy*gMieAnisotropy)*(1.0+cosTheta*cosTheta);
 float denom = (2.0+gMieAnisotropy*gMieAnisotropy)*pow((1.0 + gMieAnisotropy*gMieAnisotropy - 2.0*gMieAnisotropy*cosTheta), 1.5);
 return scale*num/denom;
}
float getRayleighPhase(float cosTheta) {
 const float k = 3.0/(16.0*PI_sky);
 return k*(1.0+cosTheta*cosTheta);
}
void getScatteringValues(vec3 pos,
 out vec3 rayleighScattering,
 out float mieScattering,
 out vec3 extinction) {
 float altitudeKM = getAbsoluteAltitude(pos)-EarthBottomRadiusKm;
 
 float rayleighDensity = exp( -altitudeKM / gEarthRayleighScaleHeight);
 float mieDensity = exp( -altitudeKM / gEarthMieScaleHeight);
 rayleighScattering = gRayleighScatteringScale/RayleighScatteringScaleFactor*RayleighScatteringScale*rayleighDensity;
 float rayleighAbsorption = RayleighAbsorptionScale*rayleighDensity;
 mieScattering = MieScatteringScaleFactor*gMieScatteringScale*mieDensity;
 float mieAbsorption = gMieAbsorptionScale*MieAbsorptionScale*mieDensity;
 vec3 ozoneAbsorption = OzoneAbsorptionScale*max(0.0, 1.0 - abs(altitudeKM-25.0)/15.0);
 extinction = rayleighScattering + rayleighAbsorption + mieScattering + mieAbsorption + ozoneAbsorption;
}
float safeacos(const float x) {
 return acos(clamp(x, -1.0, 1.0));
}
float rayIntersectSphere(vec3 ro, vec3 rd, float rad) {
 if(isEarth3D){
 float b = dot(ro, rd);
 float c = dot(ro, ro) - rad*rad;
 if (c > 0.0f && b > 0.0) return -1.0;
 float discr = b*b - c;
 if (discr < 0.0) return -1.0;
 
 if (discr > b*b) return (-b + sqrt(discr));
 return -b - sqrt(discr);
 }else{
 float deltaY = abs(rad - ro.y);
 if(rd.y < 0.0 && ro.y > rad){
 return (deltaY * deltaY) / dot(rd,vec3(0.,rad - ro.y,0.));
 }else if(rd.y > 0.0 && ro.y < rad){
 
 return (deltaY * deltaY) / dot(rd,vec3(0.,rad - ro.y,0.));
 }
 return -1.;
 }
}
vec2 rayIntersectSphere2D(
 vec3 start, 
 vec3 dir, 
 float radius 
) {
 if(isEarth3D){
 float a = dot(dir, dir);
 float b = 2.0 * dot(dir, start);
 float c = dot(start, start) - (radius * radius);
 float d = (b*b) - 4.0*a*c;
 if (d < 0.0) return vec2(1e5,-1e5);
 return vec2(
 (-b - sqrt(d))/(2.0*a),
 (-b + sqrt(d))/(2.0*a)
 );
 }else{
 if((dir.y < 0.0 && start.y > radius) || (dir.y > 0.0 && start.y < radius)){
 float deltaY1 = abs(radius - start.y);
 float deltaY2 = abs(-radius - start.y);
 float rayLength1 = (deltaY1 * deltaY1) / dot(dir,vec3(0.,radius - start.y,0.));
 float rayLength2 = (deltaY2 * deltaY2) / dot(dir,vec3(0.,-radius - start.y,0.));
 return vec2(rayLength1,rayLength2);
 }
 return vec2(0., 0.);
 }
}
vec3 getSphericalDir(float theta, float phi) {
 float cosPhi = cos(phi);
 float sinPhi = sin(phi);
 float cosTheta = cos(theta);
 float sinTheta = sin(theta);
 return vec3(sinPhi*sinTheta, cosPhi, sinPhi*cosTheta);
}
vec3 getValFromDistantSkyLUT(sampler2D tex, vec3 sunDir){
 vec3 up = vec3(0.,1.,0.);
 float sunCosZenithAngle = dot(sunDir, up);
 vec2 uv = vec2(clamp(0.5 + 0.5*sunCosZenithAngle, 0.0, 1.0), 0.5);
 return texture(tex, uv).rgb;
}
vec3 getValFromTLUT(sampler2D tex, vec3 pos, vec3 sunDir) {
 vec3 up = vec3(0.,1.,0.);
 float height = pos.y;
 if(isEarth3D){
 
 height = length(pos);
 up = pos / height;
 }
 float sunCosZenithAngle = dot(sunDir, up);
 vec2 uv = vec2(clamp(0.5 + 0.5*sunCosZenithAngle, 0.0, 1.0),
 max(0.0, min(1.0, (height - EarthBottomRadiusKm)/(EarthTopRadiusKm - EarthBottomRadiusKm))));
 return texture(tex, uv).rgb;
}
vec3 getValFromMultiScattLUT(sampler2D tex, vec3 pos, vec3 sunDir) {
 vec3 up = vec3(0.,1.,0.);
 float height = pos.y;
 if(isEarth3D){
 
 height = length(pos);
 up = pos / height;
 }
 float sunCosZenithAngle = dot(sunDir, up);
 vec2 uv = vec2(clamp(0.5 + 0.5*sunCosZenithAngle, 0.0, 1.0),
 max(0.0, min(1.0, (height - EarthBottomRadiusKm)/(EarthTopRadiusKm - EarthBottomRadiusKm))));
 return texture(tex, uv).rgb;
}
vec4 getValFromSkyViewLUT(sampler2D tex, vec3 pos, vec3 rayDir, vec3 sunDir) {
 vec3 up = vec3(0.,1.,0.);
 float height = pos.y;
 if(isEarth3D){
 
 height = length(pos);
 up = pos / height;
 }
 float horizonAngle = safeacos(sqrt(height * height - EarthBottomRadiusKm * EarthBottomRadiusKm) / height);
 float altitudeAngle = horizonAngle - acos(dot(rayDir, up)); 
 float azimuthAngle; 
 if (abs(altitudeAngle) > (0.5*PI_sky - .0001)) {
 
 azimuthAngle = 0.0;
 } else {
 vec3 right = cross(sunDir, up);
 vec3 forward = cross(up, right);
 vec3 projectedDir = normalize(rayDir - up*(dot(rayDir, up)));
 float sinTheta = dot(projectedDir, right);
 float cosTheta = dot(projectedDir, forward);
 azimuthAngle = atan(sinTheta, cosTheta) + PI_sky;
 }
 
 float v = 0.5 + 0.5*sign(altitudeAngle)*sqrt(abs(altitudeAngle)*2.0/PI_sky);
 vec2 uv = vec2(azimuthAngle / (2.0*PI_sky), v);
 return texture(tex, uv);
}
vec4 raymarchScattering(sampler2D TLUT, sampler2D MSLUT,
 vec3 pos,
 vec3 rayDir,
 vec3 sunDir,
 float tMax,
 float numSteps) {
 float cosTheta = dot(rayDir, sunDir);
 float miePhaseValue = getMiePhase(cosTheta);
 float rayleighPhaseValue = getRayleighPhase(-cosTheta);
 vec3 lum = vec3(0.0);
 vec3 transmittance = vec3(1.0);
 float t = 0.0;
 for (float i = 0.0; i < numSteps; i += 1.0) {
 float newT = ((i + 0.3)/numSteps)*tMax;
 float dt = newT - t;
 t = newT;
 vec3 newPos = pos + t*rayDir;
 vec3 rayleighScattering, extinction;
 float mieScattering;
 getScatteringValues(newPos, rayleighScattering, mieScattering, extinction);
 vec3 sampleTransmittance = exp(-dt*extinction);
 vec3 sunTransmittance = getValFromTLUT(TLUT, newPos, sunDir);
 vec3 psiMS = getValFromMultiScattLUT(MSLUT, newPos, sunDir);
 vec3 rayleighInScattering = rayleighScattering*(rayleighPhaseValue*sunTransmittance + psiMS);
 vec3 mieInScattering = mieScattering*(miePhaseValue*sunTransmittance + psiMS);
 vec3 inScattering = (rayleighInScattering + mieInScattering);
 
 vec3 scatteringIntegral = (inScattering - inScattering * sampleTransmittance) / extinction;
 lum += scatteringIntegral*transmittance;
 transmittance *= sampleTransmittance;
 }
 
 return vec4(lum,transmittance.r);
}
vec3 raymarchScatteringInside(sampler2D TLUT, sampler2D MSLUT,
 vec3 pos,
 vec3 rayDir,
 vec3 sunDir,
 float tMax,
 float numSteps, out vec3 transmittance) {
 float cosTheta = dot(rayDir, sunDir);
 float miePhaseValue = getMiePhase(cosTheta);
 float rayleighPhaseValue = getRayleighPhase(-cosTheta);
 transmittance = vec3(1.0);
 vec3 lum = vec3(0.0);
 float t = 0.0;
 for (float i = 0.0; i < numSteps; i += 1.0) {
 float newT = ((i + 0.3)/numSteps)*tMax;
 float dt = newT - t;
 t = newT;
 vec3 newPos = pos + t*rayDir;
 vec3 rayleighScattering, extinction;
 float mieScattering;
 getScatteringValues(newPos, rayleighScattering, mieScattering, extinction);
 vec3 sampleTransmittance = exp(-dt*extinction);
 vec3 sunTransmittance = getValFromTLUT(TLUT, newPos, sunDir);
 vec3 psiMS = getValFromMultiScattLUT(MSLUT, newPos, sunDir);
 vec3 rayleighInScattering = rayleighScattering*(rayleighPhaseValue*sunTransmittance + psiMS);
 vec3 mieInScattering = mieScattering*(miePhaseValue*sunTransmittance + psiMS);
 vec3 inScattering = (rayleighInScattering + mieInScattering);
 
 vec3 scatteringIntegral = (inScattering - inScattering * sampleTransmittance) / extinction;
 lum += scatteringIntegral*transmittance;
 transmittance *= sampleTransmittance;
 }
 return lum;
}
vec3 raymarchScatteringOutside(sampler2D TLUT, sampler2D MSLUT,
 vec3 viewPos,
 vec3 rayDir,
 vec3 sunDir,
 float numSteps, out vec3 transmittance) {
 
 transmittance = vec3(1.0);
 vec2 atmos_intercept = rayIntersectSphere2D(viewPos, rayDir, EarthTopRadiusKm);
 float terra_intercept = rayIntersectSphere(viewPos, rayDir, EarthBottomRadiusKm);
 
 
 float mindist, maxdist;
 if (atmos_intercept.x < atmos_intercept.y){
 
 
 
 mindist = atmos_intercept.x > 0.0 ? atmos_intercept.x : 0.0;
 maxdist = atmos_intercept.y > 0.0 ? atmos_intercept.y : 0.0;
 } else {
 
 return vec3(0.0);
 }
 
 if (getAbsoluteAltitude(viewPos) < EarthTopRadiusKm) mindist=0.0;
 
 
 if (terra_intercept > 0.0){ 
 maxdist = terra_intercept;
 }
 
 vec3 pos = viewPos + mindist * rayDir;
 float cosTheta = dot(rayDir, sunDir);
 float miePhaseValue = getMiePhase(cosTheta);
 float rayleighPhaseValue = getRayleighPhase(-cosTheta);
 vec3 lum = vec3(0.0);
 float t = 0.0;
 for (float i = 0.0; i < numSteps; i += 1.0) {
 float newT = ((i + 0.3)/numSteps)*(maxdist-mindist);
 float dt = newT - t;
 t = newT;
 vec3 newPos = pos + t*rayDir;
 vec3 rayleighScattering, extinction;
 float mieScattering;
 getScatteringValues(newPos, rayleighScattering, mieScattering, extinction);
 vec3 sampleTransmittance = exp(-dt*extinction);
 vec3 sunTransmittance = getValFromTLUT(TLUT, newPos, sunDir);
 vec3 psiMS = 0.0*getValFromMultiScattLUT(MSLUT, newPos, sunDir);
 vec3 rayleighInScattering = rayleighScattering*(rayleighPhaseValue*sunTransmittance + psiMS);
 vec3 mieInScattering = mieScattering*(miePhaseValue*sunTransmittance + psiMS);
 vec3 inScattering = (rayleighInScattering + mieInScattering);
 
 vec3 scatteringIntegral = (inScattering - inScattering * sampleTransmittance) / (extinction+0.0000001);
 lum += scatteringIntegral*transmittance;
 transmittance *= sampleTransmittance;
 }
 return lum;
}
vec3 jodieReinhardTonemap(vec3 c){
 
 float l = dot(c, vec3(0.2126, 0.7152, 0.0722));
 vec3 tc = c / (c + 1.0);
 return mix(c / (l + 1.0), tc, tc);
}
`;

// ShaderChunk.HeightFogCommon=`
// #ifndef PERMUTATION_SUPPORT_FOG_INSCATTERING_TEXTURE
//     #define PERMUTATION_SUPPORT_FOG_INSCATTERING_TEXTURE (FEATURE_LEVEL >= FEATURE_LEVEL_SM4)
// #endif

// #ifndef PERMUTATION_SUPPORT_FOG_DIRECTIONAL_LIGHT_INSCATTERING
//     #define PERMUTATION_SUPPORT_FOG_DIRECTIONAL_LIGHT_INSCATTERING 1
// #endif

// #ifndef PERMUTATION_SUPPORT_VOLUMETRIC_FOG
//     #define PERMUTATION_SUPPORT_VOLUMETRIC_FOG (FEATURE_LEVEL >= FEATURE_LEVEL_SM4)
// #endif

// #ifndef PERMUTATION_SUPPORT_FOG_SECOND_TERM
//     #define PERMUTATION_SUPPORT_FOG_SECOND_TERM 1
// #endif
// // #if INSTANCED_STEREO
// //     #if MATERIALBLENDING_ANY_TRANSLUCENT
// //     #define FogStructISR TranslucentBasePass.Shared.FogISR
// //     #else
// //     #define FogStructISR OpaqueBasePass.Shared.FogISR
// //     #endif
// // #endif
// // precision highp sampler3D;
// const float UE_FLT_EPSILON = 0.001f;
// const float UE_FLT_EPSILON2 = 0.01f;

// uniform float fogDensity;

// uniform vec4 ExponentialFogColorParameter; //包含颜色和最小雾的透明度
// uniform vec4 ExponentialFogParameters;
// uniform vec4 ExponentialFogParameters2;
// uniform vec4 ExponentialFogParameters3;
// uniform mat4 viewProjectionForFog;
// uniform float volumetricFogEnabled;
// // uniform vec3 fogColor;

// const float SkyAtmosphereHeightFogContribution = 1.;

// float Pow2(float X){
//     return X * X;
// }

// const vec3 SkyAtmosphereAmbientContributionColorScale = vec3(1.);

// // 大气影响雾的颜色
// vec3 ComputeInscatteringColor(vec3 CameraToReceiver, float CameraToReceiverLength){
//     // vec3 Inscattering = fogColor; //主要雾颜色
//     vec3 Inscattering = ExponentialFogColorParameter.rgb; //主要雾颜色

//     // 体积雾开启消光范围
//     if(ExponentialFogParameters3.z > 0.){
//         // Inscattering += SkyAtmosphereAmbientContributionColorScale.rgb * SkyAtmosphereHeightFogContribution * getValFromDistantSkyLUT(uDistantSkyLut, mainLightDirection).rgb * 5.;
//     }

//     // return Inscattering * mainLightIntensity / 5.;
//     return Inscattering;
// }

// // 优化后的Line Integral计算
// // float CalculateLineIntegralShared(float FogHeightFalloff, float RayDirectionY, float RayOriginTerms){
// //     float Falloff = max(-127.0f, FogHeightFalloff * RayDirectionY);
// //     float Log2 = log(2.0);

// //     float Log2Squared = log(2.0) * log(2.0);

// //     // 如果Falloff非常小，直接使用泰勒展开，否则使用指数衰减
// //     if (abs(Falloff) > 1e-6) {
// //         float LineIntegral = (1.0f - exp2(-Falloff)) / Falloff;
// //         return RayOriginTerms * LineIntegral;
// //     } else {
// //         float LineIntegralTaylor = Log2 - ( 0.5 * Log2Squared ) * Falloff;
// //         return RayOriginTerms * LineIntegralTaylor;
// //     }
// // }

// float CalculateLineIntegralShared(float FogHeightFalloff, float RayDirectionY, float RayOriginTerms){
//     float Falloff = max(-127.0f, FogHeightFalloff * RayDirectionY);
//     float LineIntegral = ( 1.0f - exp2(-Falloff) ) / Falloff;
//     float LineIntegralTaylor = log(2.0) - ( 0.5 * Pow2( log(2.0) ) ) * Falloff;
//     return RayOriginTerms * ( abs(Falloff) > UE_FLT_EPSILON2 ? LineIntegral : LineIntegralTaylor );
// }

// vec4 GetExponentialHeightFog(vec3 WorldPositionRelativeToCamera, float ExcludeDistance){
//     float MinFogOpacity = ExponentialFogColorParameter.w; // 最大不透明度
//     float MaxWorldObserverHeight = ExponentialFogParameters.z;// 最大观测高度

//     // 限制最大最大观测高度()
//     vec3 WorldObserverOrigin = vec3(-cameraPosition.x, min(cameraPosition.y, MaxWorldObserverHeight),cameraPosition.z);

//     // threejs中的vDepth ?
//     vec3 CameraToReceiver = WorldPositionRelativeToCamera;
//     CameraToReceiver.y += cameraPosition.y - WorldObserverOrigin.y;

//     // ?
//     float CameraToReceiverLengthSqr = dot(CameraToReceiver, CameraToReceiver);// 长度的平方
//     float CameraToReceiverLengthInv = inversesqrt(max(CameraToReceiverLengthSqr, 0.00000001));
//     float CameraToReceiverLength = CameraToReceiverLengthSqr * CameraToReceiverLengthInv;
//     // float CameraToReceiverLength = max(CameraToReceiverLengthSqr * CameraToReceiverLengthInv, abs(cameraPosition.y * 0.8));
//     vec3 CameraToReceiverNormalized = CameraToReceiver * CameraToReceiverLengthInv;

//     float RayOriginTerms = ExponentialFogParameters.x; //主要雾浓度
//     float RayOriginTermsSecond = ExponentialFogParameters2.x; //次要雾浓度
//     float RayLength = max(CameraToReceiverLength, abs(cameraPosition.y));;
//     // float RayLength = vFogDepth; // 使用自带深度
//     float RayDirectionY = CameraToReceiver.y;

//     const float MIN_FOG_THRESHOLD = 1e-6;  // 最小雾衰减阈值

//     // 确保排除距离不小于指定的最小值
//     ExcludeDistance = max(ExcludeDistance, ExponentialFogParameters.w);

//     //
//     if (ExcludeDistance > MIN_FOG_THRESHOLD) {
//         // 计算排除区间交点的时间比例
//         float ExcludeIntersectionTime = ExcludeDistance * CameraToReceiverLengthInv;

//         // 计算排除区间交点的 Y 坐标差值
//         float CameraToExclusionIntersectionY = ExcludeIntersectionTime * CameraToReceiver.y;

//         // 排除区间的 Y 坐标
//         float ExclusionIntersectionY = WorldObserverOrigin.y + CameraToExclusionIntersectionY;

//         // 排除区间到接收点的 Y 坐标差值
//         float ExclusionIntersectionToReceiverY = CameraToReceiver.y - CameraToExclusionIntersectionY;

//         // 更新射线的长度
//         RayLength = (1.0f - ExcludeIntersectionTime) * CameraToReceiverLength;

//         // 更新射线的 Y 方向分量
//         RayDirectionY = ExclusionIntersectionToReceiverY;

//         // 计算主要雾的衰减，指数形式
//         float Exponent = max(MIN_FOG_THRESHOLD, ExponentialFogParameters.y * 0.01 * (ExclusionIntersectionY-ExponentialFogParameters3.y));
//         RayOriginTerms = ExponentialFogParameters3.x * exp2(-Exponent);

//         // 计算次要雾的衰减，指数形式
//         float ExponentSecond = max(MIN_FOG_THRESHOLD, ExponentialFogParameters2.y * 0.01 * (ExclusionIntersectionY - ExponentialFogParameters2.w));
//         RayOriginTermsSecond = ExponentialFogParameters2.z * exp2(-ExponentSecond);
//     }

//     // 主要雾高度衰减
//     float ExponentialHeightLineIntegralShared = CalculateLineIntegralShared(ExponentialFogParameters.y * 0.005, RayDirectionY, RayOriginTerms);

//     //次要雾高度衰减
//     // #if PERMUTATION_SUPPORT_FOG_SECOND_TERM
//         ExponentialHeightLineIntegralShared+= CalculateLineIntegralShared(ExponentialFogParameters2.y * 0.005, RayDirectionY, RayOriginTermsSecond);
//     // #endif

//     // 整合两个雾的高度衰减
//     float ExponentialHeightLineIntegral = ExponentialHeightLineIntegralShared * RayLength;

//     // 受大气颜色影响
//     vec3 InscatteringColor = ComputeInscatteringColor(CameraToReceiver, CameraToReceiverLength);
//     vec3 DirectionalInscattering = vec3(0.);

//     // 散射起始距离
//     // if (InscatteringLightDirection.w >= 0.){
//     //     const float UniformPhaseFunction = 1.0f / (4.0f*PI_sky);
//     //     vec3 localDirectionalInscatteringColor;
//     //     vec3 localDirectionalLightInscattering;

//     //     if(ExponentialFogParameters3.z > 0.){

//     //         localDirectionalInscatteringColor = DirectionalInscatteringColor.xyz + SkyAtmosphereHeightFogContribution * SunOnGroundColor.rgb * UniformPhaseFunction;
//     //     }else{
//     //         localDirectionalInscatteringColor = DirectionalInscatteringColor.xyz;
//     //     }
//     //     localDirectionalLightInscattering = localDirectionalInscatteringColor * pow(saturate(dot(CameraToReceiverNormalized, mainLightDirection.xyz)), DirectionalInscatteringColor.w);

//     //     float DirectionalInscatteringStartDistance = InscatteringLightDirection.w;
//     //     float DirExponentialHeightLineIntegral = ExponentialHeightLineIntegralShared * max(RayLength - DirectionalInscatteringStartDistance, 0.0f);

//     //     float DirectionalInscatteringFogFactor = saturate(exp2(-DirExponentialHeightLineIntegral));

//     //     DirectionalInscattering = localDirectionalLightInscattering * (1. - DirectionalInscatteringFogFactor);
//     // }

//     float ExpFogFactor = max(saturate(exp2(-ExponentialHeightLineIntegral*0.001)), MinFogOpacity);

//     if (ExponentialFogParameters3.w > 0. && CameraToReceiverLength > ExponentialFogParameters3.w){
//         ExpFogFactor = 1.;
//         DirectionalInscattering = vec3(0.);
//     }
//     vec3 FogColor = (InscatteringColor) * (1. - ExpFogFactor) + DirectionalInscattering;

//     return vec4(max(FogColor, vec3(0.)), ExpFogFactor);
//     // return 1.0-ExpFogFactor;
// }

// vec4 combineVolumetricFog( vec4 globalFog, vec3 volumnUV ) {
//     vec4 volumetricFogLookup = vec4( 0.0, 0.0, 0.0, 1.0 ); //
//     if ( volumetricFogEnabled == 1.0 ) {
//         // volumetricFogLookup = texture( volumetricFogLUT, volumnUV );
//     }
//     return vec4( globalFog.rgb + volumetricFogLookup.rgb, globalFog.a * volumetricFogLookup.a );
// }

// vec4 calculateHeightFogWithCoord(vec3 WorldPositionRelativeToCamera, vec3 uvDepth ){
//     float ExcludeDistance = 0.;
//     vec3 targetPosition = cameraPosition + WorldPositionRelativeToCamera;

//     // 高度
//     // targetPosition.y = getAbsoluteAltitude(targetPosition + vec3(0, _EarthRadius, 0)) - _EarthRadius;

//     WorldPositionRelativeToCamera = targetPosition - cameraPosition;

//     // 计算高度线性雾和不透明度
//     vec4 HeightFogInscatteringAndOpacity = GetExponentialHeightFog(WorldPositionRelativeToCamera, ExcludeDistance);

//     return HeightFogInscatteringAndOpacity;

//     // float zSlice = log2( uvDepth.z * gridZParams.x + gridZParams.y ) * gridZParams.z;
//     // // 合并高度线性雾和体积雾
//     // vec4 FogInscatteringAndOpacity = combineVolumetricFog( HeightFogInscatteringAndOpacity, vec3( uvDepth.xy, min( 1.0, zSlice / float( lutDepth ) ) ) );
//     // return FogInscatteringAndOpacity;
// }

// vec4 calculateHeightFog( vec3 WorldPositionRelativeToCamera ) {
//     vec3 position = WorldPositionRelativeToCamera + cameraPosition;
//     vec4 position_clip = viewProjectionForFog * vec4( position, 1.0 );
//     vec2 uv = position_clip.xy / position_clip.w * 0.5 + vec2( 0.5 );
//     return calculateHeightFogWithCoord( WorldPositionRelativeToCamera, vec3( uv, position_clip.z ) );
// }

// `

ShaderChunk.HeightFogCommon = /* glsl */ `
#ifndef PERMUTATION_SUPPORT_FOG_INSCATTERING_TEXTURE
#define PERMUTATION_SUPPORT_FOG_INSCATTERING_TEXTURE (FEATURE_LEVEL >= FEATURE_LEVEL_SM4)
#endif
#ifndef PERMUTATION_SUPPORT_FOG_DIRECTIONAL_LIGHT_INSCATTERING
#define PERMUTATION_SUPPORT_FOG_DIRECTIONAL_LIGHT_INSCATTERING 1
#endif
#ifndef PERMUTATION_SUPPORT_VOLUMETRIC_FOG
#define PERMUTATION_SUPPORT_VOLUMETRIC_FOG (FEATURE_LEVEL >= FEATURE_LEVEL_SM4)
#endif
#ifndef PERMUTATION_SUPPORT_FOG_START_DISTANCE
#define PERMUTATION_SUPPORT_FOG_START_DISTANCE 1
#endif
#ifndef PERMUTATION_SUPPORT_FOG_SECOND_TERM
#define PERMUTATION_SUPPORT_FOG_SECOND_TERM 1
#endif
#ifdef INSTANCED_STEREO
 #ifdef MATERIALBLENDING_ANY_TRANSLUCENT
 #define FogStructISR TranslucentBasePass.Shared.FogISR
 #else
 #define FogStructISR OpaqueBasePass.Shared.FogISR
 #endif
#endif
precision highp sampler3D;
const float UE_FLT_EPSILON = 0.001f;
const float UE_FLT_EPSILON2 = 0.01f;
uniform vec4 ExponentialFogParameters;
uniform vec4 ExponentialFogParameters2;
uniform vec4 ExponentialFogParameters3;
uniform vec4 ExponentialFogColorParameter;
uniform vec4 InscatteringLightDirection;
uniform vec4 DirectionalInscatteringColor;
uniform vec3 fogColor;
uniform sampler3D volumetricFogLUT;
uniform vec3 gridZParams;
uniform float lutDepth;
uniform mat4 viewProjectionForFog;
uniform float volumetricFogEnabled;
#include <SkyUtities>
const float SkyAtmosphereHeightFogContribution = 1.;
float Pow2(float X){
 return X * X;
}
const vec3 SkyAtmosphereAmbientContributionColorScale = vec3(1.);
vec3 ComputeInscatteringColor(vec3 CameraToReceiver, float CameraToReceiverLength)
{
//vec3 Inscattering = ExponentialFogColorParameter.xyz;
// vec3 Inscattering;
  // Inscattering = vec3(1.0, 1., 0.);
   vec3 Inscattering = fogColor; //主要雾颜色
 if(ExponentialFogParameters3.z > 0.){
 
 Inscattering += SkyAtmosphereAmbientContributionColorScale.rgb * SkyAtmosphereHeightFogContribution * getValFromDistantSkyLUT(uDistantSkyLut, mainLightDirection).rgb * 5.;
 }
 
 return Inscattering * mainLightIntensity / 5.;
}
float CalculateLineIntegralShared(float FogHeightFalloff, float RayDirectionY, float RayOriginTerms) 
{
 float Falloff = max(-127.0f, FogHeightFalloff * RayDirectionY); 
 float LineIntegral = ( 1.0f - exp2(-Falloff) ) / Falloff;
 float LineIntegralTaylor = log(2.0) - ( 0.5 * Pow2( log(2.0) ) ) * Falloff; 
 return RayOriginTerms * ( abs(Falloff) > UE_FLT_EPSILON2 ? LineIntegral : LineIntegralTaylor );
}
vec4 GetExponentialHeightFog(vec3 WorldPositionRelativeToCamera, float ExcludeDistance)
{
 float MinFogOpacity = ExponentialFogColorParameter.w;
 float MaxWorldObserverHeight = ExponentialFogParameters.z;
 vec3 WorldObserverOrigin = vec3(cameraPos.x, min(cameraPos.y, MaxWorldObserverHeight),cameraPos.z); 
 vec3 CameraToReceiver = WorldPositionRelativeToCamera;
 CameraToReceiver.y += cameraPos.y - WorldObserverOrigin.y; 
 float CameraToReceiverLengthSqr = dot(CameraToReceiver, CameraToReceiver);
 float CameraToReceiverLengthInv = inversesqrt(max(CameraToReceiverLengthSqr, 0.00000001f));
 float CameraToReceiverLength = CameraToReceiverLengthSqr * CameraToReceiverLengthInv;
 vec3 CameraToReceiverNormalized = CameraToReceiver * CameraToReceiverLengthInv;
 float RayOriginTerms = ExponentialFogParameters.x;
 float RayOriginTermsSecond = ExponentialFogParameters2.x;
 float RayLength = CameraToReceiverLength;
 float RayDirectionY = CameraToReceiver.y;
 
#ifdef PERMUTATION_SUPPORT_FOG_START_DISTANCE
 ExcludeDistance = max(ExcludeDistance, ExponentialFogParameters.w);
 if (ExcludeDistance > 0.)
 {
 float ExcludeIntersectionTime = ExcludeDistance * CameraToReceiverLengthInv;
 float CameraToExclusionIntersectionY = ExcludeIntersectionTime * CameraToReceiver.y;
 float ExclusionIntersectionY = WorldObserverOrigin.y + CameraToExclusionIntersectionY;
 float ExclusionIntersectionToReceiverY = CameraToReceiver.y - CameraToExclusionIntersectionY;
 
 RayLength = (1.0f - ExcludeIntersectionTime) * CameraToReceiverLength;
 RayDirectionY = ExclusionIntersectionToReceiverY;
 float Exponent = max(-127.0f, ExponentialFogParameters.y * (ExclusionIntersectionY - ExponentialFogParameters3.y));
 RayOriginTerms = ExponentialFogParameters3.x * exp2(-Exponent);
 float ExponentSecond = max(-127.0f, ExponentialFogParameters2.y * (ExclusionIntersectionY - ExponentialFogParameters2.w));
 RayOriginTermsSecond = ExponentialFogParameters2.z * exp2(-ExponentSecond);
 }
#endif
 
 float ExponentialHeightLineIntegralShared = CalculateLineIntegralShared(ExponentialFogParameters.y, RayDirectionY, RayOriginTerms);
#ifdef PERMUTATION_SUPPORT_FOG_SECOND_TERM
 ExponentialHeightLineIntegralShared+= CalculateLineIntegralShared(ExponentialFogParameters2.y, RayDirectionY, RayOriginTermsSecond);
#endif
 float ExponentialHeightLineIntegral = ExponentialHeightLineIntegralShared * RayLength;
 vec3 InscatteringColor = ComputeInscatteringColor(CameraToReceiver, CameraToReceiverLength);
 vec3 DirectionalInscattering = vec3(0.);
 
//  if (InscatteringLightDirection.w >= 0.)
//  {
//  const float UniformPhaseFunction = 1.0f / (4.0f*PI_sky);
//  vec3 localDirectionalInscatteringColor;
//  vec3 localDirectionalLightInscattering;
 
//  if(ExponentialFogParameters3.z > 0.){
 
//  localDirectionalInscatteringColor = DirectionalInscatteringColor.xyz + SkyAtmosphereHeightFogContribution * SunOnGroundColor.rgb * UniformPhaseFunction;
//  }else{
//  localDirectionalInscatteringColor = DirectionalInscatteringColor.xyz;
//  }
//  localDirectionalLightInscattering = localDirectionalInscatteringColor * pow(saturate(dot(CameraToReceiverNormalized, mainLightDirection.xyz)), DirectionalInscatteringColor.w);
 
//  float DirectionalInscatteringStartDistance = InscatteringLightDirection.w;
//  float DirExponentialHeightLineIntegral = ExponentialHeightLineIntegralShared * max(RayLength - DirectionalInscatteringStartDistance, 0.0f);
 
//  float DirectionalInscatteringFogFactor = saturate(exp2(-DirExponentialHeightLineIntegral));
 
//  DirectionalInscattering = localDirectionalLightInscattering * (1. - DirectionalInscatteringFogFactor);
//  }
 
 float ExpFogFactor = max(saturate(exp2(-ExponentialHeightLineIntegral)), MinFogOpacity);
 if (ExponentialFogParameters3.w > 0. && CameraToReceiverLength > ExponentialFogParameters3.w)
 {
 ExpFogFactor = 1.;
 DirectionalInscattering = vec3(0.);
 }
 vec3 FogColor = (InscatteringColor) * (1. - ExpFogFactor) + DirectionalInscattering * 0.01;
 return vec4(max(FogColor, vec3(0.)), ExpFogFactor);
}
vec4 combineVolumetricFog( vec4 globalFog, vec3 volumnUV ) {
 vec4 volumetricFogLookup = vec4( 0.0, 0.0, 0.0, 1.0 );
 if ( volumetricFogEnabled == 1.0 ) {
    // volumetricFogLookup = texture( volumetricFogLUT, volumnUV );
 }
 return vec4( globalFog.rgb + volumetricFogLookup.rgb, globalFog.a * volumetricFogLookup.a );
}
vec4 calculateHeightFogWithCoord(vec3 WorldPositionRelativeToCamera, vec3 uvDepth )
{
 float ExcludeDistance = 0.;
 vec3 targetPosition = cameraPos + WorldPositionRelativeToCamera;
 
 targetPosition.y = getAbsoluteAltitude(targetPosition + vec3(0, _EarthRadius, 0)) - _EarthRadius;
 WorldPositionRelativeToCamera = targetPosition - cameraPos;
 vec4 HeightFogInscatteringAndOpacity = GetExponentialHeightFog(WorldPositionRelativeToCamera, ExcludeDistance);
 float zSlice = log2( uvDepth.z * gridZParams.x + gridZParams.y ) * gridZParams.z;
 vec4 FogInscatteringAndOpacity = combineVolumetricFog( HeightFogInscatteringAndOpacity, vec3( uvDepth.xy, min( 1.0, zSlice / float( lutDepth ) ) ) );
 return FogInscatteringAndOpacity;
}
vec4 CalculateHeightFog( vec3 WorldPositionRelativeToCamera ) {
 vec3 position = WorldPositionRelativeToCamera + cameraPos;
 vec4 position_clip = viewProjectionForFog * vec4( position, 1.0 );
 vec2 uv = position_clip.xy / position_clip.w * 0.5 + vec2( 0.5 );
 return calculateHeightFogWithCoord( WorldPositionRelativeToCamera, vec3( uv, position_clip.z ) );
}`;

ShaderChunk.CloudTraceLib = /* glsl */ `#include <SkyUtities>
vec3 _LightDirection,_LightColor;
float _LightIntensity;
bool gAerialPerspectiveEnabled;
const float cEarthRadiusSqr=_EarthRadius*_EarthRadius,multiScattering=.5,_MultiScattering=1.f-multiScattering*.95f;
uniform float uLowestCloudAltitude,uCloudThickness;
float _HighestCloudAltitude,_MiddleCloudAltitude,_HighestCloudRadius,_MiddleCloudRadius,_LowestCloudRadius;
vec2 _CloudRangeSquared;
uniform int uPrimaryStepsCount;
int PrimaryStepsCount=64;
uniform int uLightStepsCount;
int LightStepsCount=8;
vec4 _CloudMapTiling=vec4(1,1,0,0);
float _NormalizationFactor;
uniform vec3 uWindSpeed;
uniform vec2 uWindDirection;
vec2 _WindVector=vec2(0);
float VerticalShapeWindOffset,VerticalErosionWindOffset;
const float CloudMoveSpeed=.5,ShapeChangingSpeed=1.,ErosionChangingSpeed=.25,altitudeDistortion=.5;
float _AltitudeDistortion=altitudeDistortion*.25f;
uniform float uShapeFactor,uShapeScale,uErosionFactor,uErosionScale;
const float cMicroErosionFactor=.65f,cMicroErosionScale=3e2f;
uniform vec3 uShapeOffset;
vec2 _ShapeNoiseOffset;
float _VerticalShapeNoiseOffset,absoluteCloudHighest,_MaxCloudDistance;
const float cErosionOcclusion=.1,cErosionFactorCompensation=.75f;
uniform float densityMultiplier;
float _DensityMultiplier;
const float cAltitudeRange=2e3f;
float MaxMarchingDistance;
uniform vec4 scatteringTint;
vec4 _ScatteringTint;
const float cPowderEffectIntensity=.8;
float _FadeInStart,_FadeInDistance;
const float cImprovedTransmittanceBlend=0.,cShadowIntensity=1.;
uniform vec3 CirrusCoverageData;

#define NUM_MULTI_SCATTERING_OCTAVES 2
#define CLOUD_DETAIL_MIP_OFFSET 0.0
#define CLOUD_LUT_MIP_OFFSET 1.0
#define CLOUD_DENSITY_TRESHOLD 0.001f
#define EMPTY_STEPS_BEFORE_LARGE_STEPS 8
#define FORWARD_ECCENTRICITY 0.7
#define BACKWARD_ECCENTRICITY 0.7
#define MIN_EROSION_DISTANCE 3000.0
#define MAX_EROSION_DISTANCE 100000.0
#define NOISE_TEXTURE_NORMALIZATION_FACTOR 100000.0f
#define MAX_CLOUD_DISTANCE_INSIDE 100000.0f
#define MAX_CLOUD_DISTANCE_MIDDLE 800000.0f
#define MAX_CLOUD_DISTANCE_OUTSIDE 800000.0f
#define LIGHT_STEP_MAXIMAL_SIZE 1000.0f
#define CIRRUS_HEIGHT_LAYER 0.95
uniform sampler3D Worley128RGBA,ErosionNoiseR;
uniform sampler2D CirrusRGB,DensityRGB,msSampler,tSampler;
uniform vec3 lightningPositions[4];
uniform float lightningStrengths[4],lightningRanges[4];
struct CloudProperties{float density;
float ambientOcclusion;
float height;
float sigmaT;
};
const vec2 heightDistribution=vec2(0,12./31.);
const vec3 densityErosionAOData[32]=vec3[](vec3(.0784,.9137,.9686),vec3(.6941,.8471,.9882),vec3(.9569,.851,.9137),vec3(.9961,.8784,.8039),vec3(.9961,.9294,.7686),vec3(.9922,.9725,.7843),vec3(.9922,.9922,.8),vec3(.9843,1,.8431),vec3(.851,1,.9843),vec3(.3333,.9647,.9686),vec3(.0549,.9725,.9804),vec3(.0196,.9961,.9608),vec3(0,1,.9922),vec3(0,1,1),vec3(0,1,1),vec3(0,1,1),vec3(0,1,1),vec3(0,1,1),vec3(0,1,1),vec3(0,1,1),vec3(0,1,1),vec3(0,1,1),vec3(0,1,1),vec3(0,1,1),vec3(0,1,1),vec3(0,1,1),vec3(0,1,1),vec3(0,1,1),vec3(0,1,1),vec3(0,1,1),vec3(0,1,1),vec3(0,1,1));
int RaySphereIntersection(vec3 e,vec3 v,float s,out vec2 f){
vec3 _=e+vec3(0,_EarthRadius,0);
float t=dot(v,v),y=2.*dot(v,_),n=dot(_,_)-s*s,u=y*y-4.*t*n;
f=vec2(0);
int i=0;
if(u>=0.){float C=sqrt(u),g=-.5*(y+FastSign(y)*C);
f=vec2(n/g,g/t);
i=2;
if(f.x<0.)i--,f.x=f.y;
if(f.y<0.)i--;
}return i;
}
int RaySphereIntersection2(vec3 e, vec3 v, float s, out vec2 f) {
    vec3 _ = e+vec3(0, _EarthRadius, 0);
    float t = dot(v, v), y = 2.*dot(v, _), n = dot(_, _)-s*s, u = y*y-4.*t*n;
    f = vec2(0);
    int i = 0;
    if(u >= 0.) {
        float C = sqrt(u), g = -.5*(y+FastSign(y)*C);
        f = vec2(n/g, g/t);
        i = 2;
        if(f.y<0.)i--, f.y = f.x;
        if(f.x<0.)i--;
    }
    return i;
}
bool RaySphereIntersection(vec3 e, vec3 v, float s) {
    vec3 f = e+vec3(0, _EarthRadius, 0);
    float t = dot(v, v), _ = 2.*dot(v, f), n = dot(f, f)-s*s, y = _*_-4.*t*n;
    bool i = false;
    if(y >= 0.) {
        float C = sqrt(y), g = -.5*(_+FastSign(_)*C);
        vec2 d = vec2(n/g, g/t);
        i = d.x>0.||d.y>0.;
    }
    return i;
}
bool IntersectPlane(vec3 e,vec3 v,vec3 s,vec3 f,out float i){vec3 t=e+vec3(0,_EarthRadius,0);
float _=dot(f,v);
bool C=false;
i=-1.f;
if(abs(_)>1e-6){vec3 n=s-t;
i=dot(n,f)/_;
C=i>=0.;
}return C;
}struct EnvironmentLighting{vec3 sunDirection;
vec3 sunColor0;
vec3 sunColor1;
vec3 ambientTermTop;
vec3 ambientTermBottom;
float cosAngle;
vec2 phaseFunction;
};
float ComputeCosineOfHorizonAngle(float e){float t=_EarthRadius,v=t/e;
return-sqrt(saturate(1.-v*v));
}void EvaluateSunColorAttenuation(vec3 e,vec3 v,inout vec3 f){vec3 _=viewPos+e/1e3,t=getValFromTLUT(tSampler,_,v);
f*=t;
}
struct CloudRayInfo{float depthValue;
vec3 originWS;
vec3 direction;
float maxRayLength;
float insideClouds;
float toEarthCenter;
float jitterOffset;
EnvironmentLighting envLighting;
};
float HenyeyGreenstein(float e,float f){float t=f*f;
return 1./(4.*PI_sky)*(1.-t)/PositivePow(1.+t-2.*f*e,1.5);
}EnvironmentLighting EvaluateEnvironmentLighting(CloudRayInfo v,vec3 e,vec3 f){EnvironmentLighting _;
_.sunDirection=_LightDirection.xyz;
_.sunColor0=_LightColor.xyz*_LightIntensity;
_.sunColor1=_.sunColor0;
vec3 t=getValFromDistantSkyLUT(uDistantSkyLut,_LightDirection);
_.ambientTermTop=t*_LightIntensity;
_.ambientTermBottom=_.ambientTermTop*.5;
EvaluateSunColorAttenuation(e,_.sunDirection,_.sunColor0);
EvaluateSunColorAttenuation(f,_.sunDirection,_.sunColor1);
_.cosAngle=dot(v.direction,_.sunDirection);
float C=HenyeyGreenstein(_.cosAngle,FORWARD_ECCENTRICITY*PositivePow(_MultiScattering,0)),i=HenyeyGreenstein(_.cosAngle,-BACKWARD_ECCENTRICITY*PositivePow(_MultiScattering,0));
_.phaseFunction[0]=C+i;

#if NUM_MULTI_SCATTERING_OCTAVES>=2
C=HenyeyGreenstein(_.cosAngle,FORWARD_ECCENTRICITY*PositivePow(_MultiScattering,1));
i=HenyeyGreenstein(_.cosAngle,-BACKWARD_ECCENTRICITY*PositivePow(_MultiScattering,1));
_.phaseFunction[1]=C+i;

#endif

#if NUM_MULTI_SCATTERING_OCTAVES>=3
C=HenyeyGreenstein(_.cosAngle,FORWARD_ECCENTRICITY*PositivePow(_MultiScattering,2));
i=HenyeyGreenstein(_.cosAngle,-BACKWARD_ECCENTRICITY*PositivePow(_MultiScattering,2));
_.phaseFunction[2]=C+i;

#endif
return _;
}vec3 EvaluateSunColor(EnvironmentLighting v,float f){return mix(v.sunColor0,v.sunColor1,f);
}float DensityRemap(float v,float e,float _,float s,float f){return(v-e)/(_-e)*(f-s)+s;
}float PowderEffect(float e,float v,float f){float _=1.-exp(-e*4.);
_=saturate(_*2.);
return mix(1.,mix(1.,_,smoothstep(.5,-.5,v)),f);
}struct RayRange{float start;
float distance;
bool intersectEarth;
bool intersectCirrus;
float cirrusDistance;
};
bool GetCloudVolumeIntersection(vec3 v,vec3 f,float _,float e,out RayRange i){i.start=0.;
i.distance=0.;
i.cirrusDistance=0.;
i.intersectCirrus=false;
vec2 s,t,n;
int C=RaySphereIntersection(v,f,uLowestCloudAltitude+_EarthRadius+uCloudThickness*heightDistribution[0],s),y=RaySphereIntersection(v,f,uLowestCloudAltitude+_EarthRadius+uCloudThickness*heightDistribution[1],t),m=RaySphereIntersection(v,f,uLowestCloudAltitude+_EarthRadius+uCloudThickness*1.5,n);
bool d=RaySphereIntersection(v,f,_<-1.5?e:_EarthRadius);
i.intersectEarth=d;
i.intersectCirrus=m>0;
bool x=C>0||y>0;
if(_<-.5){i.start=s.x;
i.distance=t.x-s.x;
if(i.intersectCirrus)i.cirrusDistance=n.x-s.x;
}else if(_==0.){i.start=0.;
if(d)i.distance=s.x;
else if(C==0){i.distance=t.x;
if(i.intersectCirrus)i.cirrusDistance=n.x;
}else{i.distance=s.x;
if(i.intersectCirrus)i.cirrusDistance=n.x;
}}else{i.start=t.x;
if(d)i.distance=s.x-t.x;
else if(C==0)i.distance=t.y-t.x;
else i.distance=s.x-t.x;
}if(_==0.&&!d||_<-.5&&d)i.distance=clamp(0.,i.distance,MaxMarchingDistance);
return x;
}struct CloudCoverageData{float coverage;
float rainClouds;
float cloudType;
float maxCloudHeight;
};
bool PointInsideCloudVolume(vec3 v){float e=dot(v,v);
return e<=_CloudRangeSquared.y&&e>=_CloudRangeSquared.x;
}float ComputeNormalizedCloudHeight(vec3 v){return(getAbsoluteAltitude(v)-uLowestCloudAltitude-_EarthRadius)/(_HighestCloudAltitude+_EarthRadius-uLowestCloudAltitude-_EarthRadius);
}vec3 AnimateCloudMapPosition(vec3 e){return e+vec3(_WindVector.x,0,_WindVector.y)*CloudMoveSpeed;
}vec3 AnimateShapeNoisePosition(vec3 f){f.y+=f.x/3.f+f.z/7.f;
return f+vec3(_WindVector.x,0,_WindVector.y)*ShapeChangingSpeed+vec3(0,VerticalShapeWindOffset,0);
}vec3 AnimateErosionNoisePosition(vec3 e){return e+vec3(_WindVector.x,0,_WindVector.y)*ErosionChangingSpeed+vec3(0,VerticalErosionWindOffset,0);
}void GetCloudCoverageData(vec3 v,out CloudCoverageData f){vec2 e=AnimateCloudMapPosition(v).xz/_NormalizationFactor*_CloudMapTiling.xy+_CloudMapTiling.zw-.5;
vec4 _=vec4(.9f,0,.3f,1);
f.coverage=_.x;
f.rainClouds=_.y;
f.cloudType=_.z;
f.maxCloudHeight=_.w;
}
void SampleCloudDensityStratus(vec3 v, float f, float e, bool s, bool _, bool C, inout CloudProperties i) {
    float t = i.height/CIRRUS_HEIGHT_LAYER;
    if(!C&&!PointInsideCloudVolume(v)||v.y<0.f)return;
    vec3 d = v/_NormalizationFactor, n = vec3(AnimateShapeNoisePosition(v).xzy/NOISE_TEXTURE_NORMALIZATION_FACTOR)*uShapeScale-vec3(_ShapeNoiseOffset.xy, _VerticalShapeNoiseOffset), y = n;
    n += t*vec3(uWindDirection.xy, 0)*_AltitudeDistortion;
    float g = texture(Worley128RGBA, n.xyz, f).x;
    CloudCoverageData u;
    GetCloudCoverageData(v, u);
    if(u.coverage <= CLOUD_DENSITY_TRESHOLD||u.maxCloudHeight<t)return;
    float m = t*31., x = floor(m);
    vec3 r = densityErosionAOData[int(x)];
    float E = m-x;
    if(E>0.)r = mix(r, densityErosionAOData[int(x)+1], E);
    float c = mix(.1, 1., uShapeFactor)*r.y, b = uErosionFactor*r.y;
    #if defined(CLOUDS_MICRO_EROSION)
        float R = cMicroErosionFactor*r.y;
    #endif
    g = mix(1., g, c);
    float S = 1.-r.x*u.coverage*(1.-c);
    S = saturate(DensityRemap(g, S, 1., 0., 1.))*u.coverage*u.coverage;
    i.ambientOcclusion = r.z;
    i.sigmaT = mix(.04, .12, u.rainClouds);
    float o = saturate(1.-max(b, c)*.5);
    i.ambientOcclusion = mix(1., i.ambientOcclusion, o);
    if(!s) {
        vec3 M = AnimateErosionNoisePosition(v)/NOISE_TEXTURE_NORMALIZATION_FACTOR*uErosionScale;
        float z = 1.-texture(ErosionNoiseR, M, CLOUD_DETAIL_MIP_OFFSET+e).x;
        z = mix(0., z, b*.75f*u.coverage*cErosionFactorCompensation);
        i.ambientOcclusion = saturate(i.ambientOcclusion-sqrt(z*cErosionOcclusion));
        S = DensityRemap(S, z, 1., 0., 1.);
        #if defined(CLOUDS_MICRO_EROSION)
            vec3 T = AnimateErosionNoisePosition(v)/NOISE_TEXTURE_NORMALIZATION_FACTOR*cMicroErosionScale;
            float a = 1.-texture(ErosionNoiseR, T, CLOUD_DETAIL_MIP_OFFSET+e).x;
            a = mix(0., a, R*.5f*u.coverage*cErosionFactorCompensation);
            S = DensityRemap(S, a, 1., 0., 1.);
        #endif
    }
    if(_) {
        S -= b*.1;
        #if defined(CLOUDS_MICRO_EROSION)
            S -= R*.15;
        #endif
    }
    S = max(0., S);
    if(densityMultiplier >= 0.)i.density = S*_DensityMultiplier;
    else {
        float z = texture(DensityRGB, y.xy+vec2(.5)).x;
        i.density = S*z*z;
    }

}
void SampleCloudDensityCirrus(vec3 v, float e, float f, bool s, bool _, bool C, inout CloudProperties i) {
    i.sigmaT = mix(.01, .12, CirrusCoverageData.y);
    vec3 t = vec3(AnimateShapeNoisePosition(v).xzy/NOISE_TEXTURE_NORMALIZATION_FACTOR)*uShapeScale-vec3(_ShapeNoiseOffset.xy, _VerticalShapeNoiseOffset);
    t += i.height*vec3(uWindDirection.xy, 0)*_AltitudeDistortion;
    vec3 d = texture(CirrusRGB, t.xy).xyz;
    float n = 0.;
    n = CirrusCoverageData.z<.1?d.x:CirrusCoverageData.z>.9?d.z:d.y;
    float g = CirrusCoverageData.x;
    n = pow(n, 1.-DensityRemap(g, 0., 1., -.9, .9));
    n *= DensityRemap(pow(g, 3.), 0., .5, 0., 1.);
    i.density = n;
}
void SampleCloudDensity(vec3 e, float v, float f, bool _, bool s, bool t, out CloudProperties i) {
    vec3 C = e+vec3(0, _EarthRadius, 0);
    i.density = 0.;
    i.height = 0.;
    i.sigmaT = 0.;
    i.ambientOcclusion = 1.;
    i.height = ComputeNormalizedCloudHeight(C);
    if(i.height<CIRRUS_HEIGHT_LAYER)SampleCloudDensityStratus(C, v, f, _, s, t, i);
    else SampleCloudDensityCirrus(C, v, f, _, s, t, i);
}
void SampleCloudDensityForShadow(vec3 e, float v, float f, bool _, bool s, bool t, out CloudProperties i) {
    vec3 C = e+vec3(0, _EarthRadius, 0);
    i.density = 0.;
    i.height = 0.;
    i.sigmaT = 0.;
    i.ambientOcclusion = 1.;
    i.height = ComputeNormalizedCloudHeight(C);
    SampleCloudDensityStratus(C, v, f, _, s, t, i);
}
struct CloudResult {
    vec3 inScattering;
    float transmittance;
    float meanDistance;
    bool invalidRay;
    float tAPWeightedSum;
    float tAPWeightsSum;
};
bool GetCloudVolumeIntersection_Light(vec3 v, vec3 f, out float i) {
    vec2 _, e;
    RaySphereIntersection(v, f, _HighestCloudAltitude+_EarthRadius, _);
    bool t = RaySphereIntersection(v, f, _EarthRadius);
    i = _.x;
    return!t;
}
vec3 EvaluateSunLuminance(CloudProperties e, vec3 v, vec3 f, vec3 s, float _, vec2 C) {
    float i = 0.;
    vec3 t = vec3(0);
    float n = float(LightStepsCount);
    if(GetCloudVolumeIntersection_Light(v, f, i)) {
        i = clamp(i, 0., n*LIGHT_STEP_MAXIMAL_SIZE);
        i += 5.f;
        float d = i/n, y = 0., b = 0.;
        for(int u = 0;
        u<LightStepsCount;
        u++) {
            float m = d*(.25+float(u));
            vec3 g = v+f*m;
            CloudProperties x;
            SampleCloudDensity(g, 3.f*float(u)/n, 0., true, true, false, x);
            y += max(x.density*x.sigmaT, 1e-6);
            b = m;
        }
        vec3 u = s*_, g = d*_ScatteringTint.xyz*y;
        for(int c = 0;
        c<NUM_MULTI_SCATTERING_OCTAVES;
        ++c) {
            float x = PositivePow(_MultiScattering, c);
            vec3 m = exp(-g*x);
            t += m*u*C[c]*x;
        }

    }
    return t;
}
vec3 EvaluateLightningLuminance(CloudProperties e, vec3 v) {
    float f = float(LightStepsCount), i = 0.;
    for(int _ = 0;
    _<4;
    _ += 1) {
        vec3 C = lightningPositions[_];
        float t = lightningStrengths[_], s = lightningRanges[_], n = length(C-v);
        vec3 x = normalize(C-v);
        if(n >= s||t == 0.)continue;
        float y = 0., m = clamp(n, 0., f*LIGHT_STEP_MAXIMAL_SIZE), d = m/f;
        for(int u = 0;
        u<LightStepsCount;
        u++) {
            vec3 g = v+d*(float(u)+.25)*x;
            CloudProperties c;
            SampleCloudDensity(g, 3.f*float(u)/f, 0., true, true, false, c);
            y += max(c.density*c.sigmaT, 1e-6);
        }
        float g = d*_ScatteringTint.x*y;
        i += t*exp(-g*.25)*pow(1.-n/s, 2.);
    }
    return i*vec3(1, .9, 1);
}
void EvaluateCloud(CloudProperties v, EnvironmentLighting _, vec3 f, float e, float s, inout CloudResult i) {
    float t = 0.;
    if(v.height<CIRRUS_HEIGHT_LAYER)t = PowderEffect(v.density, _.cosAngle, cPowderEffectIntensity);
    float C = v.density*v.sigmaT, n = exp(-C*e);
    vec3 u = EvaluateSunColor(_, s);
    u = pow(u, vec3(1.3));
    vec3 d = EvaluateSunLuminance(v, f, _.sunDirection, u, t, _.phaseFunction);
    d += mix(_.ambientTermBottom, _.ambientTermTop, v.height)*v.ambientOcclusion;
    vec3 m = d-d*n;
    i.inScattering += m*i.transmittance;
    i.transmittance *= n;
}
float DensityFadeValue(float v) {
    return saturate((v-_FadeInStart)/(_FadeInStart+_FadeInDistance));
}
float ErosionMipOffset(float v) {
    return mix(0., 4., saturate((v-MIN_EROSION_DISTANCE)/(MAX_EROSION_DISTANCE-MIN_EROSION_DISTANCE)));
}
CloudResult RaymarchingForCloud(CloudRayInfo v, bool f) {
    CloudResult i;
    i.inScattering = vec3(0);
    i.transmittance = 1.;
    i.meanDistance = _MaxCloudDistance;
    i.invalidRay = true;
    float e = float(PrimaryStepsCount);
    RayRange _;
    if(GetCloudVolumeIntersection(v.originWS, v.direction, v.insideClouds, v.toEarthCenter, _))if(v.maxRayLength >= _.start) {
        i.meanDistance = 0.;
        float t = min(_.distance, v.maxRayLength-_.start);
        vec3 s = v.originWS+_.start*v.direction, n = s+t*v.direction;
        v.envLighting = EvaluateEnvironmentLighting(v, s, n);
        float C = t/e;
        int u = 0;
        float d = 0.f;
        vec3 y = v.originWS+_.start*v.direction;
        float m = 0.;
        bool g = true;
        int c = 0;
        bool x = false;
        if(_.cirrusDistance>0.&&CirrusCoverageData.x>0.&&t>0.)x = true;
        for(;
        u<PrimaryStepsCount&&m<t||x;
        ) {
            if(x&&(u >= PrimaryStepsCount||m >= t))m = _.cirrusDistance, y = v.originWS+(_.start+m)*v.direction, g = true, x = false, LightStepsCount /= 2, u = PrimaryStepsCount;
            bool b = u == 0;
            float r = DensityFadeValue(_.start+m), S = ErosionMipOffset(_.start+m);
            if(g) {
                CloudProperties E;
                SampleCloudDensity(y, 0.f, S, false, false, b, E);
                E.density *= r;
                if(E.density>CLOUD_DENSITY_TRESHOLD) {
                    float R = i.transmittance*E.density;
                    i.meanDistance += (_.start+m)*R;
                    d += R;
                    float P = i.transmittance;
                    i.tAPWeightedSum += m*P;
                    i.tAPWeightsSum += P;
                    float a = clamp(m/t, 0., 1.);
                    EvaluateCloud(E, v.envLighting, y, C, a, i);
                    i.inScattering += i.transmittance*EvaluateLightningLuminance(E, y);
                    if(i.transmittance<.003) {
                        i.transmittance = 0.;
                        break;
                    }
                    c = 0;
                }
                else c++;
                if(c == EMPTY_STEPS_BEFORE_LARGE_STEPS)g = false;
                float R = float(u), z = mix(v.jitterOffset, 1., saturate(R));
                y += v.direction*C*z;
                m += C*z;
            }
            else {
                CloudProperties E;
                SampleCloudDensity(y, 1.f, 0., true, false, b, E);
                E.density *= r;
                if(E.density<CLOUD_DENSITY_TRESHOLD)y += v.direction*C*2.f, m += C*2.f;
                else y -= v.direction*C, m -= C, g = true, c = 0;
            }
            u++;
        }
        if(i.meanDistance == 0.)i.invalidRay = true;
        else i.meanDistance /= d, i.invalidRay = false;
        if(i.invalidRay)i.meanDistance = _.start+_.distance;
        else {
            float E = i.meanDistance, b = i.transmittance, S = 1.-b;
            vec3 R = v.originWS+E*v.direction;
            float a = float(numScatteringSteps);
            vec3 r = vec3(1);
            if(gAerialPerspectiveEnabled) {
                vec4 P = raymarchScattering(tSampler, msSampler, viewPos, v.direction, _LightDirection, E/1e3, a);
                P.xyz = P.xyz*_LightColor;
                P.xyz *= _LightIntensity;
                i.inScattering = P.xyz*S+P.w*i.inScattering;
            }
            vec4 P = CalculateHeightFog(E*v.direction);
            i.inScattering = P.xyz*S+P.w*i.inScattering;
        }
    }
    return i;
}
vec4 RaymarchingForCloudShadow(vec3 v, vec3 f) {
    float i = 1.f, _ = FLT_MAX, e = 0.;
    bool t = false;
    vec4 C = vec4(0, 1, 0, 1);
    vec2 s, n;
    RaySphereIntersection2(v, f, _HighestCloudAltitude+_EarthRadius, s);
    int u = RaySphereIntersection(v, f, uLowestCloudAltitude+_EarthRadius, n);
    if(u != 0) {
        float m = s.x, g = n.x-s.x, y = g/16.;
        for(int c = 1;
        c<16;
        ++c) {
            float x = m+y*float(c);
            vec3 d = v+f*x;
            CloudCoverageData E;
            GetCloudCoverageData(d, E);
            CloudProperties r;
            SampleCloudDensityForShadow(d, 0., 0., true, true, c == 1, r);
            if(r.density>CLOUD_DENSITY_TRESHOLD) {
                _ = min(_, m+y*float(c-1));
                e = max(e, m+y*float(c));
                vec3 R = exp(-_ScatteringTint.xyz*r.density*r.sigmaT*y);
                i *= Luminance(R);
                t = true;
            }

        }
    }
    return t?vec4(1./_, mix(1.-cShadowIntensity, 1., i), 1./e, 1):C;
}
float EvaluateFinalTransmittance(vec3 v,float e){float t=Luminance(v),f=t/(1.+t)*e;
f/=1.-f;
return t>0.?mix(e,f/t,cImprovedTransmittanceBlend):e;
}void prepareVolumetricCloudUtities(){_HighestCloudAltitude=uLowestCloudAltitude+uCloudThickness;
_MiddleCloudAltitude=(uLowestCloudAltitude+_HighestCloudAltitude)*.5;
_HighestCloudRadius=_HighestCloudAltitude+_EarthRadius;
_MiddleCloudRadius=_MiddleCloudAltitude+_EarthRadius;
_LowestCloudRadius=uLowestCloudAltitude+_EarthRadius;
_CloudRangeSquared=vec2(_LowestCloudRadius*_LowestCloudRadius,_HighestCloudRadius*_HighestCloudRadius);
PrimaryStepsCount=uPrimaryStepsCount;
LightStepsCount=uLightStepsCount;
MaxMarchingDistance=cAltitudeRange/8.f*float(PrimaryStepsCount);
_NormalizationFactor=sqrt(_MiddleCloudRadius*_MiddleCloudRadius-cEarthRadiusSqr);
_ShapeNoiseOffset=vec2(uShapeOffset.xz);
_VerticalShapeNoiseOffset=uShapeOffset.y;
absoluteCloudHighest=_HighestCloudAltitude+_EarthRadius;
_MaxCloudDistance=sqrt(absoluteCloudHighest*absoluteCloudHighest-_EarthRadius*_EarthRadius);
_DensityMultiplier=densityMultiplier>=0.?densityMultiplier*densityMultiplier*2.:-1.;
_ScatteringTint=vec4(1)-scatteringTint*.75f;
_FadeInDistance=(_HighestCloudAltitude-uLowestCloudAltitude)*.3f;
}`;

ShaderChunk.BilateralUpsample = /* glsl */ `#define _UpsampleTolerance 1e-5f
#define _NoiseFilterStrength 0.99999999f
const ivec2 UpscaleBilateralPixels[16] = ivec2[](ivec2(0, 0), ivec2(0, -1), ivec2(-1, -1), ivec2(-1, 0)
 , ivec2(0, 0), ivec2(0, -1), ivec2(1, -1), ivec2(1, 0)
 , ivec2(0, 0) , ivec2(-1, 0), ivec2(-1, 1), ivec2(0, 1)
 , ivec2(0, 0), ivec2(1, 0), ivec2(1, 1), ivec2(0, 1));
const ivec2 IndexToLocalOffsetCoords[9] = ivec2[](ivec2(-1, -1), ivec2(0, -1), ivec2(1, -1)
 , ivec2(-1, 0), ivec2(0, 0), ivec2(1, 0)
 , ivec2(-1, 1) , ivec2(0, 1), ivec2(1, 1));
const vec4 _DistanceBasedWeights[12] = vec4[](vec4( 0.324652f, 0.535261f, 0.119433f, 0.535261f),vec4(0.882497f, 0.196912f, 0.119433f, 0.196912f), vec4(0.0439369f,0.,0.,0.)
 ,vec4( 0.119433f, 0.535261f, 0.324652f, 0.196912f),vec4(0.882497f, 0.535261f, 0.0439369f, 0.196912f), vec4(0.119433f,0.,0.,0.)
 ,vec4( 0.119433f, 0.196912f, 0.0439369f, 0.535261f),vec4(0.882497f, 0.196912f, 0.324652f, 0.535261f), vec4(0.119433f,0.,0.,0.)
 ,vec4( 0.0439369f, 0.196912f, 0.119433f, 0.196912f),vec4(0.882497f, 0.535261f, 0.119433f, 0.535261f), vec4(0.324652f,0.,0.,0.)
 );
struct NeighborhoodUpsampleData3x3
{
 
 vec4 lowDepthA;
 vec4 lowDepthB;
 float lowDepthC;
 
 vec4 lowMasksA;
 vec4 lowMasksB;
 float lowMasksC;
 
 vec4 lowValue0;
 vec4 lowValue1;
 vec4 lowValue2;
 vec4 lowValue3;
 vec4 lowValue4;
 vec4 lowValue5;
 vec4 lowValue6;
 vec4 lowValue7;
 vec4 lowValue8;
 
 vec4 lowWeightA;
 vec4 lowWeightB;
 float lowWeightC;
};
void EvaluateMaskValidity(float linearHighDepth, float lowDepth, int currentIndex,
 inout float inputMask, inout int closestNeighhor,
 inout float currentDistance, inout float rejectedNeighborhood)
{
 if(inputMask == 0.0f)
 return;
 
 float candidateLinearDepth = lowDepth;
 
 float candidateDistance = abs(linearHighDepth - candidateLinearDepth);
 
 if (candidateDistance < currentDistance)
 {
 closestNeighhor = currentIndex;
 currentDistance = candidateDistance;
 }
 bool validSample = candidateDistance < (linearHighDepth * 0.3);
 inputMask = validSample ? 1.0f : 0.0f;
 rejectedNeighborhood *= (validSample ? 0.0f : 1.0f);
}
void OverrideMaskValues(float highDepth, inout NeighborhoodUpsampleData3x3 data,
 out float rejectedNeighborhood, out int closestNeighhor)
{
 
 float linearHighDepth = highDepth;
 
 rejectedNeighborhood = 1.0f;
 closestNeighhor = 4;
 float currentDistance = 1.0f;
 
 EvaluateMaskValidity(linearHighDepth, data.lowDepthB.x, 4, data.lowMasksB.x, closestNeighhor, currentDistance, rejectedNeighborhood);
 
 EvaluateMaskValidity(linearHighDepth, data.lowDepthA.y, 1, data.lowMasksA.y, closestNeighhor, currentDistance, rejectedNeighborhood);
 EvaluateMaskValidity(linearHighDepth, data.lowDepthA.w, 3, data.lowMasksA.w, closestNeighhor, currentDistance, rejectedNeighborhood);
 EvaluateMaskValidity(linearHighDepth, data.lowDepthB.y, 5, data.lowMasksB.y, closestNeighhor, currentDistance, rejectedNeighborhood);
 EvaluateMaskValidity(linearHighDepth, data.lowDepthB.w, 7, data.lowMasksB.w, closestNeighhor, currentDistance, rejectedNeighborhood);
 
 EvaluateMaskValidity(linearHighDepth, data.lowDepthA.x, 0, data.lowMasksA.x, closestNeighhor, currentDistance, rejectedNeighborhood);
 EvaluateMaskValidity(linearHighDepth, data.lowDepthA.z, 2, data.lowMasksA.z, closestNeighhor, currentDistance, rejectedNeighborhood);
 EvaluateMaskValidity(linearHighDepth, data.lowDepthB.z, 6, data.lowMasksB.z, closestNeighhor, currentDistance, rejectedNeighborhood);
 EvaluateMaskValidity(linearHighDepth, data.lowDepthC, 8, data.lowMasksC, closestNeighhor, currentDistance, rejectedNeighborhood);
}
vec4 BilUpColor3x3(float highDepth, in NeighborhoodUpsampleData3x3 data)
{
 vec4 combinedWeightsA = data.lowWeightA / (abs(highDepth - data.lowDepthA) + _UpsampleTolerance);
 vec4 combinedWeightsB = data.lowWeightB / (abs(highDepth - data.lowDepthB) + _UpsampleTolerance);
 float combinedWeightsC = data.lowWeightC / (abs(highDepth - data.lowDepthC) + _UpsampleTolerance);
 float TotalWeight = combinedWeightsA.x + combinedWeightsA.y + combinedWeightsA.z + combinedWeightsA.w
 + combinedWeightsB.x + combinedWeightsB.y + combinedWeightsB.z + combinedWeightsB.w
 + combinedWeightsC
 + _NoiseFilterStrength;
 vec4 WeightedSum = data.lowValue0 * combinedWeightsA.x
 + data.lowValue1 * combinedWeightsA.y
 + data.lowValue2 * combinedWeightsA.z
 + data.lowValue3 * combinedWeightsA.w
 + data.lowValue4 * combinedWeightsB.x
 + data.lowValue5 * combinedWeightsB.y
 + data.lowValue6 * combinedWeightsB.z
 + data.lowValue7 * combinedWeightsB.w
 + data.lowValue8 * combinedWeightsC
 + vec4(_NoiseFilterStrength, _NoiseFilterStrength, _NoiseFilterStrength, 0.0);
 return WeightedSum / TotalWeight;
}`;
ShaderChunk.CloudUpsampleLib = /* glsl */ `
uniform sampler2D LastCloudLightingTexture,LastCloudInfoTexture,CurrentCloudLightingTexture,CurrentCloudDepthTexture,_VolumetricCloudsTexture,CloudInfoTexture;
uniform int uTemporalFrameIndex,uSubPixelIndex;
struct CloudReprojectionData{vec4 cloudLighting;
float pixelDepth;
float cloudDepth;
};
vec4 ClipCloudsToRegion(vec4 e,vec4 i,vec4 C,inout float x){float y=clamp(e.w,i.w,C.w);
vec3 w=.5*(C.xyz+i.xyz),B=.5*(C.xyz-i.xyz),A=e.xyz-w,z=A.xyz/B.xyz,_=abs(z);
float t=Max3(_.x,_.y,_.z);
x*=t>1.?.5:1.;
return t>1.?vec4(w+A/t,y):vec4(e.xyz,y);
}void FillCloudReprojectionNeighborhoodData(ivec2 e,int w,out NeighborhoodUpsampleData3x3 B){B.lowValue0=texelFetch(CurrentCloudLightingTexture,e+ivec2(-1,-1),0);
B.lowValue1=texelFetch(CurrentCloudLightingTexture,e+ivec2(0,-1),0);
B.lowValue2=texelFetch(CurrentCloudLightingTexture,e+ivec2(1,-1),0);
B.lowValue3=texelFetch(CurrentCloudLightingTexture,e+ivec2(-1,0),0);
B.lowValue4=texelFetch(CurrentCloudLightingTexture,e+ivec2(0,0),0);
B.lowValue5=texelFetch(CurrentCloudLightingTexture,e+ivec2(1,0),0);
B.lowValue6=texelFetch(CurrentCloudLightingTexture,e+ivec2(-1,1),0);
B.lowValue7=texelFetch(CurrentCloudLightingTexture,e+ivec2(0,1),0);
B.lowValue8=texelFetch(CurrentCloudLightingTexture,e+ivec2(1,1),0);
ivec2 C=e+ivec2(-1,-1);
int y=ComputeCheckerBoardIndex(C,uSubPixelIndex);
ivec2 x=C*2+HalfResolutionIndexToOffset(y);
B.lowDepthA.x=1.;
B.lowWeightA.x=_DistanceBasedWeights[w*3].x;
C=e+ivec2(0,-1);
y=ComputeCheckerBoardIndex(C,uSubPixelIndex);
x=C*2+HalfResolutionIndexToOffset(y);
B.lowDepthA.y=1.;
B.lowWeightA.y=_DistanceBasedWeights[w*3].y;
C=e+ivec2(1,-1);
y=ComputeCheckerBoardIndex(C,uSubPixelIndex);
x=C*2+HalfResolutionIndexToOffset(y);
B.lowDepthA.z=1.;
B.lowWeightA.z=_DistanceBasedWeights[w*3].z;
C=e+ivec2(-1,0);
y=ComputeCheckerBoardIndex(C,uSubPixelIndex);
x=C*2+HalfResolutionIndexToOffset(y);
B.lowDepthA.w=1.;
B.lowWeightA.w=_DistanceBasedWeights[w*3].w;
C=e+ivec2(0,0);
y=ComputeCheckerBoardIndex(C,uSubPixelIndex);
x=C*2+HalfResolutionIndexToOffset(y);
B.lowDepthB.x=1.;
B.lowWeightB.x=_DistanceBasedWeights[w*3+1].x;
C=e+ivec2(1,0);
y=ComputeCheckerBoardIndex(C,uSubPixelIndex);
x=C*2+HalfResolutionIndexToOffset(y);
B.lowDepthB.y=1.;
B.lowWeightB.y=_DistanceBasedWeights[w*3+1].y;
C=e+ivec2(-1,1);
y=ComputeCheckerBoardIndex(C,uSubPixelIndex);
x=C*2+HalfResolutionIndexToOffset(y);
B.lowDepthB.z=1.;
B.lowWeightB.z=_DistanceBasedWeights[w*3+1].z;
C=e+ivec2(0,1);
y=ComputeCheckerBoardIndex(C,uSubPixelIndex);
x=C*2+HalfResolutionIndexToOffset(y);
B.lowDepthB.w=1.;
B.lowWeightB.w=_DistanceBasedWeights[w*3+1].w;
C=e+ivec2(1,1);
y=ComputeCheckerBoardIndex(C,uSubPixelIndex);
x=C*2+HalfResolutionIndexToOffset(y);
B.lowDepthC=1.;
B.lowWeightC=_DistanceBasedWeights[w*3+2].x;
B.lowMasksA=vec4(1);
B.lowMasksB=vec4(1);
B.lowMasksC=1.f;
}struct CloudUpscaleData{vec4 cloudLighting;
float pixelDepth;
float pixelStatus;
float cloudDepth;
};
void FillCloudUpscaleNeighborhoodData(ivec2 e,int w,out NeighborhoodUpsampleData3x3 B){vec4 x=texelFetch(_VolumetricCloudsTexture,e+ivec2(-1,-1),0);
vec2 C=texelFetch(CloudInfoTexture,e+ivec2(-1,-1),0).xy;
B.lowValue0=x;
B.lowDepthA.x=1.;
B.lowMasksA.x=saturate(C.y);
B.lowWeightA.x=_DistanceBasedWeights[w*3].x;
x=texelFetch(_VolumetricCloudsTexture,e+ivec2(0,-1),0);
C=texelFetch(CloudInfoTexture,e+ivec2(0,-1),0).xy;
B.lowValue1=x;
B.lowDepthA.y=1.;
B.lowMasksA.y=saturate(C.y);
B.lowWeightA.y=_DistanceBasedWeights[w*3].y;
x=texelFetch(_VolumetricCloudsTexture,e+ivec2(1,-1),0);
C=texelFetch(CloudInfoTexture,e+ivec2(1,-1),0).xy;
B.lowValue2=x;
B.lowDepthA.z=1.;
B.lowMasksA.z=saturate(C.y);
B.lowWeightA.z=C.x;
B.lowWeightA.z=_DistanceBasedWeights[w*3].z;
x=texelFetch(_VolumetricCloudsTexture,e+ivec2(-1,0),0);
C=texelFetch(CloudInfoTexture,e+ivec2(-1,0),0).xy;
B.lowValue3=x;
B.lowDepthA.w=1.;
B.lowMasksA.w=saturate(C.y);
B.lowWeightA.w=_DistanceBasedWeights[w*3].w;
x=texelFetch(_VolumetricCloudsTexture,e+ivec2(0,0),0);
C=texelFetch(CloudInfoTexture,e+ivec2(0,0),0).xy;
B.lowValue4=x;
B.lowDepthB.x=1.;
B.lowMasksB.x=saturate(C.y);
B.lowWeightB.x=_DistanceBasedWeights[w*3+1].x;
x=texelFetch(_VolumetricCloudsTexture,e+ivec2(1,0),0);
C=texelFetch(CloudInfoTexture,e+ivec2(1,0),0).xy;
B.lowValue5=x;
B.lowDepthB.y=1.;
B.lowMasksB.y=saturate(C.y);
B.lowWeightB.y=_DistanceBasedWeights[w*3+1].y;
x=texelFetch(_VolumetricCloudsTexture,e+ivec2(-1,1),0);
C=texelFetch(CloudInfoTexture,e+ivec2(-1,1),0).xy;
B.lowValue6=x;
B.lowDepthB.z=1.;
B.lowMasksB.z=saturate(C.y);
B.lowWeightB.z=C.x;
B.lowWeightB.z=_DistanceBasedWeights[w*3+1].z;
x=texelFetch(_VolumetricCloudsTexture,e+ivec2(0,1),0);
C=texelFetch(CloudInfoTexture,e+ivec2(0,1),0).xy;
B.lowValue7=x;
B.lowDepthB.w=1.;
B.lowMasksB.w=saturate(C.y);
B.lowWeightB.w=C.x;
B.lowWeightB.w=_DistanceBasedWeights[w*3+1].w;
x=texelFetch(_VolumetricCloudsTexture,e+ivec2(1,1),0);
C=texelFetch(CloudInfoTexture,e+ivec2(1,1),0).xy;
B.lowValue8=x;
B.lowDepthC=1.;
B.lowMasksC=saturate(C.y);
B.lowWeightC=_DistanceBasedWeights[w*3+2].x;
}float EvaluateUpscaledCloudDepth(ivec2 e,NeighborhoodUpsampleData3x3 B){float x=0.f,C=0.f,y=(B.lowValue0.w!=1.?1.:0.)*B.lowMasksA.x;
x+=y*texelFetch(CloudInfoTexture,e+ivec2(-1,-1),0).x;
C+=y;
y=(B.lowValue1.w!=1.?1.:0.)*B.lowMasksA.y;
x+=y*texelFetch(CloudInfoTexture,e+ivec2(0,-1),0).x;
C+=y;
y=(B.lowValue2.w!=1.?1.:0.)*B.lowMasksA.z;
x+=y*texelFetch(CloudInfoTexture,e+ivec2(1,-1),0).x;
C+=y;
y=(B.lowValue3.w!=1.?1.:0.)*B.lowMasksA.w;
x+=y*texelFetch(CloudInfoTexture,e+ivec2(-1,0),0).x;
C+=y;
y=(B.lowValue4.w!=1.?1.:0.)*B.lowMasksB.x;
x+=y*texelFetch(CloudInfoTexture,e+ivec2(0,0),0).x;
C+=y;
y=(B.lowValue5.w!=1.?1.:0.)*B.lowMasksB.y;
x+=y*texelFetch(CloudInfoTexture,e+ivec2(1,0),0).x;
C+=y;
y=(B.lowValue6.w!=1.?1.:0.)*B.lowMasksB.z;
x+=y*texelFetch(CloudInfoTexture,e+ivec2(-1,1),0).x;
C+=y;
y=(B.lowValue7.w!=1.?1.:0.)*B.lowMasksB.w;
x+=y*texelFetch(CloudInfoTexture,e+ivec2(0,1),0).x;
C+=y;
y=(B.lowValue8.w!=1.?1.:0.)*B.lowMasksC;
x+=y*texelFetch(CloudInfoTexture,e+ivec2(1,1),0).x;
C+=y;
return x/C;
}float EvaluateRegionEmptiness(NeighborhoodUpsampleData3x3 B){float x=1.f;
x*=mix(1.,B.lowValue0.w,B.lowWeightA.x!=0.?1.:0.);
x*=mix(1.,B.lowValue1.w,B.lowWeightA.y!=0.?1.:0.);
x*=mix(1.,B.lowValue2.w,B.lowWeightA.z!=0.?1.:0.);
x*=mix(1.,B.lowValue3.w,B.lowWeightA.w!=0.?1.:0.);
x*=mix(1.,B.lowValue4.w,B.lowWeightB.x!=0.?1.:0.);
x*=mix(1.,B.lowValue5.w,B.lowWeightB.y!=0.?1.:0.);
x*=mix(1.,B.lowValue6.w,B.lowWeightB.z!=0.?1.:0.);
x*=mix(1.,B.lowValue7.w,B.lowWeightB.w!=0.?1.:0.);
x*=mix(1.,B.lowValue8.w,B.lowWeightC!=0.?1.:0.);
return x;
}`;

export const scatteringUniforms = {
  gEarthRayleighScaleHeight: { value: null },
  gRayleighScatteringScale: { value: null },
  gEarthMieScaleHeight: { value: null },
  gMieScatteringScale: { value: null },
  gMieAbsorptionScale: { value: null },
  gMieAnisotropy: { value: null },
  gMultiScatteringFactor: { value: null }
};

export const skyCommonUniforms = {
  isEarth3D: { value: null }
};

export const vertexShader = `
varying vec2 vUV;
void main() {
    gl_Position = vec4( position.xy, 1.0, 1.0 );  
    vUV = uv;
}
    `;
