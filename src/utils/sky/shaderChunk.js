import { UniformsUtils, ShaderChunk, Vector3 } from 'three';

// ShaderChunk.SkyUtities = `
// #define float1 float
// #define float2 vec2
// #define float3 vec3
// #define float4 vec4

// #define half float
// #define half1 float
// #define half2 vec2
// #define half3 vec3
// #define half4 vec4

// #define int1 int
// #define int2 ivec2
// #define int3 ivec3
// #define int4 ivec4

// #define uint1 uint
// #define uint2 uvec2
// #define uint3 uvec3
// #define uint4 uvec4

// #define bool1 bool
// #define bool2 bvec2
// #define bool3 bvec3
// #define bool4 bvec4

// #define real float
// #define real2 vec2
// #define real3 vec3
// #define real4 vec4

// #define float3x3 mat3
// #define float4x4 mat4

// #define ddx dFdx
// #define ddy dFdy

// //#define saturate(x) clamp( x, 0.0, 1.0 )

// //#ifndef saturate
// //#define saturate( a ) clamp( a, 0.0, 1.0 )
// //#endif

// #ifndef saturate
// #define saturate(x) clamp( x, 0.0, 1.0 )
// #endif

// // #ifndef saturate
// //     #define saturate(x) clamp( x, 0.0, 1.0 )
// // #endif

// #define lerp mix
// #define rsqrt inversesqrt
// #define mul(m,v) m * v

// #define tex2D texture2D
// #define textureQueryLod textureQueryLOD

// #define LOAD_TEXTURE2D_X_LOD(textureName, unCoord2, lod) texelFetch(textureName, unCoord2, lod)
// #define LOAD_TEXTURE2D_X(textureName, unCoord2) texelFetch(textureName,unCoord2,0)

// // const float PI_sky  = 3.141592653589793;
// const float PI_sky  = 3.1415926;
// // const float PI2 = PI_sky * 2.;
// const float pi2 = 6.2831853;

// #define FLT_EPSILON     1.192092896e-07 // Smallest positive number, such that 1.0 + FLT_EPSILON != 1.0
// #define FLT_MIN         1.175494351e-38 // Minimum representable positive floating-point number
// #define FLT_MAX         3.402823466e+38 // Maximum representable floating-point number

// // https://twitter.com/SebAaltonen/status/878250919879639040
// // madd_sat + madd
// float FastSign(float x)
// {
//     return saturate(x * FLT_MAX + 0.5) * 2.0 - 1.0;
// }

// float2 FastSign(float2 x)
// {
//     return saturate(x * FLT_MAX + 0.5) * 2.0 - 1.0;
// }

// float3 FastSign(float3 x)
// {
//     return saturate(x * FLT_MAX + 0.5) * 2.0 - 1.0;
// }

// float4 FastSign(float4 x)
// {
//     return saturate(x * FLT_MAX + 0.5) * 2.0 - 1.0;
// }

// // Using pow often result to a warning like this
// // "pow(f, e) will not work for negative f, use abs(f) or conditionally handle negative values if you expect them"
// // PositivePow remove this warning when you know the value is positive and avoid inf/NAN.
// float PositivePow(float base, int ipower)
// {
//     float power = float(ipower);
//     return pow(max(abs(base), float(FLT_EPSILON)), power);
// }
// float PositivePow(float base, float power)
// {
//     return pow(max(abs(base), float(FLT_EPSILON)), power);
// }

// float2 PositivePow(float2 base, float2 power)
// {
//     return pow(max(abs(base), float2(FLT_EPSILON, FLT_EPSILON)), power);
// }

// float3 PositivePow(float3 base, float3 power)
// {
//     return pow(max(abs(base), float3(FLT_EPSILON, FLT_EPSILON, FLT_EPSILON)), power);
// }

// float4 PositivePow(float4 base, float4 power)
// {
//     return pow(max(abs(base), float4(FLT_EPSILON, FLT_EPSILON, FLT_EPSILON, FLT_EPSILON)), power);
// }

// //
// // Convert rgb to luminance with rgb in linear space with sRGB primaries and D65 white point
// //
// half Luminance(half3 linearRgb)
// {
//     return dot(linearRgb, float3(0.2126729, 0.7151522, 0.0721750));
// }

// half Luminance(half4 linearRgba)
// {
//     return Luminance(linearRgba.rgb);
// }

// // SH Basis coefs
// #define kSHBasis0  0.28209479177387814347f // {0, 0} : 1/2 * sqrt(1/Pi)
// #define kSHBasis1  0.48860251190291992159f // {1, 0} : 1/2 * sqrt(3/Pi)
// #define kSHBasis2  1.09254843059207907054f // {2,-2} : 1/2 * sqrt(15/Pi)
// #define kSHBasis3  0.31539156525252000603f // {2, 0} : 1/4 * sqrt(5/Pi)
// #define kSHBasis4  0.54627421529603953527f // {2, 2} : 1/4 * sqrt(15/Pi)

// const float kSHBasisCoef[] = float[](kSHBasis0, -kSHBasis1, kSHBasis1, -kSHBasis1, kSHBasis2, -kSHBasis2, kSHBasis3, -kSHBasis2, kSHBasis4);

// // Clamped cosine convolution coefs (pre-divided by PI)
// // See https://seblagarde.wordpress.com/2012/01/08/pi-or-not-to-pi-in-game-lighting-equation/
// #define kClampedCosine0 (1.0f)
// #define kClampedCosine1 (2.0f / 3.0f)
// #define kClampedCosine2 (1.0f / 4.0f)

// const float kClampedCosineCoefs[] = float[](kClampedCosine0, kClampedCosine1, kClampedCosine1, kClampedCosine1, kClampedCosine2, kClampedCosine2, kClampedCosine2, kClampedCosine2, kClampedCosine2);

// // Ref: "Efficient Evaluation of Irradiance Environment Maps" from ShaderX 2
// real3 SHEvalLinearL0L1(real3 N, real4 shAr, real4 shAg, real4 shAb)
// {
//     real4 vA = real4(N, 1.0);

//     real3 x1;
//     // Linear (L1) + constant (L0) polynomial terms
//     x1.r = dot(shAr, vA);
//     x1.g = dot(shAg, vA);
//     x1.b = dot(shAb, vA);

//     return x1;
// }

// real3 SHEvalLinearL1(real3 N, real3 shAr, real3 shAg, real3 shAb)
// {
//     real3 x1;
//     x1.r = dot(shAr, N);
//     x1.g = dot(shAg, N);
//     x1.b = dot(shAb, N);

//     return x1;
// }

// real3 SHEvalLinearL2(real3 N, real4 shBr, real4 shBg, real4 shBb, real4 shC)
// {
//     real3 x2;
//     // 4 of the quadratic (L2) polynomials
//     real4 vB = N.xyzz * N.yzzx;
//     x2.r = dot(shBr, vB);
//     x2.g = dot(shBg, vB);
//     x2.b = dot(shBb, vB);

//     // Final (5th) quadratic (L2) polynomial
//     real vC = N.x * N.x - N.y * N.y;
//     real3 x3 = shC.rgb * vC;

//     return x2 + x3;
// }

// float3 SampleSH9(float4 SHCoefficients[7], float3 N)
// {
//     float4 shAr = SHCoefficients[0];
//     float4 shAg = SHCoefficients[1];
//     float4 shAb = SHCoefficients[2];
//     float4 shBr = SHCoefficients[3];
//     float4 shBg = SHCoefficients[4];
//     float4 shBb = SHCoefficients[5];
//     float4 shCr = SHCoefficients[6];

//     // Linear + constant polynomial terms
//     float3 res = SHEvalLinearL0L1(N, shAr, shAg, shAb);

//     // Quadratic polynomials
//     res += SHEvalLinearL2(N, shBr, shBg, shBb, shCr);

// #ifdef UNITY_COLORSPACE_GAMMA
//     res = LinearToSRGB(res);
// #endif

//     return res;
// }

// float3 SampleSH9(float4[9] data, float3 N)
// {
//     real4 SHCoefficients[7];
//     SHCoefficients[0] = data[0];
//     SHCoefficients[1] = data[1];
//     SHCoefficients[2] = data[2];
//     SHCoefficients[3] = data[3];
//     SHCoefficients[4] = data[4];
//     SHCoefficients[5] = data[5];
//     SHCoefficients[6] = data[6];

//     return SampleSH9(SHCoefficients, N);
// }

// void GetCornetteShanksPhaseFunction(out float3 zh, float anisotropy)
// {
//     float g = anisotropy;

//     zh.x = 0.282095f;
//     zh.y = 0.293162f * g * (4.0f + (g * g)) / (2.0f + (g * g));
//     zh.z = (0.126157f + 1.44179f * (g * g) + 0.324403f * (g * g) * (g * g)) / (2.0f + (g * g));
// }

// void ConvolveZonal(inout float sh[27], float3 zh)
// {
//     for (int l = 0; l <= 2; l++)
//     {
//         float n = sqrt((4.0f * PI_sky) / float(2 * l + 1));
//         float k = zh[l];
//         float p = n * k;

//         for (int m = -l; m <= l; m++)
//         {
//             int i = l * (l + 1) + m;

//             for (int c = 0; c < 3; c++)
//             {
//                 sh[c * 9 + i] = sh[c * 9 + i] * p;
//             }
//         }
//     }
// }

// // This function compute the checkerboard undersampling position
// int ComputeCheckerBoardIndex(int2 traceCoord, int subPixelIndex)
// {
//     int localOffset = (traceCoord.x & 1 + traceCoord.y & 1) & 1;
//     int checkerBoardLocation = (subPixelIndex + localOffset) & 0x3;
//     return checkerBoardLocation;
// }
// uint2 HalfResolutionIndexToOffset(uint index)
// {
//     return uint2(index & 0x1u, index / 2u);
// }
// int2 HalfResolutionIndexToOffset(int index)
// {
//     return int2(index & 0x1, index / 2);
// }

// float Max3(float a,float b,float c){
//     return max(max(a,b),c);
// }
// float LinearDepthToDistance(float depth, float near, float far){
//     return depth*(far-near) + near;
// }
// float DistanceToLinearDepth(float distance,float near, float far){
//     return (distance - near)/(far-near);
// }
// `;

// ShaderChunk.AtmosphereCommon = `

// #define POSITIVE_INFINITY (float(0x7F800000))
// #define NEGATIVE_INFINITY (float(0xFF800000))

// #define METER_TO_CENTIMETER\t\t100.0f
// #define CENTIMETER_TO_METER\t\t(1.0f / METER_TO_CENTIMETER)
// #define KILOMETER_TO_METER  \t1000.0f
// #define METER_TO_KILOMETER  \t(1.0f / KILOMETER_TO_METER)
// #define KILOMETER_TO_CENTIMETER\t(KILOMETER_TO_METER * METER_TO_CENTIMETER)
// #define CENTIMETER_TO_KILOMETER\t(1.0f / KILOMETER_TO_CENTIMETER)

// const float EarthBottomRadiusKm = 6360.0f;
// const float EarthTopRadiusKm = 6420.0f;
// uniform float gEarthRayleighScaleHeight;//瑞利衰减
// uniform float gEarthMieScaleHeight;//米氏衰减

// const float _EarthRadius = EarthBottomRadiusKm * KILOMETER_TO_METER;

// // These are per kilometer.
// uniform float gRayleighScatteringScale;//瑞利散射系数
// const float RayleighScatteringScaleFactor = 0.0331;
// const vec3 RayleighScatteringScale = vec3(0.005802f, 0.013558f, 0.033100f);
// const float RayleighAbsorptionScale = 0.0;

// const float MieScatteringScaleFactor = 1.0;//米氏散射系数
// uniform float gMieScatteringScale;
// const float MieAbsorptionScale = 1.0;//米氏吸收系数
// //FIXME 在UE中给的是0.000444f
// uniform float gMieAbsorptionScale;

// uniform float gMieAnisotropy;//米氏各向异性

// const vec3 OzoneAbsorptionScale = vec3(0.000650f, 0.001881f, 0.000085f);

// const int numScatteringSteps = 32;

// // 100M above the ground.
// vec3 viewPos = vec3(0.0, EarthBottomRadiusKm, 0.0);

// const vec2 tLUTRes = vec2(256.0, 64.0);
// const vec2 msLUTRes = vec2(32.0, 32.0);
// const vec2 distantLUTRes = vec2(32.0, 1.0);
// // Doubled the vertical skyLUT res from the paper, looks way
// // better for sunrise.
// const vec2 skyLUTRes = vec2(200.0, 200.0);

// const vec3 groundAlbedo = vec3(0.3);

// float getMiePhase(float cosTheta) {
// const float scale = 3.0/(8.0*PI_sky);

// float num = (1.0-gMieAnisotropy*gMieAnisotropy)*(1.0+cosTheta*cosTheta);
// float denom = (2.0+gMieAnisotropy*gMieAnisotropy)*pow((1.0 + gMieAnisotropy*gMieAnisotropy - 2.0*gMieAnisotropy*cosTheta), 1.5);

// return scale*num/denom;
// }

// float getRayleighPhase(float cosTheta) {
// const float k = 3.0/(16.0*PI_sky);
// return k*(1.0+cosTheta*cosTheta);
// }

// void getScatteringValues(vec3 pos,
//                         out vec3 rayleighScattering,
//                         out float mieScattering,
//                         out vec3 extinction) {
// float altitudeKM = length(pos)-EarthBottomRadiusKm;// * 1000.;
// // Note: Paper gets these switched up.
// float rayleighDensity = exp( -altitudeKM / gEarthRayleighScaleHeight);
// float mieDensity = exp( -altitudeKM / gEarthMieScaleHeight);

// rayleighScattering = gRayleighScatteringScale/RayleighScatteringScaleFactor*RayleighScatteringScale*rayleighDensity;
// float rayleighAbsorption = RayleighAbsorptionScale*rayleighDensity;

// mieScattering = MieScatteringScaleFactor*gMieScatteringScale*mieDensity;
// float mieAbsorption = gMieAbsorptionScale*MieAbsorptionScale*mieDensity;

// vec3 ozoneAbsorption = OzoneAbsorptionScale*max(0.0, 1.0 - abs(altitudeKM-25.0)/15.0);

// extinction = rayleighScattering + rayleighAbsorption + mieScattering + mieAbsorption + ozoneAbsorption;
// }

// float safeacos(const float x) {
// return acos(clamp(x, -1.0, 1.0));
// }

// // From https://gamedev.stackexchange.com/questions/96459/fast-ray-sphere-collision-code.
// float rayIntersectSphere(vec3 ro, vec3 rd, float rad) {
// float b = dot(ro, rd);
// float c = dot(ro, ro) - rad*rad;
// if (c > 0.0f && b > 0.0) return -1.0;
// float discr = b*b - c;
// if (discr < 0.0) return -1.0;
// // Special case: inside sphere, use far discriminant
// if (discr > b*b) return (-b + sqrt(discr));
// return -b - sqrt(discr);
// }
// // From https://www.shadertoy.com/view/wlBXWK
// vec2 rayIntersectSphere2D(
// vec3 start, // starting position of the ray
// vec3 dir, // the direction of the ray
// float radius // and the sphere radius
// ) {
// // ray-sphere intersection that assumes
// // the sphere is centered at the origin.
// // No intersection when result.x > result.y
// float a = dot(dir, dir);
// float b = 2.0 * dot(dir, start);
// float c = dot(start, start) - (radius * radius);
// float d = (b*b) - 4.0*a*c;
// if (d < 0.0) return vec2(1e5,-1e5);
// return vec2(
//     (-b - sqrt(d))/(2.0*a),
//     (-b + sqrt(d))/(2.0*a)
// );
// }

// vec3 getSphericalDir(float theta, float phi) {
//     float cosPhi = cos(phi);
//     float sinPhi = sin(phi);
//     float cosTheta = cos(theta);
//     float sinTheta = sin(theta);
//     return vec3(sinPhi*sinTheta, cosPhi, sinPhi*cosTheta);
// }

// vec3 getValFromDistantSkyLUT(sampler2D tex, vec3 sunDir){
// vec3 up = vec3(0.,1.,0.);
// \tfloat sunCosZenithAngle = dot(sunDir, up);
// vec2 uv = vec2(clamp(0.5 + 0.5*sunCosZenithAngle, 0.0, 1.0), 0.5);
// return texture(tex, uv).rgb;
// }
// /*
// * Same parameterization here.
// */
// vec3 getValFromTLUT(sampler2D tex, vec3 pos, vec3 sunDir) {
// float height = length(pos);
// vec3 up = pos / height;
// \t  float sunCosZenithAngle = dot(sunDir, up);
// vec2 uv = vec2(clamp(0.5 + 0.5*sunCosZenithAngle, 0.0, 1.0),
//                 max(0.0, min(1.0, (height - EarthBottomRadiusKm)/(EarthTopRadiusKm - EarthBottomRadiusKm))));
// return texture(tex, uv).rgb;
// }
// vec3 getValFromMultiScattLUT(sampler2D tex, vec3 pos, vec3 sunDir) {
// float height = length(pos);
// vec3 up = pos / height;
// \tfloat sunCosZenithAngle = dot(sunDir, up);
// vec2 uv = vec2(clamp(0.5 + 0.5*sunCosZenithAngle, 0.0, 1.0),
//                 max(0.0, min(1.0, (height - EarthBottomRadiusKm)/(EarthTopRadiusKm - EarthBottomRadiusKm))));
// return texture(tex, uv).rgb;
// }
// vec4 getValFromSkyViewLUT(sampler2D tex, vec3 pos, vec3 rayDir, vec3 sunDir) {
// float height = length(pos);
// vec3 up = pos / height;

// float horizonAngle = safeacos(sqrt(height * height - EarthBottomRadiusKm * EarthBottomRadiusKm) / height);
// float altitudeAngle = horizonAngle - acos(dot(rayDir, up)); // Between -PI/2 and PI/2
// float azimuthAngle; // Between 0 and 2*PI
// if (abs(altitudeAngle) > (0.5*PI_sky - .0001)) {
//     // Looking nearly straight up or down.
//     azimuthAngle = 0.0;
// } else {
//     vec3 right = cross(sunDir, up);
//     vec3 forward = cross(up, right);

//     vec3 projectedDir = normalize(rayDir - up*(dot(rayDir, up)));
//     float sinTheta = dot(projectedDir, right);
//     float cosTheta = dot(projectedDir, forward);
//     azimuthAngle = atan(sinTheta, cosTheta) + PI_sky;
// }

// // Non-linear mapping of altitude angle. See Section 5.3 of the paper.
// float v = 0.5 + 0.5*sign(altitudeAngle)*sqrt(abs(altitudeAngle)*2.0/PI_sky);
// vec2 uv = vec2(azimuthAngle / (2.0*PI_sky), v);
// uv.y += 0.02; // 下移边界

// return texture(tex, uv);
// }

// /*
// for aerial perpective
// */
// vec4 raymarchScattering(sampler2D TLUT, sampler2D MSLUT,
//                     vec3 pos,
//                     vec3 rayDir,
//                     vec3 sunDir,
//                     float tMax,
//                     float numSteps) {
// float cosTheta = dot(rayDir, sunDir);

// float miePhaseValue = getMiePhase(cosTheta);
// float rayleighPhaseValue = getRayleighPhase(-cosTheta);

// vec3 lum = vec3(0.0);
// vec3 transmittance = vec3(1.0);
// float t = 0.0;
// for (float i = 0.0; i < numSteps; i += 1.0) {
//     float newT = ((i + 0.3)/numSteps)*tMax;
//     float dt = newT - t;
//     t = newT;

//     vec3 newPos = pos + t*rayDir;

//     vec3 rayleighScattering, extinction;
//     float mieScattering;
//     getScatteringValues(newPos, rayleighScattering, mieScattering, extinction);

//     vec3 sampleTransmittance = exp(-dt*extinction);

//     vec3 sunTransmittance = getValFromTLUT(TLUT, newPos, sunDir);
//     vec3 psiMS = getValFromMultiScattLUT(MSLUT, newPos, sunDir);

//     vec3 rayleighInScattering = rayleighScattering*(rayleighPhaseValue*sunTransmittance + psiMS);
//     vec3 mieInScattering = mieScattering*(miePhaseValue*sunTransmittance + psiMS);
//     vec3 inScattering = (rayleighInScattering + mieInScattering);

//     // Integrated scattering within path segment.
//     vec3 scatteringIntegral = (inScattering - inScattering * sampleTransmittance) / extinction;

//     lum += scatteringIntegral*transmittance;

//     transmittance *= sampleTransmittance;
// }
// //简化
// return vec4(lum,transmittance.r);
// }

// /*
// * Do raymarching : builds skyview lut inside atmoshpere, raymarches directly outside atmosphere
// */
// vec3 raymarchScatteringInside(sampler2D TLUT, sampler2D MSLUT,
//                             vec3 pos,
//                             vec3 rayDir,
//                             vec3 sunDir,
//                             float tMax,
//                             float numSteps, out vec3 transmittance) {
// float cosTheta = dot(rayDir, sunDir);

// \tfloat miePhaseValue = getMiePhase(cosTheta);
// \tfloat rayleighPhaseValue = getRayleighPhase(-cosTheta);

// vec3 lum = vec3(0.0);
// float t = 0.0;
// for (float i = 0.0; i < numSteps; i += 1.0) {
//     float newT = ((i + 0.3)/numSteps)*tMax;
//     float dt = newT - t;
//     t = newT;

//     vec3 newPos = pos + t*rayDir;

//     vec3 rayleighScattering, extinction;
//     float mieScattering;
//     getScatteringValues(newPos, rayleighScattering, mieScattering, extinction);

//     vec3 sampleTransmittance = exp(-dt*extinction);

//     vec3 sunTransmittance = getValFromTLUT(TLUT, newPos, sunDir);
//     vec3 psiMS = getValFromMultiScattLUT(MSLUT, newPos, sunDir);

//     vec3 rayleighInScattering = rayleighScattering*(rayleighPhaseValue*sunTransmittance + psiMS);
//     vec3 mieInScattering = mieScattering*(miePhaseValue*sunTransmittance + psiMS);
//     vec3 inScattering = (rayleighInScattering + mieInScattering);

//     // Integrated scattering within path segment.
//     vec3 scatteringIntegral = (inScattering - inScattering * sampleTransmittance) / extinction;

//     lum += scatteringIntegral*transmittance;

//     transmittance *= sampleTransmittance;
// }
// return lum;
// }
// vec3 raymarchScatteringOutside(sampler2D TLUT, sampler2D MSLUT,
//                             vec3 viewPos,
//                             vec3 rayDir,
//                             vec3 sunDir,
//                             float numSteps, out vec3 transmittance) {

// vec2 atmos_intercept = rayIntersectSphere2D(viewPos, rayDir, EarthTopRadiusKm);
// float terra_intercept = rayIntersectSphere(viewPos, rayDir, EarthBottomRadiusKm);

// float mindist, maxdist;

// if (atmos_intercept.x < atmos_intercept.y){
//     // there is an atmosphere intercept!
//     // start at the closest atmosphere intercept
//     // trace the distance between the closest and farthest intercept
//     mindist = atmos_intercept.x > 0.0 ? atmos_intercept.x : 0.0;
// \t\tmaxdist = atmos_intercept.y > 0.0 ? atmos_intercept.y : 0.0;
// } else {
//     // no atmosphere intercept means no atmosphere!
//     return vec3(0.0);
// }

// // if in the atmosphere start at the camera
// if (length(viewPos) < EarthTopRadiusKm) mindist=0.0;

// // if there's a terra intercept that's closer than the atmosphere one,
// // use that instead!
// if (terra_intercept > 0.0){ // confirm valid intercepts
//     maxdist = terra_intercept;
// }

