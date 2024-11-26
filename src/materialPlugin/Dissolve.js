import { Color, Vector3 } from 'three';
// eslint-disable-next-line import/no-cycle
import MaterialPluginBase from './MaterialPluginBase';

export default class Dissolve extends MaterialPluginBase {
  static type = `Dissolve`;

  constructor(app, material, object) {
    super(app, material, `DissolvePlugin`, 0);
    this.isEnabled = true;
    this.noiseDensity = 1.0;
    this.noiseColor = new Color(0xff0000);
    this.noiseSize = 0.28;
    this.boxSize = new Vector3();
    this.boxMin = new Vector3();
    this.boxMax = new Vector3();

    this.object = object;
  

    this.k3snyoxq_1 = 0.2;
    this.k3snyoxq_2 = 0.6;
    this.k3snzvm0_1 = 0.8;
    this.k3snzvm0_2 = 1.5;

    this.left = 0;
    this.right = 0;
    this.top = 0;
    this.bottom = 0;
    this.front = 0;
    this.back = 0;


    this._material.transparent = true;

    this._needAddHash = true;
  }

  // updateUniformsMatrix(mesh) { 
  //   if (!mesh) return;

  //   if (!this[`__temp_matrix${mesh.id}`] || !this[`__temp_matrix${mesh.id}`].equals(mesh.matrixWorld)) {
  //     // 求出非旋转下的坐标
  //     const meshWorld = mesh.matrixWorld.clone();
  //     const objectWorld = this.object.matrixWorld.clone();
  //     const meshWorldPosition = new Vector3().setFromMatrixPosition(meshWorld);
  //     const objectWorldPosition = new Vector3().setFromMatrixPosition(objectWorld);
  //     const invert = new Matrix4().extractRotation(mesh.matrixWorld).invert();
  //     const position = meshWorldPosition.clone().sub(objectWorldPosition).applyMatrix4(invert);
  //     position.add(objectWorldPosition);

  //     const scale = new Vector3().setFromMatrixScale(meshWorld);
  //     const quaternion = new Quaternion();

  //     this.noiseMatrix4 = new Matrix4().compose(position, quaternion, scale);

  //     mesh.affineMatrix = this.noiseMatrix4;

  //     this[`__temp_matrix${mesh.id}`] = mesh.matrixWorld.clone();
      
  //   }
    
  // }

  updateUniformsBox(box) {
    if (!box) return;
    this.boxSize = box.getSize(new Vector3());
    this.boxMin = box.min;
    this.boxMax = box.max;
  }

  // updateWorldTransfrom(object) {  
  //   if (!object) return;
  //   if (!this[`__temp_matrix${object.id}`] || !this[`__temp_matrix${object.id}`].equals(object.matrixWorld)) {
  //     this[`__temp_matrix${object.id}`] = object.matrixWorld.clone();
  //     const scale = new Vector3().setFromMatrixScale(object.matrixWorld);
  //     const position = new Vector3().setFromMatrixPosition(object.matrixWorld);

  //     this[`__temp_scale${object.id}`] = scale;
  //     this[`__temp_position${object.id}`] = position;
      
  //   }
  // }

  prepareDefines(defines) {
    this.setDefines(defines, this.isEnabled);
  }


  setDefines(defines, value) {
    defines.DISSOLVE = value;
  }

