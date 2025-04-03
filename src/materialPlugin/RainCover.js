/* eslint-disable import/no-cycle */
// import { Matrix4, Vector3 } from 'three';
// import { MathTool } from '../utils';
// eslint-disable-next-line import/no-cycle
// import { TextureLoader } from 'three';
import { TGALoader } from 'three/examples/jsm/loaders/TGALoader';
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
      `${this.app.publicPath}version-test/assets/scene/weather/snowCoverNoise.tga`
    );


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
            return this.app.sky.weatherGlobalConfig.rainCoverStrength || 0.5;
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

                float computeNoise_Ponding( sampler2D noiseSampler, vec2 noiseUV ) {
                    vec4 noiseColor = texture( noiseSampler, noiseUV );
                    return ( 0.625 * noiseColor.g + 0.25 * noiseColor.b + 0.125 * noiseColor.a ) * noiseColor.r;
                }

          #endif
        `,
        CUSETOM_FRAGMENT_COLORFRAGMENT: `
          #ifdef RAINCOVER
                vec2 noiseUV_SnowCover = mod(vCoverWorldPosition.xz, 150.0) / 150.0;
                
                //读取噪声强度
                float noise_Ponding = computeNoise_Ponding(rainCoverNoiseSampler,noiseUV_SnowCover);

                //根据normal.y 叠加随机噪声计算每个片元的积水强度
                float pondingTotalStrength_Ponding = smoothstep( 0.9, 1.0, vCoverNormal.y ) * rainCoverStrength + noise_Ponding;
                float pondingStrength_Ponding = smoothstep( 0.7, 1.5, pondingTotalStrength_Ponding );
                pondingStrength_Ponding = rainCoverStrength == 0.0 ? 0.0 : ( 0.2 + 0.8 * pondingStrength_Ponding );

                // 获取地面基础颜色
                vec3 baseColor = diffuseColor.rgb;

                // 根据积水强度调整基础颜色的亮度
                baseColor *= 1.0 - pondingStrength_Ponding *0.8; // 稍微调暗地面，模拟湿滑效果

                diffuseColor.rgb = baseColor;\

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
