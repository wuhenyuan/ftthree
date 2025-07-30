/* eslint-disable import/no-cycle */
// import { Matrix4, Vector3 } from 'three';
// import { MathTool } from '../utils';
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
    this.noiseSampler.minFilter = LinearMipmapLinearFilter;
    this.noiseSampler.magFilter = LinearFilter;

    // const textureLoader = new TextureLoader();
    // this.noiseSampler = textureLoader.load(snowCoverNoise);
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
        }
        // {
        //   name: 'specular',
        //   size: 100,
        //   value: () => {
        //     return new Color('#ffffff');
        //   },
        //   type: 'float'
        // },
        // {
        //   name: 'shininess',
        //   size: 100,
        //   value: () => {
        //     return 50;
        //   },
        //   type: 'float'
        // },
        // {
        //   name: 'reflectivity',
        //   size: 100,
        //   value: () => {
        //     return 0.5;
        //   },
        //   type: 'float'
        // }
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

                // uniform sampler2D rainCoverNoiseSampler;
                // uniform float rainCoverStrength;
                // uniform samplerCube rainCoverEnvMap;
                uniform vec3 rainCoverSpecular;  // 镜面高强度
                // Maximum number of cells a ripple can cross.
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
                    float t = fract(time + hash12(center));
                    float d = dist - (float(${2 + 1}) * t);

                    float h = 0.005;
                    float d1 = d - h;
                    float d2 = d + h;

                    float p1 = sin(31.0 * d1) * smoothstep(-0.6, -0.3, d1) * smoothstep(0.0, -0.3, d1);
                    float p2 = sin(31.0 * d2) * smoothstep(-0.6, -0.3, d2) * smoothstep(0.0, -0.3, d2);

                    return 0.5 * normalize(delta) * ((p2 - p1) / (2.0 * h)) * (1.0 - t) * (1.0 - t);
                }

                vec2 computeRippleNormal(vec2 uv, vec3 worldPos) {
                    vec2 rippleSum = vec2(0.0);
                    vec2 p0 = floor(uv);

                    for (int j = -MAX_RADIUS; j <= MAX_RADIUS; ++j) {
                        for (int i = -MAX_RADIUS; i <= MAX_RADIUS; ++i) {
                            vec2 pi = p0 + vec2(i, j);
                            vec2 hashPos = pi + hash22(pi);
                            rippleSum += ripple(uv, iTime * 0.3, hashPos);
                        }
                    }

                    rippleSum /= float((MAX_RADIUS * 2 + 1) * (MAX_RADIUS * 2 + 1));
                    return rippleSum;
                }
               

          #endif
        `,
        CUSETOM_FRAGMENT_COLORFRAGMENT: `
          #ifdef RAINCOVER
                vec2 noiseUV_RainCover = mod(vCoverWorldPosition.xz, 150.0) / 150.0;


                //读取噪声强度
                float noise_Ponding = computeNoise_Ponding(rainCoverNoiseSampler,noiseUV_RainCover);
                // noise_Ponding = smoothstep(0.2, 0.8, noise_Ponding);  // 平滑一下

                //根据normal.y 叠加随机噪声计算每个片元的积水强度
                float pondingTotalStrength_Ponding = smoothstep( 0.9, 1.0, vCoverNormal.y ) * rainCoverStrength + noise_Ponding;
                float pondingStrength_Ponding = smoothstep( 0.7, 1.5, pondingTotalStrength_Ponding );
                pondingStrength_Ponding = rainCoverStrength == 0.0 ? 0.0 : ( 0.2 + 0.8 * pondingStrength_Ponding );

                // ==============================涟漪扰动==============================
                vec2 rippleUV = vCoverWorldPosition.xz * 0.8; // 比如让坐标和世界坐标绑定（比例可调）
                vec2 rippleOffset = computeRippleNormal(rippleUV, vCoverWorldPosition) * pondingStrength_Ponding * 0.4;

                // ===============================没有涟漪扰动==============================
                // 获取地面基础颜色
                vec3 baseColor = diffuseColor.rgb;

                // 根据积水强度调整基础颜色的亮度
                baseColor *= 1.0 - pondingStrength_Ponding *0.7; // 稍微调暗地面，模拟湿滑效果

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
            // // 构造 rippleNormal（z=1 朝上方向）
            // vec3 rippleNormal = vec3(rippleOffset.x, rippleOffset.y, 1.0);
            // rippleNormal = normalize(rippleNormal);


            // // 设置一个阈值，只有积水强度较强才混入扰动
            // float rippleMixFactor = smoothstep(0.5,1.0, pondingStrength_Ponding) * 0.8;

            // // 混合扰动法线和原始法线
            // normal = normalize(mix(normal, rippleNormal, rippleMixFactor));

            // 1. 构造扰动法线（z=1 表示默认朝上）
            vec3 rippleNormal = vec3(rippleOffset.x, rippleOffset.y, 1.0);
            rippleNormal = normalize(rippleNormal);

            // 2. 限制最大偏离角度（例如 40°），避免法线翻过去
            float maxAngle = radians(10.0);
            float minZ = cos(maxAngle);  // 最小 z 分量
            rippleNormal.z = max(rippleNormal.z, minZ);
            rippleNormal = normalize(rippleNormal);

            // 3. 计算原始法线与扰动法线之间的对齐程度
            float align = dot(normal, rippleNormal); // [-1,1]
            float alignFactor = smoothstep(0.0, 0.3, align); // 0~0.3 范围内提升对齐时混合权

            // 4. 混合比例根据积水强度和对齐程度动态控制
            float rippleMixFactor = smoothstep(0.5, 1.0, pondingStrength_Ponding) * 0.8 * alignFactor;

            // 最终混合法线
            normal = normalize(mix(normal, rippleNormal, rippleMixFactor));

            // === 背光补偿 ===
             float facingUp = dot(normal, vec3(0.0, 1.0, 0.0));
            float backLightFactor = smoothstep(0.0, 0.4, facingUp - 0.4); // 0~0.4 为过渡区域
                // 仅在 ponding 强时补偿一点柔和亮度
            float boost = pondingStrength_Ponding * backLightFactor;

            vec3 backLightComp = vec3(0.08) * boost;  // 可调：增加或减少亮度

            diffuseColor.rgb += backLightComp;

          #endif

        `
      };
    }
  }
}
