import { ShaderChunk } from 'three';
// console.log(ShaderChunk);
ShaderChunk.SkyUtities = `
#ifndef SKY_UTITIES
#define SKY_UTITIES
#define saturate(x) clamp( x, 0.0, 1.0 )
const float PI_sky = 3.141592653589793;
const float PI2 = PI_sky * 2.;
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
 return length(pos);
}
#endif`;

ShaderChunk.AtmosphereCommon = `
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

ShaderChunk.HeightFogCommon = `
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
 #if MATERIALBLENDING_ANY_TRANSLUCENT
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
 vec3 Inscattering = ExponentialFogColorParameter.xyz;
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
 
#if PERMUTATION_SUPPORT_FOG_START_DISTANCE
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
#if PERMUTATION_SUPPORT_FOG_SECOND_TERM
 ExponentialHeightLineIntegralShared+= CalculateLineIntegralShared(ExponentialFogParameters2.y, RayDirectionY, RayOriginTermsSecond);
#endif
 float ExponentialHeightLineIntegral = ExponentialHeightLineIntegralShared * RayLength;
 vec3 InscatteringColor = ComputeInscatteringColor(CameraToReceiver, CameraToReceiverLength);
 vec3 DirectionalInscattering = vec3(0.);
 
 if (InscatteringLightDirection.w >= 0.)
 {
 const float UniformPhaseFunction = 1.0f / (4.0f*PI_sky);
 vec3 localDirectionalInscatteringColor;
 vec3 localDirectionalLightInscattering;
 
 if(ExponentialFogParameters3.z > 0.){
 
 localDirectionalInscatteringColor = DirectionalInscatteringColor.xyz + SkyAtmosphereHeightFogContribution * SunOnGroundColor.rgb * UniformPhaseFunction;
 }else{
 localDirectionalInscatteringColor = DirectionalInscatteringColor.xyz;
 }
 localDirectionalLightInscattering = localDirectionalInscatteringColor * pow(saturate(dot(CameraToReceiverNormalized, mainLightDirection.xyz)), DirectionalInscatteringColor.w);
 
 float DirectionalInscatteringStartDistance = InscatteringLightDirection.w;
 float DirExponentialHeightLineIntegral = ExponentialHeightLineIntegralShared * max(RayLength - DirectionalInscatteringStartDistance, 0.0f);
 
 float DirectionalInscatteringFogFactor = saturate(exp2(-DirExponentialHeightLineIntegral));
 
 DirectionalInscattering = localDirectionalLightInscattering * (1. - DirectionalInscatteringFogFactor);
 }
 
 float ExpFogFactor = max(saturate(exp2(-ExponentialHeightLineIntegral)), MinFogOpacity);
if (ExponentialFogParameters3.w > 0.){
    float endDistance = ExponentialFogParameters3.w;
    float fadeRange = endDistance * 0.4; // 在结束距离前20%开始渐变
    float fadeStart = endDistance - fadeRange;
    
    if (CameraToReceiverLength > fadeStart) {
        float fadeFactor = saturate((CameraToReceiverLength - fadeStart) / fadeRange);
        ExpFogFactor = mix(ExpFogFactor, 1.0, fadeFactor);
        DirectionalInscattering *= (1.0 - fadeFactor);
    }
}
 vec3 FogColor = (InscatteringColor) * (1. - ExpFogFactor) + DirectionalInscattering;
 return vec4(max(FogColor, vec3(0.)), ExpFogFactor);
}
vec4 combineVolumetricFog( vec4 globalFog, vec3 volumnUV ) {
 vec4 volumetricFogLookup = vec4( 0.0, 0.0, 0.0, 1.0 );
 if ( volumetricFogEnabled == 1.0 ) {
  volumetricFogLookup = texture( volumetricFogLUT, volumnUV );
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
