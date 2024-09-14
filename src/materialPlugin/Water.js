import { Vector2 } from 'three';
// eslint-disable-next-line import/no-cycle
import MaterialPluginBase from './MaterialPluginBase';

const _v2 = new Vector2();
const _v22= new Vector2();

export default class Water extends MaterialPluginBase {
  static type = `Water`;

  constructor(app, material) {
    super(app, material, `WaterPlugin`, 998, {
      WATER: !1
    });

    this.rampTexture = undefined;
    this.depthEffectFactor = 0.5;
    this.isEnabled = true;
  }

  prepareDefines(defines) {
    defines.WATER = this.isEnabled;
  }

  getUniforms() {
    return {
      ubo: [
        {
          name: 'iTime_Water',
          size: 1,
          value: () => {
            return this.scene.secondsSinceCreated;
          }
        },
        {
          name: 'iResolution_Water',
          size: 2,
          value: () => {
            return this.renderer.getSize(_v2);
          }
        },
        {
          name: 'cameraNearFar_Water',
          size: 2,
          value: () => {
            return _v22.set(this.camera.near, this.camera.far);
          }
        },
        {
          name: 'foamWidth_Water',
          size: 1,
          value: () => {
            return this._material.metadata.foamWidth;
          }
        },
        {
          name: 'depthEffectFactor_Water',
          size: 1,
          value: () => {
            return this.depthEffectFactor;
          }
        },
        {
          name: 'deltaZSampler_Water',
          size: 455,
          value: () => {
            return this.scene.deltaZTexture;
          }
        },
        {
          name: 'level0FoamSampler_Water',
          size: 455,
          value: () => {
            return this._material.level0FoamTexture;
          }
        },
        {
          name: 'level1FoamSampler_Water',
          size: 455,
          value: () => {
            return this._material.level1FoamTexture;
          }
        },
        {
          name: 'rampTexture_Water',
          size: 455,
          value: () => {
            return this._material.rampTexture;
          }
        }
      ],
      fragment: true
    };
  }

  getCustomCode(shaderType) {
    if (shaderType === 'vertex')
      return {
        CUSTOM_DEFINITIONS: `  
          #ifdef WATER
            varying vec4 vPositionC_Water;
            varying vec4 vPositionW_Water;
          #endif
        `,
        CUSTOM_MAIN_END: `  
          #ifdef WATER
            vPositionC_Water = gl_Position;
            vPositionW_Water = modelMatrix * vec4( position, 1.0 );
          #endif
        `
      };
    if (shaderType === 'fragment')
      return {
        CUSTOM_DEFINITIONS: ` 
          #ifdef WATER
            const float level0FoamUVScale_Water = 50.0;
            const float foamPerturbedStrength_Water = 5.0;

            varying vec4 vPositionC_Water;
            varying vec4 vPositionW_Water;

            vec2 shift_Water( vec2 p, float iTime ) {
              float d = iTime * 0.2;
              vec2 f = 2.0 * ( p + d );
              vec2 q = cos( vec2( cos( f.x - f.y ) * cos( f.y ), sin( f.x + f.y ) * sin( f.y ) ) );
              return q;
            }
          #endif
        `,

        CUSTOM_FRAGMENT_AFTER_UPDATE_MAP: ` 
          #ifdef WATER
            diffuseColor.xyz =  texture2D( rampTexture_Water, vec2( 0.5, 0.5 ) ).xyz;
          #endif
        `
      };

      return null;
  }
}
