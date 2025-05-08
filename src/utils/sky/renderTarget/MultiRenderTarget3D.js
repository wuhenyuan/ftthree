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

      const texture = gl.createTexture();
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_3D, texture);

      // Float
      // gl.getExtension('OES_texture_float');
      // gl.getExtension('EXT_color_buffer_float');
      gl.getExtension('EXT_color_buffer_half_float'); // 用于 framebuffer attach HALF_FLOAT texture

      gl.texImage3D(
        target,
        0,
        // gl.RGBA32F,
        gl.RGBA16F,
        this.width,
        this.height,
        this.depth,
        0,
        gl.RGBA,
        // gl.FLOAT,
        gl.HALF_FLOAT,
        null
      );
      gl.texParameteri(target, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(target, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(target, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(target, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texParameteri(target, gl.TEXTURE_WRAP_R, gl.CLAMP_TO_EDGE);

      // gl.framebufferTextureLayer(
      //   gl.FRAMEBUFFER,
      //   gl.COLOR_ATTACHMENT0,
      //   texture,
      //   0, // level
      //   0 // layer
      // );
      this._webglTexture = texture; // 检查 framebuffer 状态
    } else {
      this._webglTexture = this.options.webglTexture;
    }

    // bind Texture Layer

    const attachments = [];
    let startLayer = this.index * 8;
    for (let i = 0; i < this.textureCount; i++) {
      const attachment = gl.COLOR_ATTACHMENT0 + i;
      attachments.push(gl.COLOR_ATTACHMENT0 + i);
      // if (startLayer + i !== 0)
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

      // 检查 framebuffer 状态
      if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) {
        console.error(`Framebuffer incomplete at layer ${i}`);
      }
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

  logLayerFirst() {
    const { gl } = this;
    if (!this.debugFramebuffer) {
      this.debugFramebuffer = gl.createFramebuffer();
    }
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.debugFramebuffer);
    gl.framebufferTextureLayer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, this.webglTexture, 0, 0);
    // 3. 检查 framebuffer 是否完整
    if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) {
      console.error('Framebuffer incomplete');
    }

    const width = 32;
    const height = 32;
    const buffer = new Float32Array(width * height * 4);
    gl.readPixels(0, 0, width, height, gl.RGBA, gl.FLOAT, buffer);

    // 5. 打印部分像素看效果
    console.log('Layer 0 data sample:', buffer.slice(0, 32));

    // 6. 解绑 framebuffer（可选）
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  }

  get webglTexture() {
    return this._webglTexture;
  }
}
