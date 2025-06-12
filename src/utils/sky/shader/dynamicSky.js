import { scatteringUniforms, skyCommonUniforms } from './common';
import { fogUniforms } from './fog';

export const dynamicSky = {
  uniforms: {
    // ...UniformsUtils.clone(scatteringUniforms),
    // ...UniformsUtils.clone( fogUniforms ),
    ...fogUniforms,
    ...scatteringUniforms,
    ...skyCommonUniforms,
    uResolution: { value: null },
    iTime: { value: null },
    cameraTarget: { value: null },
    // cameraPosition: { value: null },

    cameraPos: { value: null },
    cameraUp: { value: null },
    cameraFov: { value: null },
    // cameraBeta: { value: null },

    // Light and sky related uniforms
    sunDirection: { value: null },
    mainLightDirection: { value: null },
    lunarPhase: { value: null },
    moonScale: { value: null },
    mainLightIntensity: { value: null },
    sunIntensity: { value: null },
    moonIntensity: { value: null },
    SunOnGroundColor: { value: null },
    useRightHandedSystem: { value: null },

    starry: { value: null },

    // Samplers (textures)
    tSampler: { value: null },
    msSampler: { value: null },
    skyViewSampler: { value: null },
    starsTexture: { value: null },
    moonNormalTexture: { value: null },
    moonColorTexture: { value: null },
    uDistantSkyLut: { value: null },
    volumetricFogLUT: { value: null }
  },
  vertexShader: `
varying vec2 vUV;
void main() {
    gl_Position = vec4( position.xy, 1.0, 1.0 );  
    vUV = uv;
}
    `,

  fragmentShader: /* glsl */ `
uniform sampler2D tSampler;
uniform sampler2D msSampler;
uniform sampler2D skyViewSampler;
uniform sampler2D moonColorTexture;
uniform sampler2D moonNormalTexture;
uniform samplerCube starsTexture;
uniform vec2 uResolution;
uniform float iTime;
uniform vec3 cameraPos;
uniform vec3 cameraTarget;
uniform vec3 cameraUp;
uniform float cameraFov;
// uniform float cameraBeta;
uniform vec3 sunDirection;
uniform vec3 mainLightDirection;
uniform float mainLightIntensity;
uniform float sunIntensity;
uniform float moonIntensity;
uniform float moonScale;
uniform float lunarPhase;
uniform float starry;
uniform sampler2D uDistantSkyLut;
uniform float useRightHandedSystem;
uniform vec3 SunOnGroundColor;

#include <SkyUtities>
#include <AtmosphereCommon>
#include <HeightFogCommon>

mat2 mm2(in float a){float c = cos(a), s = sin(a);return mat2(c,s,-s,c);}
mat2 m2 = mat2(0.95534, 0.29552, -0.29552, 0.95534);
float tri(in float x){return clamp(abs(fract(x)-.5),0.01,0.49);}
vec2 tri2(in vec2 p){return vec2(tri(p.x)+tri(p.y),tri(p.y+tri(p.x)));}
float triNoise2d(in vec2 p, float spd)
{
 float z=1.8;
 float z2=2.5;
	float rz = 0.;
 p *= mm2(p.x*0.06);
 vec2 bp = p;
	for (float i=0.; i<5.; i++ )
	{
 vec2 dg = tri2(bp*1.85)*.75;
 dg *= mm2(iTime*spd);
 p -= dg/z2;
 bp *= 1.3;
 z2 *= .45;
 z *= .42;
		p *= 1.21 + (rz-1.0)*.02;
 rz += tri(p.x+tri(p.y))*z;
 p*= -m2;
	}
 return clamp(1./pow(rz*29., 1.3),0.,.55);
}
float hash21(in vec2 n){ return fract(sin(dot(n, vec2(12.9898, 4.1414))) * 43758.5453); }
vec4 aurora(vec3 ro, vec3 rd)
{
 vec4 col = vec4(0);
 vec4 avgCol = vec4(0);
 for(float i=0.;i<50.;i++)
 {
 float of = 0.006*hash21(gl_FragCoord.xy)*smoothstep(0.,15., i);
 float pt = ((.8+pow(i,1.4)*.002)-ro.y)/(rd.y*2.+0.4);
 pt -= of;
 	vec3 bpos = ro + pt*rd;
 vec2 p = bpos.zx;
 float rzt = triNoise2d(p, 0.06);
 vec4 col2 = vec4(0,0,0, rzt);
 col2.rgb = (sin(1.-vec3(2.15,-.5, 1.2)+i*0.043)*0.5+0.5)*rzt;
 avgCol = mix(avgCol, col2, .5);
 col += avgCol*exp2(-i*0.065 - 2.5)*smoothstep(0.,5., i);
 }
 col *= (clamp(rd.y*15.+.4,0.,1.));
 
 
 
 
 
 return col*1.8;
 
}
vec3 nightSky(vec3 ro, vec3 rd){
 vec3 col = vec3(0.);
 vec3 brd = rd;
 float fade = 1.;
 
 if (rd.y > 0.){
 vec4 aur = smoothstep(0.,1.5,aurora(ro,rd))*fade;
 col = col*(1.-aur.a) + aur.rgb;
 }
 return col;
}
vec3 starsFromCubemap(vec3 rayDir){
 vec3 stars = texture(starsTexture, rayDir).rgb;
 return stars;
}
vec3 lightSourceWithBloom(vec3 rayDir, vec3 lightDirection) {
 const float minLightCosTheta = 0.99998;
 float cosTheta = dot(rayDir, lightDirection);
 if (cosTheta >= minLightCosTheta) {
 return vec3( ( cosTheta - minLightCosTheta ) / ( 1.0 - minLightCosTheta ) );
 }
 return vec3( 0.0 );
}
float sphIntersect(vec3 rayOrigin, vec3 rayDir, vec3 spherePos, float radius)
{
 vec3 oc = rayOrigin-spherePos;
 float b = dot(oc, rayDir);
 float c = dot(oc, oc) - radius * radius;
 float h = b * b - c;
 if(h < 0.0) return -1.0;
 h = sqrt(h);
 return -b - h;
}
float getGlow(float dist, float radius, float intensity){
 dist = max(dist, 5e-7);
 return pow(radius/dist, intensity);
}
const float RECIPROCAL_PI2 = 0.15915494309189535;
vec2 getMoonUV(vec3 direction){
 float lon = atan(direction.z, direction.x);
 float lat = acos(direction.y);
 vec2 sphereCoords = vec2(lon, lat) * RECIPROCAL_PI2 * 2.0;
 float s = sphereCoords.x * 0.5 + 0.5;
 float t = sphereCoords.y;
 return vec2(s,t);
}
vec3 getMoon(vec3 rayDir, vec3 moonDir, vec3 camRight, float atmospherePercent){
 
 
 
 float moonSize = 1737.4;
 float moonDistance = 384400.;
 
 vec3 moonPosition = moonDir * moonDistance;
 float moonIntersect = sphIntersect(cameraPos, rayDir, moonPosition, moonSize * moonScale);
 float moonMask = smoothstep(-1.,-0.999,moonIntersect);
 vec3 moonNormal = normalize(moonPosition - (cameraPos + rayDir * moonIntersect));
 vec3 moonDirection = normalize(moonPosition - cameraPos);
 vec3 sunlightDir = normalize(sin(lunarPhase) * camRight + cos(lunarPhase) * moonDirection);
 vec2 moonUV = getMoonUV(moonNormal);
 vec3 moonTexture = texture(moonColorTexture, moonUV).rgb;
 vec3 moonDetailNormal = texture(moonNormalTexture, moonUV).rgb;
 float moonNdotL = saturate(dot(normalize(moonNormal * moonDetailNormal), sunlightDir));
 float moonLightScale = moonMask * moonNdotL;
 vec3 moonColor = moonLightScale * moonTexture * 5.;
 float moonGlow = smoothstep(0.95,1.,dot(rayDir,moonDirection)) * 0.1 * moonIntensity;
 float mixFlag = smoothstep(0.2,1.,moonLightScale);
 
 
 
 return mix(vec3(moonGlow), moonColor, mixFlag);
}
void mainImage( out vec4 fragColor, in vec3 fragCoord )
{
 vec3 sunDir = sunDirection;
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
 vec3 luminance;
 vec3 dayLuminance = vec3(0.);
 float altitude = viewPos.y;
 vec3 lightDir = sunDir;
 vec3 transmittance;
 if (altitude < EarthTopRadiusKm){
 vec4 skyViewLut = getValFromSkyViewLUT(skyViewSampler, viewPos, rayDir, lightDir);
 dayLuminance = skyViewLut.rgb;
 transmittance = vec3(skyViewLut.a);
 } else {
 float numScatteringStepsF = float( numScatteringSteps );
 if (altitude < EarthTopRadiusKm) {
 numScatteringStepsF = 0.;
 }
 
 dayLuminance = raymarchScatteringOutside(tSampler, msSampler,
 viewPos, rayDir, sunDir, numScatteringStepsF, transmittance);
 }
 bool inspace = altitude > EarthTopRadiusKm;
 
 vec3 sunLuminance = lightSourceWithBloom(rayDir, sunDir);
 
 sunLuminance = smoothstep(0.002, 1.0, sunLuminance);
 bool groundOccluded = false;
 float distToGround = rayIntersectSphere(viewPos, rayDir, EarthBottomRadiusKm);
 if (distToGround >= 0.0) {
 groundOccluded = true;
 }
 if (length(sunLuminance) > 0.0) {
 if (groundOccluded) {
 sunLuminance *= 0.0;
 } else {
 
 if ( !inspace ) {
 float minSunCosTheta = 0.99998;
 
 sunLuminance *= getValFromTLUT(tSampler, viewPos, sunDir) / ( 20.0 * PI_sky * ( 1.0 - minSunCosTheta ) );
 }
 }
 }
 dayLuminance += sunLuminance;
 luminance += dayLuminance * sunIntensity;
 vec3 moonDir = -sunDir;
 if(moonDir.y > -0.05){
 float maxScatteringDist = distToGround;
 float maxStarDist = distToGround;
 if(distToGround < 0.){
 maxScatteringDist = rayIntersectSphere( viewPos, rayDir, EarthTopRadiusKm );
 maxStarDist = rayIntersectSphere( viewPos, rayDir, EarthTopRadiusKm * 2. );
 }
 
 vec3 nightLuminance = vec3(0.);
 vec3 transmittance;
 vec3 nightScattering = raymarchScatteringInside(tSampler, msSampler, viewPos, rayDir, moonDir, maxScatteringDist, float(numScatteringSteps/2), transmittance);
 nightLuminance += nightScattering;
 if(distToGround < 0.){
 
 vec3 starLuminance = starsFromCubemap(rayDir);
 
 nightLuminance += smoothstep(vec3(1. - starry),vec3(1.),starLuminance) * 2.;
 }
 float atmospherePercent = clamp((altitude - EarthBottomRadiusKm)/(EarthTopRadiusKm - EarthBottomRadiusKm),0.,1.);
 vec3 moonLuminance = getMoon(rayDir, moonDir, camRight,atmospherePercent);
 if (length(moonLuminance.rgb) > 0.0) {
 moonLuminance *= getValFromTLUT(tSampler, viewPos, moonDir);
 }
 nightLuminance += moonLuminance;
 luminance += nightLuminance * moonIntensity;
 }
 fragColor = vec4(luminance,1.0);
 float maxFogDist = distToGround;
 if(distToGround < 0.){
 maxFogDist = rayIntersectSphere( viewPos, rayDir, EarthBottomRadiusKm + 1.5 );
 }
 vec4 HeightFogInscatteringAndTransmittance = CalculateHeightFog( rayDir * maxFogDist * 1e3 );
 fragColor.rgb = fragColor.rgb * HeightFogInscatteringAndTransmittance.a + HeightFogInscatteringAndTransmittance.rgb;
// fragColor = HeightFogInscatteringAndTransmittance;
}
void main() {
    vec3 cameraPositionKm = cameraPos/1e3;
    cameraPositionKm.y = max(cameraPositionKm.y, 0.01);
    viewPos += cameraPositionKm;
    //viewPos.y += max(0.001,cameraPos.y/1e3);
 
	vec4 color = vec4(1e20);
	mainImage( color, gl_FragCoord.xyz );
	gl_FragColor = color;
	// gl_FragColor = vec4(1.0);
}`
};
