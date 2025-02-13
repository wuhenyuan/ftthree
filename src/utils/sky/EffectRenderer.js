export default class EffectRenderer {
  constructor(renderer) {
    this.renderer = renderer;
  }

  render(fsQuad, renderTarget, afterRender) {
    if (!fsQuad || !renderTarget) return;

    this.renderer.setRenderTarget(renderTarget);
    fsQuad.render(this.renderer);

    afterRender && afterRender();

    this.renderer.setRenderTarget(null);
  }
}