  getUniforms() {
    return {
      ubo: [
        {
          name: `noiseDensity`,
          size: 1,
          value: () => {
            return this.noiseDensity;
          }
        },
        {
          name: `noiseColor`,
          size: 3,
          value: () => {
            return this.noiseColor;
          }
        },
        {
          name: `noiseSize`,
          size: 0.28,
          value: () => {
            return this.noiseSize;
          }
        },
        {
          name: `k3snyoxq_1`,
          size: 1,
          value: () => {
            return this.k3snyoxq_1;
          }
        },
        {
          name: 'k3snyoxq_2',
          size: 1,
          value: () => {
            return this.k3snyoxq_2;
          }
        },
        {
          name: 'k3snzvm0_1',
          size: 1,
          value: () => {
            return this.k3snzvm0_1;
          }
        },
        {
          name: 'k3snzvm0_2',
          size: 1,
          value: () => {
            return this.k3snzvm0_2;
          }
        }

        ,
        {
          name: `left`,
          size: 1,
          value: () => {
            return this.left;
          }
        }
        ,
        {
          name: `right`,
          size: 1,
          value: () => {
            return this.right;
          }
        }
        ,
        {
          name: `top`,
          size: 1,
          value: () => {
            return this.top;
          }
        }
        ,
        {
          name: `bottom`,
          size: 1,
          value: () => {
            return this.bottom;
          }
        }
        ,
        {
          name: `front`,
          size: 1,
          value: () => {
            return this.front;
          }
        }
        ,
        {
          name: `back`,
          size: 1,
          value: () => {
            return this.back;
          }
        }
        ,
        {
          name: `uObjectPosition`,
          size: 3,
          value: () => {
            // return this.object.position;
            return new Vector3().setFromMatrixPosition(this.object.matrixWorld);
          }
        }
        ,
        {
          name: `boxSize`,
          size: 3,
          value: () => {
            return this.boxSize;
          }
        }
        ,
        {
          name: `boxMin`,
          size: 3,
          value: () => {
            return this.boxMin;
          }
        }
        ,
        {
          name: `boxMax`,
          size: 3,
          value: () => {
            return this.boxMax;
          }
        }
      ],
      fragment: true
    };
  }

