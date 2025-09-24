/* eslint-disable no-param-reassign */
import { LinearFilter, RGBAFormat, WebGLRenderTarget } from 'three/src/Three.Core.js';

class VideoRecorder {
  constructor(app, camera, width, height) {
    this.app = app;
    this.renderer = app.renderer;

    // this.device = app.graphicsDevice;
    this.camera = camera;

    this.screenshotWidth = width & ~1;
    this.screenshotHeight = height & ~1;

    this.frameRate = 30;
    this.isRecording = false;
    this.videoFrames = [];

    this._initBuffers();
  }

  _initBuffers() {
    const { screenshotWidth: w, screenshotHeight: h } = this;
    this.canvas = document.createElement('canvas');
    this.canvas.width = w;
    this.canvas.height = h;
    this.context = this.canvas.getContext('2d');
    this.imageData = this.context.createImageData(w, h);

    this.pixels = new Uint8Array(w * h * 4);
    this.linkElement = document.createElement('a');

    this.renderTarget = new WebGLRenderTarget(w, h, {
      minFilter: LinearFilter,
      magFilter: LinearFilter,
      format: RGBAFormat,
      mipmaps: false,
      depthBuffer: true
    });

    // const createRT = (format, mipmaps = false) =>
    //   new ke(this.device, {
    //     format,
    //     width: w,
    //     height: h,
    //     mipmaps,
    //     addressU: Ee,
    //     addressV: Ee
    //   });

    // this.colorBuffer = createRT(Nne);
    // this.colorBuffer.minFilter = this.colorBuffer.magFilter = ct;
    // this.depthBuffer = createRT(Zl);

    // this.renderTarget = new Zt({
    //   colorBuffer: this.colorBuffer,
    //   depthBuffer: this.depthBuffer,
    //   samples: 1
    // });

    // this.gl = this.device.gl;
    this.gl = this.renderer.getContext();
    this.frameBuffer = this.gl.createFramebuffer();
  }

  _readFramebuffer() {
    const { renderer, renderTarget, screenshotWidth: w, screenshotHeight: h, pixels } = this;
    renderer.setRenderTarget(renderTarget);
    renderer.render(this.scene, this.camera);
    renderer.readRenderTargetPixels(renderTarget, 0, 0, w, h, pixels);
    renderer.setRenderTarget(null);
  }

  /**
   *
   * @param {Uint8Array} input
   * @param {ImageData } output
   * @param {Number} width
   * @param {Number} height
   */
  _flipImageData(input, output, width, height) {
    const rowSize = width * 4;
    for (let y = 0; y < height; y++) {
      const src = y * rowSize;
      const dst = (height - y - 1) * rowSize;
      for (let x = 0; x < rowSize; x += 4) {
        output.data[dst + x] = input[src + x];
        output.data[dst + x + 1] = input[src + x + 1];
        output.data[dst + x + 2] = input[src + x + 2];
        output.data[dst + x + 3] = 255;
      }
    }
  }

  capture(filename) {
    // const originalRT = this.camera.camera.renderTarget;

    // this.camera.camera.renderTarget = this.renderTarget;

    // this.app.render();
    this._readFramebuffer();
    this._flipImageData(this.pixels, this.imageData, this.screenshotWidth, this.screenshotHeight);
    this.context.putImageData(this.imageData, 0, 0);

    // if (filename && window.aC) {
    //   const base64 = this.canvas.toDataURL('image/png');
    //   fetch(`${aC}/upload`, {
    //     method: 'POST',
    //     headers: { 'Content-Type': 'application/json' },
    //     body: JSON.stringify({ image: base64, filename })
    //   })
    //     .then(res => res.json())
    //     .then(res => console.log('Saved:', res))
    //     .catch(err => console.error('Image upload error:', err));
    // }

    // this.camera.camera.renderTarget = originalRT;
  }

  async initVideoRecording(frameRate = 30, bitrate = null) {
    // Set bitrate if not provided
    if (!bitrate) {
      bitrate = this.calculateOptimalBitrate(this.screenshotWidth, this.screenshotHeight, 'ultra');
    }

    // Check VideoEncoder support
    if (typeof VideoEncoder === 'undefined') {
      console.error(
        'Current browser does not support VideoEncoder API, video recording is unavailable. Please use Chrome 94+ version.'
      );
      return false;
    }

    // Check for even dimensions
    if (this.screenshotWidth % 2 !== 0 || this.screenshotHeight % 2 !== 0) {
      console.error(
        `Video recording requires even dimensions, current dimensions: ${this.screenshotWidth} x ${this.screenshotHeight}`
      );
      return false;
    }

    // Set instance variables
    this.frameRate = frameRate;
    this.isRecording = true;
    this.videoFrames = [];

    try {
      console.log(
        `Initializing video recording: ${this.screenshotWidth}x${
          this.screenshotHeight
        }, ${frameRate}fps, ${Math.round(bitrate / 1e6)}Mbps`
      );

      this.muxer = new NPe({
        target: new _re(),
        video: {
          codec: 'avc',
          width: this.screenshotWidth,
          height: this.screenshotHeight
        },
        fastStart: 'in-memory',
        firstTimestampBehavior: 'offset'
      });

      this.encoder = new VideoEncoder({
        output: (chunk, metadata) => {
          this.muxer.addVideoChunk(chunk, metadata);
        },
        error: err => {
          console.error('Video encoding error:', err);
          console.error('Encoding parameters:', {
            width: this.screenshotWidth,
            height: this.screenshotHeight,
            frameRate: this.frameRate,
            bitrate
          });
        }
      });

      this.encoder.configure({
        codec: this.screenshotHeight < 1080 ? 'avc1.420028' : 'avc1.640033',
        width: this.screenshotWidth,
        height: this.screenshotHeight,
        bitrate
      });

      console.log('Video recording initialized successfully');
      return true;
    } catch (err) {
      console.error('Failed to initialize video recording:', err);
      this.isRecording = false;
      return false;
    }
  }

