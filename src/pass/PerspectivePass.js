import {
  ShaderMaterial,
  WebGLRenderTarget,
  RGBAFormat,
  HalfFloatType,
  LinearFilter,
  NoBlending
} from 'three';

import { Pass } from 'postprocessing';
import { FullScreenQuad } from 'three/examples/jsm/postprocessing/Pass';
import EffectRenderer from '../utils/Renderer/EffectRenderer';

export default class PerspectivePass extends Pass {
  constructor(app, scene, camera, opts) {
    super();
    // this.bloomTint = re.White();
    // this._bloomTint = new Color('#ffffff');
    this._app = app;
    this._scene = scene;
    this._camera = camera;

    this.effectRenderer = new EffectRenderer(app.renderer);

    this.aerialPerspectivePassLUT = new WebGLRenderTarget(1, 1, {
      minFilter: LinearFilter,
      magFilter: LinearFilter,
      format: RGBAFormat,
      type: HalfFloatType,
      stencilBuffer: false,
      depthBuffer: false
    });

    this.fsQuad = new FullScreenQuad(
      new ShaderMaterial({
        uniforms: {
          textureSampler: { value: null },
          aerialPerspectiveSampler: { value: null }
        },
        blending: NoBlending,
        depthTest: false,
        depthWrite: false,
        vertexShader: `
        varying vec2 vUV;
        void main() {
            gl_Position = vec4( position.xy, 0.0, 1.0 );  
            vUV = uv;
        }
           `,
        fragmentShader: /* glsl */ `
        varying vec2 vUV;
        uniform sampler2D textureSampler;
        uniform sampler2D aerialPerspectiveSampler;
        uniform sampler2D exposureSampler;

        void main() {
            gl_FragColor = texture2D( textureSampler, vUV);
            // gl_FragColor.rgb += texture2D( aerialPerspectiveSampler, vUV ).rgb;
            vec4 aerialPerspctive = texture2D( aerialPerspectiveSampler, vUV );
            vec3 t = vec3(1.0 - aerialPerspctive.a);
            vec3 t2 = vec3(aerialPerspctive.a);
            // gl_FragColor.rgb =  gl_FragColor.rgb * t + aerialPerspctive.rgb;
            // gl_FragColor.rgb =  gl_FragColor.rgb * t + aerialPerspctive.rgb * t2;
            // if (aerialPerspctive.r == 0.0 && aerialPerspctive.g == 0.0 && aerialPerspctive.b == 0.0) {
            //  gl_FragColor.rgb = vec3(1.0, 0.01, 0.01);
            // } else {
            gl_FragColor.rgb =  gl_FragColor.rgb + aerialPerspctive.rgb ;
            //  }
            // if (abs(aerialPerspctive.r - aerialPerspctive.g) < 0.1) {
            // gl_FragColor.rgb = vec3(.0, 1.01, 0.01);
            // } else
            // gl_FragColor.rgb = aerialPerspctive.rgb ;


        }
          `
      })
    );
  }

  get resultTexture() {
    const blurTextures = this._blurTextures;
    const length = blurTextures == null ? undefined : blurTextures.length;
    return length ? this._blurTextures[length - 1] : null;
  }

  render(renderer, readBuffer, writeBuffer, deltaTime, maskActive) {
    // this.apply(readBuffer.texture, renderer);
    // const width = Math.ceil(readBuffer.texture.image.width / 2);
    // const height = Math.ceil(readBuffer.texture.image.height / 2);
    if (!this._app.sky.sky) return;
    const { width, height } = readBuffer;
    if (
      width !== this.aerialPerspectivePassLUT.width ||
      height !== this.aerialPerspectivePassLUT.height
    ) {
      this.aerialPerspectivePassLUT.setSize(width, height);
    }
    // this.fsQuad.material.uniforms.exposureSampler.value = this.getExposureTexture(width, height);

    this.fsQuad.material.uniforms.textureSampler.value = readBuffer.texture;
    // console.log(this.aerialPerspectivePassLUT);
    const fsQuad = this._app.sky.sky.fog.fogMesh;
    this.effectRenderer.render(fsQuad, this.aerialPerspectivePassLUT);
    // this.effectRenderer.render(fsQuad, writeBuffer);

    this.fsQuad.material.uniforms.aerialPerspectiveSampler.value =
      this.aerialPerspectivePassLUT.texture;
    // renderer.clear();
    renderer.setRenderTarget(writeBuffer);
    this.fsQuad.render(renderer);
  }
}
