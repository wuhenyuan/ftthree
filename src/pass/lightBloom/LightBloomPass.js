/* eslint-disable max-classes-per-file */
import {
  AdditiveBlending,
  Color,
  HalfFloatType,
  MeshBasicMaterial,
  ShaderMaterial,
  UniformsUtils,
  Vector2,
  Vector3,
  WebGLRenderTarget
} from 'three';
import { Pass } from 'postprocessing';
import { FullScreenQuad } from 'three/examples/jsm/postprocessing/Pass';
import BloomEffect from './LightBloomEffect';

const bloomUniform = {
  fragmentShader: `
  varying vec2 vUV;
  uniform sampler2D textureSampler;
  uniform sampler2D bloomSampler;

  void main() {
    gl_FragColor = texture2D( textureSampler, vUV ) + texture2D( bloomSampler, vUV );
  }
`,
  uniforms: { textureSampler: { value: null }, bloomSampler: { value: null } }
};

class LightBloomPass extends Pass {
  constructor(app, scene, camera, width, height, ops) {
    super();
    this.app = app;
    this.scene = scene;
    this.camera = camera;
    this._bloomPostProcess = new BloomEffect(app, scene, camera, width, height);
    this.fsQuad = new FullScreenQuad(
      new ShaderMaterial({
        ...bloomUniform,
        vertexShader: ` 
        varying vec2 vUV;
        void main() {
            gl_Position = vec4( position.xy, 1.0, 1.0 );  
            vUV = uv;
        }
        `,
        name: 'lightBloomPass'
        // transparent: true
        // blending: AdditiveBlending
      })
    );
    this.enabled = false;
  }

  render(renderer, inputBuffer, outputBuffer /* , deltaTime, maskActive */) {
    this._bloomPostProcess.render(renderer, inputBuffer, outputBuffer);
    bloomUniform.uniforms.textureSampler.value = inputBuffer.texture;
    bloomUniform.uniforms.bloomSampler.value = this._bloomPostProcess.getOutputTexture();
    renderer.setRenderTarget(outputBuffer);
    this.fsQuad.render(renderer);
  }

  /**
   * @param {any} e
   */
  set samples(e) {
    this._bloomPostProcess.samples = e;
  }

  /**
   * @param {any} e
   */
  set intensity(e) {
    this._bloomPostProcess.intensity = e;
  }

  /**
   * @param {any} e
   */
  set mainTextureRatio(e) {
    this._bloomPostProcess.mainTextureRatio = e;
  }

  setKernelPercent(e, t) {
    this._bloomPostProcess.setKernelPercent(e, t);
  }

  setTintColor(e, t) {
    this._bloomPostProcess.setTintColor(e, t);
  }
}
export default LightBloomPass;