// // start marching at the min dist
// vec3 pos = viewPos + mindist * rayDir;

// float cosTheta = dot(rayDir, sunDir);

// \tfloat miePhaseValue = getMiePhase(cosTheta);
// \tfloat rayleighPhaseValue = getRayleighPhase(-cosTheta);

// vec3 lum = vec3(0.0);
// transmittance = vec3(1.0);
// float t = 0.0;
// for (float i = 0.0; i < numSteps; i += 1.0) {
//     float newT = ((i + 0.3)/numSteps)*(maxdist-mindist);
//     float dt = newT - t;
//     t = newT;

//     vec3 newPos = pos + t*rayDir;

//     vec3 rayleighScattering, extinction;
//     float mieScattering;

//     getScatteringValues(newPos, rayleighScattering, mieScattering, extinction);

//     vec3 sampleTransmittance = exp(-dt*extinction);

//     vec3 sunTransmittance = getValFromTLUT(TLUT, newPos, sunDir);
//     vec3 psiMS = 0.0*getValFromMultiScattLUT(MSLUT, newPos, sunDir);

//     vec3 rayleighInScattering = rayleighScattering*(rayleighPhaseValue*sunTransmittance + psiMS);
//     vec3 mieInScattering = mieScattering*(miePhaseValue*sunTransmittance + psiMS);
//     vec3 inScattering = (rayleighInScattering + mieInScattering);

//     // Integrated scattering within path segment.
//     vec3 scatteringIntegral = (inScattering - inScattering * sampleTransmittance) / extinction;

//     lum += scatteringIntegral*transmittance;

//     transmittance *= sampleTransmittance;
// }
// return lum;
// }
// vec3 jodieReinhardTonemap(vec3 c){
// // From: https://www.shadertoy.com/view/tdSXzD
// float l = dot(c, vec3(0.2126, 0.7152, 0.0722));
// vec3 tc = c / (c + 1.0);
// return mix(c / (l + 1.0), tc, tc);
// }

// `;

// ShaderChunk.HeightFogCommon = `
//         // Copyright Epic Games, Inc. All Rights Reserved.

// /*=============================================================================
// \tHeightFogCommon.usf:
// =============================================================================*/

// #ifndef PERMUTATION_SUPPORT_FOG_INSCATTERING_TEXTURE
// #define PERMUTATION_SUPPORT_FOG_INSCATTERING_TEXTURE (FEATURE_LEVEL >= FEATURE_LEVEL_SM4)
// #endif

// #ifndef PERMUTATION_SUPPORT_FOG_DIRECTIONAL_LIGHT_INSCATTERING
// #define PERMUTATION_SUPPORT_FOG_DIRECTIONAL_LIGHT_INSCATTERING 1
// #endif

// #ifndef PERMUTATION_SUPPORT_VOLUMETRIC_FOG
// #define PERMUTATION_SUPPORT_VOLUMETRIC_FOG (FEATURE_LEVEL >= FEATURE_LEVEL_SM4)
// #endif

// #ifndef PERMUTATION_SUPPORT_FOG_START_DISTANCE
// #define PERMUTATION_SUPPORT_FOG_START_DISTANCE 1
// #endif

// #ifndef PERMUTATION_SUPPORT_FOG_SECOND_TERM
// #define PERMUTATION_SUPPORT_FOG_SECOND_TERM 1
// #endif

// // #if INSTANCED_STEREO
// //   #if MATERIALBLENDING_ANY_TRANSLUCENT
// #if defined (INSTANCED_STEREO)
//   #if defined (MATERIALBLENDING_ANY_TRANSLUCENT)
//     #define FogStructISR TranslucentBasePass.Shared.FogISR
//   #else
//     #define FogStructISR OpaqueBasePass.Shared.FogISR
//   #endif
// #endif

// const float UE_FLT_EPSILON = 0.001f;
// const float UE_FLT_EPSILON2 = 0.01f;

// uniform float4 ExponentialFogParameters;
// uniform float4 ExponentialFogParameters2;
// uniform float4 ExponentialFogParameters3;
// uniform float4 ExponentialFogColorParameter;
// uniform float4 InscatteringLightDirection;
// uniform float4 DirectionalInscatteringColor;

// const float SkyAtmosphereHeightFogContribution = 1.;

// float Pow2(float X)
// {
// \treturn X * X;
// }

// const float3 SkyAtmosphereAmbientContributionColorScale = vec3(1.);
// // ExponentialFogParameters: FogDensity * exp2(-FogHeightFalloff * (CameraWorldPosition.z - FogHeight)) in x, FogHeightFalloff in y, MaxWorldObserverHeight in z, StartDistance in w.
// // ExponentialFogParameters2: FogDensitySecond * exp2(-FogHeightFalloffSecond * (CameraWorldPosition.z - FogHeightSecond)) in x, FogHeightFalloffSecond in y, FogDensitySecond in z, FogHeightSecond in w

// //注意 此处z修改成了是否会被大气颜色影响
// // ExponentialFogParameters3: FogDensity in x, FogHeight in y, whether to use cubemap fog color in z, FogCutoffDistance in w.
// // FogInscatteringTextureParameters: mip distance scale in x, bias in y, num mips in z

// float3 ComputeInscatteringColor(float3 CameraToReceiver, float CameraToReceiverLength)
// {
// \thalf3 Inscattering = ExponentialFogColorParameter.xyz;
// \tif(ExponentialFogParameters3.z > 0.){
// \t\t//受大气影响
// \t\tInscattering += SkyAtmosphereAmbientContributionColorScale.rgb * SkyAtmosphereHeightFogContribution * getValFromDistantSkyLUT(_DistantSkyLut, sunDirection).rgb * skyExposure;
// \t}
// \treturn Inscattering;
// }

// // Calculate the line integral of the ray from the camera to the receiver position through the fog density function
// // The exponential fog density function is d = GlobalDensity * exp(-HeightFalloff * z)
// float CalculateLineIntegralShared(float FogHeightFalloff, float RayDirectionY, float RayOriginTerms)
// {
// \tfloat Falloff = max(-127.0f, FogHeightFalloff * RayDirectionY);    // if it's lower than -127.0, then exp2() goes crazy in OpenGL's GLSL.
// \tfloat LineIntegral = ( 1.0f - exp2(-Falloff) ) / Falloff;
// \tfloat LineIntegralTaylor = log(2.0) - ( 0.5 * Pow2( log(2.0) ) ) * Falloff;\t\t// Taylor expansion around 0

// \treturn RayOriginTerms * ( abs(Falloff) > UE_FLT_EPSILON2 ? LineIntegral : LineIntegralTaylor );
// }

// // @param WorldPositionRelativeToCamera = WorldPosition - InCameraPosition
// half4 GetExponentialHeightFog(float3 WorldPositionRelativeToCamera, float ExcludeDistance)
// {
// \thalf MinFogOpacity = ExponentialFogColorParameter.w;
// \tfloat MaxWorldObserverHeight = ExponentialFogParameters.z;

// \tfloat3 WorldObserverOrigin = float3(cameraPos.x, min(cameraPos.y, MaxWorldObserverHeight),cameraPos.z); // Clamp z to max height

// \tfloat3 CameraToReceiver = WorldPositionRelativeToCamera;
// \tCameraToReceiver.y += cameraPos.y - WorldObserverOrigin.y; // Compensate this vector for clamping the observer height
// \tfloat CameraToReceiverLengthSqr = dot(CameraToReceiver, CameraToReceiver);
// \tfloat CameraToReceiverLengthInv = rsqrt(max(CameraToReceiverLengthSqr, 0.00000001f));
// \tfloat CameraToReceiverLength = CameraToReceiverLengthSqr * CameraToReceiverLengthInv;
// \thalf3 CameraToReceiverNormalized = CameraToReceiver * CameraToReceiverLengthInv;

// \tfloat RayOriginTerms = ExponentialFogParameters.x;
// \tfloat RayOriginTermsSecond = ExponentialFogParameters2.x;
// \tfloat RayLength = CameraToReceiverLength;
// \tfloat RayDirectionY = CameraToReceiver.y;

// \t// Factor in StartDistance
// #if PERMUTATION_SUPPORT_FOG_START_DISTANCE
// \tExcludeDistance = max(ExcludeDistance, ExponentialFogParameters.w);
// \tif (ExcludeDistance > 0.)
// \t{
// \t\tfloat ExcludeIntersectionTime = ExcludeDistance * CameraToReceiverLengthInv;
// \t\tfloat CameraToExclusionIntersectionY = ExcludeIntersectionTime * CameraToReceiver.y;
// \t\tfloat ExclusionIntersectionY = WorldObserverOrigin.y + CameraToExclusionIntersectionY;
// \t\tfloat ExclusionIntersectionToReceiverY = CameraToReceiver.y - CameraToExclusionIntersectionY;

// \t\t// Calculate fog off of the ray starting from the exclusion distance, instead of starting from the camera
// \t\tRayLength = (1.0f - ExcludeIntersectionTime) * CameraToReceiverLength;
// \t\tRayDirectionY = ExclusionIntersectionToReceiverY;

// \t\tfloat Exponent = max(-127.0f, ExponentialFogParameters.y * (ExclusionIntersectionY - ExponentialFogParameters3.y));
// \t\tRayOriginTerms = ExponentialFogParameters3.x * exp2(-Exponent);

// \t\tfloat ExponentSecond = max(-127.0f, ExponentialFogParameters2.y * (ExclusionIntersectionY - ExponentialFogParameters2.w));
// \t\tRayOriginTermsSecond = ExponentialFogParameters2.z * exp2(-ExponentSecond);
// \t}
// #endif

// \t// Calculate the "shared" line integral (this term is also used for the directional light inscattering) by adding the two line integrals together (from two different height falloffs and densities)
// \tfloat ExponentialHeightLineIntegralShared = CalculateLineIntegralShared(ExponentialFogParameters.y, RayDirectionY, RayOriginTerms);
// #if PERMUTATION_SUPPORT_FOG_SECOND_TERM
// \tExponentialHeightLineIntegralShared+= CalculateLineIntegralShared(ExponentialFogParameters2.y, RayDirectionY, RayOriginTermsSecond);
// #endif

// \tfloat ExponentialHeightLineIntegral = ExponentialHeightLineIntegralShared * RayLength;

// \thalf3 InscatteringColor = ComputeInscatteringColor(CameraToReceiver, CameraToReceiverLength);
// \thalf3 DirectionalInscattering = vec3(0.);

// \t// if InscatteringLightDirection.w is negative then it's disabled, otherwise it holds directional inscattering start distance
// \tif (InscatteringLightDirection.w >= 0.)
// \t{
// \t\tconst float UniformPhaseFunction = 1.0f / (4.0f*PI_sky);
// \t\thalf3 localDirectionalInscatteringColor;
// \t\thalf3 localDirectionalLightInscattering;
// \t\t// No need to test View.AtmosphereLightIlluminanceOnGroundPostTransmittance[0].a because InscatteringLightDirection.w above is doing the same test already.
// \t\tif(ExponentialFogParameters3.z > 0.){
// \t\t\t//受大气影响
// \t\t\tlocalDirectionalInscatteringColor = DirectionalInscatteringColor.xyz + SkyAtmosphereHeightFogContribution * SunOnGroundColor.rgb * UniformPhaseFunction;
// \t\t}else{
// \t\t\tlocalDirectionalInscatteringColor = DirectionalInscatteringColor.xyz;
// \t\t}
// \t\tlocalDirectionalLightInscattering = localDirectionalInscatteringColor * pow(saturate(dot(CameraToReceiverNormalized, sunDirection.xyz)), DirectionalInscatteringColor.w);

// \t\t// Calculate the line integral of the eye ray through the haze, using a special starting distance to limit the inscattering to the distance
// \t\tfloat DirectionalInscatteringStartDistance = InscatteringLightDirection.w;
// \t\tfloat DirExponentialHeightLineIntegral = ExponentialHeightLineIntegralShared * max(RayLength - DirectionalInscatteringStartDistance, 0.0f);
// \t\t// Calculate the amount of light that made it through the fog using the transmission equation
// \t\thalf DirectionalInscatteringFogFactor = saturate(exp2(-DirExponentialHeightLineIntegral));
// \t\t// Final inscattering from the light
// \t\tDirectionalInscattering = localDirectionalLightInscattering * (1. - DirectionalInscatteringFogFactor);
// \t}

// \t// Calculate the amount of light that made it through the fog using the transmission equation
// \thalf ExpFogFactor = max(saturate(exp2(-ExponentialHeightLineIntegral)), MinFogOpacity);

// \tif (ExponentialFogParameters3.w > 0. && CameraToReceiverLength > ExponentialFogParameters3.w)
// \t{
// \t\tExpFogFactor = 1.;
// \t\tDirectionalInscattering = vec3(0.);
// \t}

// half3 FogColor = (InscatteringColor) * (1. - ExpFogFactor) + DirectionalInscattering;
// return half4(max(FogColor, vec3(0.)), ExpFogFactor);
// }

// half4 CalculateHeightFog(float3 WorldPositionRelativeToCamera)
// {
// \tfloat ExcludeDistance = 0.;

// \tvec3 targetPosition = cameraPos + WorldPositionRelativeToCamera;
// \t//重新计算高度
// \ttargetPosition.y = length(targetPosition + vec3(0, _EarthRadius, 0)) - _EarthRadius;

// \tWorldPositionRelativeToCamera = targetPosition - cameraPos;
// \tfloat4 FogInscatteringAndOpacity = GetExponentialHeightFog(WorldPositionRelativeToCamera, ExcludeDistance);
// \treturn FogInscatteringAndOpacity;
// }
//         `;

