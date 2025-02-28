import { scatteringUniforms } from './common';

export const transmittance = {
  uniforms: scatteringUniforms,

  fragmentShader: /* glsl */ `
#include <SkyUtities>
#include <AtmosphereCommon>
const float sunTransmittanceSteps = 40.0;
vec3 getSunTransmittance(vec3 pos, vec3 sunDir) {
 if (rayIntersectSphere(pos, sunDir, EarthBottomRadiusKm) > 0.0) {
 return vec3(0.0);
 }
 float atmoDist = rayIntersectSphere(pos, sunDir, EarthTopRadiusKm);
 float t = 0.0;
 vec3 transmittance = vec3(1.0);
 for (float i = 0.0; i < sunTransmittanceSteps; i += 1.0) {
 float newT = ((i + 0.3)/sunTransmittanceSteps)*atmoDist;
 float dt = newT - t;
 t = newT;
 vec3 newPos = pos + t*sunDir;
 vec3 rayleighScattering, extinction;
 float mieScattering;
 getScatteringValues(newPos, rayleighScattering, mieScattering, extinction);
 transmittance *= exp(-dt*extinction);
 }
 return transmittance;
}
void mainImage( out vec4 fragColor, in vec2 fragCoord )
{
 vec2 uv = fragCoord.xy/tLUTRes;
 float sunCosTheta = 2.0*uv.x - 1.0;
 float sunTheta = safeacos(sunCosTheta);
 float height = mix(EarthBottomRadiusKm, EarthTopRadiusKm, uv.y);
 vec3 pos = vec3(0.0, height, 0.0);
 vec3 sunDir = normalize(vec3(0.0, sunCosTheta, -sin(sunTheta)));
 fragColor = vec4(getSunTransmittance(pos, sunDir), 1.0);
}
void main() {
 vec4 color = vec4(1e20);
 mainImage( color, gl_FragCoord.xy );
 gl_FragColor = color;
}`
};

export const multiScattering = {
  uniforms: {
    // ...UniformsUtils.clone(scatteringUniforms),
    ...scatteringUniforms,
    tSampler: { value: null }
  },

  fragmentShader: /* glsl */ `
uniform sampler2D tSampler;
uniform float gMultiScatteringFactor;
#include <SkyUtities>
#include <AtmosphereCommon>
const float mulScattSteps = 20.0;
const int sqrtSamples = 8;
void getMulScattValues(vec3 pos, vec3 sunDir, out vec3 lumTotal, out vec3 fms) {
 lumTotal = vec3(0.0);
 fms = vec3(0.0);
 float invSamples = 1.0/float(sqrtSamples*sqrtSamples);
 for (int i = 0; i < sqrtSamples; i++) {
 for (int j = 0; j < sqrtSamples; j++) {
 
 
 float theta = PI_sky * (float(i) + 0.5) / float(sqrtSamples);
 float phi = safeacos(1.0 - 2.0*(float(j) + 0.5) / float(sqrtSamples));
 vec3 rayDir = getSphericalDir(theta, phi);
 float atmoDist = rayIntersectSphere(pos, rayDir, EarthTopRadiusKm);
 float groundDist = rayIntersectSphere(pos, rayDir, EarthBottomRadiusKm);
 float tMax = atmoDist;
 if (groundDist > 0.0) {
 tMax = groundDist;
 }
 float cosTheta = dot(rayDir, sunDir);
 float miePhaseValue = getMiePhase(cosTheta);
 float rayleighPhaseValue = getRayleighPhase(-cosTheta);
 vec3 lum = vec3(0.0), lumFactor = vec3(0.0), transmittance = vec3(1.0);
 float t = 0.0;
 for (float stepI = 0.0; stepI < mulScattSteps; stepI += 1.0) {
 float newT = ((stepI + 0.3)/mulScattSteps)*tMax;
 float dt = newT - t;
 t = newT;
 vec3 newPos = pos + t*rayDir;
 vec3 rayleighScattering, extinction;
 float mieScattering;
 getScatteringValues(newPos, rayleighScattering, mieScattering, extinction);
 vec3 sampleTransmittance = exp(-dt*extinction);
 
 vec3 scatteringNoPhase = rayleighScattering + mieScattering;
 vec3 scatteringF = (scatteringNoPhase - scatteringNoPhase * sampleTransmittance) / extinction;
 lumFactor += transmittance*scatteringF;
 
 
 vec3 sunTransmittance = getValFromTLUT(tSampler, newPos, sunDir);
 vec3 rayleighInScattering = rayleighScattering*rayleighPhaseValue;
 float mieInScattering = mieScattering*miePhaseValue;
 vec3 inScattering = (rayleighInScattering + mieInScattering)*sunTransmittance;
 
 vec3 scatteringIntegral = (inScattering - inScattering * sampleTransmittance) / extinction;
 lum += scatteringIntegral*transmittance;
 transmittance *= sampleTransmittance;
 }
 if (groundDist > 0.0) {
 vec3 hitPos = pos + groundDist*rayDir;
 if (dot(pos, sunDir) > 0.0) {
 hitPos = normalize(hitPos)*EarthBottomRadiusKm;
 lum += transmittance*groundAlbedo*getValFromTLUT(tSampler, hitPos, sunDir);
 }
 }
 fms += lumFactor*invSamples;
 lumTotal += lum*invSamples;
 }
 }
}
void mainImage( out vec4 fragColor, in vec2 fragCoord )
{
 vec2 uv = fragCoord.xy/msLUTRes;
 float sunCosTheta = 2.0*uv.x - 1.0;
 float sunTheta = safeacos(sunCosTheta);
 float height = mix(EarthBottomRadiusKm, EarthTopRadiusKm, uv.y);
 vec3 pos = vec3(0.0, height, 0.0);
 vec3 sunDir = normalize(vec3(0.0, sunCosTheta, -sin(sunTheta)));
 vec3 lum, f_ms;
 getMulScattValues(pos, sunDir, lum, f_ms);
 
 vec3 psi = lum / (1.0 - f_ms);
 fragColor = vec4(psi * gMultiScatteringFactor, 1.0);
}
void main() {
 vec4 color = vec4(1e20);
 mainImage( color, gl_FragCoord.xy );
 gl_FragColor = color;
}`
};

