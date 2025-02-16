import { Matrix4, Vector3 } from 'three';
// import { MathTool } from '../utils';
// eslint-disable-next-line import/no-cycle
import EnhancedShaderPlugin from './EnhancedShaderPlugin';

export default class Fogs extends EnhancedShaderPlugin {
  static type = 'Fog';

  constructor(app, material) {
    super(app, material, 'FogPlugin', 200, { FOGS: false });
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
        if (this.isEnabledForDefines() !== _isEnabled) {
          _isEnabled = this.isEnabledForDefines();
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
    const { sky } = this.app.sky;
    return (
      super.isEnabledForDefines() &&
      // this._material.needAlphaBlending() &&
      (sky.atmosphere.aerialPerspectiveEnabled ||
        sky.fog.fogData.density > 0 ||
        sky.fog.fog2Data.density > 0)
    );
  }

  prepareDefines(defines, scene, material) {
    defines.FOGS = this.isEnabledForDefines();
    console.log(defines);
    console.log(defines.FOGS);
  }

  getClassName() {
    return 'FogPlugin';
  }

  getUniforms() {
    const { scene, camera } = this.app;
    const { sky } = this.app.sky;
    return {
      ubo: [
        {
          name: 'aerialPerspectiveEnabled_Fog',
          size: 1,
          value: () => {
            return sky.atmosphere.aerialPerspectiveEnabled;
          },
          type: 'bool'
        },
        {
          name: 'cameraPos',
          size: 3,
          value: () => {
            return camera.position;
          },
          type: 'vec3'
        },
        {
          name: 'cameraTarget',
          size: 3,
          value: () => {
            return camera.target;
          },
          type: 'vec3'
        },
        {
          name: 'cameraFov',
          size: 1,
          value: () => {
            return camera.fov;
          },
          type: 'float'
        },
        {
          name: 'cameraUp',
          size: 3,
          value: () => {
            return new Vector3(0, 1, 0);
          },
          type: 'vec3'
        },
        // {
        //   name: 'cameraBeta',
        //   size: 1,
        //   value: () => {
        //     const scene = this._material.getScene();
        //     return scene.sky.getCameraBeta(scene.activeCamera);
        //   },
        //   type: 'float'
        // },
        {
          name: 'iResolution_Fog',
          size: 2,
          value: () => {
            // return [scene.getRenderWidth(), scene.getRenderHeight()];
            return this.app.size;
          },
          type: 'vec2'
        },
        {
          name: 'sunDirection',
          size: 3,
          value: () => {
            return sky.sunDirection;
          },
          type: 'vec3'
        },
        {
          name: 'skyExposure',
          size: 1,
          value: () => {
            return sky.skyExposure;
          },
          type: 'float'
        },
        {
          name: 'SunOnGroundColor',
          size: 3,
          value: () => {
            return sky.sunColor;
          },
          type: 'vec3'
        },
        {
          name: 'ExponentialFogParameters',
          size: 1,
          isDefined: true,
          value: () => {
            return sky.fog.ExponentialFogParameters;
          }
        },
        {
          name: 'ExponentialFogParameters2',
          size: 1,
          isDefined: true,
          value: () => {
            return sky.fog.ExponentialFogParameters2;
          }
        },
        {
          name: 'ExponentialFogParameters3',
          size: 1,
          isDefined: true,
          value: () => {
            return sky.fog.ExponentialFogParameters3;
          }
        },
        {
          name: 'ExponentialFogColorParameter',
          size: 1,
          isDefined: true,
          value: () => {
            return sky.fog.ExponentialFogColorParameter;
          }
        },
        {
          name: 'InscatteringLightDirection',
          size: 1,
          isDefined: true,
          value: () => {
            return sky.fog.InscatteringLightDirection;
          }
        },
        {
          name: 'DirectionalInscatteringColor',
          size: 1,
          isDefined: true,
          value: () => {
            return sky.fog.DirectionalInscatteringColor;
          }
        },
        {
          name: 'gridZParams',
          size: 1,
          value: () => {
            return sky.fog.gridZParams;
          }
        },
        {
          name: 'lutDepth',
          size: 1,
          value: () => {
            return sky.fog.lutDepth;
          }
        },
        {
          name: 'volumetricFogEnabled',
          size: 1,
          value: () => {
            // return sky.fog.volumetricFogEnabled;
            return false;
          }
        },
        {
          name: 'viewProjectionForFog',
          size: 1,
          value: () => {
            return new Matrix4();
          }
        },
        {
          name: 'gEarthRayleighScaleHeight',
          size: 1,
          isDefined: true,
          value: () => {
            return sky.atmosphere.rayleighExponentialDistribution;
          },
          type: 'float'
        },
        {
          name: 'gRayleighScatteringScale',
          size: 1,
          isDefined: true,
          value: () => {
            return sky.atmosphere.rayleighScatteringScale;
          },
          type: 'float'
        },
        {
          name: 'gEarthMieScaleHeight',
          size: 1,
          isDefined: true,
          value: () => {
            return sky.atmosphere.mieExponentialDistribution;
          },
          type: 'float'
        },
        {
          name: 'gMieScatteringScale',
          size: 1,
          isDefined: true,
          value: () => {
            return sky.atmosphere.mieScatteringScale;
          },
          type: 'float'
        },
        {
          name: 'gMieAbsorptionScale',
          size: 1,
          isDefined: true,
          value: () => {
            return sky.atmosphere.mieAbsorptionScale;
          },
          type: 'float'
        },
        {
          name: 'gMieAnisotropy',
          size: 1,
          isDefined: true,
          value: () => {
            return sky.atmosphere.mieAnisotropy;
          },
          type: 'float'
        },
        {
          name: 'gMultiScatteringFactor',
          size: 1,
          value: () => {
            return sky.atmosphere.multiScatteringFactor;
          },
          type: 'float'
        },
        {
          name: 'aerialPerspectiveLUT_Fog',
          size: 1,
          isDefined: true,
          value: () => {
            // return sky.atmosphere._aerialPerspectiveLUTs;
            // return sky.atmosphere.aerialPerspectiveLUT;
            return sky.atmosphere.aerialPerspectiveLUT;
          },
          type: 'sampler3D'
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
          name: '_DistantSkyLut',
          size: 1,
          isDefined: true,
          value: () => {
            return sky.atmosphere.distantSkyLUT.texture;
          },
          type: 'sampler2D'
        },
        {
          name: 'volumetricFogLUT',
          size: 1,
          isDefined: true,
          value: () => {
            // return sky.fog.volumetricFogLUT;
            return sky.atmosphere.aerialPerspectiveLUT;
          },
          type: 'sampler3D'
        }
      ],
      fragment: true
    };
  }

  getSamplers(samplers) {
    samplers.push(
      'aerialPerspectiveLUT_Fog',
      'tSampler_Fog',
      'msSampler_Fog',
      '_DistantSkyLut',
      'volumetricFogLUT'
    );
  }

  // bindForSubMesh(uniformBuffer, scene, mesh, subMesh) {
  //   if (this.isEnabledForDefines()) {
  //     const { sky } = scene;
  //     const camera = scene.activeCamera;
  //     const effect = this._material.getEffect();

  //     uniformBuffer.updateInt(
  //       'aerialPerspectiveEnabled_Fog',
  //       sky.atmosphere.aerialPerspectiveEnabled ? 1 : 0
  //     );
  //     uniformBuffer.updateVector3('cameraPos', camera.position);
  //     uniformBuffer.updateVector3('cameraTarget', camera.target);
  //     uniformBuffer.updateFloat('cameraFov', camera.fov);
  //     uniformBuffer.updateVector3('cameraUp', camera.upVector);
  //     uniformBuffer.updateFloat('cameraBeta', sky.getCameraBeta(camera));
  //     uniformBuffer.updateFloat2(
  //       'iResolution_Fog',
  //       scene.getRenderWidth(),
  //       scene.getRenderHeight()
  //     );
  //     uniformBuffer.updateVector3('sunDirection', sky.sunDirection);
  //     uniformBuffer.updateFloat('skyExposure', sky.skyExposure);
  //     uniformBuffer.updateColor3('SunOnGroundColor', sky.sunLight.diffuse);

  //     effect.setTexture('aerialPerspectiveLUT_Fog', sky.atmosphere.aerialPerspectiveLUT);
  //     effect.setTexture('tSampler_Fog', sky.atmosphere.transmittanceLUT);
  //     effect.setTexture('msSampler_Fog', sky.atmosphere.multiScatteringLUT);
  //     sky.atmosphere.updateScatteringUniforms(effect);
  //     sky.updateCommonUniforms(effect);
  //     sky.fog.updateEffect(effect);
  //     effect.setTexture('volumetricFogLUT', sky.fog.volumetricFogLUT);
  //     effect.setMatrix('viewProjectionForFog', scene.getTransformMatrix());
  //     effect.setTexture('_DistantSkyLut', sky.atmosphere.distantSkyLUT);
  //   }
  // }

  // eslint-disable-next-line consistent-return
  getCustomCode(type) {
    if (type === 'vertex') {
      return this.processCustomCode({
        CUSTOM_DEFINITIONS: `
          #ifdef FOGS
            varying vec3 vPositionW_Fog;
          #endif
        `,
        CUSTOM_MAIN_END: `
          #ifdef FOGS
            vPositionW_Fog = position.xyz;
          #endif
        `
      });
    }

    if (type === 'fragment') {
      return this.processCustomCode({
        CUSTOM_DEFINITIONS: `
          #ifdef FOGS
            precision highp float;
            // aerial perspective
            precision highp sampler3D;
            varying vec3 vPositionW_Fog;
            uniform sampler3D aerialPerspectiveLUT_Fog;
            uniform sampler2D tSampler_Fog;
            uniform sampler2D msSampler_Fog;
            // fog
            uniform sampler2D _DistantSkyLut;

            #include<SkyUtities>
            #include<AtmosphereCommon>
            #include<HeightFogCommon>
          #endif
        `,
        CUSTOM_MAIN_END: `
          #ifdef FOGS
            vec3 worldPosition_Fog = vPositionW_Fog;

            bool isEarth3D = false;
            vec3 cameraPosKm_Fog = cameraPos / 1e3;
            // viewPos += cameraPosKm_Fog;
            viewPos = cameraPosKm_Fog;
            // float viewPosHeight_Fog = getAbsoluteAltitude(viewPos);
            float viewPosHeight_Fog = viewPos.y;
            if (viewPosHeight_Fog < EarthBottomRadiusKm) {
              // underground
              viewPos.y = EarthBottomRadiusKm + 0.01;
            }
            bool inspace_Fog = viewPosHeight_Fog > EarthTopRadiusKm;

            float tMaxKm_Fog = length(worldPosition_Fog - cameraPos) / 1000.;

            vec3 camDir_Fog = normalize(cameraTarget - cameraPos);
            float camHeightScale_Fog = tan(cameraFov / 2.0);
            float camWidthScale_Fog = camHeightScale_Fog * iResolution_Fog.x / iResolution_Fog.y;
            vec3 camRight_Fog = normalize(cross(cameraUp, camDir_Fog));
            // if (cameraBeta < 0.) {
            //   camRight_Fog = normalize(cross(camDir_Fog, cameraUp));
            // }
            // 正上正下需要特殊处理
            float cameraZenithCos_Fog = dot(camDir_Fog, vec3(0.0, 1.0, 0.0));
            if (cameraZenithCos_Fog == 1.) {
              camRight_Fog = normalize(cross(vec3(0.0, 0.0, -1.0), camDir_Fog));
            } else if (cameraZenithCos_Fog == -1.) {
              camRight_Fog = normalize(cross(vec3(0.0, 0.0, 1.0), camDir_Fog));
            }
            vec3 camUp_Fog = normalize(cross(camDir_Fog, camRight_Fog));

            vec2 screenUV_Fog = gl_FragCoord.xy / iResolution_Fog;
            vec2 xy_Fog = 2.0 * screenUV_Fog - 1.0;
            // todo useRightSystem
            vec3 rayDir_Fog = normalize(camDir_Fog + camRight_Fog * xy_Fog.x * camWidthScale_Fog + camUp_Fog * xy_Fog.y * camHeightScale_Fog);
            if (!inspace_Fog && isEarth3D) {
              rayDir_Fog = normalize(worldPosition_Fog - cameraPos);
            }
            vec4 aerialPerspective = vec4(0.);
            // aerial perspective
            if (aerialPerspectiveEnabled_Fog) {
              vec3 transmittance;
              float numScatteringStepsF = float(numScatteringSteps);
              if (!inspace_Fog) {
                if (inspace_Fog || tMaxKm_Fog < 32.) {
                  numScatteringStepsF = 0.;
                }
                if (!isEarth3D) {
                  // 最远只能看到这么远，超过这么远就会输出NaN，应该是raymarchScattering方法里面查询超出了地球半径会出问题
                  tMaxKm_Fog = min(tMaxKm_Fog, 5000.);
                }
                if (tMaxKm_Fog < 1.) {
                  // 1km 处 (也就是 texture 起始处) 与 0km 处 mix
                  aerialPerspective = mix(vec4(0., 0., 0., 1.), texture(aerialPerspectiveLUT_Fog, vec3(screenUV_Fog, 0.0)), tMaxKm_Fog);
                  // aerialPerspective = vec4(1.0, 1.0, 1.0, 1.0);
                } else if (tMaxKm_Fog < 32.) {
                  aerialPerspective = texture(aerialPerspectiveLUT_Fog, vec3(screenUV_Fog, (tMaxKm_Fog - 1.) / 31.));
                  // aerialPerspective = vec4(1.0, 1.0, 1.0, 1.0);
                } else {
                  aerialPerspective = raymarchScattering(
                    tSampler_Fog,
                    msSampler_Fog,
                    viewPos,
                    rayDir_Fog,
                    sunDirection,
                    tMaxKm_Fog,
                    numScatteringStepsF
                  );
                  // aerialPerspective = vec4(1.0, 1.0, 1.0, 1.0);
                }
                transmittance = vec3(aerialPerspective.a);
                // transmittance = vec3(1.0, 1.0, 1.0);
              } else {
                if (!inspace_Fog) {
                  numScatteringStepsF = 0.;
                }
                // 对太空中的情况特殊处理，因为太空中的gis depth不准确
                // outspace
                aerialPerspective.rgb = raymarchScatteringOutside(
                  tSampler_Fog,
                  msSampler_Fog,
                  viewPos,
                  rayDir_Fog,
                  sunDirection,
                  numScatteringStepsF,
                  transmittance
                );
              }

              aerialPerspective.rgb *= skyExposure;
              // gl_FragColor.rgb = gl_FragColor.rgb * transmittance + aerialPerspective.rgb;
              gl_FragColor.rgb = vec3(transmittance);
              // gl_FragColor.rgb = aerialPerspective.rgb;
            }
            // fog
            // if (cameraPos.y >= 0.) {
            //   vec4 HeightFogInscatteringAndTransmittance = CalculateHeightFog(worldPosition_Fog - cameraPos);
            //   gl_FragColor.rgb = gl_FragColor.rgb * HeightFogInscatteringAndTransmittance.a + HeightFogInscatteringAndTransmittance.rgb;
            // }
            #ifdef PREPASS
              gl_FragData[0] = gl_FragColor;
            #endif
          #endif
        `
      });
    }
  }
}