ShaderChunk.VolumetricCloudUtities = `


vec3 _SunDirection;
vec3 _LightDirection;
vec3 _LightColor;
float _SkyExposure;
bool gAerialPerspectiveEnabled;


const float _EarthRadiusSqr = _EarthRadius * _EarthRadius;

float Square(float x)
{
return x * x;
}

float ComputeNormalizationFactor(float earthRadius, float lowerCloudRadius)
{
return sqrt((_EarthRadius + lowerCloudRadius) * (_EarthRadius + lowerCloudRadius) - _EarthRadius * earthRadius);
}



const float multiScattering = 0.5;
const float _MultiScattering = 1.0f - multiScattering * 0.95f;

uniform float _LowestCloudAltitude;//云的高度
uniform float _CloudThickness;//云的厚度
float _HighestCloudAltitude;
float _MiddleCloudAltitude;

float _HighestCloudRadius;
float _MiddleCloudRadius;
float _LowestCloudRadius;

vec2 _CloudRangeSquared;

uniform int uNumPrimarySteps;
int _NumPrimarySteps = 64;
uniform int _NumLightSteps;

vec4 _CloudMapTiling = vec4(1.,1.,0.,0.);

float _NormalizationFactor;

uniform float globalWindSpeed;//横向漂移速度
uniform vec2 _WindDirection;
vec2 _WindVector =  vec2(0.);


uniform float verticalShapeWindSpeed;//纵向变化速度
uniform float verticalErosionWindSpeed;//纵向腐蚀风速

float _VerticalShapeWindDisplacement = 0.;
float _VerticalErosionWindDisplacement = 0.;

const float _LargeWindSpeed = 0.5;
const float _MediumWindSpeed = 1.;
const float _SmallWindSpeed = 0.25;
const float altitudeDistortion = 0.5;
float _AltitudeDistortion = altitudeDistortion * 0.25f;

//Cloudy Preset

uniform float _ShapeFactor;
uniform float _ShapeScale;
uniform float _ErosionFactor;
uniform float _ErosionScale;
const float _MicroErosionFactor = 0.65f;
const float _MicroErosionScale = 300.0f;

uniform vec3 _ShapeOffset;
vec2 _ShapeNoiseOffset;
float _VerticalShapeNoiseOffset;


float absoluteCloudHighest;
float _MaxCloudDistance;
const float _ErosionOcclusion = 0.1;
const float _ErosionFactorCompensation = 0.75f;

uniform float densityMultiplier;
float _DensityMultiplier;

const float altitudeRange = 2000.0f;
float _MaxRayMarchingDistance;

uniform vec4 scatteringTint;//云的颜色，无透明度
vec4 _ScatteringTint;

const float _PowderEffectIntensity = 0.8;

float _FadeInStart;
float _FadeInDistance;

const float _ImprovedTransmittanceBlend = 0.;


// The number of octaves for the multi-scattering
#define NUM_MULTI_SCATTERING_OCTAVES 2
#define PHASE_FUNCTION_STRUCTURE float2
// Global offset to the high frequency noise
#define CLOUD_DETAIL_MIP_OFFSET 0.0
// Global offset for reaching the LUT/AO
#define CLOUD_LUT_MIP_OFFSET 1.0
// Density blow wich we consider the density is zero (optimization reasons)
#define CLOUD_DENSITY_TRESHOLD 0.001f
// Number of steps before we start the large steps
#define EMPTY_STEPS_BEFORE_LARGE_STEPS 8
// Forward eccentricity
#define FORWARD_ECCENTRICITY 0.7
// Forward eccentricity
#define BACKWARD_ECCENTRICITY 0.7
// Distance until which the erosion texture i used
#define MIN_EROSION_DISTANCE 3000.0
#define MAX_EROSION_DISTANCE 100000.0
// Value that is used to normalize the noise textures
#define NOISE_TEXTURE_NORMALIZATION_FACTOR 100000.0f
// Maximal distance until which the "skybox"
#define MAX_SKYBOX_VOLUMETRIC_CLOUDS_DISTANCE 200000.0f
#define MAX_SKYBOX_VOLUMETRIC_CLOUDS_INSIDE 200000.0f
#define MAX_SKYBOX_VOLUMETRIC_CLOUDS_MIDDLE 800000.0f
#define MAX_SKYBOX_VOLUMETRIC_CLOUDS_OUTSIDE 800000.0f
// Maximal size of a light step
#define LIGHT_STEP_MAXIMAL_SIZE 1000.0f

//#define CLOUDS_MICRO_EROSION 1.


// Noise textures for adding details
uniform sampler3D _Worley128RGBA;
// perlin32
uniform sampler3D _ErosionNoise;

uniform sampler2D msSampler;
uniform sampler2D tSampler;

// Ambient probe. Contains a convolution with Cornette Shank phase function so it needs to sample a different buffer.
float4[9] _VolumetricCloudsAmbientProbeBuffer;

// Ambient probe for volumetric contains a convolution with Cornette Shank phase function so it needs to sample a different buffer.
float3 EvaluateVolumetricAmbientProbe(float3 normalWS)
{
float4 SHCoefficients[7];
SHCoefficients[0] = _VolumetricCloudsAmbientProbeBuffer[0];
SHCoefficients[1] = _VolumetricCloudsAmbientProbeBuffer[1];
SHCoefficients[2] = _VolumetricCloudsAmbientProbeBuffer[2];
SHCoefficients[3] = _VolumetricCloudsAmbientProbeBuffer[3];
SHCoefficients[4] = _VolumetricCloudsAmbientProbeBuffer[4];
SHCoefficients[5] = _VolumetricCloudsAmbientProbeBuffer[5];
SHCoefficients[6] = _VolumetricCloudsAmbientProbeBuffer[6];
return SampleSH9(SHCoefficients, normalWS);
}

// Function that interects a ray with a sphere (optimized for very large sphere), returns up to two positives distances.
int RaySphereIntersection(float3 startWS, float3 dir, float radius, out float2 result)
{
float3 startPS = startWS + float3(0, _EarthRadius, 0);
float a = dot(dir, dir);
float b = 2.0 * dot(dir, startPS);
float c = dot(startPS, startPS) - (radius * radius);
float d = (b*b) - 4.0*a*c;
result = vec2(0.0);
int numSolutions = 0;
if (d >= 0.0)
{
    // Compute the values required for the solution eval
    float sqrtD = sqrt(d);
    float q = -0.5*(b + FastSign(b) * sqrtD);
    result = float2(c/q, q/a);
    // Remove the solutions we do not want
    numSolutions = 2;
    if (result.x < 0.0)
    {
        numSolutions--;
        result.x = result.y;
    }
    if (result.y < 0.0)
        numSolutions--;
}
// Return the number of solutions
return numSolutions;
}

// Function that interects a ray with a sphere (optimized for very large sphere), and says if there is at least one intersection
bool RaySphereIntersection(float3 startWS, float3 dir, float radius)
{
float3 startPS = startWS + float3(0, _EarthRadius, 0);
float a = dot(dir, dir);
float b = 2.0 * dot(dir, startPS);
float c = dot(startPS, startPS) - (radius * radius);
float d = (b * b) - 4.0 * a * c;
bool flag = false;
if (d >= 0.0)
{
    // Compute the values required for the solution eval
    float sqrtD = sqrt(d);
    float q = -0.5 * (b + FastSign(b) * sqrtD);
    float2 result = float2(c/q, q/a);
    flag = result.x > 0.0 || result.y > 0.0;
}
return flag;
}

// Function that intersects a ray with a plane and returns a flag and the intersection point
bool IntersectPlane(float3 ray_originWS, float3 ray_dir, float3 pos, float3 normal, out float t)
{
float3 ray_originPS = ray_originWS + float3(0, _EarthRadius, 0);
float denom = dot(normal, ray_dir);
bool flag = false;
t = -1.0f;
if (abs(denom) > 1e-6)
{
    float3 d = pos - ray_originPS;
    t = dot(d, normal) / denom;
    flag = (t >= 0.);
}
return flag;
}

// Structure that holds all the lighting data required to light the cloud particles
struct EnvironmentLighting
{
// Light direction (point to sun)
float3 sunDirection;

// Light intensity/color of the sun, this already takes into account the atmospheric scattering
float3 sunColor0;
float3 sunColor1;

// Ambient term from the ambient probe
float3 ambientTermTop;
float3 ambientTermBottom;

// Angle between the light and the ray direction
float cosAngle;

// Phase functions for the individual
PHASE_FUNCTION_STRUCTURE phaseFunction;
};
float ComputeCosineOfHorizonAngle(float r)
{
float R      = _EarthRadius;
float sinHor = R / r;
return -sqrt(saturate(1. - sinHor * sinHor));
}
// Use TransmittionLut to compute sun color
void EvaluateSunColorAttenuation(float3 evaluationPointWS, float3 sunDirection, inout float3 sunColor)
{
//FIXME NO EARTH SHADOW
// float3 X = evaluationPointWS;
// float3 C = vec3(0.,-_EarthRadius,0.);
// float r        = distance(X, C);
// float cosHoriz = ComputeCosineOfHorizonAngle(r);
// float cosTheta = dot(X - C, sunDirection) / r;
// if (cosTheta >= cosHoriz){
//     vec3 pos = viewPos + evaluationPointWS/1e3;
//     vec3 transmittion = getValFromTLUT(tSampler, pos, sunDirection);
//     sunColor *= transmittion;
// }else{
//     sunColor = vec3(0.);
// }

vec3 pos = viewPos + evaluationPointWS/1e3;
vec3 transmittion = getValFromTLUT(tSampler, pos, sunDirection);
sunColor *= transmittion;
}

// Structure that holds all the data required for the cloud ray marching
struct CloudRay
{
// 像素的深度值
float depthValue;
// 射线在世界空间中的原点
float3 originWS;
// 射线在世界空间中的方向
float3 direction;
// 到达远平面或遮挡物之前的最大光线长度
float maxRayLength;
// 标记来跟踪我们是否在云层内
float insideClouds;
// 到地心距离
float toEarthCenter;
// 集成噪声
float integrationNoise;
// 环境照明
EnvironmentLighting envLighting;
};
// Phase term function
float HenyeyGreenstein(float cosAngle, float g)
{
// There is a mistake in the GPU Gem7 Paper, the result should be divided by 1/(4.PI)
float g2 = g * g;
return (1.0 / (4.0 * PI_sky)) * (1.0 - g2) / PositivePow(1.0 + g2 - 2.0 * g * cosAngle, 1.5);
}

// Functions that evaluates all the lighting data that will be needed by the cloud ray
EnvironmentLighting EvaluateEnvironmentLighting(CloudRay ray, float3 entryEvaluationPointWS, float3 exitEvaluationPointWS)
{
// Sun parameters
EnvironmentLighting lighting;
lighting.sunDirection = _LightDirection.xyz;
lighting.sunColor0 = _LightColor.xyz * _SkyExposure;
lighting.sunColor1 = lighting.sunColor0;

float3 DistantSkyLightLuminance = getValFromDistantSkyLUT(_DistantSkyLut,_LightDirection);


// vec3 skyColor = DistantSkyLightLuminance;
// float brightness = (skyColor.r + skyColor.g + skyColor.b)/3.;
lighting.ambientTermTop = DistantSkyLightLuminance * _SkyExposure;//SampleSH9(_VolumetricCloudsAmbientProbeBuffer, float3(0, 1, 0)) * GetCurrentExposureMultiplier();
//暂时底部直接distantSky的亮度
lighting.ambientTermBottom = lighting.ambientTermTop;//SampleSH9(_VolumetricCloudsAmbientProbeBuffer, float3(0, -1, 0)) * GetCurrentExposureMultiplier();

// evaluate the attenuation at both points (entrance and exit of the cloud layer)
EvaluateSunColorAttenuation(entryEvaluationPointWS, lighting.sunDirection, lighting.sunColor0);
EvaluateSunColorAttenuation(exitEvaluationPointWS, lighting.sunDirection, lighting.sunColor1);

// Evaluate cos of the theta angle between the view and light vectors
lighting.cosAngle = dot(ray.direction, lighting.sunDirection);

// Evaluate the phase function for each of the octaves
float forwardP = HenyeyGreenstein(lighting.cosAngle, FORWARD_ECCENTRICITY * PositivePow(_MultiScattering, 0));
float backwardsP = HenyeyGreenstein(lighting.cosAngle, -BACKWARD_ECCENTRICITY * PositivePow(_MultiScattering, 0));
lighting.phaseFunction[0] = forwardP + backwardsP;

#if NUM_MULTI_SCATTERING_OCTAVES >= 2
forwardP = HenyeyGreenstein(lighting.cosAngle, FORWARD_ECCENTRICITY * PositivePow(_MultiScattering, 1));
backwardsP = HenyeyGreenstein(lighting.cosAngle, -BACKWARD_ECCENTRICITY * PositivePow(_MultiScattering, 1));
lighting.phaseFunction[1] = forwardP + backwardsP;
#endif

#if NUM_MULTI_SCATTERING_OCTAVES >= 3
forwardP = HenyeyGreenstein(lighting.cosAngle, FORWARD_ECCENTRICITY * PositivePow(_MultiScattering, 2));
backwardsP = HenyeyGreenstein(lighting.cosAngle, -BACKWARD_ECCENTRICITY * PositivePow(_MultiScattering, 2));
lighting.phaseFunction[2] = forwardP + backwardsP;
#endif

return lighting;
}

// Function that evaluates the sun color along the ray
float3 EvaluateSunColor(EnvironmentLighting envLighting, float relativeRayDistance)
{
return lerp(envLighting.sunColor0, envLighting.sunColor1, relativeRayDistance);
}

// Density remapping function
float DensityRemap(float x, float a, float b, float c, float d)
{
return (((x - a) / (b - a)) * (d - c)) + c;
}

// Horizon zero dawn technique to darken the cloud
float PowderEffect(float cloudDensity, float cosAngle, float intensity)
{
float powderEffect = 1.0 - exp(-cloudDensity * 4.0);
powderEffect = saturate(powderEffect * 2.0);
return lerp(1.0, lerp(1.0, powderEffect, smoothstep(0.5, -0.5, cosAngle)), intensity);
}


// Structure that describes the ray marching ranges that we should be iterating on
struct RayMarchRange
{
// The start of the range
float start;
// The length of the range
float distance;
bool intersectEarth;
};

bool GetCloudVolumeIntersection(float3 originWS, float3 dir, float insideClouds, float toEarthCenter, out RayMarchRange rayMarchRange)
{
rayMarchRange.start = 0.;
rayMarchRange.distance = 0.;

// intersect with all three spheres
float2 intersectionInter, intersectionOuter;
int numInterInner = RaySphereIntersection(originWS, dir, _LowestCloudAltitude + _EarthRadius, intersectionInter);
int numInterOuter = RaySphereIntersection(originWS, dir, _HighestCloudAltitude + _EarthRadius, intersectionOuter);
bool intersectEarth = RaySphereIntersection(originWS, dir, insideClouds < -1.5 ? toEarthCenter : _EarthRadius);
rayMarchRange.intersectEarth = intersectEarth;

// Did we achieve any intersection ?
bool intersect = numInterInner > 0 || numInterOuter > 0;

// If we are inside the lower cloud bound
if (insideClouds < -0.5)
{
    // The ray starts at the first intersection with the lower bound and goes up to the first intersection with the outer bound
    rayMarchRange.start = intersectionInter.x;
    rayMarchRange.distance = intersectionOuter.x - intersectionInter.x;
}
else if (insideClouds == 0.0)
{
    // If we are inside, the ray always starts at 0
    rayMarchRange.start = 0.;

    // if we intersect the earth, this means the ray has only one range
    if (intersectEarth)
        rayMarchRange.distance = intersectionInter.x;
    // if we do not untersect the earth and the lower bound. This means the ray exits to outer space
    else if(numInterInner == 0)
        rayMarchRange.distance = intersectionOuter.x;
    // If we do not intersect the earth, but we do intersect the lower bound, we have two ranges.
    else
        rayMarchRange.distance = intersectionInter.x;
}
// We are in outer space
else
{
    // We always start from our intersection with the outer bound
    rayMarchRange.start = intersectionOuter.x;

    // If we intersect the earth, ony one range
    if(intersectEarth)
        rayMarchRange.distance = intersectionInter.x - intersectionOuter.x;
    else
    {
        // If we do not intersection the lower bound, the ray exits from the upper bound
        if(numInterInner == 0)
            rayMarchRange.distance = intersectionOuter.y - intersectionOuter.x;
        else
            rayMarchRange.distance = intersectionInter.x - intersectionOuter.x;
    }
}
// Mke sure we cannot go beyond what the number of samples
rayMarchRange.distance = clamp(0., rayMarchRange.distance, _MaxRayMarchingDistance);

// Return if we have an intersection
return intersect;
}

// Structure that holds all the data used to define the cloud density of a point in space
struct CloudCoverageData
{
// From a top down view, in what proportions this pixel has cloud
float coverage;
// From a top down view, in what proportions this pixel has cloud
float rainClouds;
// Value that allows us to request the cloudtype using the density
float cloudType;
// Maximal cloud height
float maxCloudHeight;
};

// Function that returns if a given point in planet space position in inside or outside the cloud volume
bool PointInsideCloudVolume(float3 positionPS)
{
float toEarthCenter2 = dot(positionPS, positionPS);
return toEarthCenter2 <= _CloudRangeSquared.y && toEarthCenter2 >= _CloudRangeSquared.x;
}

// Function that returns the normalized height inside the cloud layer
float EvaluateNormalizedCloudHeight(float3 positionPS)
{
return (length(positionPS) - (_LowestCloudAltitude + _EarthRadius)) / ((_HighestCloudAltitude + _EarthRadius) - (_LowestCloudAltitude + _EarthRadius));
}

// Animation of the cloud map position
float3 AnimateCloudMapPosition(float3 positionPS)
{
return positionPS + float3(_WindVector.x, 0.0, _WindVector.y) * _LargeWindSpeed;
}

// Animation of the cloud shape position
float3 AnimateShapeNoisePosition(float3 positionPS)
{
// We reduce the top-view repetition of the pattern
positionPS.y += (positionPS.x / 3.0f + positionPS.z / 7.0f);
// We add the contribution of the wind displacements
return positionPS + float3(_WindVector.x, 0.0, _WindVector.y) * _MediumWindSpeed + float3(0.0, _VerticalShapeWindDisplacement, 0.0);
}

// Animation of the cloud erosion position
float3 AnimateErosionNoisePosition(float3 positionPS)
{
return positionPS + float3(_WindVector.x, 0.0, _WindVector.y) * _SmallWindSpeed + float3(0.0, _VerticalErosionWindDisplacement, 0.0);
}

struct CloudProperties
{
// Normalized float that tells the "amount" of cloud that is at a given location
float density;
// Ambient occlusion for the ambient probe
float ambientOcclusion;
// Normalized value that tells us the height within the cloud volume (vertically)
float height;
// Transmittance of the cloud
float sigmaT;
};

//高层云
const vec3 densityErosionAOData0[32] = vec3[](
vec3(0.0039,1.0000,1.0000),vec3(0.0039,1.0000,1.0000),vec3(0.0039,1.0000,1.0000),vec3(0.0039,1.0000,1.0000),vec3(0.0039,1.0000,0.9922),vec3(0.0039,1.0000,0.9922),vec3(0.0039,1.0000,0.9922),vec3(0.0039,1.0000,0.9922),vec3(0.0078,0.9961,0.9922),vec3(0.0667,0.9412,0.9765),vec3(0.6549,0.9255,0.9882),vec3(0.9569,0.9373,0.9882),vec3(0.9608,0.9686,0.9961),vec3(0.7490,0.9843,0.9922),vec3(0.3255,0.9882,0.9882),vec3(0.0275,0.9922,0.9725),vec3(0.0039,1.0000,0.9922),vec3(0.0039,1.0000,0.9922),vec3(0.0039,1.0000,0.9922),vec3(0.0039,1.0000,0.9922),vec3(0.0039,1.0000,1.0000),vec3(0.0039,1.0000,1.0000),vec3(0.0039,1.0000,1.0000),vec3(0.0039,1.0000,1.0000),vec3(0.0039,1.0000,1.0000),vec3(0.0039,1.0000,1.0000),vec3(0.0039,1.0000,1.0000),vec3(0.0039,1.0000,1.0000),vec3(0.0039,1.0000,1.0000),vec3(0.0039,1.0000,1.0000),vec3(0.0039,1.0000,1.0000),vec3(0.0039,1.0000,1.0000)
);
//双层云
const vec3 densityErosionAOData1[32] = vec3[](
vec3(0.0745,0.9098,0.9725),vec3(0.6941,0.8627,0.9804),vec3(0.9725,0.8863,0.9647),vec3(0.9882,0.9412,0.8627),vec3(0.9804,0.9765,0.8314),vec3(0.9255,0.9922,0.9020),vec3(0.4000,0.9882,0.9608),vec3(0.0431,0.9843,0.9765),vec3(0.0039,0.9961,0.9882),vec3(0.0392,0.9608,1.0000),vec3(0.2627,0.9255,0.9725),vec3(0.8627,0.9765,1.0000),vec3(0.9490,0.9725,0.9882),vec3(0.5922,0.9843,0.9961),vec3(0.0745,0.9765,0.9804),vec3(0.0353,0.9922,0.9922),vec3(0.0078,0.9961,1.0000),vec3(0.0039,1.0000,1.0000),vec3(0.0039,1.0000,1.0000),vec3(0.0039,1.0000,1.0000),vec3(0.0039,1.0000,1.0000),vec3(0.0039,1.0000,1.0000),vec3(0.0039,1.0000,1.0000),vec3(0.0039,1.0000,1.0000),vec3(0.0039,1.0000,1.0000),vec3(0.0039,1.0000,1.0000),vec3(0.0039,1.0000,1.0000),vec3(0.0039,1.0000,1.0000),vec3(0.0039,1.0000,1.0000),vec3(0.0039,1.0000,1.0000),vec3(0.0039,1.0000,1.0000),vec3(0.0039,1.0000,1.0000)
);
//积云
const vec3 densityErosionAOData2[32] = vec3[](
vec3(0.0706,0.9098,0.9686),vec3(0.7020,0.8588,0.9843),vec3(0.9765,0.8863,0.9451),vec3(0.9922,0.9373,0.8549),vec3(0.9804,0.9804,0.8353),vec3(0.9176,0.9922,0.8824),vec3(0.3804,0.9843,0.9686),vec3(0.0314,0.9882,0.9804),vec3(0.0039,1.0000,0.9922),vec3(0.0039,1.0000,0.9922),vec3(0.0039,1.0000,0.9922),vec3(0.0039,1.0000,0.9922),vec3(0.0039,1.0000,1.0000),vec3(0.0039,1.0000,1.0000),vec3(0.0039,1.0000,1.0000),vec3(0.0039,1.0000,1.0000),vec3(0.0039,1.0000,1.0000),vec3(0.0039,1.0000,1.0000),vec3(0.0039,1.0000,1.0000),vec3(0.0039,1.0000,1.0000),vec3(0.0039,1.0000,1.0000),vec3(0.0039,1.0000,1.0000),vec3(0.0039,1.0000,1.0000),vec3(0.0039,1.0000,1.0000),vec3(0.0039,1.0000,1.0000),vec3(0.0039,1.0000,1.0000),vec3(0.0039,1.0000,1.0000),vec3(0.0039,1.0000,1.0000),vec3(0.0039,1.0000,1.0000),vec3(0.0039,1.0000,1.0000),vec3(0.0039,1.0000,1.0000),vec3(0.0039,1.0000,1.0000)
);
//积雨云
const vec3 densityErosionAOData3[32] = vec3[](
vec3(0.0824,0.9059,0.9686),vec3(0.6980,0.8314,0.9882),vec3(0.9647,0.8157,0.8941),vec3(1.0000,0.8157,0.7804),vec3(0.9961,0.8471,0.7490),vec3(0.9961,0.8784,0.7451),vec3(0.9961,0.8902,0.7216),vec3(0.9922,0.9020,0.6863),vec3(0.9843,0.9059,0.6627),vec3(0.9843,0.9098,0.6471),vec3(0.9882,0.9137,0.6392),vec3(0.9922,0.9216,0.6314),vec3(0.9882,0.9216,0.6078),vec3(0.9882,0.9255,0.5922),vec3(0.9843,0.9216,0.5765),vec3(0.9804,0.9216,0.5686),vec3(0.9843,0.9216,0.5765),vec3(0.9725,0.9294,0.5961),vec3(0.9451,0.9373,0.6196),vec3(0.8941,0.9490,0.6314),vec3(0.8039,0.9490,0.6353),vec3(0.7176,0.9608,0.6549),vec3(0.6431,0.9686,0.6863),vec3(0.5882,0.9686,0.7059),vec3(0.5020,0.9804,0.7294),vec3(0.4275,0.9843,0.7490),vec3(0.3490,0.9882,0.7686),vec3(0.2784,0.9961,0.8549),vec3(0.1686,0.9961,0.9804),vec3(0.0314,0.9843,0.9843),vec3(0.0000,1.0000,0.9843),vec3(0.0039,0.9961,1.0000)
);

//云的类型
vec3 densityErosionAOData[32];
uniform int cloudType;

// Function that evaluates the coverage data for a given point in planet space
void GetCloudCoverageData(float3 positionPS, out CloudCoverageData data)
{
// Convert the position into dome space and center the texture is centered above (0, 0, 0)
float2 normalizedPosition = AnimateCloudMapPosition(positionPS).xz / _NormalizationFactor * _CloudMapTiling.xy + _CloudMapTiling.zw - 0.5;
float4 cloudMapData =  float4(0.9f, 0.0f, 0.3f, 1.0f);
// 可以自定义
//float4 cloudMapData =  SAMPLE_TEXTURE2D_LOD(_CloudMapTexture, s_linear_repeat_sampler, float2(normalizedPosition), 0);
data.coverage = cloudMapData.x;
data.rainClouds = cloudMapData.y;
data.cloudType = cloudMapData.z;
data.maxCloudHeight = cloudMapData.w;
}

// Function that evaluates the cloud properties at a given absolute world space position
void EvaluateCloudProperties(float3 positionWS, float noiseMipOffset, float erosionMipOffset, bool cheapVersion, bool lightSampling, bool isFirstSample,
                        out CloudProperties properties)
{
// Convert to planet space
float3 positionPS = positionWS + float3(0, _EarthRadius, 0);

// Initliaze all the values to 0 in case
properties.density = 0.;
properties.height = 0.;
properties.sigmaT = 0.;

// By default the ambient occlusion is 1.0
properties.ambientOcclusion = 1.0;

// If the next sampling point is not inside the coud volume the density
if ((!isFirstSample && !PointInsideCloudVolume(positionPS)) || positionPS.y < 0.0f){
    return;
}

// Compute the normalized position for the three channels
float3 normalizedPos = positionPS / _NormalizationFactor;

// Evaluate the normalized height of the position within the cloud volume
properties.height = EvaluateNormalizedCloudHeight(positionPS);

// Evaluate the generic sampling coordinates
float3 baseNoiseSamplingCoordinates = float3(AnimateShapeNoisePosition(positionPS).xzy / NOISE_TEXTURE_NORMALIZATION_FACTOR) * _ShapeScale - float3(_ShapeNoiseOffset.x, _ShapeNoiseOffset.y, _VerticalShapeNoiseOffset);

// Evaluate the coordinates at which the noise will be sampled and apply wind displacement
baseNoiseSamplingCoordinates += properties.height * float3(_WindDirection.x, _WindDirection.y, 0.0f) * _AltitudeDistortion;

// Read the low frequency Perlin-Worley and Worley noises
float lowFrequencyNoise = texture(_Worley128RGBA, baseNoiseSamplingCoordinates.xyz, noiseMipOffset).r;



// Evaluate the cloud coverage data for this position
CloudCoverageData cloudCoverageData;
GetCloudCoverageData(positionPS, cloudCoverageData);
// If this region of space has no cloud coverage, exit right away
if (cloudCoverageData.coverage <= CLOUD_DENSITY_TRESHOLD || cloudCoverageData.maxCloudHeight < properties.height)
    return;

// 直接用载入的数据
float offset = properties.height * 31.;
float offsetIdx = floor(offset);

float3 densityErosionAO = densityErosionAOData[int(offsetIdx)];

float offsetLeft = offset - offsetIdx;
if(offsetLeft > 0.){
    // Linear interlop
    densityErosionAO = mix(densityErosionAO,densityErosionAOData[int(offsetIdx)+1],offsetLeft);
}

// Adjust the shape and erosion factor based on the LUT and the coverage
float shapeFactor = lerp(0.1, 1.0, _ShapeFactor) * densityErosionAO.y;
float erosionFactor = _ErosionFactor * densityErosionAO.y;
#if defined(CLOUDS_MICRO_EROSION)
float microDetailFactor = _MicroErosionFactor * densityErosionAO.y;
#endif


// Combine with the low frequency noise, we want less shaping for large cloud
lowFrequencyNoise = lerp(1.0, lowFrequencyNoise, shapeFactor);

float base_cloud = 1.0 - densityErosionAO.x * cloudCoverageData.coverage * (1.0 - shapeFactor);


base_cloud = saturate(DensityRemap(lowFrequencyNoise, base_cloud, 1.0, 0.0, 1.0)) * cloudCoverageData.coverage * cloudCoverageData.coverage;
// Weight the ambient occlusion's contribution
properties.ambientOcclusion = densityErosionAO.z;

// Change the sigma based on the rain cloud data
// FIXME the origin value is (0.04 , 0.12)
properties.sigmaT = lerp(0.04, 0.12, cloudCoverageData.rainClouds);

// The ambient occlusion value that is baked is less relevant if there is shaping or erosion, small hack to compensate that
float ambientOcclusionBlend = saturate(1.0 - max(erosionFactor, shapeFactor) * 0.5);
properties.ambientOcclusion = lerp(1.0, properties.ambientOcclusion, ambientOcclusionBlend);

// Apply the erosion for nifer details
if (!cheapVersion)
{
    float3 erosionCoords = AnimateErosionNoisePosition(positionPS) / NOISE_TEXTURE_NORMALIZATION_FACTOR * _ErosionScale;
    float erosionNoise = 1.0 - texture(_ErosionNoise, erosionCoords, CLOUD_DETAIL_MIP_OFFSET + erosionMipOffset).x;
    erosionNoise = lerp(0.0, erosionNoise, erosionFactor * 0.75f * cloudCoverageData.coverage * _ErosionFactorCompensation);
    properties.ambientOcclusion = saturate(properties.ambientOcclusion - sqrt(erosionNoise * _ErosionOcclusion));
    base_cloud = DensityRemap(base_cloud, erosionNoise, 1.0, 0.0, 1.0);

    #if defined(CLOUDS_MICRO_EROSION)
    float3 fineCoords = AnimateErosionNoisePosition(positionPS) / (NOISE_TEXTURE_NORMALIZATION_FACTOR) * _MicroErosionScale;
    float fineNoise = 1.0 - texture(_ErosionNoise, fineCoords, CLOUD_DETAIL_MIP_OFFSET + erosionMipOffset).x;
    fineNoise = lerp(0.0, fineNoise, microDetailFactor * 0.5f * cloudCoverageData.coverage * _ErosionFactorCompensation);
    base_cloud = DensityRemap(base_cloud, fineNoise, 1.0, 0.0, 1.0);
    #endif
}

// Given that we are not sampling the erosion texture, we compensate by substracting an erosion value
if (lightSampling)
{
    base_cloud -= erosionFactor * 0.1;
    #if defined(CLOUDS_MICRO_EROSION)
    base_cloud -= microDetailFactor * 0.15;
    #endif
}
// Make sure we do not send any negative values
base_cloud = max(0., base_cloud);

// Attenuate everything by the density multiplier
properties.density = base_cloud * _DensityMultiplier;
}

// Structure that holds the result of our volumetric ray
struct VolumetricRayResult
{
// 来自云的照明量
float3 inScattering;
// 透过云层的透光率
float transmittance;
// 云的平均距离
float meanDistance;
// 定义射线是否有效的标志
bool invalidRay;

\tfloat tAPWeightedSum;
\tfloat tAPWeightsSum;
};

// Function that intersects a ray in absolute world space, the ray is guaranteed to start inside the volume
bool GetCloudVolumeIntersection_Light(float3 originWS, float3 dir, out float totalDistance)
{
// Given that this is a light ray, it will always start from inside the volume and is guaranteed to exit
float2 intersection, intersectionEarth;
RaySphereIntersection(originWS, dir, _HighestCloudAltitude + _EarthRadius, intersection);
bool intersectEarth = RaySphereIntersection(originWS, dir, _EarthRadius);
totalDistance = intersection.x;
// If the ray intersects the earth, then the sun is occlued by the earth
return !intersectEarth;
}

// Function that evaluates the luminance at a given cloud position (only the contribution of the sun)
float3 EvaluateSunLuminance(float3 positionWS, float3 sunDirection, float3 sunColor, float powderEffect, PHASE_FUNCTION_STRUCTURE phaseFunction)
{
// Compute the Ray to the limits of the cloud volume in the direction of the light
float totalLightDistance = 0.0;
float3 luminance = float3(0.0, 0.0, 0.0);

float _NumLightStepsF = float(_NumLightSteps);
// If we early out, this means we've hit the earth itself
if (GetCloudVolumeIntersection_Light(positionWS, sunDirection, totalLightDistance))
{
    // Because of the very limited numebr of light steps and the potential humongous distance to cover, we decide to potnetially cover less and make it more useful
    totalLightDistance = clamp(totalLightDistance, 0., _NumLightStepsF * LIGHT_STEP_MAXIMAL_SIZE);

    // Apply a small bias to compensate for the imprecision in the ray-sphere intersection at world scale.
    totalLightDistance += 5.0f;

    // Compute the size of the current step
    float intervalSize = totalLightDistance / _NumLightStepsF;

    // Sums the ex
    float extinctionSum = 0.;

    // Collect total density along light ray.
    float lastDist = 0.;
    for (int j = 0; j < _NumLightSteps; j++)
    {
        // Here we intentionally do not take the right step size for the first step
        // as it helps with darkening the cloud a bit more than they should at low light samples
        float dist = intervalSize * (0.25 + float(j));

        // Evaluate the current sample point
        float3 currentSamplePointWS = positionWS + sunDirection * dist;
        // Get the cloud properties at the sample point
        CloudProperties lightRayCloudProperties;
        EvaluateCloudProperties(currentSamplePointWS, 3.0f * float(j) / _NumLightStepsF, 0.0, true, true, false, lightRayCloudProperties);

        // Normally we would evaluate the transmittance at each step and multiply them
        // but given the fact that exp exp (extinctionA) * exp(extinctionB) = exp(extinctionA + extinctionB)
        // We can sum the extinctions and do the extinction only once
        extinctionSum += max(lightRayCloudProperties.density * lightRayCloudProperties.sigmaT, 1e-6);

        // Move on to the next step
        lastDist = dist;
    }

    // Compute the luminance for each octave
    float3 sunColorXPowderEffect = sunColor * powderEffect;
    float3 extinction = intervalSize * _ScatteringTint.xyz * extinctionSum;
    for (int o = 0; o < NUM_MULTI_SCATTERING_OCTAVES; ++o)
    {
        float msFactor = PositivePow(_MultiScattering, o);
        float3 tranmittance = exp(-extinction * msFactor);
        luminance += tranmittance * sunColorXPowderEffect * phaseFunction[o] * msFactor;
    }
}

// return the combined luminance
return luminance;
}

// Evaluates the inscattering from this position
void EvaluateCloud(CloudProperties cloudProperties, EnvironmentLighting envLighting,
            float3 currentPositionWS, float stepSize, float relativeRayDistance,
            inout VolumetricRayResult volumetricRay)
{
// Apply the extinction
float extinction = cloudProperties.density * cloudProperties.sigmaT;
float transmittance = exp(-extinction * stepSize);

// Compute the powder effect
float powder_effect = PowderEffect(cloudProperties.density, envLighting.cosAngle, _PowderEffectIntensity);

// Evaluate the sun color at the position
float3 sunColor = EvaluateSunColor(envLighting, relativeRayDistance);

// Evaluate the sun's luminance
float3 totalLuminance = EvaluateSunLuminance(currentPositionWS, envLighting.sunDirection, sunColor, powder_effect, envLighting.phaseFunction);


// Add the environement lighting contribution
totalLuminance += lerp(envLighting.ambientTermBottom, envLighting.ambientTermTop, cloudProperties.height) * cloudProperties.ambientOcclusion;

// Note: This is an alterated version of the  "Energy-conserving analytical integration"
// For some reason the divison by the clamped extinction just makes it all wrong.
float3 integScatt = (totalLuminance - totalLuminance * transmittance);
volumetricRay.inScattering += integScatt * volumetricRay.transmittance;
volumetricRay.transmittance *= transmittance;
}

// Global attenuation of the density based on the camera distance
float DensityFadeValue(float distanceToCamera)
{
return saturate((distanceToCamera - _FadeInStart) / (_FadeInStart + _FadeInDistance));
}

// Evaluate the erosion mip offset based on the camera distance
float ErosionMipOffset(float distanceToCamera)
{
return lerp(0.0, 4.0, saturate((distanceToCamera - MIN_EROSION_DISTANCE) / (MAX_EROSION_DISTANCE - MIN_EROSION_DISTANCE)));
}

VolumetricRayResult TraceVolumetricRay(CloudRay cloudRay)
{
// Initiliaze the volumetric ray
VolumetricRayResult volumetricRay;
volumetricRay.inScattering = vec3(0.0);
volumetricRay.transmittance = 1.0;
volumetricRay.meanDistance = _MaxCloudDistance;
volumetricRay.invalidRay = true;

float _NumPrimaryStepsF = float(_NumPrimarySteps);

// Determine if ray intersects bounding volume, if the ray does not intersect the cloud volume AABB, skip right away
RayMarchRange rayMarchRange;
if (GetCloudVolumeIntersection(cloudRay.originWS, cloudRay.direction, cloudRay.insideClouds, cloudRay.toEarthCenter, rayMarchRange))
{
    if (cloudRay.maxRayLength >= rayMarchRange.start)
    {
        // Initialize the depth for accumulation
        volumetricRay.meanDistance = 0.0;

        // Total distance that the ray must travel including empty spaces
        // Clamp the travel distance to whatever is closer
        // - Sky Occluder
        // - Volume end
        // - Far plane
        float totalDistance = min(rayMarchRange.distance, cloudRay.maxRayLength - rayMarchRange.start);

        // Compute the environment lighting that is going to be used for the cloud evaluation
        float3 rayMarchStartPos = cloudRay.originWS + rayMarchRange.start * cloudRay.direction;
        float3 rayMarchEndPos = rayMarchStartPos + totalDistance * cloudRay.direction;
        cloudRay.envLighting = EvaluateEnvironmentLighting(cloudRay, rayMarchStartPos, rayMarchEndPos);

        // Evaluate our integration step
        float stepS = totalDistance / _NumPrimaryStepsF;

        // Tracking the number of steps that have been made
        int currentIndex = 0;

        // Normalization value of the depth
        float meanDistanceDivider = 0.0f;

        // Current position for the evaluation
        float3 currentPositionWS = cloudRay.originWS + rayMarchRange.start * cloudRay.direction;

        // Current Distance that has been marched
        float currentDistance = 0.;

        // Initialize the values for the optimized ray marching
        bool activeSampling = true;
        int sequentialEmptySamples = 0;

                //    volumetricRay.inScattering = vec3(rayMarchRange.intersectEarth,0.,0.);
                //     volumetricRay.transmittance = 0.;
                //     return volumetricRay;
        // Do the ray march for every step that we can.
        while (currentIndex < _NumPrimarySteps && currentDistance < totalDistance)
        {

            bool isFirstSample = currentIndex == 0;
            // Compute the camera-distance based attenuation
            float densityAttenuationValue = DensityFadeValue(rayMarchRange.start + currentDistance);
            // Compute the mip offset for the erosion texture
            float erosionMipOffset = ErosionMipOffset(rayMarchRange.start + currentDistance);

            // Should we be evaluating the cloud or just doing the large ray marching
            if (activeSampling)
            {
                // If the density is null, we can skip as there will be no contribution
                CloudProperties cloudProperties;
                EvaluateCloudProperties(currentPositionWS, 0.0f, erosionMipOffset, false, false, isFirstSample, cloudProperties);

                // Apply the fade in function to the density
                cloudProperties.density *= densityAttenuationValue;


                if (cloudProperties.density > CLOUD_DENSITY_TRESHOLD)
                {
                    // Contribute to the average depth (must be done first in case we end up inside a cloud at the next step)
                    float transmitanceXdensity = volumetricRay.transmittance * cloudProperties.density;
                    volumetricRay.meanDistance += (rayMarchRange.start + currentDistance) * transmitanceXdensity;
                    meanDistanceDivider += transmitanceXdensity;

                    // Compute the weighted average of t for the aerial perspective evaluation.
                    float tAPWeight = volumetricRay.transmittance;
                    volumetricRay.tAPWeightedSum += currentDistance * tAPWeight;
                    volumetricRay.tAPWeightsSum += tAPWeight;

                    // Evaluate the cloud at the position
                    EvaluateCloud(cloudProperties, cloudRay.envLighting, currentPositionWS, stepS, currentDistance / totalDistance, volumetricRay);

                    // if most of the energy is absorbed, just leave.
                    if (volumetricRay.transmittance < 0.003)
                    {
                        volumetricRay.transmittance = 0.0;
                        break;
                    }

                    // Reset the empty sample counter
                    sequentialEmptySamples = 0;
                }
                else
                    sequentialEmptySamples++;

                // If it has been more than EMPTY_STEPS_BEFORE_LARGE_STEPS, disable active sampling and start large steps
                if (sequentialEmptySamples == EMPTY_STEPS_BEFORE_LARGE_STEPS)
                    activeSampling = false;



                // Do the next step
                float currentIndexF = float(currentIndex);
                float relativeStepSize = lerp(cloudRay.integrationNoise, 1.0, saturate(currentIndexF));
                currentPositionWS += cloudRay.direction * stepS * relativeStepSize;
                currentDistance += stepS * relativeStepSize;
            }
            else
            {
                // Sample the cheap version of the cloud
                CloudProperties cloudProperties;
                EvaluateCloudProperties(currentPositionWS, 1.0f, 0.0, true, false, isFirstSample, cloudProperties);

                // Apply the fade in function to the density
                cloudProperties.density *= densityAttenuationValue;

                // If the density is lower than our tolerance,
                if (cloudProperties.density < CLOUD_DENSITY_TRESHOLD)
                {
                    currentPositionWS += cloudRay.direction * stepS * 2.0f;
                    currentDistance += stepS * 2.0f;
                }
                else
                {
                    // Somewhere between this step and the previous cloud started
                    // We reset all the counters and enable active sampling
                    currentPositionWS -= cloudRay.direction * stepS;
                    currentDistance -= stepS;
                    activeSampling = true;
                    sequentialEmptySamples = 0;
                }
            }


            currentIndex++;
        }

        // Normalized the depth we computed
        if (volumetricRay.meanDistance == 0.0)
            volumetricRay.invalidRay = true;
        else
        {
            volumetricRay.meanDistance /= meanDistanceDivider;
            volumetricRay.invalidRay = false;
        }


        if(!volumetricRay.invalidRay){
            //
            // Apply aerial perspective if needed
            //
            // float tAP = volumetricRay.tAPWeightedSum / max(0.0000000001f, volumetricRay.tAPWeightsSum);
            // float MeanTransmittance = dot(volumetricRay.transmittance, 1.0f / 3.0f);
            // float3 FogSampleTranslatedWorldPosition = cloudRay.originWS + tAP * cloudRay.direction;

            float tAP = volumetricRay.meanDistance;
            float MeanTransmittance = volumetricRay.transmittance;
            float MeanCoverage = 1.0 - MeanTransmittance;
            float3 FogSampleTranslatedWorldPosition = cloudRay.originWS + tAP * cloudRay.direction;

            float numScatteringStepsF = float(numScatteringSteps);
            vec3 APTransmittance = vec3(1.0);
            if (gAerialPerspectiveEnabled) {
                vec4 AerialPerspective = raymarchScattering(tSampler,msSampler,viewPos, cloudRay.direction, _SunDirection, tAP/1e3, numScatteringStepsF);
                AerialPerspective.rgb *= _SkyExposure;
                //AerialPerspective.rgb = pow(AerialPerspective.rgb, vec3(1.3));
                //AerialPerspective.rgb /= (smoothstep(0.0, 0.2, clamp(_LightDirection.y, 0.0, 1.0))*2.0 + 0.15);

                // AerialPerspective.rgb = jodieReinhardTonemap(AerialPerspective.rgb);

                // AerialPerspective.rgb = pow(AerialPerspective.rgb, vec3(1.0/2.2));

                // Pow to reduce the close thin cloud's noise
                volumetricRay.inScattering = AerialPerspective.rgb * MeanCoverage + AerialPerspective.a * volumetricRay.inScattering;
            }

            //
            // Apply height fog if needed
            //
            float4 HeightFogInscatteringAndTransmittance = CalculateHeightFog(tAP * cloudRay.direction);

            // Apply height fog OVER the cloud, assiming coverage is from the full transmittance.
            // skip if MeanTransmittance is 1
            volumetricRay.inScattering = HeightFogInscatteringAndTransmittance.rgb * MeanCoverage + HeightFogInscatteringAndTransmittance.a * volumetricRay.inScattering;
        }else{
            volumetricRay.meanDistance = rayMarchRange.start + rayMarchRange.distance;
        }
    }
}



// return the final ray result
return volumetricRay;
}


float EvaluateFinalTransmittance(float3 color, float transmittance)
{
// Due to the high intensity of the sun, we often need apply the transmittance in a tonemapped space
// As we only produce one transmittance, we evaluate the approximation on the luminance of the color
float luminance = Luminance(color);

// Apply the tone mapping and then the transmittance
float resultLuminance = luminance / (1.0 + luminance) * transmittance;

// reverse the tone mapping
resultLuminance = resultLuminance / (1.0 - resultLuminance);

// This approach only makes sense if the color is not black
return luminance > 0.0 ? lerp(transmittance, resultLuminance / luminance, _ImprovedTransmittanceBlend) : transmittance;
}

void prepareVolumetricCloudUtities() {
_HighestCloudAltitude = _LowestCloudAltitude + _CloudThickness;
_MiddleCloudAltitude = (_LowestCloudAltitude + _HighestCloudAltitude) * 0.5;

_HighestCloudRadius = _HighestCloudAltitude + _EarthRadius;
_MiddleCloudRadius = _MiddleCloudAltitude + _EarthRadius;
_LowestCloudRadius = _LowestCloudAltitude + _EarthRadius;

_CloudRangeSquared = vec2(_LowestCloudRadius * _LowestCloudRadius, _HighestCloudRadius * _HighestCloudRadius);

_NumPrimarySteps = uNumPrimarySteps;
_MaxRayMarchingDistance = altitudeRange / 8.0f * float(_NumPrimarySteps);

_NormalizationFactor = sqrt(_MiddleCloudRadius * _MiddleCloudRadius - _EarthRadiusSqr);

_ShapeNoiseOffset = vec2(_ShapeOffset.x, _ShapeOffset.z);
_VerticalShapeNoiseOffset = _ShapeOffset.y;

absoluteCloudHighest = _HighestCloudAltitude + _EarthRadius;
_MaxCloudDistance = sqrt(absoluteCloudHighest * absoluteCloudHighest - _EarthRadius * _EarthRadius);

_DensityMultiplier = densityMultiplier * densityMultiplier * 2.0;

_ScatteringTint = vec4(1.,1.,1.,1.) - scatteringTint * 0.75f;

_FadeInDistance = (_HighestCloudAltitude - _LowestCloudAltitude) * 0.3f;

if (cloudType == 0) {
densityErosionAOData = densityErosionAOData0;
} else if (cloudType == 1) {
densityErosionAOData = densityErosionAOData1;
} else if (cloudType == 2) {
densityErosionAOData = densityErosionAOData2;
} else {
densityErosionAOData = densityErosionAOData3;
}
}

        `;