export const distantSky = {
  uniforms: {
    // ...UniformsUtils.clone(scatteringUniforms),
    ...scatteringUniforms,
    tSampler: { value: null },
    msSampler: { value: null }
  },

  fragmentShader: /* glsl */ `
uniform sampler2D msSampler;
uniform sampler2D tSampler;
#include <SkyUtities>
#include <AtmosphereCommon>
const float DistantSkyLightSampleAltitudeKm = 6.;
const int sqrtSamples = 8;
void mainImage( out vec4 fragColor, in vec2 fragCoord )
{
 vec2 uv = fragCoord.xy/distantLUTRes;
 float sunCosTheta = 2.0*uv.x - 1.0;
 float sunTheta = safeacos(sunCosTheta);
 viewPos.y += DistantSkyLightSampleAltitudeKm;
 vec3 sunDir = normalize(vec3(0.0, sunCosTheta, -sin(sunTheta)));
 vec3 lumTotal = vec3(0.0);
 float invSamples = 1.0/float(sqrtSamples*sqrtSamples);
 
 for (int i = 0; i < sqrtSamples; i++) {
 for (int j = 0; j < sqrtSamples; j++) {
 
 
 float theta = PI_sky * (float(i) + 0.5) / float(sqrtSamples);
 float phi = safeacos(1.0 - 2.0*(float(j) + 0.5) / float(sqrtSamples));
 vec3 rayDir = getSphericalDir(theta, phi);
 float atmoDist = rayIntersectSphere(viewPos, rayDir, EarthTopRadiusKm);
 float groundDist = rayIntersectSphere(viewPos, rayDir, EarthBottomRadiusKm);
 float tMax = (groundDist < 0.0) ? atmoDist : groundDist;
 vec3 transmittance;
 vec3 lum = raymarchScatteringInside(tSampler, msSampler, viewPos, rayDir, sunDir, tMax, float(numScatteringSteps),transmittance);
 if (groundDist > 0.0) {
 
 vec3 hitPos = viewPos + groundDist*rayDir;
 vec3 hitVector = normalize(hitPos);
 float NdotL0 = saturate(dot(hitVector, sunDir));
 if (NdotL0 > 0.0) {
 lum += transmittance * groundAlbedo * NdotL0 *getValFromTLUT(tSampler, hitPos, sunDir)/PI_sky;
 }
 }
 
 
 
 
 lumTotal += lum*invSamples;
 }
 }
 
 
 fragColor = vec4(lumTotal, 1.0);
}
void main() {
 vec4 color = vec4(1e20);
 mainImage( color, gl_FragCoord.xy );
 gl_FragColor = color;
}`
};

