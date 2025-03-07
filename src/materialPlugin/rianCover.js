/* eslint-disable import/no-cycle */
// import { Matrix4, Vector3 } from 'three';
// import { MathTool } from '../utils';
// eslint-disable-next-line import/no-cycle
import { TGALoader } from 'three/examples/jsm/loaders/TGALoader';
import { Color } from 'three';
import MaterialPluginBase from './MaterialPluginBase';
import snowCoverNoise from '../assets/texture/snowCoverNoise.tga';

export default class RainCover extends MaterialPluginBase {
  static type = 'RainCover';

  constructor(app, material) {
    super(app, material, 'RainCoverPlugin', 500, { RAINCOVER: false });
    this.isEnabled = true;
    this.app = app;

    const tagLoader = new TGALoader();

    this.noiseSampler = tagLoader.load(snowCoverNoise);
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
        CUSTOM_MAIN_END: `
          #ifdef RAINCOVER
                vec3 cameraToFrag;
                if (isOrthographic) { 
                    cameraToFrag = normalize(vec3(-viewMatrix[0][2], -viewMatrix[1][2], -viewMatrix[2][2]));
                } else {
                    cameraToFrag = normalize(vCoverWorldPosition - cameraPosition);  // 从片段到相机的方向
                }

                // 法线变换
                vec3 worldNormal = inverseTransformDirection(normal, viewMatrix);  // 计算片段世界坐标系下的法线

                vec3 reflectVec = reflect(cameraToFrag, worldNormal);  // 计算反射方向

                // vec4 envColor = textureCube(rainCoverEnvMap, vec3(reflectVec.x, reflectVec.yz));  // 环境贴图采样

                // 镜面反射光泽度调整：增加光泽度使得反射更加锐利
                float shininess = 100.0;  // 更高的 shininess 值会增加反射的锐度
                float specularFactor = pow(max(dot(reflectVec, cameraToFrag), 0.0), shininess);
                vec3 specularHighlight = vec3(1.0, 1.0, 1.0) * specularFactor;  // 设置镜面高光颜色

                vec3 refColor;
                
                // 调整环境贴图反射影响：降低环境贴图反射的强度
                // refColor += envColor.xyz * 0.35; // ENVMAP_BLENDING_ADD 混合方式


                #include <fog_fragment>

                // vec2 noiseUV_SnowCover = vCoverWorldPosition.xz / 100.0;
                vec2 noiseUV_SnowCover = mod(vCoverWorldPosition.xz, 150.0) / 150.0;
                float noise_Ponding = computeNoise_Ponding(rainCoverNoiseSampler,noiseUV_SnowCover);

                float pondingTotalStrength_Ponding = smoothstep( 0.9, 1.0, vCoverNormal.y ) * rainCoverStrength + noise_Ponding;
                float pondingStrength_Ponding = smoothstep( 0.7, 1.5, pondingTotalStrength_Ponding );
                pondingStrength_Ponding = rainCoverStrength == 0.0 ? 0.0 : ( 0.2 + 0.8 * pondingStrength_Ponding );

                // 积水量达到一定阈值时才反射效果
                float pondingThreshold = 0.2; 
                float reflectionFactor = smoothstep( pondingThreshold, pondingThreshold + 0.2, pondingStrength_Ponding );

                // 获取地面基础颜色
                vec3 baseColor = gl_FragColor.rgb;

                // 根据积水强度调整基础颜色的亮度
                baseColor *= (1.0 - pondingStrength_Ponding * 0.5); // 稍微调暗地面，模拟湿滑效果
                
                // 计算反射颜色：只在积水区域才加反射
                vec3 finalReflectColor = mix(baseColor, refColor, reflectionFactor * 0.3);  // 在积水区域增加反射效果
                
                // 计算镜面高光，并根据积水强度调节
                finalReflectColor += specularHighlight * pondingStrength_Ponding * 0.8;

                // 进一步调整反射强度（模拟湿地效果）
                // finalReflectColor *= (1.0 - pondingStrength_Ponding * 0.1);  // 稍微减少反射效果，增加湿地的感觉
                gl_FragColor.rgb = finalReflectColor;

                //镜面反射材质设置
                //vReflectivityColor.rg = mix( vReflectivityColor.rg, vec2( 0.0, 0.0 ), pondingStrength_Ponding );
          #endif
        `
      };
    }
  }
}
