/* eslint-disable import/no-cycle */
// import { Matrix4, Vector3 } from 'three';
// import { MathTool } from '../utils';
// eslint-disable-next-line import/no-cycle
import { TGALoader } from 'three/examples/jsm/loaders/TGALoader';
// import { TextureLoader } from 'three';
import { RepeatWrapping, LinearFilter } from 'three';
import MaterialPluginBase from './MaterialPluginBase';
// import snowCoverNoise from '../assets/texture/windNoise.png';

export default class SnowCover extends MaterialPluginBase {
  static type = 'SnowCover';

  constructor(app, material) {
    super(app, material, 'SnowCoverPlugin', 500, { SNOWCOVER: false });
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

    this.noiseSampler.generateMipmaps = false;
    this.noiseSampler.minFilter = LinearFilter;
    this.noiseSampler.magFilter = LinearFilter;
    // const textureLoader = new TextureLoader();
    // this.noiseSampler = textureLoader.load( `${this.app.publicPath}version-test/assets/scene/weather/snowCoverNoise.tga`);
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
    defines.SNOWCOVER = this.isEnabled;
  }

  getClassName() {
    return 'SnowCover';
  }

  getUniforms() {
    return {
      ubo: [
        {
          name: 'snowCoverStrength',
          size: 1,
          value: () => {
            return this.app.sky.weatherGlobalConfig.snowCoverStrength || 0.0;
          },
          type: 'float'
        },
        {
          name: 'snowCoverMeshBounding',
          size: 3,
          value: () => {
            return 100.0;
          },
          type: 'float'
        },
        {
          name: 'snowCoverNoiseSampler',
          size: 455,
          value: () => {
            return this.noiseSampler;
          }
        },
        {
          name: 'snowCoverBumpSampler',
          size: 455,
          value: () => {
            return null;
          }
        },
        {
          name: 'snowScaleOffset',
          size: 1,
          value: () => {
            return this.app.sky.weatherGlobalConfig.snowScaleOffset || 150.0;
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
          #ifdef SNOWCOVER 
             varying vec3 vSnowCoverWorldPosition;
             varying vec3 vSnowCoverNormal;
          #endif
        `,
        CUSETOM_SNOWCOVER: `
          #ifdef SNOWCOVER 
            vSnowCoverWorldPosition = vec3(modelMatrix * vec4(position.xyz, 1.0));
            vSnowCoverNormal = normalize( ( modelMatrix * vec4( normal, 0.0) ).xyz );
          #endif
        `
      };
    }

    if (type === 'fragment') {
      return {
        CUSTOM_DEFINITIONS: `
          #ifdef SNOWCOVER
            varying vec3 vSnowCoverWorldPosition;
            varying vec3 vSnowCoverNormal;

            // uniform sampler2D snowCoverNoiseSampler;
            // uniform sampler2D snowCoverBumpSampler;

            // uniform float snowCoverStrength;
            // uniform float snowCoverMeshBounding;

            vec4 bilinearWrapRepeatSnow(sampler2D tex, vec2 uv) {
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


            float computeNoise_SnowCover(vec2 noiseUV) {
                // vec4 noiseColor = texture(snowCoverNoiseSampler, noiseUV);
                vec4 noiseColor = bilinearWrapRepeatSnow(snowCoverNoiseSampler, noiseUV);
                return (0.625 * noiseColor.g + 0.25 * noiseColor.b + 0.125 * noiseColor.a) * noiseColor.r;
            }


            mat3 cotangent_frame(vec3 normal, vec3 p, vec2 uv, vec2 texelSize) {
                // 计算UV空间的局部切线和副切线
                vec3 dp1 = dFdx(p); 
                vec3 dp2 = dFdy(p);
                
                // 通过纹理坐标计算出切线和副切线
                vec2 duv1 = dFdx(uv); 
                vec2 duv2 = dFdy(uv);
                
                // 计算局部切线和副切线
                float r = 1.0 / (duv1.x * duv2.y - duv1.y * duv2.x);
                vec3 tangent = r * (dp1 * duv2.y - dp2 * duv1.y);
                vec3 binormal = r * (-dp1 * duv2.x + dp2 * duv1.x);
                
                // 创建切线空间的变换矩阵TBN
                mat3 tbn = mat3(tangent, binormal, normal);
                
                return tbn;
            }


            // vec3 perturbNormal(mat3 TBN, vec3 normal, vec2 offset) {
            //     vec3 perturb = texture(snowCoverBumpSampler, offset).xyz;
            //     return normalize(TBN * perturb); // 使用 TBN（切线-法线-副法线矩阵）进行扰动
            // }

            vec3 blendColors(vec3 baseColor, vec3 overlayColor, float blendFactor) {
                return mix(baseColor, overlayColor, blendFactor);
            }
          #endif
        `,
        CUSETOM_FRAGMENT_COLORFRAGMENT: `
          #ifdef SNOWCOVER

            
            vec2 noiseUV_SnowCover = mod(vSnowCoverWorldPosition.zx, snowScaleOffset) / snowScaleOffset;
            // // vec2 noiseUV_SnowCover = fract(vSnowCoverWorldPosition.xz / 60.0);


            vec2 adjustedNoiseUV = noiseUV_SnowCover; 
            float noise_SnowCover = computeNoise_SnowCover(adjustedNoiseUV);


            // 雪的强度计算
            float snowCoverStrength = snowCoverStrength;

            // 根据强度调整雪的覆盖效果
            if (snowCoverStrength == 0.0) {
                snowCoverStrength = 0.0;
            } else if (snowCoverStrength < 0.9) {
                snowCoverStrength = 0.3 + snowCoverStrength / 0.9 * (0.75 - 0.3);
            } else {
                snowCoverStrength = 0.75 + (snowCoverStrength - 0.9) / (1.0 - 0.9) * (1.0 - 0.75);
            }

            float snowCoverTotalStrength_SnowCover = vSnowCoverNormal.y * snowCoverStrength * 3.0 + noise_SnowCover;
            float snowCoverStrength_SnowCover = smoothstep(1.9999, 2.01, snowCoverTotalStrength_SnowCover);


            // 更新颜色和透明度
            float snowCoverStrength2_SnowCover = smoothstep(2.0, 2.05, snowCoverTotalStrength_SnowCover);
            vec3 snowColor_SnowCover = mix(vec3(0.3), vec3(1.0), pow(snowCoverStrength2_SnowCover, 0.99));

          
            diffuseColor.rgb  = mix(diffuseColor.rgb , snowColor_SnowCover*1.7, snowCoverStrength_SnowCover);

            // 更新反射率
            // vReflectivityColor.rg = mix(vReflectivityColor.rg, vec2(0.0, 0.8), snowCoverStrength_SnowCover);

            // // 更新法线扰动
            // vec3 normalW_SnowCover = normalize(vSnowCoverNormal);
            // vec2 TBNUV_SnowCover = gl_FrontFacing ? vBumpUV_SnowCover : -vBumpUV_SnowCover;
            // mat3 TBN_SnowCover = cotangent_frame(normalW_SnowCover, vSnowCoverWorldPosition, TBNUV_SnowCover, vec2(1.0, 1.0));


            // vec2 uvOffset;
            // uvOffset=vec2(0.1,0.1);
            // normalW_SnowCover = perturbNormal(TBN_SnowCover, texture(100.0, vBumpUV_SnowCover).xyz, 0.2);
            // normalW_SnowCover = gl_FrontFacing ? normalW_SnowCover : -normalW_SnowCover;

            // normal = mix(vSnowCoverNormal, normalW_SnowCover, snowCoverStrength_SnowCover);
          #endif
        `
      };
    }
  }
}