export const skyView = {
  uniforms: {
    ...scatteringUniforms,
    tSampler: { value: null },
    msSampler: { value: null },
    iTime: { value: null },
    cameraPos: { value: null },
    sunDirection: { value: null },
    GroundTint: { value: null }
  },

  fragmentShader: /* glsl */ `
varying vec2 vUV;
uniform sampler2D msSampler;
uniform sampler2D tSampler;
uniform float iTime;
uniform vec3 cameraPos;
uniform vec3 sunDirection;
uniform vec3 GroundTint;
#include <SkyUtities>
#include <AtmosphereCommon>
void mainImage( out vec4 fragColor, in vec2 fragCoord )
{
 vec2 uv = fragCoord.xy / skyLUTRes;
 float u = uv.x;
 float v = uv.y;
 float azimuthAngle = (u - 0.5)*2.0*PI_sky;
 
 float adjV;
 if (v < 0.5) {
 float coord = 1.0 - 2.0*v;
 adjV = -coord*coord;
 } else {
 float coord = v*2.0 - 1.0;
 adjV = coord*coord;
 }
 vec3 up = vec3(0.,1.,0.);
 float height = viewPos.y;
 if(isEarth3D){
 
 height = length(viewPos);
 up = viewPos / height;
 }
 float horizonAngle = safeacos(sqrt(height * height - EarthBottomRadiusKm * EarthBottomRadiusKm) / height) - 0.5*PI_sky;
 float altitudeAngle = adjV*0.5*PI_sky - horizonAngle;
 float cosAltitude = cos(altitudeAngle);
 vec3 rayDir = vec3(cosAltitude*sin(azimuthAngle), sin(altitudeAngle), -cosAltitude*cos(azimuthAngle));
 vec3 lightDir = sunDirection;
 float sunAltitude = (0.5*PI_sky) - acos(dot(lightDir, up));
 vec3 sunDir = vec3(0.0, sin(sunAltitude), -cos(sunAltitude));
 float atmoDist = rayIntersectSphere(viewPos, rayDir, EarthTopRadiusKm);
 float groundDist = rayIntersectSphere(viewPos, rayDir, EarthBottomRadiusKm);
 float tMax = (groundDist < 0.0) ? atmoDist : groundDist;
 vec3 transmittance;
 vec3 luminance = raymarchScatteringInside(tSampler, msSampler, viewPos, rayDir, sunDir, tMax, float(numScatteringSteps), transmittance);
 if (groundDist > 0.0) {
 
 vec3 hitPos = viewPos + groundDist*rayDir;
 vec3 UpVector = vec3(0.,1.,0.);
 if(isEarth3D){
 UpVector = hitPos / length(hitPos);
 }
 float NdotL0 = saturate(dot(UpVector, sunDir));
 
 luminance += transmittance * GroundTint * NdotL0;
 }
 fragColor = vec4(luminance, 1.0 - dot(transmittance, vec3(0.33, 0.33, 0.34)));
}
void main() {
 vec3 cameraPositionKm = cameraPos/1e3;
 viewPos += cameraPositionKm;
 float viewPosHeight = getAbsoluteAltitude(viewPos);
 if(viewPosHeight < EarthBottomRadiusKm){
 
 viewPos.y = EarthBottomRadiusKm + 0.01;
 }
 vec4 color = vec4(1e20);
 mainImage( color, gl_FragCoord.xy );
 gl_FragColor = color;
}`
};
