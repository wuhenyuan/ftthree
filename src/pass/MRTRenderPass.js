/* eslint-disable no-param-reassign */
import { RenderPass } from 'postprocessing';
import { Color, Scene, WebGLRenderTarget } from 'three';

const color = /* @__PURE__ */ new Color();
export default class MRTRenderPass extends RenderPass {
  constructor(scene, camera, options = {}) {
    super(scene, camera);
    // 创建包含多个颜色附点的 RenderTarget
    this._mrt = null;
    this.backgroundScene = new Scene();
  }

  set mrt(renderTarget) {
    this._mrt = renderTarget;
    this.rt1 = new WebGLRenderTarget(renderTarget.width, renderTarget.height);
    this.rt2 = new WebGLRenderTarget(renderTarget.width, renderTarget.height);
    // eslint-disable-next-line prefer-destructuring
    this.rt1.texture = renderTarget.texture[0];
    // eslint-disable-next-line prefer-destructuring
    this.rt2.texture = renderTarget.texture[1];
  }

  get mrt() {
    return this._mrt;
  }

  render(renderer, inputBuffer, outputBuffer, deltaTime, stencilTest) {
    const { scene } = this;
    const { camera } = this;
    const { selection } = this;
    const { mask } = camera.layers;
    const { background } = scene;
    const shadowMapAutoUpdate = renderer.shadowMap.autoUpdate;
    const renderTarget = this.renderToScreen ? null : this._mrt;

    // bind inputBufferTexture
    this._mrt.texture[0] = inputBuffer.texture;

    if (selection !== null) {
      camera.layers.set(selection.getLayer());
    }

    if (this.skipShadowMapUpdate) {
      renderer.shadowMap.autoUpdate = false;
    }

    let renderBackgroud = false;
    if (this.ignoreBackground || this.clearPass.overrideClearColor !== null) {
      scene.background = null;
    } else {
      scene.background = null;
      this.backgroundScene.background = background;
      renderBackgroud = true;
    }

    // 写入不同背景色
    if (this.clearPass.enabled) {
      this.clearPass.render(renderer, renderTarget);
      renderer.getClearColor(color);
      const clearAlpha = renderer.getClearAlpha();
      renderer.setRenderTarget(this.rt2);
      renderer.setClearColor(0x7777ff);
      renderer.setClearAlpha(1.0);
      renderer.clear();
      renderer.setClearColor(color);
      renderer.setClearAlpha(clearAlpha);
    }

    if (renderBackgroud) {
      renderer.setRenderTarget(inputBuffer);
      renderer.render(this.backgroundScene, camera);
    }

    renderer.setRenderTarget(renderTarget);

    if (this.overrideMaterialManager !== null) {
      this.overrideMaterialManager.render(renderer, scene, camera);
    } else {
      renderer.render(scene, camera);
    }

    // Restore original values.
    camera.layers.mask = mask;
    scene.background = background;
    renderer.shadowMap.autoUpdate = shadowMapAutoUpdate;
  }

  get textures() {
    return {
      color: this.renderTarget.texture[0],
      normal: this.renderTarget.texture[1]
    };
  }
}
