/*
 * @Description:
 * @Autor: xjh
 * @Date: 2023-09-11 16:02:09
 * @LastEditors: xjh
 * @LastEditTime: 2023-09-11 16:02:18
 */
export default class EffectRenderer {
  constructor(renderer) {
    this.renderer = renderer;
  }

  render(fsQuad, rederTarget) {
    if (!fsQuad || !rederTarget) return;

    this.renderer.setRenderTarget(rederTarget);
    fsQuad.render(this.renderer);

    this.renderer.setRenderTarget(null);
  }
}