ShaderChunk.BilateralUpsample = `
        #define _UpsampleTolerance 1e-5f
#define _NoiseFilterStrength 0.99999999f


// This table references the set of pixels that are used for bilateral upscale based on the expected order
const int2 UpscaleBilateralPixels[16] = int2[](int2(0, 0), int2(0, -1),  int2(-1, -1), int2(-1, 0)
                                            , int2(0, 0), int2(0, -1),  int2(1, -1), int2(1, 0)
                                            , int2(0, 0) , int2(-1, 0), int2(-1, 1), int2(0, 1)
                                            , int2(0, 0), int2(1, 0), int2(1, 1), int2(0, 1));

const int2 IndexToLocalOffsetCoords[9] = int2[](int2(-1, -1), int2(0, -1),  int2(1, -1)
                                            , int2(-1, 0), int2(0, 0),  int2(1, 0)
                                            , int2(-1, 1) , int2(0, 1), int2(1, 1));
const float4 _DistanceBasedWeights[12] = float4[](float4( 0.324652f, 0.535261f, 0.119433f, 0.535261f),float4(0.882497f, 0.196912f, 0.119433f, 0.196912f), float4(0.0439369f,0.,0.,0.)
                                            ,float4( 0.119433f, 0.535261f, 0.324652f, 0.196912f),float4(0.882497f, 0.535261f, 0.0439369f, 0.196912f), float4(0.119433f,0.,0.,0.)
                                            ,float4( 0.119433f, 0.196912f, 0.0439369f, 0.535261f),float4(0.882497f, 0.196912f, 0.324652f, 0.535261f), float4(0.119433f,0.,0.,0.)
                                            ,float4( 0.0439369f, 0.196912f, 0.119433f, 0.196912f),float4(0.882497f, 0.535261f, 0.119433f, 0.535261f), float4(0.324652f,0.,0.,0.)
                                            );

// The bilateral upscale function (2x2 neighborhood, color3 version), uniform weight version
float3 BilUpColor3_Uniform(float HiDepth, float4 LowDepths, float3 lowValue0, float3 lowValue1, float3 lowValue2, float3 lowValue3)
{
float4 weights = float4(3.,3.,3.,3.) / (abs(HiDepth - LowDepths) + _UpsampleTolerance);
float TotalWeight = dot(weights, vec4(1.)) + _NoiseFilterStrength;
float3 WeightedSum = lowValue0 * weights.x
                    + lowValue1 * weights.y
                    + lowValue2 * weights.z
                    + lowValue3 * weights.w
                    + _NoiseFilterStrength;
return WeightedSum / TotalWeight;
}

// THe bilateral upscale function (2x2 neighborhood, color3 version)
float3 BilUpColor3(float HiDepth, float4 LowDepths, float3 lowValue0, float3 lowValue1, float3 lowValue2, float3 lowValue3)
{
float4 weights = float4(9., 3., 1., 3.) / (abs(HiDepth - LowDepths) + _UpsampleTolerance);
float TotalWeight = dot(weights, vec4(1.)) + _NoiseFilterStrength;
float3 WeightedSum = lowValue0 * weights.x
                    + lowValue1 * weights.y
                    + lowValue2 * weights.z
                    + lowValue3 * weights.w
                    + _NoiseFilterStrength;
return WeightedSum / TotalWeight;
}

// The bilateral upscale function (2x2 neighborhood, color4 version)
float4 BilUpColor(float HiDepth, float4 LowDepths, float4 lowValue0, float4 lowValue1, float4 lowValue2, float4 lowValue3)
{
float4 weights = float4(9., 3., 1., 3.) / (abs(HiDepth - LowDepths) + _UpsampleTolerance);
float TotalWeight = dot(weights, vec4(1.)) + _NoiseFilterStrength;
float4 WeightedSum = lowValue0 * weights.x
                    + lowValue1 * weights.y
                    + lowValue2 * weights.z
                    + lowValue3 * weights.w
                    + _NoiseFilterStrength;
return WeightedSum / TotalWeight;
}

// The bilateral upscale function (2x2 neighborhood) (single channel version)
float BilUpSingle(float HiDepth, float4 LowDepths, float4 lowValue)
{
float4 weights = float4(9., 3., 1., 3.) / (abs(HiDepth - LowDepths) + _UpsampleTolerance);
float TotalWeight = dot(weights, vec4(1.)) + _NoiseFilterStrength;
float WeightedSum = dot(lowValue, weights) + _NoiseFilterStrength;
return WeightedSum / TotalWeight;
}

// The bilateral upscale function (2x2 neighborhood) (single channel version), uniform version
float BilUpSingle_Uniform(float HiDepth, float4 LowDepths, float4 lowValue)
{
float4 weights = float4(3., 3., 3., 3.) / (abs(HiDepth - LowDepths) + _UpsampleTolerance);
float TotalWeight = dot(weights, vec4(1.)) + _NoiseFilterStrength;
float WeightedSum = dot(lowValue, weights) + _NoiseFilterStrength;
return WeightedSum / TotalWeight;
}

// Due to compiler issues, it is not possible to use arrays to store the neighborhood values, we then store
// them in this structure
struct NeighborhoodUpsampleData3x3
{
// Low resolution depths
float4 lowDepthA;
float4 lowDepthB;
float lowDepthC;

// The low resolution masks
float4 lowMasksA;
float4 lowMasksB;
float lowMasksC;

// The low resolution values
float4 lowValue0;
float4 lowValue1;
float4 lowValue2;
float4 lowValue3;
float4 lowValue4;
float4 lowValue5;
float4 lowValue6;
float4 lowValue7;
float4 lowValue8;

// Weights used to combine the neighborhood
float4 lowWeightA;
float4 lowWeightB;
float lowWeightC;
};

void EvaluateMaskValidity(float linearHighDepth, float lowDepth, int currentIndex,
                        inout float inputMask, inout int closestNeighhor,
                        inout float currentDistance, inout float rejectedNeighborhood)
{
if(inputMask == 0.0f)
    return;

// Convert the depths to linear
float candidateLinearDepth = lowDepth;

// Compute the distance between the two values
float candidateDistance = abs(linearHighDepth - candidateLinearDepth);

// Evaluate if this becomes the closest neighbor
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
// First of all compute the linear version of the high depth
float linearHighDepth = highDepth;

// Flag that tells us which pixel holds valid information
rejectedNeighborhood = 1.0f;
closestNeighhor = 4;
float currentDistance = 1.0f;

// The center has precedence over the other pixels
EvaluateMaskValidity(linearHighDepth, data.lowDepthB.x, 4, data.lowMasksB.x, closestNeighhor, currentDistance, rejectedNeighborhood);

// Then the plus
EvaluateMaskValidity(linearHighDepth, data.lowDepthA.y, 1, data.lowMasksA.y, closestNeighhor, currentDistance, rejectedNeighborhood);
EvaluateMaskValidity(linearHighDepth, data.lowDepthA.w, 3, data.lowMasksA.w, closestNeighhor, currentDistance, rejectedNeighborhood);
EvaluateMaskValidity(linearHighDepth, data.lowDepthB.y, 5, data.lowMasksB.y, closestNeighhor, currentDistance, rejectedNeighborhood);
EvaluateMaskValidity(linearHighDepth, data.lowDepthB.w, 7, data.lowMasksB.w, closestNeighhor, currentDistance, rejectedNeighborhood);

// Then the cross
EvaluateMaskValidity(linearHighDepth, data.lowDepthA.x, 0, data.lowMasksA.x, closestNeighhor, currentDistance, rejectedNeighborhood);
EvaluateMaskValidity(linearHighDepth, data.lowDepthA.z, 2, data.lowMasksA.z, closestNeighhor, currentDistance, rejectedNeighborhood);
EvaluateMaskValidity(linearHighDepth, data.lowDepthB.z, 6, data.lowMasksB.z, closestNeighhor, currentDistance, rejectedNeighborhood);
EvaluateMaskValidity(linearHighDepth, data.lowDepthC, 8, data.lowMasksC, closestNeighhor, currentDistance, rejectedNeighborhood);
}

// The bilateral upscale function (3x3 neighborhood)
float4 BilUpColor3x3(float highDepth, in NeighborhoodUpsampleData3x3 data)
{
float4 combinedWeightsA = data.lowWeightA / (abs(highDepth - data.lowDepthA) + _UpsampleTolerance);
float4 combinedWeightsB = data.lowWeightB / (abs(highDepth - data.lowDepthB) + _UpsampleTolerance);
float combinedWeightsC = data.lowWeightC / (abs(highDepth - data.lowDepthC) + _UpsampleTolerance);

float TotalWeight = combinedWeightsA.x + combinedWeightsA.y + combinedWeightsA.z + combinedWeightsA.w
                + combinedWeightsB.x + combinedWeightsB.y + combinedWeightsB.z + combinedWeightsB.w
                + combinedWeightsC
                + _NoiseFilterStrength;

float4 WeightedSum = data.lowValue0 * combinedWeightsA.x
                    + data.lowValue1 * combinedWeightsA.y
                    + data.lowValue2 * combinedWeightsA.z
                    + data.lowValue3 * combinedWeightsA.w
                    + data.lowValue4 * combinedWeightsB.x
                    + data.lowValue5 * combinedWeightsB.y
                    + data.lowValue6 * combinedWeightsB.z
                    + data.lowValue7 * combinedWeightsB.w
                    + data.lowValue8 * combinedWeightsC
                    + float4(_NoiseFilterStrength, _NoiseFilterStrength, _NoiseFilterStrength, 0.0);
return WeightedSum / TotalWeight;
}

// Due to compiler issues, it is not possible to use arrays to store the neighborhood values, we then store them in this structure
struct NeighborhoodUpsampleData2x2_RGB
{
// Low resolution depths
float4 lowDepth;

// The low resolution values
float3 lowValue0;
float3 lowValue1;
float3 lowValue2;
float3 lowValue3;

// Weights used to combine the neighborhood
float4 lowWeight;
};

// The bilateral upscale function (3x3 neighborhood)
float3 BilUpColor2x2_RGB(float highDepth, in NeighborhoodUpsampleData2x2_RGB data)
{
float4 combinedWeights = data.lowWeight / (abs(highDepth - data.lowDepth) + _UpsampleTolerance);
float TotalWeight = combinedWeights.x + combinedWeights.y + combinedWeights.z + combinedWeights.w + _NoiseFilterStrength;
float3 WeightedSum = data.lowValue0.xyz * combinedWeights.x
                    + data.lowValue1.xyz * combinedWeights.y
                    + data.lowValue2.xyz * combinedWeights.z
                    + data.lowValue3.xyz * combinedWeights.w
                    + _NoiseFilterStrength;
return WeightedSum / TotalWeight;
}

        `;

