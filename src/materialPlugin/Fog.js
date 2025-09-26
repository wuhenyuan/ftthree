/* eslint-disable import/no-cycle */
// eslint-disable-next-line import/no-cycle
import { MathUtils, Vector3 } from 'three';
import MaterialPluginBase from './MaterialPluginBase';

const UP = new Vector3(0, 1, 0);
export default class Fogs extends MaterialPluginBase {
  static type = 'Fogs';

  constructor(app, material) {
    super(app, material, 'FogPlugin', 1000, { FOGS: !1 });
    this.isEnabled = true;
    this.app = app;
  }

  get isEnabled() {
    return this._isEnabled;
  }

  set isEnabled(enabled) {
    if (this._isEnabled === enabled) {
      return;
    }
    this._isEnabled = enabled;
    this._enable(this._isEnabled);
  }

  prepareDefines(defines) {
    defines.FOGS = this.isEnabled;
  }

  getClassName() {
    return 'FogPlugin';
  }

  getUniforms() {
    const { camera } = this.app;
    const { weatherGlobalConfig, sky, atmosphere } = this.app.sky;

    return {
      ubo: [
        // fog
        {
          name: 'fogsColor',
          size: 3,
          value: () => {
            return weatherGlobalConfig.fogs.fogColor;
          },
          type: 'vec3'
        },
        {
          name: 'ExponentialFogParameters',
          size: 4,
          value: () => {
            return weatherGlobalConfig.fogs.ExponentialFogParameters; // 主要雾：密度、高度衰减、最大观测高度、开始距离
          },
          type: 'vec4'
        },
        {
          name: 'ExponentialFogParameters2',
          size: 4,
          value: () => {
            return weatherGlobalConfig.fogs.ExponentialFogParameters2; // 次要雾：密度、高度衰减、颜色受大气影响、高度偏移
          },
          type: 'vec4'
        },
        {
          name: 'ExponentialFogParameters3',
          size: 4,
          value: () => {
            return weatherGlobalConfig.fogs.ExponentialFogParameters3; // 最大不透明度、颜色受太阳影响、体积雾消光范围、结束距离
          },
          type: 'vec4'
        },
        {
          name: 'ExponentialFogColorParameter',
          size: 4,
          value: () => {
            return weatherGlobalConfig.fogs.ExponentialFogColorParameter; // 主要雾颜色 (RGB) 和最小不透明度
          },
          type: 'vec4'
        },
        {
          name: 'DirectionalInscatteringColor',
          size: 4,
          value: () => {
            return weatherGlobalConfig.fogs.DirectionalInscatteringColor; // 入射光散射颜色 (RGB) 和散射强度
          },
          type: 'vec4'
        },
        {
          name: 'InscatteringLightDirection',
          size: 4,
          value: () => {
            return weatherGlobalConfig.fogs.InscatteringLightDirection; // 主光方向 (XYZ) 和散射起始距离
          },
          type: 'vec4'
        },
        {
          name: 'volumetricFogEnabled',
          size: 1,
          value: () => {
            return weatherGlobalConfig.fogs.volumetricFogEnabled; // 是否开启体积雾
          },
          type: 'float'
        },
        {
          name: 'volumetricFogLUT',
          size: 721,
          value: () => {
            return weatherGlobalConfig.fogs.volumetricFogLUT; // 体积雾lut
          },
          type: 'sampler3D'
          // type: 'sampler2DArray'
        },
        {
          name: 'gridZParams',
          size: 3,
          value: () => {
            return weatherGlobalConfig.fogs.gridZParams; // 网格深度参数
          },
          type: 'vec3'
        },
        {
          name: 'lutDepth',
          size: 1,
          value: () => {
            return weatherGlobalConfig.fogs.lutDepth; // lut切片数
          }
        },
        {
          name: 'SunOnGroundColor',
          size: 3,
          value: () => {
            return weatherGlobalConfig.fogs.SunOnGroundColor; // 太阳在地面上的颜色
          },
          type: 'vec3'
        },
        {
          name: 'mainLightDirection',
          size: 3,
          value: () => {
            return weatherGlobalConfig.fogs.mainLightDirection; // 主光方向
          },
          type: 'vec3'
        },
        {
          name: 'mainLightIntensity',
          size: 1,
          value: () => {
            return weatherGlobalConfig.fogs.mainLightIntensity;
          },
          type: 'float'
        },
        {
          name: 'volumetricFogColor',
          size: 3,
          value: () => {
            return weatherGlobalConfig.fogs.volumetricFogColor;
          }
        },

        // aerialPerspective
        {
          name: 'aerialPerspectiveEnabled_Fog',
          size: 3,
          value: () => {
            return atmosphere.aerialPerspectiveEnabled;
          },
          type: 'bool'
        },
        // {
        //   name: 'cameraPos',
        //   size: 3,
        //   value: () => {
        //     return atmosphere.aerialPerspectiveEnabled;
        //   }
        // },
        {
          name: 'cameraTarget',
          size: 3,
          value: () => {
            return camera.target;
          }
        },
        {
          name: 'cameraFov',
          size: 1,
          value: () => {
            return MathUtils.degToRad(camera.fov);
          }
        },
        {
          name: 'cameraUp',
          size: 3,
          value: () => {
            return UP;
          }
        },

        {
          name: 'uResolution_Fog',
          size: 2,
          value: () => {
            return this.app.size;
          },
          type: 'vec2'
        },
        {
          name: 'aerialPerspectiveLUT_Fog',
          size: 1,
          isDefined: true,
          value: () => {
            // return sky.atmosphere._aerialPerspectiveLUTs;
            return sky.atmosphere.aerialPerspectiveLUT;
            // return sky.atmosphere.texture3d;
          },
          type: 'sampler3D'
          // type: 'sampler2DArray'
        },
        {
          name: 'tSampler_Fog',
          size: 1,
          isDefined: true,
          value: () => {
            return sky.atmosphere.transmittanceLUT.texture;
          },
          type: 'sampler2D'
        },
        {
          name: 'msSampler_Fog',
          size: 1,
          isDefined: true,
          value: () => {
            return sky.atmosphere.multiScatteringLUT.texture;
          },
          type: 'sampler2D'
        },
        {
          name: 'uDistantSkyLut',
          size: 1,
          isDefined: true,
          value: () => {
            return sky.atmosphere.distantSkyLUT.texture;
          },
          type: 'sampler2D'
        }
      ],
      fragment: true
    };
  }

