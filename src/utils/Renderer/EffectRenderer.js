export default class EffectRenderer {
  constructor(renderer) {
    this.renderer = renderer;

    // 添加 readRenderTargetPixelsAsync polyfill
    if (!this.renderer.readRenderTargetPixelsAsync) {
      this.renderer.readRenderTargetPixelsAsync = function (target, x, y, width, height, buffer) {
        return new Promise(resolve => {
          this.readRenderTargetPixels(target, x, y, width, height, buffer);
          resolve();
        });
      };
    }
  }

  render(fsQuad, renderTarget) {
    if (!fsQuad || !renderTarget) return;

    this.renderer.setRenderTarget(renderTarget);

    fsQuad.render(this.renderer);

    this.renderer.setRenderTarget(null);
  }

  // renderToLayer(fsQuad, renderTarget, layer) {
  //   if (!fsQuad || !renderTarget) return;

  //   this.renderer.setRenderTarget(renderTarget, layer);
  //   fsQuad.render(this.renderer);

  //   this.renderer.setRenderTarget(null);
  // }

  // copyTexture(t1, t2) {
  //   this.renderer.copyTextureToTexture3D(
  //     {
  //       max: {
  //         x: 31,
  //         y: 31,
  //         z: 31
  //       },
  //       min: {
  //         x: 0,
  //         y: 0,
  //         z: 0
  //       }
  //     },
  //     { x: 0, y: 0, z: 0 },
  //     t1,
  //     t2
  //   );
  // }

  // useless
  // renderToTexture3d(fsQuad, renderTarget, texture3d, offset, size = 32) {
  //   // 非multiTarget不能渲染到此
  //   if (!fsQuad || !renderTarget || !texture3d || !renderTarget.texture?.length) return;
  //   const { renderer } = this;
  //   if (!this.webgl) {
  //     this.webgl = renderer.getContext();
  //   }
  //   const { webgl } = this;
  //   this.renderer.setRenderTarget(renderTarget);
  //   fsQuad.render(this.renderer);
  //   // console.log(texture3d);
  //   const webglTexture = renderer.properties.get(texture3d);
  //   webgl.bindTexture(webgl.Texture3d, webglTexture);
  //   for (let ti = 0; ti < renderTarget.texture.length; ti++) {
  //     webgl.copyTexSubImage3D(webgl.Texture3d, 0, 0, 0, offset * 8 + ti, 0, 0, size, size);
  //   }
  //   this.renderer.setRenderTarget(null);
  // }

  renderToMultiRenderTarget3D(fsQuad, renderTarget) {
    this.renderer.setRenderTarget(renderTarget);
    renderTarget.setAttachment();
    fsQuad.render(this.renderer);
    renderTarget.resetAttachment();

    this.renderer.setRenderTarget(null);
  }
}