ShaderChunk.VolumetricCloudDenoising = `
            #ifndef VOLUMETRIC_CLOUDS_DENOISING_H
#define VOLUMETRIC_CLOUDS_DENOISING_H

uniform sampler2D _HistoryVolumetricClouds0Texture;
uniform sampler2D _HistoryVolumetricClouds1Texture;
uniform sampler2D _CloudsLightingTexture;
uniform sampler2D _CloudsDepthTexture;

// Half resolution volumetric cloud texture
uniform sampler2D _VolumetricCloudsTexture;
uniform sampler2D _DepthStatusTexture;

uniform int _AccumulationFrameIndex;
uniform int _SubPixelIndex;

struct CloudReprojectionData
{
    float4 cloudLighting;
    float pixelDepth;
    float cloudDepth;
};


float4 ClipCloudsToRegion(float4 history, float4 minimum, float4 maximum, inout float validityFactor)
{
    // The transmittance is overriden using a clamp
    float clampedTransmittance = clamp(history.w, minimum.w, maximum.w);

    // The lighting is overriden using a clip
    float3 center  = 0.5 * (maximum.xyz + minimum.xyz);
    float3 extents = 0.5 * (maximum.xyz - minimum.xyz);

    // This is actually \`distance\`, however the keyword is reserved
    float3 offset = history.xyz - center;
    float3 v_unit = offset.xyz / extents.xyz;
    float3 absUnit = abs(v_unit);
    float maxUnit = Max3(absUnit.x, absUnit.y, absUnit.z);

    // We make the history less valid if we had to clip it
    validityFactor *= maxUnit > 1.0 ? 0.5 : 1.0;

    if (maxUnit > 1.0)
        return float4(center + (offset / maxUnit), clampedTransmittance);
    else
        return float4(history.xyz, clampedTransmittance);
}

// Function that fills the struct as we cannot use arrays
void FillCloudReprojectionNeighborhoodData(int2 traceCoord, int subRegionIdx, out NeighborhoodUpsampleData3x3 neighborhoodData)
{
    // Fill the sample data
    neighborhoodData.lowValue0 = LOAD_TEXTURE2D_X(_CloudsLightingTexture, traceCoord + int2(-1, -1));
    neighborhoodData.lowValue1 = LOAD_TEXTURE2D_X(_CloudsLightingTexture, traceCoord + int2(0, -1));
    neighborhoodData.lowValue2 = LOAD_TEXTURE2D_X(_CloudsLightingTexture, traceCoord + int2(1, -1));

    neighborhoodData.lowValue3 = LOAD_TEXTURE2D_X(_CloudsLightingTexture, traceCoord + int2(-1, 0));
    neighborhoodData.lowValue4 = LOAD_TEXTURE2D_X(_CloudsLightingTexture, traceCoord + int2(0, 0));
    neighborhoodData.lowValue5 = LOAD_TEXTURE2D_X(_CloudsLightingTexture, traceCoord + int2(1, 0));

    neighborhoodData.lowValue6 = LOAD_TEXTURE2D_X(_CloudsLightingTexture, traceCoord + int2(-1, 1));
    neighborhoodData.lowValue7 = LOAD_TEXTURE2D_X(_CloudsLightingTexture, traceCoord + int2(0, 1));
    neighborhoodData.lowValue8 = LOAD_TEXTURE2D_X(_CloudsLightingTexture, traceCoord + int2(1, 1));

    int2 traceTapCoord = traceCoord + int2(-1, -1);
    int checkerBoardIndex = ComputeCheckerBoardIndex(traceTapCoord, _SubPixelIndex);
    int2 representativeCoord = traceTapCoord * 2 + HalfResolutionIndexToOffset(checkerBoardIndex);
    neighborhoodData.lowDepthA.x = 1.;//LOAD_TEXTURE2D_X(_HalfResDepthBuffer, representativeCoord).x;
    neighborhoodData.lowWeightA.x = _DistanceBasedWeights[subRegionIdx * 3 + 0].x;

    traceTapCoord = traceCoord + int2(0, -1);
    checkerBoardIndex = ComputeCheckerBoardIndex(traceTapCoord, _SubPixelIndex);
    representativeCoord = traceTapCoord * 2 + HalfResolutionIndexToOffset(checkerBoardIndex);
    neighborhoodData.lowDepthA.y = 1.;//LOAD_TEXTURE2D_X(_HalfResDepthBuffer, representativeCoord).x;
    neighborhoodData.lowWeightA.y = _DistanceBasedWeights[subRegionIdx * 3 + 0].y;

    traceTapCoord = traceCoord + int2(1, -1);
    checkerBoardIndex = ComputeCheckerBoardIndex(traceTapCoord, _SubPixelIndex);
    representativeCoord = traceTapCoord * 2 + HalfResolutionIndexToOffset(checkerBoardIndex);
    neighborhoodData.lowDepthA.z = 1.;//LOAD_TEXTURE2D_X(_HalfResDepthBuffer, representativeCoord).x;
    neighborhoodData.lowWeightA.z = _DistanceBasedWeights[subRegionIdx * 3 + 0].z;

    traceTapCoord = traceCoord + int2(-1, 0);
    checkerBoardIndex = ComputeCheckerBoardIndex(traceTapCoord, _SubPixelIndex);
    representativeCoord = traceTapCoord * 2 + HalfResolutionIndexToOffset(checkerBoardIndex);
    neighborhoodData.lowDepthA.w = 1.;//LOAD_TEXTURE2D_X(_HalfResDepthBuffer, representativeCoord).x;
    neighborhoodData.lowWeightA.w = _DistanceBasedWeights[subRegionIdx * 3 + 0].w;

    traceTapCoord = traceCoord + int2(0, 0);
    checkerBoardIndex = ComputeCheckerBoardIndex(traceTapCoord, _SubPixelIndex);
    representativeCoord = traceTapCoord * 2 + HalfResolutionIndexToOffset(checkerBoardIndex);
    neighborhoodData.lowDepthB.x = 1.;//LOAD_TEXTURE2D_X(_HalfResDepthBuffer, representativeCoord).x;
    neighborhoodData.lowWeightB.x = _DistanceBasedWeights[subRegionIdx * 3 + 1].x;

    traceTapCoord = traceCoord + int2(1, 0);
    checkerBoardIndex = ComputeCheckerBoardIndex(traceTapCoord, _SubPixelIndex);
    representativeCoord = traceTapCoord * 2 + HalfResolutionIndexToOffset(checkerBoardIndex);
    neighborhoodData.lowDepthB.y = 1.;//LOAD_TEXTURE2D_X(_HalfResDepthBuffer, representativeCoord).x;
    neighborhoodData.lowWeightB.y = _DistanceBasedWeights[subRegionIdx * 3 + 1].y;

    traceTapCoord = traceCoord + int2(-1, 1);
    checkerBoardIndex = ComputeCheckerBoardIndex(traceTapCoord, _SubPixelIndex);
    representativeCoord = traceTapCoord * 2 + HalfResolutionIndexToOffset(checkerBoardIndex);
    neighborhoodData.lowDepthB.z = 1.;//LOAD_TEXTURE2D_X(_HalfResDepthBuffer, representativeCoord).x;
    neighborhoodData.lowWeightB.z = _DistanceBasedWeights[subRegionIdx * 3 + 1].z;

    traceTapCoord = traceCoord + int2(0, 1);
    checkerBoardIndex = ComputeCheckerBoardIndex(traceTapCoord, _SubPixelIndex);
    representativeCoord = traceTapCoord * 2 + HalfResolutionIndexToOffset(checkerBoardIndex);
    neighborhoodData.lowDepthB.w = 1.;//LOAD_TEXTURE2D_X(_HalfResDepthBuffer, representativeCoord).x;
    neighborhoodData.lowWeightB.w = _DistanceBasedWeights[subRegionIdx * 3 + 1].w;

    traceTapCoord = traceCoord + int2(1, 1);
    checkerBoardIndex = ComputeCheckerBoardIndex(traceTapCoord, _SubPixelIndex);
    representativeCoord = traceTapCoord * 2 + HalfResolutionIndexToOffset(checkerBoardIndex);
    neighborhoodData.lowDepthC = 1.;//LOAD_TEXTURE2D_X(_HalfResDepthBuffer, representativeCoord).x;
    neighborhoodData.lowWeightC = _DistanceBasedWeights[subRegionIdx * 3 + 2].x;

    // In the reprojection case, all masks are valid
    neighborhoodData.lowMasksA = vec4(1.0f);
    neighborhoodData.lowMasksB = vec4(1.0f);
    neighborhoodData.lowMasksC = 1.0f;
}

struct CloudUpscaleData
{
    float4 cloudLighting;
    float pixelDepth;
    float pixelStatus;
    float cloudDepth;
};

// Function that fills the struct as we cannot use arrays
void FillCloudUpscaleNeighborhoodData(int2 traceCoord, int subRegionIdx, out NeighborhoodUpsampleData3x3 neighborhoodData)
{
    // Fill the sample data (TOP LEFT)
    float4 lightingVal = LOAD_TEXTURE2D_X(_VolumetricCloudsTexture, traceCoord + int2(-1, -1));
    float3 depthStatusValue = LOAD_TEXTURE2D_X(_DepthStatusTexture, traceCoord + int2(-1, -1)).xyz;
    neighborhoodData.lowValue0 = lightingVal;
    neighborhoodData.lowDepthA.x = depthStatusValue.y;
    neighborhoodData.lowMasksA.x = saturate(depthStatusValue.x);
    neighborhoodData.lowWeightA.x = _DistanceBasedWeights[subRegionIdx * 3 + 0].x;

    // Fill the sample data (TOP CENTER)
    lightingVal = LOAD_TEXTURE2D_X(_VolumetricCloudsTexture, traceCoord + int2(0, -1));
    depthStatusValue = LOAD_TEXTURE2D_X(_DepthStatusTexture, traceCoord + int2(0, -1)).xyz;
    neighborhoodData.lowValue1 = lightingVal;
    neighborhoodData.lowDepthA.y = depthStatusValue.y;
    neighborhoodData.lowMasksA.y = saturate(depthStatusValue.x);
    neighborhoodData.lowWeightA.y = _DistanceBasedWeights[subRegionIdx * 3 + 0].y;

    // Fill the sample data (TOP RIGHT)
    lightingVal = LOAD_TEXTURE2D_X(_VolumetricCloudsTexture, traceCoord + int2(1, -1));
    depthStatusValue = LOAD_TEXTURE2D_X(_DepthStatusTexture, traceCoord + int2(1, -1)).xyz;
    neighborhoodData.lowValue2 = lightingVal;
    neighborhoodData.lowDepthA.z = depthStatusValue.y;
    neighborhoodData.lowMasksA.z = saturate(depthStatusValue.x);
    neighborhoodData.lowWeightA.z = depthStatusValue.z;
    neighborhoodData.lowWeightA.z = _DistanceBasedWeights[subRegionIdx * 3 + 0].z;

    // Fill the sample data (MID LEFT)
    lightingVal = LOAD_TEXTURE2D_X(_VolumetricCloudsTexture, traceCoord + int2(-1, 0));
    depthStatusValue = LOAD_TEXTURE2D_X(_DepthStatusTexture, traceCoord + int2(-1, 0)).xyz;
    neighborhoodData.lowValue3 = lightingVal;
    neighborhoodData.lowDepthA.w = depthStatusValue.y;
    neighborhoodData.lowMasksA.w = saturate(depthStatusValue.x);
    neighborhoodData.lowWeightA.w = _DistanceBasedWeights[subRegionIdx * 3 + 0].w;

    // Fill the sample data (MID CENTER)
    lightingVal = LOAD_TEXTURE2D_X(_VolumetricCloudsTexture, traceCoord + int2(0, 0));
    depthStatusValue = LOAD_TEXTURE2D_X(_DepthStatusTexture, traceCoord + int2(0, 0)).xyz;
    neighborhoodData.lowValue4 = lightingVal;
    neighborhoodData.lowDepthB.x = depthStatusValue.y;
    neighborhoodData.lowMasksB.x = saturate(depthStatusValue.x);
    neighborhoodData.lowWeightB.x = _DistanceBasedWeights[subRegionIdx * 3 + 1].x;

    // Fill the sample data (MID RIGHT)
    lightingVal = LOAD_TEXTURE2D_X(_VolumetricCloudsTexture, traceCoord + int2(1, 0));
    depthStatusValue = LOAD_TEXTURE2D_X(_DepthStatusTexture, traceCoord + int2(1, 0)).xyz;
    neighborhoodData.lowValue5 = lightingVal;
    neighborhoodData.lowDepthB.y = depthStatusValue.y;
    neighborhoodData.lowMasksB.y = saturate(depthStatusValue.x);
    neighborhoodData.lowWeightB.y = _DistanceBasedWeights[subRegionIdx * 3 + 1].y;

    // Fill the sample data (BOTTOM LEFT)
    lightingVal = LOAD_TEXTURE2D_X(_VolumetricCloudsTexture, traceCoord + int2(-1, 1));
    depthStatusValue = LOAD_TEXTURE2D_X(_DepthStatusTexture, traceCoord + int2(-1, 1)).xyz;
    neighborhoodData.lowValue6 = lightingVal;
    neighborhoodData.lowDepthB.z = depthStatusValue.y;
    neighborhoodData.lowMasksB.z = saturate(depthStatusValue.x);
    neighborhoodData.lowWeightB.z = depthStatusValue.z;
    neighborhoodData.lowWeightB.z = _DistanceBasedWeights[subRegionIdx * 3 + 1].z;

    // Fill the sample data (BOTTOM CENTER)
    lightingVal = LOAD_TEXTURE2D_X(_VolumetricCloudsTexture, traceCoord + int2(0, 1));
    depthStatusValue = LOAD_TEXTURE2D_X(_DepthStatusTexture, traceCoord + int2(0, 1)).xyz;
    neighborhoodData.lowValue7 = lightingVal;
    neighborhoodData.lowDepthB.w = depthStatusValue.y;
    neighborhoodData.lowMasksB.w = saturate(depthStatusValue.x);
    neighborhoodData.lowWeightB.w = depthStatusValue.z;
    neighborhoodData.lowWeightB.w = _DistanceBasedWeights[subRegionIdx * 3 + 1].w;

    // Fill the sample data (BOTTOM CENTER)
    lightingVal = LOAD_TEXTURE2D_X(_VolumetricCloudsTexture, traceCoord + int2(1, 1));
    depthStatusValue = LOAD_TEXTURE2D_X(_DepthStatusTexture, traceCoord + int2(1, 1)).xyz;
    neighborhoodData.lowValue8 = lightingVal;
    neighborhoodData.lowDepthC = depthStatusValue.y;
    neighborhoodData.lowMasksC = saturate(depthStatusValue.x);
    neighborhoodData.lowWeightC = _DistanceBasedWeights[subRegionIdx * 3 + 2].x;
}

//FIXME 感觉上transmittance值不对 没有很好的去除掉无云时的depth
//导致depth很远
float EvaluateUpscaledCloudDepth(int2 halfResCoord, NeighborhoodUpsampleData3x3 nhd)
{
    float finalDepth = 0.0f;
    float sumWeight = 0.0f;

    // Top left
    float weight = (nhd.lowValue0.w != 1.0 ? 1.0 : 0.0) * nhd.lowMasksA.x;
    finalDepth += weight * LOAD_TEXTURE2D_X(_DepthStatusTexture, halfResCoord + int2(-1, -1)).z;
    sumWeight += weight;

    // Top center
    weight = (nhd.lowValue1.w != 1.0 ? 1.0 : 0.0) * nhd.lowMasksA.y;
    finalDepth += weight * LOAD_TEXTURE2D_X(_DepthStatusTexture, halfResCoord + int2(0, -1)).z;
    sumWeight += weight;

    // Top right
    weight = (nhd.lowValue2.w != 1.0 ? 1.0 : 0.0) * nhd.lowMasksA.z;
    finalDepth += weight * LOAD_TEXTURE2D_X(_DepthStatusTexture, halfResCoord + int2(1, -1)).z;
    sumWeight += weight;

    // Mid left
    weight = (nhd.lowValue3.w != 1.0 ? 1.0 : 0.0) * nhd.lowMasksA.w;
    finalDepth += weight * LOAD_TEXTURE2D_X(_DepthStatusTexture, halfResCoord + int2(-1, 0)).z;
    sumWeight += weight;

    // Mid center
    weight = (nhd.lowValue4.w != 1.0 ? 1.0 : 0.0) * nhd.lowMasksB.x;
    finalDepth += weight * LOAD_TEXTURE2D_X(_DepthStatusTexture, halfResCoord + int2(0, 0)).z;
    sumWeight += weight;

    // Mid right
    weight = (nhd.lowValue5.w != 1.0 ? 1.0 : 0.0) * nhd.lowMasksB.y;
    finalDepth += weight * LOAD_TEXTURE2D_X(_DepthStatusTexture, halfResCoord + int2(1, 0)).z;
    sumWeight += weight;

    // Bottom left
    weight = (nhd.lowValue6.w != 1.0 ? 1.0 : 0.0) * nhd.lowMasksB.z;
    finalDepth += weight * LOAD_TEXTURE2D_X(_DepthStatusTexture, halfResCoord + int2(-1, 1)).z;
    sumWeight += weight;

    // Bottom mid
    weight = (nhd.lowValue7.w != 1.0 ? 1.0 : 0.0) * nhd.lowMasksB.w;
    finalDepth += weight * LOAD_TEXTURE2D_X(_DepthStatusTexture, halfResCoord + int2(0, 1)).z;
    sumWeight += weight;

    // Bottom mid
    weight = (nhd.lowValue8.w != 1.0 ? 1.0 : 0.0) * nhd.lowMasksC;
    finalDepth += weight * LOAD_TEXTURE2D_X(_DepthStatusTexture, halfResCoord + int2(1, 1)).z;
    sumWeight += weight;

    return finalDepth / sumWeight;
}

// This function will return something strictly smaller than 0 if any of the lower res pixels
// have some amound of cloud.
float EvaluateRegionEmptiness(NeighborhoodUpsampleData3x3 data)
{
    float emptyRegionFlag = 1.0f;
    emptyRegionFlag *= lerp(1.0, data.lowValue0.w, data.lowWeightA.x != 0.0 ? 1.0 : 0.0);
    emptyRegionFlag *= lerp(1.0, data.lowValue1.w, data.lowWeightA.y != 0.0 ? 1.0 : 0.0);
    emptyRegionFlag *= lerp(1.0, data.lowValue2.w, data.lowWeightA.z != 0.0 ? 1.0 : 0.0);
    emptyRegionFlag *= lerp(1.0, data.lowValue3.w, data.lowWeightA.w != 0.0 ? 1.0 : 0.0);
    emptyRegionFlag *= lerp(1.0, data.lowValue4.w, data.lowWeightB.x != 0.0 ? 1.0 : 0.0);
    emptyRegionFlag *= lerp(1.0, data.lowValue5.w, data.lowWeightB.y != 0.0 ? 1.0 : 0.0);
    emptyRegionFlag *= lerp(1.0, data.lowValue6.w, data.lowWeightB.z != 0.0 ? 1.0 : 0.0);
    emptyRegionFlag *= lerp(1.0, data.lowValue7.w, data.lowWeightB.w != 0.0 ? 1.0 : 0.0);
    emptyRegionFlag *= lerp(1.0, data.lowValue8.w, data.lowWeightC != 0.0 ? 1.0 : 0.0);
    return emptyRegionFlag;
}
#endif // VOLUMETRIC_CLOUDS_DENOISING_H

            `;

const scatteringUniforms = {
  gEarthRayleighScaleHeight: { value: null },
  gRayleighScatteringScale: { value: null },
  gEarthMieScaleHeight: { value: null },
  gMieScatteringScale: { value: null },
  gMieAbsorptionScale: { value: null },
  gMieAnisotropy: { value: null },
  gMultiScatteringFactor: { value: null }
};

const fogUniforms = {
  ExponentialFogParameters: { value: null },
  ExponentialFogParameters2: { value: null },
  ExponentialFogParameters3: { value: null },
  ExponentialFogColorParameter: { value: null },
  InscatteringLightDirection: { value: null },
  DirectionalInscatteringColor: { value: null }
};

const cloudOptionUniforms = {
  densityMultiplier: { value: null },
  _LowestCloudAltitude: { value: null },
  _CloudThickness: { value: null },
  _ShapeFactor: { value: null },
  _ShapeScale: { value: null },
  _ShapeOffset: { value: null },
  _ErosionFactor: { value: null },
  _ErosionScale: { value: null },
  globalWindSpeed: { value: null },
  verticalShapeWindSpeed: { value: null },
  verticalErosionWindSpeed: { value: null },
  _WindDirection: { value: null },
  scatteringTint: { value: null },
  uNumPrimarySteps: { value: null },
  _NumLightSteps: { value: null },
  cloudType: { value: null }
};

// export const transmittance = {
//   uniforms: UniformsUtils.clone(scatteringUniforms),

//   fragmentShader: /* glsl */ `
// #include <SkyUtities>
// #include <AtmosphereCommon>

// const float sunTransmittanceSteps = 40.0;

// vec3 getSunTransmittance(vec3 pos, vec3 sunDir) {
//     if (rayIntersectSphere(pos, sunDir, EarthBottomRadiusKm) > 0.0) {
//         return vec3(0.0);
//     }

//     float atmoDist = rayIntersectSphere(pos, sunDir, EarthTopRadiusKm);
//     float t = 0.0;

//     vec3 transmittance = vec3(1.0);
//     for (float i = 0.0; i < sunTransmittanceSteps; i += 1.0) {
//         float newT = ((i + 0.3)/sunTransmittanceSteps)*atmoDist;
//         float dt = newT - t;
//         t = newT;

//         vec3 newPos = pos + t*sunDir;

//         vec3 rayleighScattering, extinction;
//         float mieScattering;
//         getScatteringValues(newPos, rayleighScattering, mieScattering, extinction);

//         transmittance *= exp(-dt*extinction);
//     }
//     return transmittance;
// }

// void mainImage( out vec4 fragColor, in vec2 fragCoord )
// {
//     float2 uv = fragCoord.xy/tLUTRes;

