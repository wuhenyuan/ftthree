// import { Matrix4, Vector3 } from 'three';
// import { MathTool } from '../utils';
// eslint-disable-next-line import/no-cycle
import EnhancedShaderPlugin from './EnhancedShaderPlugin';

export default class SnowCover extends EnhancedShaderPlugin {
  static type = 'SnowCover';

  constructor(app, material) {
    super(app, material, 'SnowCoverPlugin', 200, { SNOWCOVER: false });
    this.isEnabled = true;
    this.app = app;
  }

  createUpdateHandler(app) {
    setTimeout(() => {
      // let _isEnabled = this.isEnabledForDefines();
      let _isEnabled = false;
      this.animationKey = `${this.constructor.type}_Update_GlobalFog`;
      app.animationManager.regist(this.animationKey, () => {
        // this.animationLoop();
        if (this.isEnabledSnowCoverDefines() !== _isEnabled) {
          _isEnabled = this.isEnabledSnowCoverDefines();
          this.app.scene.traverse(el => {
            if (el.material && el.material.isMeshStandardMaterial) {
              const { material } = el;
              this.onEnabledChangedObservable();
              // markAllDefinesAsDirty
              if (!material.defines) material.defines = {};
              this.prepareDefines(material.defines);
              material.dispose();
              material.needsUpdate = true;
            }
          });
        }
      });
    });
  }

  isEnabledForDefines() {
    // const scene = this._material.getScene();
    // const { sky } = scene;
    // const { sky } = this.app.sky;
    return super.isEnabledForDefines();
    //    &&
    // this._material.needAlphaBlending() &&
    //   (sky.atmosphere.aerialPerspectiveEnabled ||
    //     sky.fog.fogData.density > 0 ||
    //     sky.fog.fog2Data.density > 0)
  }

  prepareDefines(defines) {
    defines.SNOWCOVER = this.isEnabledForDefines();
    console.log('defines', defines);
    console.log('defings.SNOWCOVER', defines.SNOWCOVER);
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
            return 0.28;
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
        }
      ],
      fragment: true
    };
  }

  getSamplers(samplers) {
    samplers.push('snowCoverNoiseSampler', 'snowCoverBumpSampler');
  }

  // eslint-disable-next-line consistent-return
  getCustomCode(type) {
    if (type === 'vertex') {
      return this.processCustomCode({
        CUSTOM_DEFINITIONS: `
          #ifdef SNOWCOVER 
             varying vec3 vCoverWorldPosition;
             varying vec3 vCoverNormal;
          #endif
        `,
        CUSTOM_MAIN_END: `
          #ifdef SNOWCOVER 
            vCoverWorldPosition = vec3(modelMatrix * vec4(position.xyz, 1.0));
            vCoverNormal = normalize( ( modelMatrix * vec4( normal, 0.0) ).xyz );
          #endif
        `
      });
    }

    if (type === 'fragment') {
      return this.processCustomCode({
        CUSTOM_DEFINITIONS: `
          #ifdef SNOWCOVER
            varying vec3 vCoverWorldPosition;
            varying vec3 vCoverNormal;

            uniform sampler2D snowCoverNoiseSampler;
            uniform sampler2D snowCoverBumpSampler;

            uniform float snowCoverStrength;
            uniform float snowCoverMeshBounding;

            // 雪的噪声计算
            float computeNoise_SnowCover(vec2 noiseUV) {
                vec4 noiseColor = texture(snowCoverNoiseSampler, noiseUV);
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


            vec3 perturbNormal(mat3 TBN, vec3 normal, vec2 offset) {
                vec3 perturb = texture(snowCoverBumpSampler, offset).xyz;
                return normalize(TBN * perturb); // 使用 TBN（切线-法线-副法线矩阵）进行扰动
            }

            vec3 blendColors(vec3 baseColor, vec3 overlayColor, float blendFactor) {
                return mix(baseColor, overlayColor, blendFactor);
            }
          #endif
        `,
        CUSTOM_MAIN_END: `
          #ifdef SNOWCOVER
            vec2 noiseUV_SnowCover = mod(vCoverWorldPosition.zx, 60.0) / 60.0 ;
            // vec2 noiseUV_SnowCover = fract(vCoverWorldPosition.xz / 50.0);
            vec2 adjustedNoiseUV = noiseUV_SnowCover; // 微调 UV，避免边界采样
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

            float snowCoverTotalStrength_SnowCover = vCoverNormal.y * snowCoverStrength * 3.0 + noise_SnowCover;
            float snowCoverStrength_SnowCover = smoothstep(1.9999, 2.01, snowCoverTotalStrength_SnowCover);

            // vec2 vBumpUV_SnowCover = vCoverWorldPosition.xz / 100.0;

            // 更新颜色和透明度
            float snowCoverStrength2_SnowCover = smoothstep(2.0, 2.05, snowCoverTotalStrength_SnowCover);
            
            vec3 snowColor_SnowCover = mix(vec3(0.5), vec3(1.0), pow(snowCoverStrength2_SnowCover, 0.99));
            gl_FragColor.rgb  = mix(gl_FragColor.rgb , snowColor_SnowCover, snowCoverStrength_SnowCover);

            // 更新反射率
            // vReflectivityColor.rg = mix(vReflectivityColor.rg, vec2(0.0, 0.8), snowCoverStrength_SnowCover);

            // // 更新法线扰动
            // vec3 normalW_SnowCover = normalize(vCoverNormal);
            // vec2 TBNUV_SnowCover = gl_FrontFacing ? vBumpUV_SnowCover : -vBumpUV_SnowCover;
            // mat3 TBN_SnowCover = cotangent_frame(normalW_SnowCover, vCoverWorldPosition, TBNUV_SnowCover, vec2(1.0, 1.0));


            // vec2 uvOffset;
            // uvOffset=vec2(0.1,0.1);
            // normalW_SnowCover = perturbNormal(TBN_SnowCover, texture(100.0, vBumpUV_SnowCover).xyz, 0.2);
            // normalW_SnowCover = gl_FrontFacing ? normalW_SnowCover : -normalW_SnowCover;

            // normal = mix(vCoverNormal, normalW_SnowCover, snowCoverStrength_SnowCover);
          #endif
        `
      });
    }
  }
}