  captureVideoFrame(frameIndex = 0) {
    if (!this.isRecording || !this.encoder) return;

    try {
      const width = this.screenshotWidth,
        height = this.screenshotHeight,
        target = this.renderTarget,
        colorBuffer = this.colorBuffer,
        depthBuffer = this.depthBuffer,
        pixels = this.pixels,
        frameBuffer = this.frameBuffer,
        webgl = this.gl,
        prevRenderTarget = this.camera.camera.renderTarget;

      // Render to target
      this.camera.camera.renderTarget = target;
      this.app.render();

      // Get textures
      const colorTexture = colorBuffer.impl ? colorBuffer.impl._glTexture : colorBuffer._glTexture;
      const depthTexture = depthBuffer.impl ? depthBuffer.impl._glTexture : depthBuffer._glTexture;

      // Bind framebuffer and read pixels
      webgl.bindFramebuffer(webgl.FRAMEBUFFER, frameBuffer);
      webgl.framebufferTexture2D(
        webgl.FRAMEBUFFER,
        webgl.COLOR_ATTACHMENT0,
        webgl.TEXTURE_2D,
        colorTexture,
        0
      );
      webgl.framebufferTexture2D(
        webgl.FRAMEBUFFER,
        webgl.DEPTH_STENCIL_ATTACHMENT,
        webgl.TEXTURE_2D,
        depthTexture,
        0
      );
      webgl.readPixels(0, 0, width, height, webgl.RGBA, webgl.UNSIGNED_BYTE, pixels);

      // Flip rows vertically
      const flipped = new Uint8Array(pixels.length);
      const rowSize = width * 4;
      for (let w = 0; w < height; w++) {
        const srcStart = w * rowSize;
        const dstStart = (height - 1 - w) * rowSize;
        flipped.set(pixels.subarray(srcStart, srcStart + rowSize), dstStart);
      }

      // VideoFrame timestamp & duration
      const timestamp = Math.floor((1e6 * frameIndex) / this.frameRate);
      const duration = Math.floor(1e6 / this.frameRate);

      const videoFrame = new VideoFrame(flipped, {
        format: 'RGBA',
        codedWidth: width,
        codedHeight: height,
        timestamp,
        duration
      });

      this.encoder.encode(videoFrame);
      videoFrame.close();

      // Restore previous render target
      this.camera.camera.renderTarget = prevRenderTarget;
    } catch (err) {
      console.error('Failed to capture video frame:', err);
    }
  }

  async finishVideoRecording(filename = 'route_fly_video', autoDownload = true) {
    if (!this.isRecording || !this.encoder || !this.muxer) {
      console.warn('No video recording in progress');
      return;
    }

    try {
      console.log('Completing video recording...');
      await this.encoder.flush();
      this.muxer.finalize();

      const buffer = this.muxer.target.buffer;

      if (typeof aC !== 'undefined' && aC) {
        const videoBlob = new Blob([buffer], { type: 'video/mp4' });
        const reader = new FileReader();

        reader.onload = () => {
          const base64 = reader.result.split(',')[1];
          fetch(`${aC}/upload_video`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              video: base64,
              filename: filename + '.mp4'
            })
          })
            .then(res => res.json())
            .then(res => console.log('Video saved successfully:', res))
            .catch(err => {
              console.error('Video upload error:', err);
              if (autoDownload) this.downloadVideo(buffer, filename);
            });
        };
        reader.readAsDataURL(videoBlob);
      }

      this.encoder.close();
      this.encoder = null;
      this.muxer = null;
      this.isRecording = false;
      this.videoFrames = [];

      console.log('Video recording completed');
      return { arrayBuffer: buffer, filename };
    } catch (err) {
      console.error('Failed to complete video recording:', err);
      this.isRecording = false;
      return false;
    }
  }

  downloadVideo(buffer, filename) {
    const videoBlob = new Blob([buffer], { type: 'video/mp4' });
    const url = window.URL.createObjectURL(videoBlob);
    const link = document.createElement('a');
    link.download = filename + '.mp4';
    link.href = url;
    link.click();
    window.URL.revokeObjectURL(url);
    console.log(`Video downloaded: ${filename}.mp4`);
  }

  release() {
    this.camera.camera.renderTarget = null;
  }

  destroy() {
    this.colorBuffer.destroy();
    this.depthBuffer.destroy();
    this.renderTarget.destroy();
    this.gl.deleteFramebuffer(this.frameBuffer);
    delete this.canvas;
    delete this.linkElement;
    this.pixels = null;
  }

  // 其他方法如：initVideoRecording / captureVideoFrame / finishVideoRecording 同理优化
}

export default VideoRecorder;
