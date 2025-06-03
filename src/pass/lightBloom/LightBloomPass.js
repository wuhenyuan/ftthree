/* eslint-disable max-classes-per-file */
import {
  AdditiveBlending,
  Color,
  HalfFloatType,
  MeshBasicMaterial,
  ShaderMaterial,
  UniformsUtils,
  Vector2,
  NoBlending,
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
        name: 'lightBloomPass',
        depthTest: false,
        depthWrite: false,
        // transparent: true
        // blending: AdditiveBlending
        blending: NoBlending
      })
    );
    this.enabled = false;
    this._oldClearColor = new Color();
  }

  render(renderer, inputBuffer, outputBuffer /* , deltaTime, maskActive */) {
    renderer.getClearColor(this._oldClearColor);
    const oldClearAlpha = renderer.getClearAlpha();
    const oldAutoClear = renderer.autoClear;
    const oldBackground = this.scene.background;
    const oldMatrixWorldAutoUpdate = this.scene.matrixWorldAutoUpdate;
    const oldShadowMapEnabled = renderer.shadowMap.enabled;

    renderer.autoClear = false;
    renderer.setClearColor(0xff0000);
    renderer.setClearAlpha(1.0);
    this.scene.background = null;
    this.scene.matrixWorldAutoUpdate = false;

    this._bloomPostProcess.render(renderer, inputBuffer, outputBuffer);

    bloomUniform.uniforms.textureSampler.value = inputBuffer.texture;
    bloomUniform.uniforms.bloomSampler.value = this._bloomPostProcess.getOutputTexture();
    renderer.setRenderTarget(outputBuffer);
    // renderer.setRenderTarget(this.needsSwap ? outputBuffer : inputBuffer);
    // renderer.clear();
    renderer.clearColor();
    this.fsQuad.render(renderer);

    this.scene.overrideMaterial = null;
    renderer.setClearColor(this._oldClearColor);
    renderer.setClearAlpha(oldClearAlpha);
    renderer.autoClear = oldAutoClear;
    this.scene.background = oldBackground;
    this.scene.matrixWorldAutoUpdate = oldMatrixWorldAutoUpdate;
    renderer.shadowMap.enabled = oldShadowMapEnabled;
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