//     float sunCosTheta = 2.0*uv.x - 1.0;
//     float sunTheta = safeacos(sunCosTheta);
//     float height = mix(EarthBottomRadiusKm, EarthTopRadiusKm, uv.y);

//     vec3 pos = vec3(0.0, height, 0.0);
//     vec3 sunDir = normalize(vec3(0.0, sunCosTheta, -sin(sunTheta)));

//     fragColor = vec4(getSunTransmittance(pos, sunDir), 1.0);
// }

// void main() {
//     vec4 color = vec4(1e20);
//     mainImage( color, gl_FragCoord.xy );
//     gl_FragColor = color;
// }
// `
// };

// export const multiScattering = {
//   uniforms: {
//     ...UniformsUtils.clone(scatteringUniforms),
//     tSampler: { value: null }
//   },

//   fragmentShader: /* glsl */ `
// uniform sampler2D tSampler;
// uniform float gMultiScatteringFactor;//多散射

// #include <SkyUtities>
// #include <AtmosphereCommon>

// const float mulScattSteps = 20.0;
// const int sqrtSamples = 8;

// // Calculates Equation (5) and (7) from the paper.
// void getMulScattValues(vec3 pos, vec3 sunDir, out vec3 lumTotal, out vec3 fms) {
//     lumTotal = vec3(0.0);
//     fms = vec3(0.0);

//     float invSamples = 1.0/float(sqrtSamples*sqrtSamples);
//     for (int i = 0; i < sqrtSamples; i++) {
//         for (int j = 0; j < sqrtSamples; j++) {
//             // This integral is symmetric about theta = 0 (or theta = PI), so we
//             // only need to integrate from zero to PI, not zero to 2*PI.
//             float theta = PI_sky * (float(i) + 0.5) / float(sqrtSamples);
//             float phi = safeacos(1.0 - 2.0*(float(j) + 0.5) / float(sqrtSamples));
//             vec3 rayDir = getSphericalDir(theta, phi);

//             float atmoDist = rayIntersectSphere(pos, rayDir, EarthTopRadiusKm);
//             float groundDist = rayIntersectSphere(pos, rayDir, EarthBottomRadiusKm);
//             float tMax = atmoDist;
//             if (groundDist > 0.0) {
//                 tMax = groundDist;
//             }

//             float cosTheta = dot(rayDir, sunDir);

//             float miePhaseValue = getMiePhase(cosTheta);
//             float rayleighPhaseValue = getRayleighPhase(-cosTheta);

//             vec3 lum = vec3(0.0), lumFactor = vec3(0.0), transmittance = vec3(1.0);
//             float t = 0.0;
//             for (float stepI = 0.0; stepI < mulScattSteps; stepI += 1.0) {
//                 float newT = ((stepI + 0.3)/mulScattSteps)*tMax;
//                 float dt = newT - t;
//                 t = newT;

//                 vec3 newPos = pos + t*rayDir;

//                 vec3 rayleighScattering, extinction;
//                 float mieScattering;
//                 getScatteringValues(newPos, rayleighScattering, mieScattering, extinction);

//                 vec3 sampleTransmittance = exp(-dt*extinction);

//                 // Integrate within each segment.
//                 vec3 scatteringNoPhase = rayleighScattering + mieScattering;
//                 vec3 scatteringF = (scatteringNoPhase - scatteringNoPhase * sampleTransmittance) / extinction;
//                 lumFactor += transmittance*scatteringF;

//                 // This is slightly different from the paper, but I think the paper has a mistake?
//                 // In equation (6), I think S(x,w_s) should be S(x-tv,w_s).
//                 vec3 sunTransmittance = getValFromTLUT(tSampler, newPos, sunDir);

//                 vec3 rayleighInScattering = rayleighScattering*rayleighPhaseValue;
//                 float mieInScattering = mieScattering*miePhaseValue;
//                 vec3 inScattering = (rayleighInScattering + mieInScattering)*sunTransmittance;

//                 // Integrated scattering within path segment.
//                 vec3 scatteringIntegral = (inScattering - inScattering * sampleTransmittance) / extinction;

//                 lum += scatteringIntegral*transmittance;
//                 transmittance *= sampleTransmittance;
//             }

//             if (groundDist > 0.0) {
//                 vec3 hitPos = pos + groundDist*rayDir;
//                 if (dot(pos, sunDir) > 0.0) {
//                     hitPos = normalize(hitPos)*EarthBottomRadiusKm;
//                     lum += transmittance*groundAlbedo*getValFromTLUT(tSampler, hitPos, sunDir);
//                 }
//             }

//             fms += lumFactor*invSamples;
//             lumTotal += lum*invSamples;
//         }
//     }
// }

// void mainImage( out vec4 fragColor, in vec2 fragCoord )
// {
//     float2 uv = fragCoord.xy/msLUTRes;

//     float sunCosTheta = 2.0*uv.x - 1.0;
//     float sunTheta = safeacos(sunCosTheta);
//     float height = mix(EarthBottomRadiusKm, EarthTopRadiusKm, uv.y);

//     vec3 pos = vec3(0.0, height, 0.0);
//     vec3 sunDir = normalize(vec3(0.0, sunCosTheta, -sin(sunTheta)));

//     vec3 lum, f_ms;
//     getMulScattValues(pos, sunDir, lum, f_ms);

//     // Equation 10 from the paper.
//     vec3 psi = lum  / (1.0 - f_ms);
//     fragColor = vec4(psi * gMultiScatteringFactor, 1.0);
// }
// void main() {
//     vec4 color = vec4(1e20);
//     mainImage( color, gl_FragCoord.xy );
//     gl_FragColor = color;
// }
// `
// };

// export const distantSky = {
//   uniforms: {
//     ...UniformsUtils.clone(scatteringUniforms),
//     tSampler: { value: null },
//     msSampler: { value: null }
//   },

//   fragmentShader: /* glsl */ `
// uniform sampler2D msSampler;
// uniform sampler2D tSampler;
// #include <SkyUtities>
// #include <AtmosphereCommon>
// //Sample 6Km高空的天空颜色作为环境颜色
// const float DistantSkyLightSampleAltitudeKm = 6.;
// const int sqrtSamples = 8;
// void mainImage( out vec4 fragColor, in vec2 fragCoord )
// {
//     float2 uv = fragCoord.xy/distantLUTRes;

//     float sunCosTheta = 2.0*uv.x - 1.0;
//     float sunTheta = safeacos(sunCosTheta);

//     viewPos.y += DistantSkyLightSampleAltitudeKm;
//     vec3 sunDir = normalize(vec3(0.0, sunCosTheta, -sin(sunTheta)));

//     vec3 lumTotal = vec3(0.0);
//     float invSamples = 1.0/float(sqrtSamples*sqrtSamples);
//     //球面积分 取sqrtSamples*sqrtSamples数量的sample
//     for (int i = 0; i < sqrtSamples; i++) {
//         for (int j = 0; j < sqrtSamples; j++) {
//             // This integral is symmetric about theta = 0 (or theta = PI), so we
//             // only need to integrate from zero to PI, not zero to 2*PI.
//             float theta = PI_sky * (float(i) + 0.5) / float(sqrtSamples);
//             float phi = safeacos(1.0 - 2.0*(float(j) + 0.5) / float(sqrtSamples));
//             vec3 rayDir = getSphericalDir(theta, phi);

//             float atmoDist = rayIntersectSphere(viewPos, rayDir, EarthTopRadiusKm);
//             float groundDist = rayIntersectSphere(viewPos, rayDir, EarthBottomRadiusKm);
//             float tMax = (groundDist < 0.0) ? atmoDist : groundDist;
//             vec3 transmittance = vec3(1.0);
//             vec3 lum = raymarchScatteringInside(tSampler, msSampler, viewPos, rayDir, sunDir, tMax, float(numScatteringSteps),transmittance);
//             if (groundDist > 0.0) {
//               //需要考虑地面的single scattering
//               vec3 hitPos = viewPos + groundDist*rayDir;
//                 vec3 hitVector = normalize(hitPos);
//                 float NdotL0 = saturate(dot(hitVector, sunDir));
//                 if (NdotL0 > 0.0) {
//                     lum += transmittance * groundAlbedo * NdotL0 *getValFromTLUT(tSampler, hitPos, sunDir)/PI_sky;
//                 }
//             }
//             // const float SamplerSolidAngle = 4.0f * PI_sky / float(THREADGROUP_SIZE * THREADGROUP_SIZE);
//             // const float3 Illuminance = AccumulatedLuminanceSamples * SamplerSolidAngle;
// \t\t    // const float3 UniformPhaseFunction = 1.0f / (4.0f * PI_sky);
//             // (4.0f * PI_sky)抵消
//             lumTotal += lum*invSamples;
//         }
//     }
//     //lumTotal *= 10.0;
//     //lumTotal = jodieReinhardTonemap(lumTotal);

//     fragColor = vec4(lumTotal, 1.0);
// }
// void main() {
//     vec4 color = vec4(1e20);
//     mainImage( color, gl_FragCoord.xy );
//     gl_FragColor = color;
// }
// `
// };

// export const skyView = {
//   uniforms: {
//     ...UniformsUtils.clone(scatteringUniforms),
//     tSampler: { value: null },
//     msSampler: { value: null },
//     iTime: { value: null },
//     cameraPos: { value: null },
//     sunDirection: { value: null },
//     GroundTint: { value: null }
//   },

//   fragmentShader: /* glsl */ `

// varying vec2 vUV;
// uniform sampler2D msSampler;
// uniform sampler2D tSampler;
// uniform float iTime;
// uniform vec3 cameraPos;
// uniform vec3 sunDirection;
// uniform vec3 GroundTint;

// #include <SkyUtities>
// #include <AtmosphereCommon>

// void mainImage( out vec4 fragColor, in vec2 fragCoord )
// {
//     float2 uv = fragCoord.xy / skyLUTRes;
//     float u = uv.x;
//     float v = uv.y;

//     float azimuthAngle = (u - 0.5)*2.0*PI_sky;
//     // Non-linear mapping of altitude. See Section 5.3 of the paper.
//     float adjV;
//     if (v < 0.5) {
// \t\tfloat coord = 1.0 - 2.0*v;
// \t\tadjV = -coord*coord;
// \t} else {
// \t\tfloat coord = v*2.0 - 1.0;
// \t\tadjV = coord*coord;
// \t}

//     float height = length(viewPos);
//     vec3 up = viewPos / height;
//     float horizonAngle = safeacos(sqrt(height * height - EarthBottomRadiusKm * EarthBottomRadiusKm) / height) - 0.5*PI_sky;
//     float altitudeAngle = adjV*0.5*PI_sky - horizonAngle;

//     float cosAltitude = cos(altitudeAngle);
//     vec3 rayDir = vec3(cosAltitude*sin(azimuthAngle), sin(altitudeAngle), -cosAltitude*cos(azimuthAngle));

//     vec3 lightDir = sunDirection;
//     if(sunDirection.y<-0.1){
//         lightDir = -sunDirection;
//     }

//     float sunAltitude = (0.5*PI_sky) - acos(dot(lightDir, up));
//     vec3 sunDir = vec3(0.0, sin(sunAltitude), -cos(sunAltitude));

//     float atmoDist = rayIntersectSphere(viewPos, rayDir, EarthTopRadiusKm);
//     float groundDist = rayIntersectSphere(viewPos, rayDir, EarthBottomRadiusKm);
//     float tMax = (groundDist < 0.0) ? atmoDist : groundDist;

//     vec3 transmittance = vec3(1.0);
//     vec3 lum = raymarchScatteringInside(tSampler, msSampler, viewPos, rayDir, sunDir, tMax, float(numScatteringSteps), transmittance);
//     if (groundDist > 0.0) {
//       //需要考虑地面的作为背景色
//       vec3 hitPos = viewPos + groundDist*rayDir;
//       float PHeight = length(hitPos);
//       float3 UpVector = hitPos / PHeight;
//       float NdotL0 = saturate(dot(UpVector, sunDir));
//       //注意此处不用Albedo 直接用艺术向tint来调整输出
//       lum += transmittance * GroundTint * NdotL0;
//     }
//     fragColor = vec4(lum, transmittance.r);
// }

// void main() {
//     //viewPos += max(cameraPos/1e3,vec3(0.,0.01,0.));
//     vec3 cameraPositionKm = cameraPos/1e3;
//     cameraPositionKm.y = max(cameraPositionKm.y, 0.01);
//     viewPos += cameraPositionKm;

//     vec4 color = vec4(1e20);
//     mainImage( color, gl_FragCoord.xy );
//     gl_FragColor = color;
// }
// `
// };

// export const dynamicSky = {
//   uniforms: {
//     ...UniformsUtils.clone(scatteringUniforms),
//     // ...UniformsUtils.clone( fogUniforms ),
//     iResolution: { value: null },
//     iTime: { value: null },
//     cameraPos: { value: null },
//     cameraTarget: { value: null },
//     cameraFov: { value: null },
//     sunDirection: { value: null },
//     lunarPhase: { value: null },
//     nightExposure: { value: null },
//     skyExposure: { value: null },
//     SunOnGroundColor: { value: null },
//     useRightHandedSystem: { value: null },
//     cameraUp: { value: new Vector3(0, 1.0, 0) },
//     tSampler: { value: null },
//     msSampler: { value: null },
//     skyViewSampler: { value: null },
//     starsTexture: { value: null },
//     moonTexture: { value: null },
//     _DistantSkyLut: { value: null }
//   },

//   vertexShader: `
// varying vec2 vUV;
// void main() {
//     gl_Position = vec4( position.xy, 1.0, 1.0 );
//     vUV = uv;
// }
//     `,

//   fragmentShader: /* glsl */ `
// uniform sampler2D tSampler;
// uniform sampler2D msSampler;
// uniform sampler2D skyViewSampler;

// uniform samplerCube moonTexture;

// uniform samplerCube starsTexture;

// uniform vec2 iResolution;
// uniform float iTime;
// uniform vec3 cameraPos;
// uniform vec3 cameraTarget;
// uniform float cameraFov;
// uniform vec3  sunDirection;
// uniform float lunarPhase;
// uniform float nightExposure;
// uniform float skyExposure;
// uniform vec3 cameraUp;

// uniform sampler2D _DistantSkyLut;
// uniform vec3 SunOnGroundColor;
// uniform float useRightHandedSystem;

// #include <SkyUtities>
// #include <AtmosphereCommon>
// #include <HeightFogCommon>

// vec3 starsFromCubemap(vec3 rayDir){
//     vec3 stars = texture(starsTexture, rayDir).rgb;
//     //stars = pow(stars*2.,vec3(10.));
//     return stars;
// }

// vec3 sunWithBloom(vec3 rayDir, vec3 sunDir) {
//     const float sunSolidAngle = 0.53*PI_sky/180.0;
//     const float minSunCosTheta = cos(sunSolidAngle);

//     float cosTheta = dot(rayDir, sunDir);
//     if (cosTheta >= minSunCosTheta) return vec3(1.0);

//     float offset = minSunCosTheta - cosTheta;

//     float gaussianBloom = exp(-offset*50000.0)*0.5;
//     float invBloom = 1.0/(0.02 + offset*300.0)*0.01;
//     return vec3(gaussianBloom+invBloom);
// }

// // vec3 sunWithBloom(vec3 rayDir, vec3 sunDir) {
// //  const float sunSolidAngle = 0.25*PI_sky/180.0;
// //  const float minSunCosTheta = cos(sunSolidAngle);
// //  float cosTheta = dot(rayDir, sunDir);
// //  if (cosTheta >= minSunCosTheta) {
// //  return vec3( ( cosTheta - minSunCosTheta ) / ( 1.0 - minSunCosTheta ) );
// //  }
// //  return vec3( 0.0 );
// // }
// float sphIntersect(float3 rayDir, float3 spherePos, float radius)
// {
//     float3 oc = -spherePos;
//     float b = dot(oc, rayDir);
//     float c = dot(oc, oc) - radius * radius;
//     float h = b * b - c;
//     if(h < 0.0) return -1.0;
//     h = sqrt(h);
//     return -b - h;
// }
// float getGlow(float dist, float radius, float intensity){
//     dist = max(dist, 5e-7);
// \treturn pow(radius/dist, intensity);
// }
// float3 GetMoonTexture(float3 normal)
// {
//     //用反面的贴图更丰富
//     float3 uvw = -normal;
//     return texture(moonTexture, uvw).rgb;
// }

// vec4 getMoon(vec3 rayDir, vec3 moonDir,vec3 camRight,float atmospherePercent){
//     float moonSize = 1737.4;
//     float moonDistance = 384400./3.;
//     float3 moonPosition =  moonDir * moonDistance;
//     float moonIntersect = sphIntersect(rayDir,moonPosition, moonSize);

//     float moonMask = smoothstep(-1.,-0.999,moonIntersect);
//     float3 moonNormal = normalize(moonPosition - rayDir * moonIntersect);

//     float3 moonDirection = normalize(moonPosition - cameraPos);

//     float3 sunlightDir = normalize(sin(lunarPhase) * camRight + cos(lunarPhase) * moonDirection);

//     float moonNdotL = saturate(dot(moonNormal, sunlightDir));

//     float3 moonTexture = GetMoonTexture(moonNormal);
//     float3 moonColor = moonMask * moonNdotL  * moonTexture;
//     moonColor = moonColor * moonColor * (3.0 - 2.0 * moonColor) * 2.5;

//     float mu = 0.5+0.5*dot(rayDir, moonDir);
//     //Get the glow around the moon (without offsetting with blue noise).
//     float moonGlow = getGlow(1.0-mu, 0.5*(1.0-cos(atan(moonSize/moonDistance))), 0.3) * nightExposure * (1. - atmospherePercent);
//     return vec4(moonColor,moonMask);// + moonGlow;
// }

// void mainImage( out vec4 fragColor, in vec3 fragCoord )
// {
//     vec3 sunDir = sunDirection;

//     vec3 camDir = normalize(cameraTarget - cameraPos);

//     float camFOVHeight = cameraFov;
//     float camHeightScale = tan(camFOVHeight/2.0);;
//     float camWidthScale = camHeightScale*iResolution.x/iResolution.y;

//     // vec3 camRight = normalize(cross(vec3(0.0, 1.0, 0.0), camDir));
//     vec3 camRight = normalize(cross(cameraUp, camDir));

//     float cameraZenithCos = dot(camDir,vec3(0.0, 1.0, 0.0));
//     if(cameraZenithCos == 1.){
//     camRight = normalize(cross(vec3(0.0, 0.0, -1.0), camDir));
//     }else if(cameraZenithCos == -1.){
//     camRight = normalize(cross(vec3(0.0, 0.0, 1.0), camDir));
//     }

//     if (dot(camRight, camRight) == 0.0) {
//         camDir.x += 0.0001;
//         camDir = normalize(camDir);
//         camRight = cross(vec3(0.0, 1.0, 0.0), camDir);
//     }
//     vec3 camUp = normalize(cross(camDir, camRight));

//     vec2 uv = fragCoord.xy / iResolution.xy;
//     vec2 xy = 2.0 * uv - 1.0;
//     vec3 rayDir = normalize(camDir + camRight*xy.x*useRightHandedSystem*camWidthScale + camUp*xy.y*camHeightScale);

//     vec3 lum;

//     float altitude = length(viewPos);
//     vec3 lightDir = sunDir;
//     if(sunDir.y<-0.1){
//         lightDir = -sunDir;
//     }
//     vec3 transmittance = vec3(1.0);
//     if (altitude < EarthTopRadiusKm){
//         vec4 skyViewLut = getValFromSkyViewLUT(skyViewSampler, viewPos, rayDir, lightDir);
//         lum = skyViewLut.rgb;
//         transmittance = vec3(skyViewLut.a);
//     } else {
//         // As mentioned in section 7 of the paper, switch to direct raymarching outside atmosphere
//         lum = raymarchScatteringOutside(tSampler, msSampler,
//                                 viewPos, rayDir, sunDir, float(numScatteringSteps),transmittance);

//         // This little bit of red helps to debug when the rendering switches to pure raymarching
//         //lum += vec3(1e-3,0.0,0.0);
//     }

//     bool inspace = altitude > EarthTopRadiusKm;

//     // 花朵应该在最后添加，但这是微妙的，效果很好。
//     vec3 sunLum = sunWithBloom(rayDir, sunDir);
//     // 使用smoothstep来限制效果，这样它就会下降到实际的零。
//     sunLum = smoothstep(0.002, 1.0, sunLum);

//     bool groundOccluded = false;
//     float distToGround = rayIntersectSphere(viewPos, rayDir, EarthBottomRadiusKm);
//     if (distToGround >= 0.0) {
//         groundOccluded = true;
//     }

//     if (length(sunLum) > 0.0) {
//         if (groundOccluded) {
//             sunLum *= 0.0;
//         } else {
//             // 如果太阳值被应用到这个像素上，我们需要计算透光率来遮蔽它。
//             if ( !inspace ) {
//                 sunLum *= getValFromTLUT(tSampler, viewPos, sunDir);
//             }
//         }
//     }
//     lum += sunLum;

//     vec3 nightLum = vec3(0.);

//     vec3 moonDir = -sunDir;
//     vec4 moonLum = vec4(0.);
//     if (groundOccluded) {
//         nightLum *= 0.0;
//     }else{
//         // Night Sky
//         float atmospherePercent = clamp((altitude - EarthBottomRadiusKm)/(EarthTopRadiusKm - EarthBottomRadiusKm),0.,1.);
//         float starsIntensity = mix(smoothstep(0.,0.1,moonDir.y),1./skyExposure,atmospherePercent);
//         nightLum = starsFromCubemap(rayDir) * starsIntensity;
//         moonLum = getMoon(rayDir, moonDir, camRight,atmospherePercent);
//         if ( !inspace ) {
//             moonLum.rgb *= getValFromTLUT(tSampler, viewPos, moonDir);
//         }
//     }
//     nightLum = mix(nightLum, moonLum.rgb, moonLum.a);
//     //叠加transmittance
//     nightLum.rgb = nightLum.rgb * transmittance;

//     if(moonDir.y > 0.){
//         //处理夜晚的天空 保留亮度 取消原来的颜色
//         float brightness = (lum.r + lum.g + lum.b) /3.;
//         lum = mix(lum,vec3(0.01,0.25,0.8) * brightness, smoothstep(0.,0.1,moonDir.y));

//     }
//     // lum += nightLum;

//     lum *= skyExposure;
//     fragColor = vec4(lum,1.0);

//     float maxFogDist = distToGround;
//     if(distToGround < 0.){
//         maxFogDist = rayIntersectSphere( viewPos, rayDir, EarthBottomRadiusKm + 1.5 );
//     }
//     float4 HeightFogInscatteringAndTransmittance = CalculateHeightFog( rayDir * maxFogDist * 1e3 );
//     fragColor.rgb = fragColor.rgb * HeightFogInscatteringAndTransmittance.a + HeightFogInscatteringAndTransmittance.rgb;
// }

// void main() {
//     vec3 cameraPositionKm = cameraPos/1e3;
//     cameraPositionKm.y = max(cameraPositionKm.y, 0.01);
//     viewPos += cameraPositionKm;
//     //viewPos.y += max(0.001,cameraPos.y/1e3);

//     vec4 color = vec4(1e20);
//     mainImage( color, gl_FragCoord.xyz );
//     gl_FragColor = color;
// }
// `
// };

