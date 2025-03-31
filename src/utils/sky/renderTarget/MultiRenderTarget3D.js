import { RenderTarget } from 'three';

/**
 * 绘制到共享的Texture3D的renderTarget
 */
export default class MultiRenderTarget3D extends RenderTarget {
  constructor(width, height, depth, index, options) {
    super(width, height, options);
    this.depth = depth;
    this.isMultiRenderTarget3D = true;
    this.renderer = options.renderer;
    this.gl = this.renderer.getContext();
    this.textureCount = options.textureCount ?? 1;
    this._internalTexturesCache = [];
    this.index = index;
    this.options = options;
    this.depthTexture = {};
    this.initFrameBuffer(options, index);
    this.initTexture();
    this.setWebglRenderData();
  }

  initTexture() {
    const { gl } = this;
    // 第一个renderTarget，创建texture
    if (this.index === 0) {
      const target = gl.TEXTURE_3D;
      //   attachments.push(attachment);

      const texture = gl.createTexture();
      //   gl.activeTexture(`TEXTURE${i}`);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_3D, texture);

      gl.texParameteri(target, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(target, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(target, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(target, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texImage3D(
        target,
        0,
        gl.RGBA,
        this.width,
        this.height,
        this.depth,
        0,
        gl.RGBA,
        gl.UNSIGNED_BYTE,
        null
      );
      this._webglTexture = texture;
    } else {
      this._webglTexture = this.options.webglTexture;
    }

    // bind Texture Layer

    const attachments = [];
    let startLayer = this.index * 8;
    for (let i = 0; i < this.textureCount; i++) {
      const attachment = gl.COLOR_ATTACHMENT0 + i;
      attachments.push(gl.COLOR_ATTACHMENT0 + i);
      gl.framebufferTextureLayer(
        gl.FRAMEBUFFER,
        gl.COLOR_ATTACHMENT0 + i,
        this.webglTexture,
        0,
        startLayer + i
      );
      const objType = gl.getFramebufferAttachmentParameter(
        gl.FRAMEBUFFER,
        attachment,
        gl.FRAMEBUFFER_ATTACHMENT_TEXTURE_LAYER
      );
      // console.log(objType);
    }

    // console.log(gl.getParameter(gl.MAX_COLOR_ATTACHMENTS));
    // console.log(attachments);
    this.attachments = attachments;

    this.attachment0 = [gl.COLOR_ATTACHMENT0];

    // todo set to
  }

  initFrameBuffer(options, index) {
    const framebuffer = this.gl.createFramebuffer();
    if (this._currentFramebuffer !== framebuffer) {
      this.gl.bindFramebuffer(this.gl.FRAMEBUFFER, framebuffer);
      this._currentFramebuffer = framebuffer;
    }
    this.framebuffer = framebuffer;
    // const attachment = [isWebGL2 ? 'COLOR_ATTACHMENT' + i : 'COLOR_ATTACHMENT' + i + '_WEBGL'];
    // const attachments = [];
    // const { gl } = this;

    // this.createInternalTexture();
  }

  setWebglRenderData() {
    this.renderer.setRenderTargetFramebuffer(this, this.framebuffer);
    this.renderer.setRenderTargetTextures(this, this.webglTexture);
  }

  setAttachment() {
    this.gl.drawBuffers(this.attachments);
  }

  resetAttachment() {
    this.gl.drawBuffers(this.attachment0);
  }

  get webglTexture() {
    return this._webglTexture;
  }
}
