import { Vector2, Vector3, Matrix4 } from 'three';
import { Pass } from 'postprocessing';

export default class LensflarePass extends Pass {
  constructor(app, scene, camera, opts) {
    super();
    this.app = app;
    this.scene = scene;
    this.camera = camera;
    const { enable, intensity } = opts;
    this.enabled = enable;
    this.intensity = intensity;
  }

  set lensflareSystem(system) {
    this._lensflareSystem = system;
  }

  get lensflareSystem() {
    return this._lensflareSystem;
  }

  set bloomTint(value) {
    this._bloomTint.set(value);
  }

  get bloomTint() {
    return this._bloomTint;
  }

  get resultTexture() {
    const blurTextures = this._blurTextures;
    const length = blurTextures == null ? undefined : blurTextures.length;
    return length ? this._blurTextures[length - 1] : null;
  }

  render(renderer, readBuffer, writeBuffer, deltaTime, maskActive) {
    // common logic
    // renderer.getClearColor(this._oldClearColor);
    // this.oldClearAlpha = renderer.getClearAlpha();
    // const oldAutoClear = renderer.autoClear;
    // // eslint-disable-next-line no-param-reassign
    // renderer.autoClear = false;
    // renderer.setClearColor(this.clearColor, 0);
    // if (maskActive) renderer.state.buffers.stencil.setTest(false);

    if (this.renderToScreen) renderer.setRenderTarget(null);
    else renderer.setRenderTarget(this.needsSwap ? writeBuffer : readBuffer);
    this.lensflareSystem.render(renderer);

    // common reset
    // renderer.setClearColor(this._oldClearColor, this.oldClearAlpha);
    // eslint-disable-next-line no-param-reassign
    // renderer.autoClear = oldAutoClear;
  }
}