  // eslint-disable-next-line consistent-return
  getCustomCode(type) {
    if (type === 'vertex') {
      return {
        CUSTOM_DEFINITIONS: `
          #ifdef FOGS
              varying vec3 vFogsWorldPosition; // 添加世界空间坐标
              varying float vFogsDepth;
              varying mat4 vViewProjectionForFog;
          #endif
        `,
        CUSTOM_MAIN_END: `
          #ifdef FOGS
            vFogsDepth = - mvPosition.z;
            vFogsWorldPosition = vec3(modelMatrix * vec4(position.xyz, 1.0));
            vViewProjectionForFog = viewMatrix;
          #endif
        `
      };
    }

    if (type === 'fragment') {
      return {
        CUSTOM_DEFINITIONS: /* glsl */ `
          #ifdef FOGS
            // uniform vec3 fogColor;
            varying float vFogsDepth;
            varying vec3  vFogsWorldPosition;
            varying mat4 vViewProjectionForFog;
  
          

              #ifndef PERMUTATION_SUPPORT_FOG_INSCATTERING_TEXTURE
                  #define PERMUTATION_SUPPORT_FOG_INSCATTERING_TEXTURE (FEATURE_LEVEL >= FEATURE_LEVEL_SM4)
              #endif

              #ifndef PERMUTATION_SUPPORT_FOG_DIRECTIONAL_LIGHT_INSCATTERING
                  #define PERMUTATION_SUPPORT_FOG_DIRECTIONAL_LIGHT_INSCATTERING 1
              #endif

              #ifndef PERMUTATION_SUPPORT_VOLUMETRIC_FOG
                  #define PERMUTATION_SUPPORT_VOLUMETRIC_FOG (FEATURE_LEVEL >= FEATURE_LEVEL_SM4)
              #endif

              #ifndef PERMUTATION_SUPPORT_FOG_SECOND_TERM
                  #define PERMUTATION_SUPPORT_FOG_SECOND_TERM 1
              #endif
              // #if INSTANCED_STEREO
              //     #if MATERIALBLENDING_ANY_TRANSLUCENT
              //     #define FogStructISR TranslucentBasePass.Shared.FogISR
              //     #else
              //     #define FogStructISR OpaqueBasePass.Shared.FogISR
              //     #endif
              // #endif
              precision highp sampler3D;
              const float UE_FLT_EPSILON = 0.001f;
              const float UE_FLT_EPSILON2 = 0.01f;
              // const float PI_sky  = 3.1415926;

              uniform float fogDensity;
          
              // uniform vec4 ExponentialFogColorParameter; //包含颜色和最小雾的透明度
              // uniform vec4 ExponentialFogParameters;
              // uniform vec4 ExponentialFogParameters2;
              // uniform vec4 ExponentialFogParameters3;
              // uniform mat4 viewProjectionForFog;
              // uniform float volumetricFogEnabled;
              // uniform sampler3D volumetricFogLUT;

              const float SkyAtmosphereHeightFogContribution = 1.;

              float Pow2(float X){
                  return X * X;
              }

              #include <SkyUtities>
              #include <AtmosphereCommon>

              // vec3 getValFromDistantSkyLUT(sampler2D tex, vec3 sunDir){
              //     vec3 up = vec3(0.,1.,0.);
              //     float sunCosZenithAngle = dot(sunDir, up);
              //     vec2 uv = vec2(clamp(0.5 + 0.5*sunCosZenithAngle, 0.0, 1.0), 0.5);
              //     return texture(tex, uv).rgb;
              // }
          

              const vec3 SkyAtmosphereAmbientContributionColorScale = vec3(1.);

              // 大气影响雾的颜色
              vec3 ComputeInscatteringColor(vec3 CameraToReceiver, float CameraToReceiverLength,vec3 fogsColor){
                  vec3 Inscattering = fogsColor; //主要雾颜色

                  // 体积雾开启消光范围
                  if(ExponentialFogParameters3.z > 0.){
                      Inscattering += SkyAtmosphereAmbientContributionColorScale.rgb * SkyAtmosphereHeightFogContribution * getValFromDistantSkyLUT(uDistantSkyLut, mainLightDirection).rgb * 5.;
                  }

                  return Inscattering * mainLightIntensity / 5.;
                  // return Inscattering;
              }


              float CalculateLineIntegralShared(float FogHeightFalloff, float RayDirectionY, float RayOriginTerms){
                  float Falloff = max(-127.0f, FogHeightFalloff * RayDirectionY); 
                  float LineIntegral = ( 1.0f - exp2(-Falloff) ) / Falloff;
                  float LineIntegralTaylor = log(2.0) - ( 0.5 * Pow2( log(2.0) ) ) * Falloff; 
                  return RayOriginTerms * ( abs(Falloff) > UE_FLT_EPSILON2 ? LineIntegral : LineIntegralTaylor );
              }

              vec4 GetExponentialHeightFog(vec3 WorldPositionRelativeToCamera, float ExcludeDistance){
                  float MinFogOpacity = ExponentialFogColorParameter.w; // 最大不透明度
                  float MaxWorldObserverHeight = ExponentialFogParameters.z;// 最大观测高度

                  // 限制最大最大观测高度()
                  vec3 WorldObserverOrigin = vec3(cameraPosition.x, min(cameraPosition.y, MaxWorldObserverHeight),cameraPosition.z); 


                  // threejs中的vDepth ?
                  vec3 CameraToReceiver = WorldPositionRelativeToCamera;
                  CameraToReceiver.y += cameraPosition.y - WorldObserverOrigin.y; 

                  // ? 
                  float CameraToReceiverLengthSqr = dot(CameraToReceiver, CameraToReceiver);// 长度的平方
                  float CameraToReceiverLengthInv = inversesqrt(max(CameraToReceiverLengthSqr, 0.00000001));
                  float CameraToReceiverLength = CameraToReceiverLengthSqr * CameraToReceiverLengthInv;
                  // float CameraToReceiverLength = max(CameraToReceiverLengthSqr * CameraToReceiverLengthInv, abs(cameraPosition.y * 0.8));
                  vec3 CameraToReceiverNormalized = CameraToReceiver * CameraToReceiverLengthInv;

                  float RayOriginTerms = ExponentialFogParameters.x; //主要雾浓度
                  float RayOriginTermsSecond = ExponentialFogParameters2.x; //次要雾浓度
                  float RayLength = max(CameraToReceiverLength, abs(cameraPosition.y));;
                  // float RayLength = vFogsDepth; // 使用自带深度
                  float RayDirectionY = CameraToReceiver.y;
              
                  
                  const float MIN_FOG_THRESHOLD = 1e-6;  // 最小雾衰减阈值

                  // 确保排除距离不小于指定的最小值
                  ExcludeDistance = max(ExcludeDistance, ExponentialFogParameters.w);

                  // 
                  if (ExcludeDistance > MIN_FOG_THRESHOLD) {
                      // 计算排除区间交点的时间比例
                      float ExcludeIntersectionTime = ExcludeDistance * CameraToReceiverLengthInv;
                      
                      // 计算排除区间交点的 Y 坐标差值
                      float CameraToExclusionIntersectionY = ExcludeIntersectionTime * CameraToReceiver.y;
                      
                      // 排除区间的 Y 坐标
                      float ExclusionIntersectionY = WorldObserverOrigin.y + CameraToExclusionIntersectionY;
                      
                      // 排除区间到接收点的 Y 坐标差值
                      float ExclusionIntersectionToReceiverY = CameraToReceiver.y - CameraToExclusionIntersectionY;
                      
                      // 更新射线的长度
                      RayLength = (1.0f - ExcludeIntersectionTime) * CameraToReceiverLength;
                      
                      // 更新射线的 Y 方向分量
                      RayDirectionY = ExclusionIntersectionToReceiverY;
                      
                      // 计算主要雾的衰减，指数形式
                      float Exponent = max(MIN_FOG_THRESHOLD, ExponentialFogParameters.y * 0.01 * (ExclusionIntersectionY-ExponentialFogParameters3.y));
                      RayOriginTerms = ExponentialFogParameters3.x * exp2(-Exponent);
                      
                      // 计算次要雾的衰减，指数形式
                      float ExponentSecond = max(MIN_FOG_THRESHOLD, ExponentialFogParameters2.y * 0.01 * (ExclusionIntersectionY - ExponentialFogParameters2.w));
                      RayOriginTermsSecond = ExponentialFogParameters2.z * exp2(-ExponentSecond);
                  }

                  // 主要雾高度衰减
                  float ExponentialHeightLineIntegralShared = CalculateLineIntegralShared(ExponentialFogParameters.y * 0.005, RayDirectionY, RayOriginTerms);
                  
                  //次要雾高度衰减
                  // #if PERMUTATION_SUPPORT_FOG_SECOND_TERM
                      ExponentialHeightLineIntegralShared+= CalculateLineIntegralShared(ExponentialFogParameters2.y * 0.005, RayDirectionY, RayOriginTermsSecond);
                  // #endif

                  // 整合两个雾的高度衰减
                  float ExponentialHeightLineIntegral = ExponentialHeightLineIntegralShared * RayLength;


                  // 受大气颜色影响
                  vec3 InscatteringColor = ComputeInscatteringColor(CameraToReceiver, CameraToReceiverLength,fogsColor);
                  vec3 DirectionalInscattering = vec3(0.);
              
                  // 散射起始距离 (结合大气散射)
                  if (InscatteringLightDirection.w >= 0.){
                      const float UniformPhaseFunction = 1.0f / (4.0f*PI_sky);
                      vec3 localDirectionalInscatteringColor;
                      vec3 localDirectionalLightInscattering;
                      vec3 DirInscatteringColor = DirectionalInscatteringColor.xyz;
                      
                      if(ExponentialFogParameters3.z > 0.){
                      
                          localDirectionalInscatteringColor = DirInscatteringColor + SkyAtmosphereHeightFogContribution * SunOnGroundColor.rgb * UniformPhaseFunction;
                      }else{
                          localDirectionalInscatteringColor = DirInscatteringColor;
                      }
                      localDirectionalLightInscattering = localDirectionalInscatteringColor * pow(saturate(dot(CameraToReceiverNormalized, mainLightDirection.xyz)), DirectionalInscatteringColor.w);
                      
                      float DirectionalInscatteringStartDistance = InscatteringLightDirection.w;
                      float DirExponentialHeightLineIntegral = ExponentialHeightLineIntegralShared * max(RayLength - DirectionalInscatteringStartDistance, 0.0f);
                      
                      float DirectionalInscatteringFogFactor = saturate(exp2(-DirExponentialHeightLineIntegral));
                      
                      DirectionalInscattering = localDirectionalLightInscattering * (1. - DirectionalInscatteringFogFactor);
                  }

                  float ExpFogFactor = max(saturate(exp2(-ExponentialHeightLineIntegral*0.001)), MinFogOpacity);
          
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
                  vec3 fogsColor = (InscatteringColor) * (1. - ExpFogFactor) + DirectionalInscattering * 0.001;

                  return vec4(max(fogsColor, vec3(0.)), ExpFogFactor);
              }

              // 结合体积雾
              vec4 combineVolumetricFog( vec4 globalFog, vec3 volumnUV ) {
                  vec4 volumetricFogLookup = vec4( 0.0, 0.0, 0.0, 1.0 );
                  if ( volumetricFogEnabled == 1.0 ) { // 是否开启体积雾
                     volumetricFogLookup = texture(volumetricFogLUT, volumnUV);
                     // 使用外部颜色调节体积雾的颜色
                      //  volumetricFogLookup.rgb = mix(volumetricFogLookup.rgb, volumetricFogColor, 0.1);
                      //  volumetricFogLookup.rgb = volumetricFogLookup.rgb;
                  }
                  // return volumetricFogLookup;
                  return vec4( globalFog.rgb + volumetricFogLookup.rgb, globalFog.a * volumetricFogLookup.a );
              }

              vec4 calculateHeightFogWithCoord(vec3 WorldPositionRelativeToCamera, vec3 uvDepth ){
                  float ExcludeDistance = 0.;
                  vec3 targetPosition = cameraPosition + WorldPositionRelativeToCamera;

                  // 高度
                  // targetPosition.y = getAbsoluteAltitude(targetPosition + vec3(0, _EarthRadius, 0)) - _EarthRadius;

                  WorldPositionRelativeToCamera = targetPosition - cameraPosition;

                  // 计算高度线性雾和不透明度
                  vec4 HeightFogInscatteringAndOpacity = GetExponentialHeightFog(WorldPositionRelativeToCamera, ExcludeDistance);

                  // return HeightFogInscatteringAndOpacity; // 不开启体积雾

                  float zSlice = log2( uvDepth.z * gridZParams.x + gridZParams.y ) * gridZParams.z;
                  // 合并高度线性雾和体积雾
                  vec4 FogInscatteringAndOpacity = combineVolumetricFog( HeightFogInscatteringAndOpacity, vec3( uvDepth.xy, min( 1.0, zSlice / float( lutDepth ) ) ) );
                  return FogInscatteringAndOpacity;
              }

              vec4 calculateHeightFog( vec3 WorldPositionRelativeToCamera ) {
                  vec3 position = WorldPositionRelativeToCamera + cameraPosition;
                  vec4 position_clip = vViewProjectionForFog * vec4( position, 1.0 );
                  vec2 uv = position_clip.xy / position_clip.w * 0.5 + vec2( 0.5 );
                  return calculateHeightFogWithCoord( WorldPositionRelativeToCamera, vec3( uv, position_clip.z ) );
              }
          #endif
        `,
        CUSTOM_MAIN_END: /* glsl */ `
          #ifdef FOGS
           
            // aerial perspective
            // if ( aerialPerspectiveEnabled_Fog ) {


            // vec3 cameraPositionKm_Fog = cameraPosition / 1e3;
            // viewPos += cameraPositionKm_Fog;
            // float viewPosHeight_Fog = getAbsoluteAltitude(viewPos);
            // if(viewPosHeight_Fog < EarthBottomRadiusKm){
            //   //underground
            //   viewPos.y = EarthBottomRadiusKm + 0.01;
            // }
            // bool inspace_Fog = viewPosHeight_Fog > EarthTopRadiusKm;

            // float tMaxKm_Fog = length( vFogsWorldPosition - cameraPosition ) / 1000.;

            // vec3 camDir_Fog = normalize( cameraTarget - cameraPosition );
            // float camHeightScale_Fog = tan( cameraFov / 2.0 );
            // float camWidthScale_Fog = camHeightScale_Fog * uResolution_Fog.x / uResolution_Fog.y;
            // vec3 camRight_Fog = normalize(cross(cameraUp, camDir_Fog));
            // // if(cameraBeta < 0.) {
            // //   camRight_Fog = normalize(cross(camDir_Fog, cameraUp));
            // // }
            // //\u6B63\u4E0A\u6B63\u4E0B\u7684\u9700\u8981\u7279\u6B8A\u5904\u7406
            // float cameraZenithCos_Fog = dot(camDir_Fog,vec3(0.0, 1.0, 0.0));
            // if(cameraZenithCos_Fog == 1.){
            //   camRight_Fog = normalize(cross(vec3(0.0, 0.0, -1.0), camDir_Fog));
            // }else if(cameraZenithCos_Fog == -1.){
            //   camRight_Fog = normalize(cross(vec3(0.0, 0.0, 1.0), camDir_Fog));
            // }
            // vec3 camUp_Fog = normalize(cross(camDir_Fog, camRight_Fog));

            // vec2 screenUV_Fog = gl_FragCoord.xy / uResolution_Fog;
            // vec2 xy_Fog = 2.0 * screenUV_Fog - 1.0;
            // vec3 rayDir_Fog = normalize( camDir_Fog + camRight_Fog * xy_Fog.x * camWidthScale_Fog * (-1.0) + camUp_Fog * xy_Fog.y * camHeightScale_Fog );
            // if ( !inspace_Fog && true) {
            //   //FIXME \u4E0D\u660E\u767D\u4E3A\u4EC0\u4E48\u8981\u518D\u7B97\u4E00\u6B21\uFF1F
            //   rayDir_Fog = normalize( vFogsWorldPosition - cameraPosition );
            //   // rayDir_Fog.y *= -1.;
            // }
            // vec4 aerialPerspective = vec4(0.);

            //   vec3 transmittance;
            //   float numScatteringStepsF = float( numScatteringSteps );
            //   if ( !inspace_Fog ) {
            //     if (inspace_Fog || tMaxKm_Fog < 30.) {
            //       numScatteringStepsF = 0.;
            //     }
            //     // if(!isEarth3D){
            //     //   //\u6700\u8FDC\u53EA\u80FD\u770B\u5230\u8FD9\u4E48\u8FDC \u8D85\u8FC7\u8FD9\u4E48\u8FDC \u5C31\u4F1A\u8F93\u51FANAN \u5E94\u8BE5\u662FraymarchScattering\u65B9\u6CD5\u91CC\u9762\u67E5\u8BE2\u8D85\u51FA\u4E86\u5730\u7403\u534A\u5F84\u4F1A\u51FA\u95EE\u9898
            //     //   tMaxKm_Fog = min(tMaxKm_Fog, 5000.);
            //     // }
            //     if ( tMaxKm_Fog < 1. ) {
            //       // 1km \u5904 (\u4E5F\u5C31\u662F texture \u8D77\u59CB\u5904) \u4E0E 0km \u5904 mix
            //       // aerialPerspective = mix(vec4(0.,0.,0.,1.), texture( aerialPerspectiveLUT_Fog, vec3( screenUV_Fog, 0.0 ) ), tMaxKm_Fog);
            //       aerialPerspective = texture( aerialPerspectiveLUT_Fog, vec3( screenUV_Fog, 0.0 ) );
            //       // aerialPerspective = vec4(0.,0.,0.,1.);
            //     } else if ( tMaxKm_Fog < 30. ) {
            //       aerialPerspective = texture( aerialPerspectiveLUT_Fog, vec3( screenUV_Fog, ( tMaxKm_Fog - 1. ) / 31. ) );
            //       // aerialPerspective = vec4(0.,0.,0.,1.);

            //     } else if ( tMaxKm_Fog < 32. ) {
            //       aerialPerspective = mix(
            //         texture( aerialPerspectiveLUT_Fog, vec3( screenUV_Fog, ( tMaxKm_Fog - 1. ) / 31. ) ),
            //         raymarchScattering( tSampler_Fog, msSampler_Fog, viewPos, rayDir_Fog, mainLightDirection, tMaxKm_Fog, numScatteringStepsF ),
            //         ( tMaxKm_Fog - 30.0 ) / 2.0
            //       );
            //     } else {
                  
            //     // outspace
            //       // rayDir_Fog.y *= -1.0;
            //       aerialPerspective = raymarchScattering(
            //         tSampler_Fog,
            //         msSampler_Fog,
            //         viewPos,
            //         rayDir_Fog,
            //         mainLightDirection,
            //         tMaxKm_Fog,
            //         numScatteringStepsF
            //       );
            //     }
            //     transmittance = vec3(aerialPerspective.a);
            //   } else {
            //     if ( !inspace_Fog ) {
            //       numScatteringStepsF = 0.;
            //     }
            //     // 现在用户提到在太空中的情况需要特殊处理，因为GIS深度不准确。
            //     aerialPerspective.rgb = raymarchScatteringOutside(
            //       tSampler_Fog,
            //       msSampler_Fog,
            //       viewPos,
            //       rayDir_Fog,
            //       mainLightDirection,
            //       numScatteringStepsF,
            //       transmittance
            //     );
            //   }
            //       // aerialPerspective = raymarchScattering(
            //       //   tSampler_Fog,
            //       //   msSampler_Fog,
            //       //   viewPos,
            //       //   rayDir_Fog,
            //       //   mainLightDirection,
            //       //   tMaxKm_Fog,
            //       //   numScatteringStepsF
            //       // );

            //   aerialPerspective.rgb *= mainLightIntensity;
            //   gl_FragColor.rgb = gl_FragColor.rgb * transmittance + aerialPerspective.rgb;
            // }
            
            vec3 worldPositionRelativeToCamera = vFogsWorldPosition - cameraPosition;
            vec4 highpFogColor = calculateHeightFog(worldPositionRelativeToCamera);
            gl_FragColor.rgb = gl_FragColor.rgb * highpFogColor.a + highpFogColor.rgb;
          #endif
        `
      };
    }
  }
}
