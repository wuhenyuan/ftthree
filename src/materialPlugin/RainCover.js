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
        CUSTOM_MAIN_END: `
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

                uniform vec3 lightPosition;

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

               


          #endif
        `,
        CUSETOM_FRAGMENT_COLORFRAGMENT: `
          #ifdef RAINCOVER
                vec2 noiseUV_SnowCover = mod(vCoverWorldPosition.xz, 150.0) / 150.0;
                // vec2 noiseUV_SnowCover = fract(vCoverWorldPosition.zx / 150.0);

                // noiseUV_SnowCover = offsetNoiseUV(noiseUV_SnowCover, vCoverWorldPosition);

                //读取噪声强度
                float noise_Ponding = computeNoise_Ponding(rainCoverNoiseSampler,noiseUV_SnowCover);
                // noise_Ponding = smoothstep(0.2, 0.8, noise_Ponding);  // 平滑一下

                //根据normal.y 叠加随机噪声计算每个片元的积水强度
                float pondingTotalStrength_Ponding = smoothstep( 0.9, 1.0, vCoverNormal.y ) * rainCoverStrength + noise_Ponding;
                float pondingStrength_Ponding = smoothstep( 0.7, 1.5, pondingTotalStrength_Ponding );
                pondingStrength_Ponding = rainCoverStrength == 0.0 ? 0.0 : ( 0.2 + 0.8 * pondingStrength_Ponding );

                // 获取地面基础颜色
                vec3 baseColor = diffuseColor.rgb;

                // 根据积水强度调整基础颜色的亮度
                baseColor *= 1.0 - pondingStrength_Ponding *0.8; // 稍微调暗地面，模拟湿滑效果

                diffuseColor.rgb = baseColor;

                // vReflectivityColor.rg = mix( vReflectivityColor.rg, vec2( 0.0, 0.0 ), pondingStrength_Ponding );
            #endif
        `,

        CUSETOM_FRAGMENT_LIGHTS_PHYSICAL: `
                // 修改金属度和粗糙度
                metalnessFactor  = mix( metalnessFactor ,0.8, pondingStrength_Ponding );
                material.roughness = mix( material.roughness, 0.0, pondingStrength_Ponding);
        `
      };
    }
  }
}
