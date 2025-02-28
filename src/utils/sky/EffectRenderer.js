export default class EffectRenderer {
  constructor(renderer) {
    this.renderer = renderer;
  }

  render(fsQuad, renderTarget, beforeRender, afterRender) {
    if (!fsQuad || !renderTarget) return;

    debugger;
    this.renderer.setRenderTarget(renderTarget);

    beforeRender && beforeRender();

    fsQuad.render(this.renderer);

    afterRender && afterRender();

    this.renderer.setRenderTarget(null);
  }
}
