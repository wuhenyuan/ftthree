import { Matrix3 } from 'three';
// eslint-disable-next-line import/no-cycle
import MaterialPluginBase from './MaterialPluginBase';

const _m3 = new Matrix3();

export default class WaterRippling extends MaterialPluginBase {
  static type = 'WaterRippling';

  constructor(app, material) {
    super(app, material, `WaterRipplingPlugin`, 998, {
      WATERRIPPLING: !1
    });
    this.isEnabled = true;

    this.speed = 0.003;
  }
  
  prepareDefines(defines) {
    defines.WATERRIPPLING = this.isEnabled;
  }

  animationLoop() {
    this._material.secondsSinceCreated += 1/20 * this.speed;
  }

  getUniforms() {
    return {
      ubo: [
        {
          name: 'iTime_WaterRippling',
          size: 1,
          value: () => {
            return this._material.secondsSinceCreated;
          }
        },
        {
          name: 'rainStrength_WaterRippling',
          size: 1,
          value: () => {
            return this._material.rainStrength;
          }
        },
        {
          name: 'cameraNormalMatrix',
          size: 9,
          value: () => {
            return _m3.getNormalMatrix(this.camera?.matrixWorldInverse);
          }
        }
      ],
      fragment: true
    };
  }

  getCustomCode(shaderType) {
    if (shaderType === 'vertex')
      return {
        CUSTOM_DEFINITIONS: `  // 顶点自定义申明
          #ifdef WATERRIPPLING
            varying vec3 vwPosition;
          #endif
        `,
        CUSTOM_MAIN_END: `  // 主体顶点事件计算之后
          #ifdef WATERRIPPLING
            vec4 vwPosition4 = modelMatrix * vec4(transformed,1.0);
            vwPosition = vwPosition4.xyz;
          #endif
        `
      };
    if (shaderType === 'fragment')
      return {
        CUSTOM_DEFINITIONS: `
          #ifdef WATERRIPPLING
            #define MAX_RADIUS 2
            #define HASHSCALE1 .1031
            #define HASHSCALE3 vec3(.1031, .1030, .0973)
            varying vec3 vwPosition;

            float hash12_WaterRippling( vec2 p ) {
              vec3 p3 = fract( vec3( p.xyx ) * HASHSCALE1 );
              p3 += dot( p3, p3.yzx + 19.19 );
              return fract( ( p3.x + p3.y ) * p3.z );
            }

            vec2 hash22_WaterRippling( vec2 p ) {
              vec3 p3 = fract( vec3( p.xyx ) * HASHSCALE3 );
              p3 += dot( p3, p3.yzx + 19.19 );
              return fract( ( p3.xx + p3.yz ) * p3.zy );
            }

            vec3 calcNormal_WaterRippling( vec2 uv, float iTime ) {
              vec2 p0 = floor( uv );
              vec2 circles = vec2( 0. );
              float modifiedRainStrength = max( 2.0, rainStrength_WaterRippling ) / 20.;
              modifiedRainStrength = rainStrength_WaterRippling == 0.0 ? 0.0 : modifiedRainStrength;

              for ( int j = -MAX_RADIUS; j <= MAX_RADIUS; ++j ) {
                for ( int i = -MAX_RADIUS; i <= MAX_RADIUS; ++i ) {
                  vec2 pi = p0 + vec2( i, j );
                  vec2 hsh = pi;
                  vec2 p = pi + hash22_WaterRippling( hsh );

                  float t = fract( 1.0* iTime + hash12_WaterRippling( hsh ) );
                  vec2 v = p - uv;
                  float d = length( v ) - ( float( MAX_RADIUS ) + 1. ) * t * modifiedRainStrength;

                  float h = 1e-3;
                  float d1 = d - h;
                  float d2 = d + h;
                  float p1 = sin( 31. * d1 ) * smoothstep( -0.6, -0.3, d1 ) * smoothstep( 0., -0.3, d1 );
                  float p2 = sin( 31. * d2 ) * smoothstep( -0.6, -0.3, d2 ) * smoothstep( 0., -0.3, d2 );
                  circles += 0.5 * normalize( v ) * ( ( p2 - p1 ) / ( 2. * h ) * ( 1. - t ) * ( 1. - t ) );
                }
              }
              circles /= float( ( MAX_RADIUS * 2 + 1 ) * ( MAX_RADIUS * 2 + 1 ) );
              vec3 n = vec3( circles, sqrt( 1. - dot( circles, circles ) ) );
              return n.xzy;
            }
          #endif
        `,
        CUSTOM_FRAGMENT_UPDATE_NORMALMAP_END: `
          #ifdef WATERRIPPLING
            float intensity = mix (0.01, 0.05, smoothstep (0.1, 0.6, abs (fract (0.05 * iTime_WaterRippling + .5) * 2. - 1.)));
            vec3 normal_WaterRippling = calcNormal_WaterRippling( mod( vwPosition.xz, 1.0 ) * 10., iTime_WaterRippling );
            normal_WaterRippling = cameraNormalMatrix * normal_WaterRippling;
            normal = mix( normal, normal_WaterRippling, 0.4 );
        
          #endif
        `
      };

    return null;
  }
}