export const staticSky = {
  uniforms: {
    // ...UniformsUtils.clone(fogUniforms),
    iResolution: { value: null },
    cameraPos: { value: null },
    cameraUp: { value: new Vector3(0, 1.0, 0) },
    cameraTarget: { value: null },
    cameraFov: { value: null },
    skyLevel: { value: null },
    skyColor: { value: null },
    SunOnGroundColor: { value: null },
    sunDirection: { value: null },
    skyExposure: { value: null },

    skyTexture: { value: null },
    _DistantSkyLut: { value: null },
    useRightHandedSystem: { value: null }
  },
  vertexShader: `
varying vec2 vUV;
void main() {
    gl_Position = vec4( position.xy, 1.0, 1.0 );  
    vUV = uv;
}
    `,
  /*glsl*/
  fragmentShader: `
#ifdef REFLECTIONMAP_3D
 uniform samplerCube skyTexture;
#else
 uniform sampler2D skyTexture;
#endif
uniform float skyLevel;
uniform vec3 skyColor;
uniform vec3 cameraPos;
uniform vec3 cameraTarget;
uniform vec3 cameraUp;
uniform float cameraFov;
// uniform float cameraBeta;
uniform vec2 iResolution;
uniform sampler2D _DistantSkyLut;
uniform vec3 SunOnGroundColor;
uniform vec3 sunDirection;
uniform float skyExposure;
uniform float useRightHandedSystem;
#define KILOMETER_TO_METER 1000.0f
const float EarthBottomRadiusKm = 6360.0f;
const float _EarthRadius = EarthBottomRadiusKm * KILOMETER_TO_METER;
vec3 viewPos = vec3(0.0, EarthBottomRadiusKm, 0.0);
vec3 getValFromDistantSkyLUT(sampler2D tex, vec3 sunDir){
 vec3 up = vec3(0.,1.,0.);
 float sunCosZenithAngle = dot(sunDir, up);
 vec2 uv = vec2(clamp(0.5 + 0.5*sunCosZenithAngle, 0.0, 1.0), 0.5);
 return texture(tex, uv).rgb;
}
float rayIntersectSphere(vec3 ro, vec3 rd, float rad) {
 float b = dot(ro, rd);
 float c = dot(ro, ro) - rad*rad;
 if (c > 0.0f && b > 0.0) return -1.0;
 float discr = b*b - c;
 if (discr < 0.0) return -1.0;
 
 if (discr > b*b) return (-b + sqrt(discr));
 return -b - sqrt(discr);
}
const float RECIPROCAL_PI2 = 0.15915494309189535;
vec3 computeFixedEquirectangularCoords(vec3 direction)
{
\tfloat lon = atan(direction.z, direction.x);
\tfloat lat = acos(direction.y);
\tvec2 sphereCoords = vec2(lon, lat) * RECIPROCAL_PI2 * 2.0;
\tfloat s = sphereCoords.x * 0.5 + 0.5;
\tfloat t = sphereCoords.y;
\treturn vec3(s, t, 1.0);
}
vec3 computeReflectionCoords(vec3 direction) {
#ifdef REFLECTIONMAP_EQUIRECTANGULAR_FIXED
 return computeFixedEquirectangularCoords(direction);
#else
 return direction;
#endif
}
#include <SkyUtities>
#include <HeightFogCommon>
void main() {
 vec3 camDir = normalize(cameraTarget - cameraPos);
 float camFOVHeight = cameraFov;
 float camHeightScale = tan(camFOVHeight/2.0);;
 float camWidthScale = camHeightScale*iResolution.x/iResolution.y;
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
 vec2 uv = gl_FragCoord.xy / iResolution.xy;
 vec2 xy = 2.0 * uv - 1.0;
 vec3 rayDir = normalize(camDir + camRight*xy.x*camWidthScale * useRightHandedSystem + camUp*xy.y*camHeightScale);
 vec3 reflectionVector = computeReflectionCoords(rayDir);
#ifdef REFLECTIONMAP_3D
 vec3 reflectionCoords = reflectionVector;
#else
 vec2 reflectionCoords = reflectionVector.xy;
#endif
 vec3 sky = texture(skyTexture, reflectionCoords).rgb;
 sky *= skyLevel;
 sky += skyColor;
 gl_FragColor = vec4(sky,1.);

 vec3 cameraPositionKm = cameraPos/1e3;
 cameraPositionKm.y = max(cameraPositionKm.y, 0.01);
 viewPos += cameraPositionKm;
 float maxFogDist = rayIntersectSphere( viewPos, rayDir, EarthBottomRadiusKm + 1.5 );
 float4 HeightFogInscatteringAndTransmittance = CalculateHeightFog( rayDir * maxFogDist * 1e3 );
 gl_FragColor.rgb = gl_FragColor.rgb * HeightFogInscatteringAndTransmittance.a + HeightFogInscatteringAndTransmittance.rgb;
}
  
  
  `
  //   fragmentShader: /* glsl */ `
  // uniform samplerCube skyTexture;
  // uniform float skyLevel;
  // uniform vec3 skyColor;
  // uniform vec3 cameraPos;
  // uniform vec3 cameraTarget;
  // uniform float cameraFov;
  // uniform vec2 iResolution;

  // uniform sampler2D _DistantSkyLut;
  // uniform vec3 SunOnGroundColor;
  // uniform vec3 sunDirection;
  // uniform float skyExposure;

  // #define KILOMETER_TO_METER  \t1000.0f
  // const float EarthBottomRadiusKm = 6360.0f;
  // const float _EarthRadius = EarthBottomRadiusKm * KILOMETER_TO_METER;
  // vec3 viewPos = vec3(0.0, EarthBottomRadiusKm, 0.0);

  // vec3 getValFromDistantSkyLUT(sampler2D tex, vec3 sunDir){
  //   vec3 up = vec3(0.,1.,0.);
  // \tfloat sunCosZenithAngle = dot(sunDir, up);
  //   vec2 uv = vec2(clamp(0.5 + 0.5*sunCosZenithAngle, 0.0, 1.0), 0.5);
  //   return texture(tex, uv).rgb;
  // }

  // float rayIntersectSphere(vec3 ro, vec3 rd, float rad) {
  //     float b = dot(ro, rd);
  //     float c = dot(ro, ro) - rad*rad;
  //     if (c > 0.0f && b > 0.0) return -1.0;
  //     float discr = b*b - c;
  //     if (discr < 0.0) return -1.0;
  //     // Special case: inside sphere, use far discriminant
  //     if (discr > b*b) return (-b + sqrt(discr));
  //     return -b - sqrt(discr);
  // }

  // #include <SkyUtities>
  // #include <HeightFogCommon>

  // void main() {
  //   vec3 camDir = normalize(cameraTarget - cameraPos);

  //   float camFOVHeight = cameraFov;
  //   float camHeightScale = tan(camFOVHeight/2.0);;
  //   float camWidthScale = camHeightScale*iResolution.x/iResolution.y;

  //   vec3 camRight = normalize(cross(vec3(0.0, 1.0, 0.0), camDir));
  //   float cameraZenithCos = dot(camDir,vec3(0.0, 1.0, 0.0));
  //   if(cameraZenithCos == 1.){
  //     camRight = normalize(cross(vec3(0.0, 0.0, -1.0), camDir));
  //   }else if(cameraZenithCos == -1.){
  //     camRight = normalize(cross(vec3(0.0, 0.0, 1.0), camDir));
  //   }
  //   vec3 camUp = normalize(cross(camDir, camRight));

  //   vec2 uv = gl_FragCoord.xy / iResolution.xy;
  //   vec2 xy = 2.0 * uv - 1.0;
  //   vec3 rayDir = normalize(camDir + camRight*xy.x*camWidthScale + camUp*xy.y*camHeightScale);

  //   vec3 sky = texture(skyTexture, rayDir).rgb;
  //   sky *= skyLevel;
  //   sky += skyColor;

  //   gl_FragColor = vec4(sky,1.);

  //   vec3 cameraPositionKm = cameraPos/1e3;
  //   cameraPositionKm.y = max(cameraPositionKm.y, 0.01);
  //   viewPos += cameraPositionKm;
  //   float maxFogDist = rayIntersectSphere( viewPos, rayDir, EarthBottomRadiusKm + 1.5 );
  //   float4 HeightFogInscatteringAndTransmittance = CalculateHeightFog( rayDir * maxFogDist * 1e3 );
  //   gl_FragColor.rgb = gl_FragColor.rgb * HeightFogInscatteringAndTransmittance.a + HeightFogInscatteringAndTransmittance.rgb;
  // }
  // `
};

// todo what is commonUniforms
export const aerialPerspectiveWrapper = {
  uniforms: {
    ...UniformsUtils.clone(scatteringUniforms),
    // cameraPosition: { value }
    cameraPos: { value: null },
    sunDirection: { value: null },
    cameraTarget: { value: null },
    cameraUp: { value: new Vector3(0, 1, 0) },
    cameraFov: { value: null },
    // cameraBeta: { value: null },
    cameraClip: { value: null },
    iResolution: { value: null },
    layerOffset: { value: 0 },
    tSampler: { value: null },
    msSampler: { value: null },
    useRightHandedSystem: { value: true }
  },
  //   vertexShader: 'void main() {\n gl_Position = vec4(position, 0., 1.0);\n}',
  vertexShader: `
void main() {
    gl_Position = vec4( position.xy, 1.0, 1.0 );  
}
    `,
  fragmentShader: `
layout(location = 1) out highp vec4 glFragData[7];
uniform vec3 iResolution;
uniform vec3 cameraPos;
uniform vec3 cameraTarget;
uniform vec3 cameraUp;
uniform float cameraFov;
uniform vec2 cameraClip;
uniform vec3 sunDirection;
uniform sampler2D msSampler;
uniform sampler2D tSampler;
uniform float layerOffset;
uniform float useRightHandedSystem;

// Include the contents of SkyUtities and AtmosphereCommon here manually
#include <SkyUtities>
#include <AtmosphereCommon>

void main() {
    float slices = iResolution.z - 1.0;
    float maxDistanceKm = iResolution.z - 1.0;
    vec3 cameraPositionKm = cameraPos / 1e3;
    vec3 viewPos = cameraPositionKm;
    float viewPosHeight = viewPos.y;
    
    if (viewPosHeight < EarthBottomRadiusKm) {
        viewPos.y = EarthBottomRadiusKm + 0.01;
    }
    
    vec3 camDir = normalize(cameraTarget - cameraPos);
    float camFOVHeight = cameraFov;
    float camHeightScale = tan(camFOVHeight / 2.0);
    float camWidthScale = camHeightScale * iResolution.x / iResolution.y;
    
    vec3 camRight = normalize(cross(vec3(0.0, 1.0, 0.0), camDir));
    

    
    vec3 camUp = normalize(cross(camDir, camRight));
    
    vec2 uv = gl_FragCoord.xy / iResolution.xy;
    vec2 xy = 2.0 * uv - 1.0;
    vec3 rayDir = normalize(camDir + camRight * xy.x * useRightHandedSystem * camWidthScale + camUp * xy.y * camHeightScale);
    // vec3 rayDir = normalize(camDir + camRight * xy.x * camWidthScale + camUp * xy.y * camHeightScale);

    
    float numScatteringStepsF = float(numScatteringSteps);
    float distanceOffset = layerOffset * 8.0;
    maxDistanceKm = iResolution.z;
    // vec4 tempColor = raymarchScattering(tSampler, msSampler, viewPos, rayDir, sunDirection, (0.0 + distanceOffset) / slices * (maxDistanceKm - 1.0) + 1.0, numScatteringStepsF);
    // pc_fragColor = vec4(vec3(numScatteringStepsF), 1.0);
    // pc_fragColor = vec4(vec3(tempColor.rgb), 1.0);

    pc_fragColor = raymarchScattering(tSampler, msSampler, viewPos, rayDir, sunDirection, (0.0 + distanceOffset) / slices * (maxDistanceKm - 1.0) + 1.0, numScatteringStepsF);
    glFragData[0] = raymarchScattering(tSampler, msSampler, viewPos, rayDir, sunDirection, (1.0 + distanceOffset) / slices * (maxDistanceKm - 1.0) + 1.0, numScatteringStepsF);
    glFragData[1] = raymarchScattering(tSampler, msSampler, viewPos, rayDir, sunDirection, (2.0 + distanceOffset) / slices * (maxDistanceKm - 1.0) + 1.0, numScatteringStepsF);
    glFragData[2] = raymarchScattering(tSampler, msSampler, viewPos, rayDir, sunDirection, (3.0 + distanceOffset) / slices * (maxDistanceKm - 1.0) + 1.0, numScatteringStepsF);
    glFragData[3] = raymarchScattering(tSampler, msSampler, viewPos, rayDir, sunDirection, (4.0 + distanceOffset) / slices * (maxDistanceKm - 1.0) + 1.0, numScatteringStepsF);
    glFragData[4] = raymarchScattering(tSampler, msSampler, viewPos, rayDir, sunDirection, (5.0 + distanceOffset) / slices * (maxDistanceKm - 1.0) + 1.0, numScatteringStepsF);
    glFragData[5] = raymarchScattering(tSampler, msSampler, viewPos, rayDir, sunDirection, (6.0 + distanceOffset) / slices * (maxDistanceKm - 1.0) + 1.0, numScatteringStepsF);
    glFragData[6] = raymarchScattering(tSampler, msSampler, viewPos, rayDir, sunDirection, (7.0 + distanceOffset) / slices * (maxDistanceKm - 1.0) + 1.0, numScatteringStepsF);
    // glFragData[0] = raymarchScattering(tSampler, msSampler, viewPos, rayDir, sunDirection, (8.0 + distanceOffset) / slices * (maxDistanceKm - 1.0) + 1.0, numScatteringStepsF);
    // glFragData[1] = raymarchScattering(tSampler, msSampler, viewPos, rayDir, sunDirection, (1.0 + distanceOffset) / slices * (maxDistanceKm - 1.0) + 1.0, numScatteringStepsF);
    // glFragData[2] = raymarchScattering(tSampler, msSampler, viewPos, rayDir, sunDirection, (2.0 + distanceOffset) / slices * (maxDistanceKm - 1.0) + 1.0, numScatteringStepsF);
    // glFragData[3] = raymarchScattering(tSampler, msSampler, viewPos, rayDir, sunDirection, (3.0 + distanceOffset) / slices * (maxDistanceKm - 1.0) + 1.0, numScatteringStepsF);
    // glFragData[4] = raymarchScattering(tSampler, msSampler, viewPos, rayDir, sunDirection, (4.0 + distanceOffset) / slices * (maxDistanceKm - 1.0) + 1.0, numScatteringStepsF);
    // glFragData[5] = raymarchScattering(tSampler, msSampler, viewPos, rayDir, sunDirection, (5.0 + distanceOffset) / slices * (maxDistanceKm - 1.0) + 1.0, numScatteringStepsF);
    // glFragData[6] = raymarchScattering(tSampler, msSampler, viewPos, rayDir, sunDirection, (6.0 + distanceOffset) / slices * (maxDistanceKm - 1.0) + 1.0, numScatteringStepsF);
    // glFragData[7] = raymarchScattering(tSampler, msSampler, viewPos, rayDir, sunDirection, (7.0 + distanceOffset) / slices * (maxDistanceKm - 1.0) + 1.0, numScatteringStepsF);

}
 `
};

export const cloudTrace = {
  uniforms: {
    ...UniformsUtils.clone(scatteringUniforms),
    ...UniformsUtils.clone(cloudOptionUniforms),
    // ...UniformsUtils.clone( fogUniforms ),
    iResolution: { value: null },
    iTime: { value: null },
    cameraPos: { value: null },
    cameraTarget: { value: null },
    cameraFov: { value: null },
    cameraUp: { value: null },
    cameraClip: { value: null },
    sunDirection: { value: null },
    sunColor: { value: null },
    SunOnGroundColor: { value: null },
    skyExposure: { value: null },
    aerialPerspectiveEnabled: { value: null },
    _AccumulationFrameIndex: { value: null },
    _SubPixelIndex: { value: null },
    needReprojection: { value: null },
    renderForReflection: { value: null },
    useRightHandedSystem: { value: null },

    tSampler: { value: null },
    msSampler: { value: null },
    _Worley128RGBA: { value: null },
    _ErosionNoise: { value: null },
    _OwenScrambledTexture: { value: null },
    _RankingTileXSPP: { value: null },
    _ScramblingTileXSPP: { value: null },
    _DistantSkyLut: { value: null }
  },

  fragmentShader: /* glsl */ `
precision highp float;
precision highp sampler3D;

#ifdef _RENDER_FOR_SKY
    //layout(location = 0) out vec4 pc_fragColor2;
    layout(location = 1) out vec4 CloudsDepth;
#endif

varying vec2 vUV;
uniform vec2  iResolution;
uniform float iTime;
uniform vec3 cameraPos;
uniform vec3 cameraTarget;
uniform float cameraFov;
uniform vec3 cameraUp;
uniform vec2 cameraClip;
uniform vec3 sunDirection;
uniform vec3 sunColor;
uniform float skyExposure;
uniform vec3 SunOnGroundColor;
uniform int _AccumulationFrameIndex;
uniform int _SubPixelIndex;
uniform bool renderForReflection;
uniform bool aerialPerspectiveEnabled;
uniform bool needReprojection;
uniform float useRightHandedSystem;

#include <SkyUtities>
#include <AtmosphereCommon>

uniform sampler2D _DistantSkyLut;

#include <HeightFogCommon>

uniform sampler2D _OwenScrambledTexture;
uniform sampler2D _RankingTileXSPP;
uniform sampler2D _ScramblingTileXSPP;

// uniform sampler2D _VolumetricCloudsSourceDepth;

// This is an implementation of the method from the paper
// "A Low-Discrepancy Sampler that Distributes Monte Carlo Errors as a Blue Noise in Screen Space" by Heitz et al.
float GetBNDSequenceSample(uint2 pixelCoord, uint sampleIndex, uint sampleDimension)
{
    // wrap arguments
    pixelCoord = pixelCoord & 127u;
    sampleIndex = sampleIndex & 255u;
    sampleDimension = sampleDimension & 255u;
    float pixelCoordF = float(pixelCoord);
    float sampleIndexF = float(sampleIndex);
    float sampleDimensionF = float(sampleDimension);

    // xor index based on optimized ranking
    uint rankingIndex = (pixelCoord.x + pixelCoord.y * 128u) * 8u + (sampleDimension & 7u);


    float rankingTileR = texelFetch(_RankingTileXSPP, int2(rankingIndex & 127u,rankingIndex/128u),0).r;
    uint rankingTile = uint(rankingTileR * 256.0);
    uint rankedSampleIndex = sampleIndex ^ clamp(rankingTile, 0u, 255u);
    float rankedSampleIndexF = float(rankedSampleIndex);

    // fetch value in sequence
    float owenScrambled = texelFetch(_OwenScrambledTexture,int2(sampleDimension, rankedSampleIndex),0).r * 256.0;
    uint value = uint(clamp(owenScrambled, 0., 255.));

    // If the dimension is optimized, xor sequence value based on optimized scrambling
    uint scramblingIndex = (pixelCoord.x + pixelCoord.y * 128u) * 8u + (sampleDimension & 7u);

    float scramblingTile = texelFetch(_ScramblingTileXSPP,int2(scramblingIndex & 127u, scramblingIndex / 128u),0).r;

    float scramblingValue = min(scramblingTile, 0.999);
    value = value ^ uint(scramblingValue * 256.);

    float valueF = float(value);
    // Convert to float (to avoid the same 1/256th quantization everywhere, we jitter by the pixel scramblingValue)
    return (scramblingValue + valueF) / 256.0;
}



#include <VolumetricCloudUtities>


CloudRay BuildRay(vec3 direction, vec3 origin, float integrationNoise)
{
    CloudRay ray;

    // 跟踪集成噪声
    ray.integrationNoise = integrationNoise;

    ray.depthValue = 1.;//LOAD_TEXTURE2D_X(_VolumetricCloudsSourceDepth,intermediateCoord.xy).r;
    // Flag这个天空像素被物体遮挡了吗?
    float isOccluded = ray.depthValue != 1. ? 1.0 : 0.0;


    // 归一化得到方向
    ray.direction = direction;

    // 计算最大云射线长度
    ray.maxRayLength = MAX_SKYBOX_VOLUMETRIC_CLOUDS_INSIDE;

    ray.originWS = origin.xyz;

    // 计算到地心的距离
    ray.toEarthCenter = length(ray.originWS + float3(0, _EarthRadius, 0));

    //计算点的位置
    // -2.0的意思是在地球表面之下
    // -1.0表示在地球表面和下云层之间
    // 0.0表示在云域中
    // 1.0表示在云域之上
    if (ray.toEarthCenter < _EarthRadius)
        ray.insideClouds = -2.0;
    else if (ray.toEarthCenter <= (_LowestCloudAltitude + _EarthRadius)){
        ray.insideClouds = -1.0;
    }
    else if (ray.toEarthCenter > (_HighestCloudAltitude + _EarthRadius)){
        ray.insideClouds = 1.0f;
        ray.maxRayLength = MAX_SKYBOX_VOLUMETRIC_CLOUDS_OUTSIDE;
    }
    else{
        ray.maxRayLength = MAX_SKYBOX_VOLUMETRIC_CLOUDS_MIDDLE;
        ray.insideClouds = 0.0;
    }
    return ray;
}


void mainImage( out vec4 fragColor, in vec2 fragCoord )
{
    gAerialPerspectiveEnabled = aerialPerspectiveEnabled;
    _SunDirection = sunDirection;
    _LightDirection = sunDirection;
    _LightColor = vec3(1.);
    _SkyExposure = skyExposure;
    if(sunDirection.y < -0.1){
        //月亮
        _LightDirection = -sunDirection;
        _LightColor = vec3(.6,0.8,1.6);
    }

    vec3 _cameraPos = vec3(cameraPos.xy, -cameraPos.z);

    // cameraPos.x *= -1.;
    //vec3 camDir = normalize(cameraTarget - vec3(-_cameraPos.x, _cameraPos.yz));
    vec3 camDir = normalize(cameraTarget - cameraPos);

    float camFOVHeight = cameraFov;
    float camHeightScale = tan(camFOVHeight/2.0);;
    float camWidthScale = camHeightScale*iResolution.x/iResolution.y;


    // to diff
    vec3 camRight = normalize(cross(cameraUp, camDir));

    if (dot(camRight, camRight) == 0.0) {
        camDir.x += 0.0001;
        camDir = normalize(camDir);
        camRight = cross(vec3(0.0, 1.0, 0.0), camDir);
    }
    vec3 camUp = normalize(cross(camDir, camRight));

    vec2 uv = fragCoord.xy / iResolution.xy;
    vec2 xy = 2.0 * uv - 1.0;
    vec3 rayDir = normalize(camDir + camRight*xy.x*useRightHandedSystem*camWidthScale + camUp*xy.y*camHeightScale);
    // float angle = dot(rayDir,vec3(0.,1.,0.));
    

    float offset = 0.;
    if(!renderForReflection){
        uint2 traceCoord = uint2(fragCoord.xy);
        uint2 intermediateCoord = traceCoord.xy * 2u;
        if(needReprojection){
          int checkerBoardIndex = ComputeCheckerBoardIndex(int2(traceCoord.xy), _SubPixelIndex);
          intermediateCoord += HalfResolutionIndexToOffset(uint(checkerBoardIndex));
        }
        vec2 _IntermediateScreenSize = iResolution.xy * 2.;
        // Given that the rendering resolution is not guaranteed to be an even number, we need to clamp to the intermediate resolution in this case
        intermediateCoord = uint2(min(float2(intermediateCoord), _IntermediateScreenSize.xy - 1.));

        offset = GetBNDSequenceSample(intermediateCoord, uint(_AccumulationFrameIndex), 0u);
    }


    CloudRay ray = BuildRay(rayDir, cameraPos, offset);

    if(renderForReflection){
      //默认值一半
      _NumPrimarySteps = 24;
    }
    if(ray.insideClouds > -0.25){
        //云中和云上的时候 需要步进的更远
        //FIXME 需要进一步优化
        _MaxRayMarchingDistance *= 3.;
    }
    VolumetricRayResult result = TraceVolumetricRay(ray);



    vec3 cloudColor = result.inScattering * _LightColor;
    // 结果。插入= vec3(偏移);
    fragColor = vec4( cloudColor, result.transmittance);



    #ifdef _RENDER_FOR_SKY
    //输出高度雾或空中视角的深度
    //到云的最小距离
    // float minimalDistance = min(result;meanDistance ray.maxRayLength);
    // //不要夹紧
    // float cloudMinDistance = minimalDistance;//clamp(minimalDistance, cameraClip;x, cameraClip.y);
    float cloudMinDistance = result.meanDistance;//result.invalidRay ? _MaxCloudDistance : result.meanDistance;
    float cloudMinDepth = DistanceToLinearDepth(cloudMinDistance,cameraClip.x,cameraClip.y);

    CloudsDepth = vec4(cloudMinDepth,0.,0.,1.);
    #else
    //render到reflection的情况 是需要是真实的alpha 而不是transmittance
    fragColor.a = 1.-fragColor.a;
    #endif
}

void main() {
    vec3 _cameraPos = vec3(cameraPos.xy, -cameraPos.z);
    prepareVolumetricCloudUtities();
    //viewPos.y += max(0.001,cameraPos.y/1e3);
    //viewPos += max(cameraPos/1e3,vec3(0.,0.01,0.));

    vec3 cameraPositionKm = cameraPos/1e3;
    cameraPositionKm.y = max(cameraPositionKm.y, 0.01);
    viewPos += cameraPositionKm;

    vec4 color = vec4(1e20);
    _FadeInStart = max((_HighestCloudAltitude - _LowestCloudAltitude) * 0.2f, cameraClip.x);

    vec2 windVector = 0.277778f * iTime * globalWindSpeed  * -_WindDirection;
    _WindVector += windVector;
    _VerticalShapeWindDisplacement = -verticalShapeWindSpeed * iTime * 0.277778f;
    _VerticalErosionWindDisplacement = -verticalErosionWindSpeed * iTime * 0.277778f;

    mainImage( color, gl_FragCoord.xy );
    gl_FragColor = color;
    // pc_fragColor = color;
    // gl_FragColor.a = 1.0 - gl_FragColor.a;
    // gl_FragColor = vec4(1.0,0.0,0.0,1.0);
}
`
};

