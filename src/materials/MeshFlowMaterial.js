import { Vector3, Vector4, ShaderMaterial, Matrix4, KeepStencilOp, EqualStencilFunc , Uniform } from 'three';
import { BaseUtils } from '../utils';
import MeshCompositeMaterial from './MeshCompositeMaterial';


export default class MeshFlowMaterial extends ShaderMaterial {
  constructor({ stencilRef }) {
    super({
      name: 'MeshFlowMaterial',
      defines: {},
      depthTest: false,
      stencilWrite: true,
      stencilFuncMask: 0xff,
      stencilWriteMask: 0xff,
      stencilRef,
      stencilFunc: EqualStencilFunc,
      stencilFail: KeepStencilOp,
      stencilZFail: KeepStencilOp,
      stencilZPass: KeepStencilOp,
      uniforms: {
        uDepthTexture: new Uniform(null),
        uInvViewProjection: new Uniform(new Matrix4()),
        uFlowMatrix: new Uniform(new Matrix4().makeScale(0.0, 0.0, 0.0)),
        uLightOrigin:  new Uniform(new Vector3()),
        uFlowTexture: new Uniform(null),
        uFlowEnabled: new Uniform(false),
        uLightColor: new Uniform(new Vector4()),
        uLightIntensity:new Uniform(1.0)
      },
      vertexShader: /* glsl */ `

      varying vec2 vUv;

      void main() {

          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

      }
  `,
      fragmentShader: /* glsl */ `
      #include <packing>

      uniform sampler2D uDepthTexture;
      uniform mat4 uInvViewProjection;
      uniform mat4 uFlowMatrix;
      uniform vec3 uLightOrigin;

      uniform sampler2D uFlowTexture;
      uniform bool uFlowEnabled;
      uniform vec4 uLightColor;
      uniform float uLightIntensity;

      varying vec2 vUv;

      void main() {

          float depth = unpackRGBAToDepth(texture2D( uDepthTexture, vUv ));
  // #ifdef USE_LOGDEPTHBUF
  //     #ifdef USE_LOGDEPTHBUF_EXT
  //         gl_FragColor = vec4(0, 1, 0, 1);return;
  //     #endif
  // #endif

          vec4 NDC = vec4(vec3(vUv, depth) * 2.0 - 1.0, 1.0);
          vec4 worldPos = uInvViewProjection * NDC;
          worldPos /= worldPos.w;

          gl_FragColor = vec4(0.0, 0.0, 0.0, 1.0);

          vec4 flowUVLocal = uFlowMatrix * (worldPos - vec4(uLightOrigin, 1));
          vec2 vFlowUV = vec2(flowUVLocal.x, -flowUVLocal.y + flowUVLocal.z) + 0.5;
          bool needBlendFlowTexture =
              uFlowEnabled &&
              all(greaterThan(vFlowUV, vec2(0.0))) &&
              all(lessThan(vFlowUV, vec2(1.0)));
          vec4 flowTexel = texture2D(uFlowTexture, vFlowUV);
          if (needBlendFlowTexture) {
              gl_FragColor.rgb += flowTexel.rgb * uLightColor.rgb * uLightIntensity;
          }
      }
  `
    });
  }

  /**
   * @description 扫光颜色
   */
  set lightColor(value) {
    this._lightColor = value;
    const color = BaseUtils.hexToRgb(value);
    this.uniforms.uLightColor.value = new Vector4(color[0], color[1], color[2], 1);
  }

  get lightColor() {
    return this._lightColor;
  }

  /**
   * @description 扫光的起始点
   */
  set lightOrigin(value) {
    if (BaseUtils.isArray(value)) {
      this._lightOrigin = value;
      this.uniforms.lightOrigin.value = new Vector3(...value);
    }
  }

  get lightOrigin() {
    return this.uniforms.lightOrigin;
  }

  /**
   * @description 设置扫光强度
   */
  set lightIntensity(value) {
    if (BaseUtils.isNumber(value)) {
      this._lightIntensity = value;
      this.uniforms.uLightIntensity = value;
    }
  }

  get lightIntensity() {
    return this._lightIntensity;
  }

  set enabled(value) {
    if (BaseUtils.isBoolean(value)) {
      this._enabled = value;
      this.uniforms.uFlowEnabled = value;
    }
  }

  get enabled() {
    return this._enabled;
  }

  set flowTexture(value) {
    this.uniforms.uFlowTexture =value;
  }

  get flowTexture() {
    return this.uniforms.uFlowTexture;
  }


}