  getCustomCode(shaderType) {
    if (shaderType === 'vertex') return {
        CUSTOM_MAIN_BEGIN: `
        // vNoisePosition = (modelMatrix * vec4(position, 1.0)).xyz;
        vNoisePosition = (getNoiseMatrix4(modelMatrix) * vec4(position, 1.0)).xyz;
        `,
        CUSTOM_DEFINITIONS: `
        varying vec3 vNoisePosition;
        uniform vec3 uObjectPosition;

        mat4 getNoiseMatrix4(mat4 modelMatrix) {

          mat4 rotationMatrix = mat4(
            normalize(modelMatrix[0].xyz), 0.0,
            normalize(modelMatrix[1].xyz), 0.0,
            normalize(modelMatrix[2].xyz), 0.0,
            0.0, 0.0, 0.0, 1.0
          );  

          vec3 modelPosition = modelMatrix[3].xyz;

          vec3 wPosition = (inverse(rotationMatrix) * vec4(modelPosition - uObjectPosition, 1.0)).xyz;

          return mat4(
            length(modelMatrix[0].xyz), 0.0, 0.0, 0.0,
            0.0, length(modelMatrix[1].xyz), 0.0, 0.0,
            0.0, 0.0, length(modelMatrix[0].xyz), 0.0,
            wPosition + uObjectPosition, 1.0
          );
        }
        `
    };
    if (shaderType === 'fragment')
      return {
        CUSTOM_DEFINITIONS: `
         #ifdef DISSOLVE
            varying vec3 vNoisePosition;
            
            vec4 permute(vec4 x){return mod(((x*34.0)+1.0)*x, 289.0);}
            vec4 taylorInvSqrt(vec4 r){return 1.79284291400159 - 0.85373472095314 * r;}

            float snoise(vec3 v){
              const vec2  C = vec2(1.0/6.0, 1.0/3.0) ;
              const vec4  D = vec4(0.0, 0.5, 1.0, 2.0);

            // First corner
              vec3 i  = floor(v + dot(v, C.yyy) );
              vec3 x0 =   v - i + dot(i, C.xxx) ;

            // Other corners
              vec3 g = step(x0.yzx, x0.xyz);
              vec3 l = 1.0 - g;
              vec3 i1 = min( g.xyz, l.zxy );
              vec3 i2 = max( g.xyz, l.zxy );

              //  x0 = x0 - 0. + 0.0 * C
              vec3 x1 = x0 - i1 + 1.0 * C.xxx;
              vec3 x2 = x0 - i2 + 2.0 * C.xxx;
              vec3 x3 = x0 - 1. + 3.0 * C.xxx;

            // Permutations
              i = mod(i, 289.0 );
              vec4 p = permute( permute( permute(
                         i.z + vec4(0.0, i1.z, i2.z, 1.0 ))
                       + i.y + vec4(0.0, i1.y, i2.y, 1.0 ))
                       + i.x + vec4(0.0, i1.x, i2.x, 1.0 ));

            // Gradients
            // ( N*N points uniformly over a square, mapped onto an octahedron.)
              float n_ = 1.0/7.0; // N=7
              vec3  ns = n_ * D.wyz - D.xzx;

              vec4 j = p - 49.0 * floor(p * ns.z *ns.z);  //  mod(p,N*N)

              vec4 x_ = floor(j * ns.z);
              vec4 y_ = floor(j - 7.0 * x_ );    // mod(j,N)

              vec4 x = x_ *ns.x + ns.yyyy;
              vec4 y = y_ *ns.x + ns.yyyy;
              vec4 h = 1.0 - abs(x) - abs(y);

              vec4 b0 = vec4( x.xy, y.xy );
              vec4 b1 = vec4( x.zw, y.zw );

              vec4 s0 = floor(b0)*2.0 + 1.0;
              vec4 s1 = floor(b1)*2.0 + 1.0;
              vec4 sh = -step(h, vec4(0.0));

              vec4 a0 = b0.xzyw + s0.xzyw*sh.xxyy;
              vec4 a1 = b1.xzyw + s1.xzyw*sh.zzww;

              vec3 p0 = vec3(a0.xy,h.x);
              vec3 p1 = vec3(a0.zw,h.y);
              vec3 p2 = vec3(a1.xy,h.z);
              vec3 p3 = vec3(a1.zw,h.w);

            //Normalise gradients
              vec4 norm = taylorInvSqrt(vec4(dot(p0,p0), dot(p1,p1), dot(p2, p2), dot(p3,p3)));
              p0 *= norm.x;
              p1 *= norm.y;
              p2 *= norm.z;
              p3 *= norm.w;

            // Mix final noise value
              vec4 m = max(0.6 - vec4(dot(x0,x0), dot(x1,x1), dot(x2,x2), dot(x3,x3)), 0.0);
              m = m * m;
              return 42.0 * dot( m*m, vec4( dot(p0,x0), dot(p1,x1),
                                            dot(p2,x2), dot(p3,x3) ) );
            }
        #endif
        `,
        CUSETOM_FRAGMENT_CLIPPING_BEFORE: ` 
          #ifdef DISSOLVE
            vec3 noiseDensityV3 = vec3( noiseDensity , noiseDensity , noiseDensity );
            vec3 localPosition = vNoisePosition;
            vec3 worldPosNoise = localPosition * noiseDensityV3;

            float mathOp2_k3slo64hAll = 1.0;
            vec3 mathOp6_k3so7mdiAll = vec3(0.0);

            float delta = (boxSize.y+boxSize.x+boxSize.z) / 3.0;
            vec3 offset = vec3(delta * 0.152, delta * -1.81458, delta * 2.35274);
            // vec3 offset = vec3(delta, delta, delta);
            vec3 snoisePos = worldPosNoise + offset;

            float eps = 0.1;
            //top bottom
            for (int i = 0; i < 2; i++) {
                  float progress = (i == 0) ? top : bottom;
                  progress = -eps + ( 2.0 * eps + 1.0 ) * progress;
                  float delta = progress * boxSize.y;

                  float simplex = snoise(snoisePos);
                  float swizzle = localPosition.y / 1.0;
                  float negateSwizzle = (i == 0) ? (swizzle - boxMax.y) : -(swizzle - boxMin.y);
                  float mathOp3 = negateSwizzle;
                  float mathOp1 = (mathOp3 + delta) / noiseSize;
                  float mathOp2 = simplex - mathOp1;
                  float step0 = smoothstep(k3snyoxq_1, k3snyoxq_2, mathOp2);
                  float step1 = smoothstep(k3snzvm0_1, k3snzvm0_2, mathOp2);

                  float mathOp5 = step0 - step1;
                  vec3 swizzle0 = vec3(mathOp5, mathOp5, mathOp5);
                  vec3 mathOp6 = swizzle0 * noiseColor;

                  mathOp2_k3slo64hAll *= clamp(mathOp2, 0.0, 1.0);
                  mathOp6_k3so7mdiAll += mathOp6;
              }

              // right left
              for (int i = 0; i < 2; i++) {
                  float progress = (i == 0) ? right : left;
                  progress = -eps + ( 2.0 * eps + 1.0 ) * progress;
                  float delta = progress * boxSize.x;

                  float simplex = snoise(snoisePos);
                  float swizzle = localPosition.x / 1.0;
                  float negateSwizzle = (i == 0) ? (swizzle - boxMax.x) : -(swizzle - boxMin.x);
                  float mathOp3 = negateSwizzle;
                  float mathOp1 = (mathOp3 + delta) / noiseSize;
                  float mathOp2 = simplex - mathOp1;
                  float step0 = smoothstep(k3snyoxq_1, k3snyoxq_2, mathOp2);
                  float step1 = smoothstep(k3snzvm0_1, k3snzvm0_2, mathOp2);

                  float mathOp5 = step0 - step1;
                  vec3 swizzle0 = vec3(mathOp5, mathOp5, mathOp5);
                  vec3 mathOp6 = swizzle0 * noiseColor;

                  mathOp2_k3slo64hAll *= clamp(mathOp2, 0.0, 1.0);
                  mathOp6_k3so7mdiAll += mathOp6;
              }

              // front back
              for (int i = 0; i < 2; i++) {
                  float progress = (i == 0) ? front : back;
                  progress = -eps + ( 2.0 * eps + 1.0 ) * progress;
                  float delta = progress * boxSize.z;

                  float simplex = snoise(snoisePos);
                  float swizzle = localPosition.z / 1.0;
                  float negateSwizzle = (i == 0) ? (swizzle - boxMax.z) : -(swizzle - boxMin.z);
                  float mathOp3 = negateSwizzle;
                  float mathOp1 = (mathOp3 + delta) / noiseSize;
                  float mathOp2 = simplex - mathOp1;
                  float step0 = smoothstep(k3snyoxq_1, k3snyoxq_2, mathOp2);
                  float step1 = smoothstep(k3snzvm0_1, k3snzvm0_2, mathOp2);

                  float mathOp5 = step0 - step1;
                  vec3 swizzle0 = vec3(mathOp5, mathOp5, mathOp5);
                  vec3 mathOp6 = swizzle0 * noiseColor;

                  mathOp2_k3slo64hAll *= clamp(mathOp2, 0.0, 1.0);
                  mathOp6_k3so7mdiAll += mathOp6;
              }
          #endif
        `,
        CUSETOM_FRAGMENT_LOGDEPTHBUF_BEFORE: ` 
          #ifdef DISSOLVE
           diffuseColor.a *= mathOp2_k3slo64hAll;
          //  totalEmissiveRadiance += mathOp6_k3so7mdi;
          #endif
        `,
        // CUSTOM_FRAGMENT_OPAQUE_BEFORE: `
        //   #ifdef DISSOLVE
        //     if (mathOp2_k3slo64hAll < 1.0) {
        //         outgoingLight *=mathOp6_k3so7mdiAll;
        //         outgoingLight += mathOp6_k3so7mdiAll;
        //     }else {
        //         outgoingLight += mathOp6_k3so7mdiAll;
        //     }
        //   #endif
        // `,
        CUSETOM_FRAGMENT_TONEMAPPING_AFTER: `
        #ifdef DISSOLVE
          if (mathOp2_k3slo64hAll < 1.0)
            gl_FragColor.rgb *= mathOp6_k3so7mdiAll.rgb;
        #endif
        `
      };

    return null;
  }
}
