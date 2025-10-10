/* eslint-disable import/no-cycle */
// import { Matrix4, Vector3 } from 'three';
// import { MathTool } from '../utils'
// eslint-disable-next-line import/no-cycle
// import { TextureLoader } from 'three';
import { TGALoader } from 'three/examples/jsm/loaders/TGALoader';
import { RepeatWrapping, LinearFilter, LinearMipmapLinearFilter } from 'three';
import MaterialPluginBase from './MaterialPluginBase';
// import snowCoverNoise from '../assets/texture/snowCoverNoise.png';

export default class RainCover extends MaterialPluginBase {
  static type = 'RainCover';

  constructor(app, material) {
    super(app, material, 'RainCoverPlugin', 500, { RAINCOVER: true });
    this.isEnabled = true;
    this.app = app;

    const tagLoader = new TGALoader();

    this.noiseSampler = tagLoader.load(
      this.app.publicPath
        ? `${this.app.publicPath}version-test/assets/scene/weather/snowCoverNoise.tga`
        : `./assets/assets/scene/weather/snowCoverNoise.tga`
    );
    this.noiseSampler.wrapS = RepeatWrapping;
    this.noiseSampler.wrapT = RepeatWrapping;

    this.noiseSampler.generateMipmaps = true;
    this.noiseSampler.anisotropy = 8;
    this.noiseSampler.minFilter = LinearMipmapLinearFilter;
    this.noiseSampler.magFilter = LinearFilter;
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

  _isEnabled = false;

  prepareDefines(defines) {
    defines.RAINCOVER = this.isEnabled;
  }

  getClassName() {
    return 'RainCover';
  }

  getUniforms() {
    return {
      ubo: [
        {
          name: 'rainCoverStrength',
          size: 1,
          value: () => {
            return this.app.sky.weatherGlobalConfig.rainCoverStrength || 0.0;
          },
          type: 'float'
        },
        {
          name: 'rainCoverNoiseSampler',
          size: 455,
          value: () => {
            return this.noiseSampler;
          }
        },
        {
          name: 'rainCoverEnvMap',
          size: 455,
          value: () => {
            return null;
          }
        },
        {
          name: 'iTime',
          size: 1,
          value: () => {
            return this.app.clock.getElapsedTime();
          },
          type: 'float'
        },
        {
          name: 'rainScaleOffset',
          size: 1,
          value: () => {
            return this.app.sky.weatherGlobalConfig.rainScaleOffset || 150.0;
          },
          type: 'float'
        },
        {
          name: 'rippleEffectEnable',
          size: 1,
          value: () => {
            return this.app.sky.weatherGlobalConfig.rippleEffectEnable;
          },
          type: 'float'
        },
        {
          name: 'rippleScale',
          size: 1,
          value: () => {
            return this.app.sky.weatherGlobalConfig.rippleScale || 1.3;
          },
          type: 'float'
        },
        {
          name: 'rippleDensity',
          size: 1,
          value: () => {
            return this.app.sky.weatherGlobalConfig.rippleDensity || 0.1;
          },
          type: 'float'
        },
        {
          name: 'rippleIntensity',
          size: 1,
          value: () => {
            return this.app.sky.weatherGlobalConfig.rippleIntensity || 0.8;
          },
          type: 'float'
        },
        {
          name: 'rippleThreshold',
          size: 1,
          value: () => {
            return this.app.sky.weatherGlobalConfig.rippleThreshold || 0.8;
          },
          type: 'float'
        },
        {
          name: 'waterSmoothness',
          size: 1,
          value: () => {
            return this.app.sky.weatherGlobalConfig.waterSmoothness || 0.95;
          },
          type: 'float'
        },
        {
          name: 'waterSmoothnessThreshold',
          size: 1,
          value: () => {
            return this.app.sky.weatherGlobalConfig.waterSmoothnessThreshold || 0.84;
          },
          type: 'float'
        },
        {
          name: 'waterSmoothnessBlend',
          size: 1,
          value: () => {
            return this.app.sky.weatherGlobalConfig.waterSmoothnessBlend || 0.12;
          },
          type: 'float'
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
          #ifdef RAINCOVER
                varying vec3 vCoverWorldPosition;
                varying vec3 vCoverNormal;
                varying vec3 vCoverViewPosition;  // 用来计算视角方向
          #endif
        `,
        CUSETOM_SNOWCOVER: `
          #ifdef RAINCOVER
            vCoverWorldPosition = vec3(modelMatrix * vec4(position.xyz, 1.0));
            vCoverNormal = normalize( ( modelMatrix * vec4( normal, 0.0) ).xyz );
            vCoverViewPosition = (viewMatrix * vec4(vCoverWorldPosition, 1.0)).xyz; // 计算视角方向
          #endif
        `
      };
    }

    if (type === 'fragment') {
      return {
        CUSTOM_DEFINITIONS: `
          #ifdef RAINCOVER
                varying vec3 vCoverWorldPosition;
                varying vec3 vCoverNormal;
                varying vec3 vCoverViewPosition;

                uniform vec3 rainCoverSpecular;  // 镜面高强度
                // uniform float rippleDensity;     // 涟漪密度控制
                #define MAX_RADIUS 2

                // Set to 1 to hash twice. Slower, but less patterns.
                #define DOUBLE_HASH 0

                // Hash functions shamefully stolen from:
                // https://www.shadertoy.com/view/4djSRW
                #define HASHSCALE1 .1031
                #define HASHSCALE3 vec3(.1031, .1030, .0973)


                vec4 bilinearWrapRepeat(sampler2D tex, vec2 uv) {
                  vec2 texSize = vec2(textureSize(tex, 0));
                  vec2 wrappedUV = fract(uv); // UV in [0,1)

                  vec2 pixelCoord = wrappedUV * texSize - 0.5;
                  vec2 iuv = floor(pixelCoord);
                  vec2 fuv = fract(pixelCoord);

                  // wrap 模拟
                  vec2 p00 = mod(iuv, texSize);
                  vec2 p10 = mod(iuv + vec2(1.0, 0.0), texSize);
                  vec2 p01 = mod(iuv + vec2(0.0, 1.0), texSize);
                  vec2 p11 = mod(iuv + vec2(1.0, 1.0), texSize);

                  vec2 uv00 = (p00 + 0.5) / texSize;
                  vec2 uv10 = (p10 + 0.5) / texSize;
                  vec2 uv01 = (p01 + 0.5) / texSize;
                  vec2 uv11 = (p11 + 0.5) / texSize;

                  // 使用 textureLod 保证 mip 级别一致（避免边缘糊）
                  vec4 c00 = textureLod(tex, uv00, 0.0);
                  vec4 c10 = textureLod(tex, uv10, 0.0);
                  vec4 c01 = textureLod(tex, uv01, 0.0);
                  vec4 c11 = textureLod(tex, uv11, 0.0);

                  vec4 cx0 = mix(c00, c10, fuv.x);
                  vec4 cx1 = mix(c01, c11, fuv.x);
                  return mix(cx0, cx1, fuv.y);
              }
                

                float computeNoise_Ponding( sampler2D noiseSampler, vec2 noiseUV ) {
                    // vec4 noiseColor = texture( noiseSampler, noiseUV );
                    vec4 noiseColor = bilinearWrapRepeat(noiseSampler, noiseUV);
                    return ( 0.625 * noiseColor.g + 0.25 * noiseColor.b + 0.125 * noiseColor.a ) * noiseColor.r;
                }

                vec2 offsetNoiseUV(vec2 baseUV, vec3 worldPos) {
                    // 使用世界坐标的一部分打乱 UV，让模式不规则
                    float offset = sin(dot(worldPos.xz, vec2(0.013, 0.017))) * 0.05;
                    return baseUV + vec2(offset);
                }

                float hash12(vec2 p){
                  vec3 p3  = fract(vec3(p.xyx) * HASHSCALE1);
                    p3 += dot(p3, p3.yzx + 19.19);
                    return fract((p3.x + p3.y) * p3.z);
                }

                vec2 hash22(vec2 p){
                  vec3 p3 = fract(vec3(p.xyx) * HASHSCALE3);
                    p3 += dot(p3, p3.yzx+19.19);
                    return fract((p3.xx+p3.yz)*p3.zy);

                }


                vec2 ripple(vec2 uv, float time, vec2 center) {
                    vec2 delta = uv - center;
                    float dist = length(delta);
                    
                    // 为每个涟漪添加随机的时间偏移
                    float timeOffset = hash12(center + vec2(0.3, 0.3)) * 5.0; // 0-5秒的随机时间偏移
                    float t = fract(time + timeOffset);
                    
                    // 为每个涟漪添加随机的大小变化
                    float randomSize = 0.3 + hash12(center + vec2(0.1, 0.1)) * 1.7; // 0.3-2.0 的随机大小
                    float d = dist - (float(${2 + 1}) * t * randomSize);

                    float h = 0.01;
                    float d1 = d - h;
                    float d2 = d + h;

                    // 根据随机大小调整波纹强度和频率
                    float rippleStrength = 0.6 + hash12(center + vec2(0.2, 0.2)) * 0.8; // 0.6-1.4 的随机强度
                    float rippleFreq = 25.0 + hash12(center + vec2(0.4, 0.4)) * 15.0; // 25-40 的随机频率
                    
                    float p1 = sin(rippleFreq * d1) * smoothstep(-0.8, -0.4, d1) * smoothstep(0.0, -0.4, d1) * rippleStrength;
                    float p2 = sin(rippleFreq * d2) * smoothstep(-0.8, -0.4, d2) * smoothstep(0.0, -0.4, d2) * rippleStrength;

                    // 添加随机衰减，让涟漪在不同时间消失
                    float randomDecay = 0.5 + hash12(center + vec2(0.5, 0.5)) * 0.5; // 0.5-1.0 的随机衰减
                    return 1.2 * normalize(delta) * ((p2 - p1) / (2.0 * h)) * (1.0 - t) * (1.0 - t) * randomDecay;
                }

                vec2 computeRippleNormal(vec2 uv, vec3 worldsPos) {
                    vec2 rippleSum = vec2(0.0);
                    vec2 p0 = floor(uv);
                    
                    int sampleCount = 0;
                    float densityThreshold = 1.0 - rippleDensity;
                    
                    for (int j = -MAX_RADIUS; j <= MAX_RADIUS; ++j) {
                        for (int i = -MAX_RADIUS; i <= MAX_RADIUS; ++i) {
                            vec2 pi = p0 + vec2(i, j);
                            
                            // 使用密度参数控制采样频率
                            float hashValue = hash12(pi);
                            if (hashValue > densityThreshold) {
                                vec2 hashPos = pi + hash22(pi);
                                rippleSum += ripple(uv, iTime * 0.5, hashPos);
                                sampleCount++;
                            }
                        }
                    }
                    
                    // 避免除零
                    if (sampleCount > 0) {
                        rippleSum /= float(sampleCount);
                    }
                    
                    return rippleSum;
                }
               

          #endif
        `,
        CUSETOM_FRAGMENT_COLORFRAGMENT: `
          #ifdef RAINCOVER
                vec2 noiseUV_RainCover = mod(vCoverWorldPosition.xz, rainScaleOffset) / rainScaleOffset;


                //读取噪声强度
                float noise_Ponding = computeNoise_Ponding(rainCoverNoiseSampler,noiseUV_RainCover);
                // noise_Ponding = smoothstep(0.2, 0.8, noise_Ponding);  // 平滑一下

                //根据normal.y 叠加随机噪声计算每个片元的积水强度
                float pondingTotalStrength_Ponding = smoothstep( 0.9, 1.0, vCoverNormal.y ) * rainCoverStrength + noise_Ponding;
                float pondingStrength_Ponding = smoothstep( 0.7, 1.5, pondingTotalStrength_Ponding );
                pondingStrength_Ponding = rainCoverStrength == 0.0 ? 0.0 : ( 0.2 + 0.8 * pondingStrength_Ponding );
                

                // ==============================涟漪扰动==============================
                vec2 rippleUV = vCoverWorldPosition.xz * rippleScale; // 比如让坐标和世界坐标绑定（比例可调）
                // 只在积雨强度足够高时才计算涟漪，避免在干燥区域出现涟漪
                float rippleMask = smoothstep(rippleThreshold, rippleThreshold + 0.2, pondingStrength_Ponding);
                vec2 rippleOffset = computeRippleNormal(rippleUV, vCoverWorldPosition) * pondingStrength_Ponding * rippleMask;

                // ===============================没有涟漪扰动==============================
                // 获取地面基础颜色
                vec3 baseColor = diffuseColor.rgb;

                // 根据积水强度调整基础颜色的亮度
                baseColor *= 1.0 - pondingStrength_Ponding *0.6; // 稍微调暗地面，模拟湿滑效果

                diffuseColor.rgb = baseColor;


                // vReflectivityColor.rg = mix( vReflectivityColor.rg, vec2( 0.0, 0.0 ), pondingStrength_Ponding );
            #endif
        `,

        CUSETOM_FRAGMENT_LIGHTS_PHYSICAL: `
              #ifdef RAINCOVER
                // 修改金属度和粗糙度
                metalnessFactor  = mix( metalnessFactor ,0.8, pondingStrength_Ponding );
                material.roughness = mix( material.roughness, 0.0, pondingStrength_Ponding);
              #endif
        `,

        CUSTOM_FRAGMENT_NORMALMAP_AFTER: `
          #ifdef RAINCOVER
              // 先对积水区域的法线进行平滑处理，只有当积水强度大于阈值时才应用
              vec3 originalNormal = normalize(normal);
              float smoothFactor = smoothstep(waterSmoothnessThreshold, waterSmoothnessThreshold + waterSmoothnessBlend, pondingStrength_Ponding);
              vec3 smoothNormal = mix(originalNormal, vec3(0.0, 1.0, 0.0), smoothFactor * waterSmoothness);
              
              // 然后再应用涟漪效果
              if(rippleEffectEnable == 1.0){
                float ripScale = 0.8;      
                vec2 ro2 = rippleOffset * ripScale;
                vec3 N = normalize(smoothNormal);
                vec3 up = abs(N.y) < 0.999 ? vec3(0.0, 1.0, 0.0) : vec3(1.0, 0.0, 0.0);
                vec3 T = normalize(cross(up, N));
                vec3 B = normalize(cross(N, T));
                vec3 perturb = T * ro2.x + B * ro2.y;
                float strength = clamp(pondingStrength_Ponding, 0.0, 1.0) * rippleIntensity;
                vec3 rippleNormal = normalize(N + perturb * strength);
                if (dot(rippleNormal, N) < 0.0) {
                  rippleNormal = N;
                }
                float rippleMixFactor = clamp(pondingStrength_Ponding, 0.0, 1.0);
                normal = normalize(mix(smoothNormal, rippleNormal, rippleMixFactor));
              } else {
                // 如果没有涟漪效果，直接使用平滑后的法线
                // normal = smoothNormal;
              }
            #endif
        `
      };
    }
  }
}
