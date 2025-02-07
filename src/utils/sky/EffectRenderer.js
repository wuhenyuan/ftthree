export default class EffectRenderer {
  constructor(renderer) {
    this.renderer = renderer;
  }

  render(fsQuad, renderTarget) {
    if (!fsQuad || !renderTarget) return;

    this.renderer.setRenderTarget(renderTarget);
    fsQuad.render(this.renderer);

    this.renderer.setRenderTarget(null);
  }
}