export const cloudShadow = {
  uniforms: {
    ...UniformsUtils.clone(cloudOptionUniforms),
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

    _Worley128RGBA: { value: null },
    _ErosionNoise: { value: null }
  },

  fragmentShader: /* glsl */ `
precision highp float;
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
uniform int _AccumulationFrameIndex;
uniform int _SubPixelIndex;
uniform sampler2D _DistantSkyLut;
uniform float skyExposure;


#include <SkyUtities>
#include <AtmosphereCommon>

#include <HeightFogCommon>

#include <VolumetricCloudUtities>

const float _ShadowIntensity = 1.;

void mainImage( out vec4 fragColor, in vec2 fragCoord )
{
    _LightDirection = sunDirection;
    _LightColor = vec3(1.) * 5.;

    // Compute the normalized coordinate on the shadow plane
    float2 uv = fragCoord.xy / (_ShadowResolution - 1.);
    uv = uv * 2. - 1.;

    vec3 _CloudShadowSunRight = normalize(cross(vec3(0.0, 1.0, 0.0), _CloudShadowSunForward));
    vec3 _CloudShadowSunUp = normalize(cross(_CloudShadowSunForward, _CloudShadowSunRight));

    // Compute the origin of the ray properties  in the planet space
    float3 rayOriginWS = _CloudShadowSunOrigin.xyz + (uv.x * _CloudShadowSunRight.xyz * _CloudsShadowScale.x + uv.y * _CloudShadowSunUp.xyz * _CloudsShadowScale.y);
    float3 rayDirection = _CloudShadowSunForward.xyz;

    // Compute the attenuation
    float transmittance = 1.0f;
    float closestDistance = FLT_MAX;
    float farthestDistance = 0.0;
    bool validShadow = false;
    vec4 noCloudResult = float4(0.0, 1.0, 0.0, 1.0);

    // Intersect the outer sphere
    float2 intersectionO, intersectionI;
    int numIntersectionO = RaySphereIntersection(rayOriginWS, rayDirection, _HighestCloudAltitude + _EarthRadius, intersectionO);
    int numIntersectionI = RaySphereIntersection(rayOriginWS, rayDirection, _LowestCloudAltitude + _EarthRadius, intersectionI);
    if (numIntersectionO != 0 && numIntersectionI != 0)
    {
        // Compute the integration range
        //float startDistance = intersectionI.x;
        //float totalDistance = intersectionO.x - intersectionI.x;
        float startDistance = intersectionO.x;
        float totalDistance = intersectionI.x - intersectionO.x;

        float stepSize = totalDistance / 16.;

        for (int i = 1; i < 16; ++i)
        {
            // Compute the sphere intersection position
            float dist = (startDistance + stepSize * float(i));
            float3 positionWS = rayOriginWS + rayDirection * dist;

            // Get the coverage at intersection point
            CloudCoverageData cloudCoverageData;
            GetCloudCoverageData(positionWS, cloudCoverageData);

            // Compute the cloud density
            CloudProperties cloudProperties;
            EvaluateCloudProperties(positionWS, 0.0, 0.0, true, true, i==1, cloudProperties);



            // Apply the camera fade it to match the cloud perceived by the camera
            cloudProperties.density *= DensityFadeValue(length(positionWS - cameraPos.xyz));

            if (cloudProperties.density > CLOUD_DENSITY_TRESHOLD)
            {
                // Apply the extinction
                closestDistance = min(closestDistance, startDistance + stepSize * float(i - 1));
                farthestDistance = max(farthestDistance, startDistance + stepSize * float(i));
                float3 currentStepExtinction = exp(-_ScatteringTint.xyz * cloudProperties.density * cloudProperties.sigmaT * stepSize);
                transmittance *= Luminance(currentStepExtinction);
                validShadow = true;
            }
        }
    }
    // If we didn't manage to hit a non null density, we need to fix the distances
    float4 result = validShadow ? float4(1.0 / closestDistance, lerp(1.0 - _ShadowIntensity, 1.0, transmittance), 1.0 / farthestDistance, 1.0) : noCloudResult;

    fragColor = result;
}

void main() {
    prepareVolumetricCloudUtities();

    vec4 color = vec4(1e20);
    _FadeInStart = max((_HighestCloudAltitude - _LowestCloudAltitude) * 0.2f, cameraClip.x);

    vec2 windVector = 0.277778f * iTime * globalWindSpeed  * -_WindDirection;
    _WindVector += windVector;
    _VerticalShapeWindDisplacement = -verticalShapeWindSpeed * iTime * 0.277778f;
    _VerticalErosionWindDisplacement = -verticalErosionWindSpeed * iTime * 0.277778f;

    mainImage( color, gl_FragCoord.xy );
    gl_FragColor = color;
}
`
};

export const cloudReprojection = {
  uniforms: {
    iResolution: { value: null },
    iTime: { value: null },
    cameraPos: { value: null },
    cameraTarget: { value: null },
    cameraFov: { value: null },
    cameraClip: { value: null },
    _AccumulationFrameIndex: { value: null },
    _SubPixelIndex: { value: null },
    viewProjection: { value: null },
    previousViewProjection: { value: null },
    shouldReproject: { value: null },
    useRightHandedSystem: { value: null },

    _HistoryVolumetricClouds0Texture: { value: null },
    _HistoryVolumetricClouds1Texture: { value: null },
    _CloudsLightingTexture: { value: null },
    _CloudsDepthTexture: { value: null }
  },

  fragmentShader: /* glsl */ `
precision highp float;
precision highp sampler3D;

layout(location = 1) out vec4 _CloudsAdditionalTextureRW;

#include <SkyUtities>
#include <BilateralUpsample>

#define _TemporalAccumulationFactor 0.95
//FIXME
//cb._CloudHistoryInvalidation = Mathf.Lerp(1.0f, 0.0f, Mathf.Clamp((sunAngleDifference) / 10.0f, 0.0f, 1.0f));
#define _CloudHistoryInvalidation 1.

uniform vec2 iResolution;
uniform float iTime;
uniform vec3 cameraPos;
uniform vec3 cameraTarget;
uniform float cameraFov;
uniform vec2 cameraClip;

uniform mat4 viewProjection;
uniform mat4 previousViewProjection;
//只TAA 不Reproject
uniform bool shouldReproject;
uniform float useRightHandedSystem; 



#include <VolumetricCloudDenoising>

void mainImage( out vec4 fragColor, in vec2 fragCoord )
{
    vec3 camDir = normalize(cameraTarget - cameraPos);

    float camFOVHeight = cameraFov;
    float camHeightScale = tan(camFOVHeight/2.0);;
    float camWidthScale = camHeightScale*iResolution.x/iResolution.y;

    vec3 camRight = normalize(cross(vec3(0.0, 1.0, 0.0), camDir));
    
    if (dot(camRight, camRight) == 0.0) {
        camDir.x += 0.0001;
        camDir = normalize(camDir);
        camRight = cross(vec3(0.0, 1.0, 0.0), camDir);
    }
    
    vec3 camUp = normalize(cross(camDir, camRight));

    vec2 uv = fragCoord.xy / iResolution.xy;
    vec2 xy = 2.0 * uv - 1.0;
    vec3 rayDir = normalize(camDir + camRight*xy.x*useRightHandedSystem*camWidthScale + camUp*xy.y*camHeightScale);

    float2 _IntermediateScreenSize = iResolution.xy;

    int2 intermediateCoord = int2(fragCoord);
    int2 traceCoord = intermediateCoord / 2;
    if(!shouldReproject){
      traceCoord = intermediateCoord;
    }


    float currentCloudDepth = LOAD_TEXTURE2D_X(_CloudsDepthTexture, traceCoord).x;

    vec3 positionWS = cameraPos + currentCloudDepth * (cameraClip.y - cameraClip.x) * rayDir;

    float4 worldPos = vec4(positionWS,1.);
    float4 prevClipPos = previousViewProjection * worldPos;
    float4 curClipPos = viewProjection * worldPos;

    float3 previousPositionCS = (prevClipPos.xyz / prevClipPos.w)*0.5 + 0.5;
    float3 positionCS = (curClipPos.xyz / curClipPos.w)*0.5 + 0.5;

    float2 motionVector = positionCS.xy - previousPositionCS.xy;

    float2 historyCoord = (float2(intermediateCoord.xy) + 0.5) - motionVector * _IntermediateScreenSize.xy;
    float2 clampedHistoryCoord = clamp(historyCoord, vec2(0.0), _IntermediateScreenSize.xy - 0.5f);
    float2 clampedHistoryUV = clampedHistoryCoord / _IntermediateScreenSize.xy;



    float4 previousResult = LOAD_TEXTURE2D_X(_HistoryVolumetricClouds0Texture, int2(clampedHistoryCoord));
    float3 previousResult1 = LOAD_TEXTURE2D_X(_HistoryVolumetricClouds1Texture, int2(clampedHistoryCoord)).xyz;

   // Unpack the second buffer
    float previousSampleCount = previousResult1.x;
    float previousDepth = previousResult1.y;
    float previousCloudDepth = previousResult1.z;

    // This tracks if the history is considered valid
    bool validHistory = previousSampleCount >= 0.5f;
    // The history is invalid if we are requesting a value outside the frame
    if(historyCoord.x < 0.0 || historyCoord.x >= _IntermediateScreenSize.x || historyCoord.y < 0.0 || historyCoord.y >= _IntermediateScreenSize.y)
    {
        validHistory = false;
    }
    // Read the resolution of the current pixel
    float currentDepth = 1.;//LOAD_TEXTURE2D_X(_HalfResDepthBuffer, fullResCoord).x;
    // Compare the depth of the current pixel to the one of its history, if they are too different, we cannot consider this history valid
    float linearPrevDepth = previousDepth;
    float linearCurrentDepth = currentDepth;
    // We only need to check if the pixel depth coherence if the cloud can be behind and in front of the pixel
    if (abs(linearPrevDepth - linearCurrentDepth) > linearCurrentDepth * 0.2)
    {
        validHistory = false;
    }


    float validityFactor = 1.0;
    // We need to validate that within the 3x3 trace region, at least one of the pixels is not a background pixel (incluing the cloud)
    float4 lightingMin = float4(FLT_MAX, FLT_MAX, FLT_MAX, 1.0);
    float4 lightingMax = float4(0., 0., 0., 0.0);

    float cloudNeighborhood = 0.0f;
    for (int y = -1; y <= 1; ++y)
    {
        for (int x = -1; x <= 1; ++x)
        {
            float4 cloudLigting = LOAD_TEXTURE2D_X(_CloudsLightingTexture, traceCoord + int2(x, y));
            lightingMin = min(lightingMin, cloudLigting);
            lightingMax = max(lightingMax, cloudLigting);

            //如果有云 则计数
            //雾和aerial会影响 暂时没有感觉有问题
            if(cloudLigting.w < 1.){
              cloudNeighborhood += 1.0;
            }
        }
    }
    //uncomment me
    if (currentDepth == 1.)
        previousResult = ClipCloudsToRegion(previousResult, lightingMin, lightingMax, validityFactor);

    int localIndex = (intermediateCoord.x & 1) + (intermediateCoord.y & 1) * 2;
    int currentIndex = ComputeCheckerBoardIndex(intermediateCoord / 2, _SubPixelIndex);
    if (localIndex == currentIndex){
        // If the target coordinate is out of the screen, we cannot use the history
        float accumulationFactor = 0.0;
        float sampleCount = 1.0;
        if (validHistory && cloudNeighborhood != 0.0f)
        {
            // Define our accumation value
            accumulationFactor = previousSampleCount >= 16.0 ? 0.94117647058 : (previousSampleCount / (previousSampleCount + 1.0));
            accumulationFactor *= _TemporalAccumulationFactor * validityFactor * _CloudHistoryInvalidation;
            sampleCount = min(previousSampleCount + 1.0, 16.0);
        }

        // Accumulate the result with the previous frame
        previousResult = accumulationFactor * previousResult + (1.0 - accumulationFactor) * LOAD_TEXTURE2D_X(_CloudsLightingTexture, traceCoord);
        previousSampleCount = sampleCount;
        previousDepth = currentDepth;

        // If there are no cloud in the new pixel, we force the depth to zero. Otherwise, we are likely on a pixel
        // which state is not stable and we take the maximum of both frames as we cannot interpolate between the depths.

        previousCloudDepth = previousResult.w == 1.0 ? 1. : currentCloudDepth;
    }
    else
    {
        // Reduce the history validity a bit
        previousSampleCount *= validityFactor * _CloudHistoryInvalidation;

        // If the target coordinate is out of the screen or the depth that was used to generate it
        // is too different from the one of the current pixel, we cannot use the history
        if (!validHistory)
        {
            // Structure that will hold everything
            NeighborhoodUpsampleData3x3 upsampleData;
            FillCloudReprojectionNeighborhoodData(traceCoord, localIndex, upsampleData);
            // Make sure that at least one of the pixels in the neighborhood can be used
            float rejectNeighborhood = 0.0f;
            int closestNeighbor = 4;
            OverrideMaskValues(currentDepth, upsampleData, rejectNeighborhood, closestNeighbor);

            // 1.0  if we were able to produce a value 0.0 if we failed to
            previousSampleCount = 1.0f - rejectNeighborhood;

            if (rejectNeighborhood == 1.0f)
            {
                // We don't have any valid history and there is no neighbor that is usable, we consider that we have no cloud.
                previousResult = float4(0.0, 0.0, 0.0, 1.0);
                previousSampleCount = 0.0f;
            }
            else
            {
                // We don't have any history for this pixel, but there is at least one neighbor that can be used in the current frame tracing
                previousSampleCount = 1.0f;
                previousResult = BilUpColor3x3(currentDepth, upsampleData);

                // Due to numerical precision issues, upscaling a bunch of 1.0 can lead to a slightly lower number, this fixes it.
                if (EvaluateRegionEmptiness(upsampleData) == 1.0)
                    previousResult = float4(0, 0, 0, 1);
            }
            previousCloudDepth = LOAD_TEXTURE2D_X(_CloudsDepthTexture, traceCoord + IndexToLocalOffsetCoords[closestNeighbor]).x;
        }
        previousDepth = currentDepth;
    }
    // Make sure this doesn't go outside of the [0, 1] interval
    previousResult.w = saturate(previousResult.w);

    fragColor = previousResult;
    _CloudsAdditionalTextureRW = vec4(previousSampleCount, previousDepth, previousCloudDepth,1.);
}

void main() {
    vec4 color = vec4(1e20);
    mainImage( color, gl_FragCoord.xy );
    gl_FragColor = color;
}
`
};

export const cloudUpscale = {
  uniforms: {
    iResolution: { value: null },
    iTime: { value: null },
    cameraPos: { value: null },
    cameraTarget: { value: null },
    cameraFov: { value: null },
    cameraClip: { value: null },
    _AccumulationFrameIndex: { value: null },
    _SubPixelIndex: { value: null },
    shouldUpscale: { value: null },

    _VolumetricCloudsTexture: { value: null },
    _DepthStatusTexture: { value: null },
    _DepthTexture: { value: null }
  },

  fragmentShader: /* glsl */ `
uniform vec2  iResolution;
uniform float iTime;
uniform vec3 cameraPos;
uniform vec3 cameraTarget;
uniform float cameraFov;
uniform bool shouldUpscale;
uniform sampler2D _DepthTexture;
layout(location = 1) out vec4 CloudsDepth;
#include <SkyUtities>
#include <AtmosphereCommon>
#include <BilateralUpsample>
#include <VolumetricCloudDenoising>
vec4 upscaleCloud(ivec3 finalCoord, out float cloudDepth){
    int2 halfResCoord = int2(finalCoord.xy) / 2;
    // If out of bounds, leave right away
    if (finalCoord.x >= int(iResolution.x) || finalCoord.y >= int(iResolution.y))
        return float4(0.0, 0.0, 0.0, 1.0);
    // Grab the depth value of the pixel
    float highDepth = 1.;//LOAD_TEXTURE2D_X(_DepthTexture, finalCoord.xy).x;
    // Compute the index of the pixel in the 2x2 region (L->R, T->B)
    int subRegionIndex = (finalCoord.x & 1) + (finalCoord.y & 1) * 2;
    // Structure that will hold everything
    NeighborhoodUpsampleData3x3 upsampleData;
    FillCloudUpscaleNeighborhoodData(halfResCoord, subRegionIndex, upsampleData);
    // Flag that tells us which pixel holds valid information
    float rejectedNeighborhood = 0.0;
    int closestNeighbor = 4;
    OverrideMaskValues(highDepth, upsampleData, rejectedNeighborhood, closestNeighbor);
    // Do the bilateral upscale
    float4 currentClouds = BilUpColor3x3(highDepth, upsampleData);
    // Read the fallback value and use it if we defined that it was impossible for us to do something about it
    if (rejectedNeighborhood == 1.0f)
        currentClouds = float4(0.0, 0.0, 0.0, 1.0);
    // De-tonemap the inscattering value
    currentClouds.w = saturate(currentClouds.w);
    // Due to numerical precision issues, upscaling a bunch of 1.0 can lead to a slightly lower number, this fixes it.
    if (EvaluateRegionEmptiness(upsampleData) == 1.0)
        currentClouds = float4(0, 0, 0, 1);
    cloudDepth = currentClouds.w != 1.0 ? EvaluateUpscaledCloudDepth(halfResCoord, upsampleData) : 1.;
    return currentClouds;
}
void mainImage( out vec4 fragColor, in vec3 fragCoord )
{
    float cloudDepth = 1.;
    if(shouldUpscale){
        vec4 cloud = upscaleCloud(int3(fragCoord),cloudDepth);
        fragColor = cloud;
    }else{
        fragColor = LOAD_TEXTURE2D_X(_VolumetricCloudsTexture, int2(fragCoord.xy));
        cloudDepth = LOAD_TEXTURE2D_X(_DepthStatusTexture, int2(fragCoord.xy)).z;
    }
    CloudsDepth = vec4(cloudDepth,0.,0.,1.);
}
void main() {
    //viewPos.y += max(0.001,cameraPos.y/1e3);
    // viewPos += max(cameraPos/1e3,vec3(0.,0.01,0.));
    vec3 cameraPositionKm = cameraPos/1e3;
    cameraPositionKm.y = max(cameraPositionKm.y, 0.01);
    viewPos += cameraPositionKm;
    vec4 color = vec4(1e20);
    mainImage( color, gl_FragCoord.xyz );
    gl_FragColor = color;
}
`
};

export const clouds = {
  uniforms: {
    iResolution: { value: null },
    iTime: { value: null },
    cameraPos: { value: null },
    cameraTarget: { value: null },
    cameraFov: { value: null },
    cameraClip: { value: null },
    _AccumulationFrameIndex: { value: null },
    _SubPixelIndex: { value: null },
    shouldUpscale: { value: null },

    _DepthTexture: { value: null },
    _CloudDepthTexture: { value: null },
    _CloudLightingTexture: { value: null }
  },

  vertexShader: /* glsl */ `
varying vec2 vUV;
void main() {
    gl_Position = vec4( position.xy, 1.0, 1.0 ); 
    vUV = uv;
}
    `,

  fragmentShader: /* glsl */ `
uniform vec3 cameraPos;
uniform vec3 cameraTarget;
uniform float cameraFov;
uniform vec2 cameraClip;

uniform sampler2D _DepthTexture;
uniform sampler2D _CloudDepthTexture;
uniform sampler2D _CloudLightingTexture;

#include <SkyUtities>
#include <AtmosphereCommon>

void mainImage( out vec4 fragColor, in vec3 fragCoord )
{
    float depth = texelFetch(_DepthTexture, ivec2(fragCoord.xy),0).x;
    vec4 cloudLighting = texelFetch(_CloudLightingTexture, ivec2(fragCoord.xy),0);
    float cloudDepth = texelFetch(_CloudDepthTexture, ivec2(fragCoord.xy),0).r;
    float altitude = length(viewPos);
    bool inspace = altitude > EarthTopRadiusKm;

    //如果云比其他物体更近 或者没有其他物体
    // if(!inspace && (cloudDepth < depth || depth > 9999.)){
    if(!inspace && (cloudDepth < depth || depth > 0.9999)){
        //混合云
      fragColor = cloudLighting;
      //premultiply alpha
      fragColor.a = 1. - cloudLighting.a;

      // 云层渐隐渐显
      float altitudePercent = ( altitude - EarthBottomRadiusKm ) / ( EarthTopRadiusKm - EarthBottomRadiusKm ); // 当前高度在整个大气层中的占比
      float visibility = 1.0 - smoothstep( 0.5, 1.0, altitudePercent );
      fragColor *= visibility;
    } 
    //else if (depth > 9999.) {
    //  fragColor = vec4(1.,0.,0.,1.);
    //} 
    else{
      fragColor = vec4(0.,0.,0.,0.);
    }
    
}
void main() {
    vec3 cameraPositionKm = cameraPos/1e3;
    cameraPositionKm.y = max(cameraPositionKm.y, 0.01);
    viewPos += cameraPositionKm;

    vec4 color = vec4(1e20);
    mainImage( color, gl_FragCoord.xyz );
    vec3 scale = color.rgb;
    gl_FragColor = vec4(scale, color.a);
}
`
};
