import { BloomEffect } from 'postprocessing';
class GlobalBloomEffect extends BloomEffect {
  constructor(scene, camera, opts) {
    super(opts);
    this.strength = opts.strength;
    this.threshold = opts.threshold;
    this.radius = opts.radius;
    this.name = 'globalBloom';
    // this.inverted = false;
    this.enabled = false;
    this.camera = camera;
    this.luminancePass.enabled = true;
    this.mipmapBlurPass.levels = 1;
    // this.blendMode.opacity.value = 0.4;
    // /**
    //  * A depth mask pass.
    //  *
    //  * @type {ShaderPass}
    //  * @private
    //  */

    // /**
    //  * A depth pass.
    //  *
    //  * @type {DepthPass}
    //  * @private
    //  */

    // this.depthPass = new DepthPass(scene, camera);

    // /**
    //  * A clear pass.
    //  *
    //  * @type {ClearPass}
    //  * @private
    //  */

    // this.clearPass = new ClearPass(true, false, false);
    // this.clearPass.overrideClearColor = new Color(0x000000);

    // this.depthMaskPass = new ShaderPass(new DepthMaskMaterial());
    // const { depthMaskMaterial } = this;
    // depthMaskMaterial.copyCameraSettings(camera);
    // depthMaskMaterial.depthBuffer1 = this.depthPass.texture;
    // depthMaskMaterial.depthPacking1 = RGBADepthPacking;
    // depthMaskMaterial.depthMode = EqualDepth;

    // /**
    //  * A render target.
    //  *
    //  * @type {WebGLRenderTarget}
    //  * @private
    //  */

    // this.renderTargetMasked = new WebGLRenderTarget(1, 1, { depthBuffer: false });
    // this.renderTargetMasked.texture.name = 'Bloom.Masked';

    // this.ignoreBackground = true;
  }

  set enabled(value) {
    this._enabld = value;
  }

  get enabled() {
    return this._enabld;
  }

  set strength(value) {
    this.intensity = value;
  }

  get strength() {
    return this.intensity;
  }

  set radius(value) {
    this.mipmapBlurPass.radius = value;
  }

  get radius() {
    return this.mipmapBlurPass.radius;
  }

  set luminanceEnable(value) {
    this.luminancePass.enabled = value;
  }

  get luminanceEnable() {
    return this.luminancePass.enabled;
  }

  set threshold(value) {
    this.luminanceMaterial.threshold = value;
  }

  get threshold() {
    return this.luminanceMaterial.threshold;
  }

  set smoothing(value) {
    this.luminanceMaterial.smoothing = value;
  }

  get smoothing() {
    return this.luminanceMaterial.smoothing;
  }

  set opacity(value) {
    this.blendMode.opacity.value = value;
  }

  get opacity() {
    return this.blendMode.opacity.value;
  }

  // /**
  //  * The depth mask material.
  //  *
  //  * @type {DepthMaskMaterial}
  //  * @private
  //  */

  // get depthMaskMaterial() {
  //   return this.depthMaskPass.fullscreenMaterial;
  // }

  // /**
  //  * Indicates whether the background colors will be ignored.
  //  *
  //  * @type {Boolean}
  //  */

  // get ignoreBackground() {
  //   return this._ignoreBackground;
  // }

  // set ignoreBackground(value) {
  //   this._ignoreBackground = value;
  //   this.depthMaskMaterial.maxDepthStrategy = value
  //     ? DepthTestStrategy.DISCARD_MAX_DEPTH
  //     : DepthTestStrategy.KEEP_MAX_DEPTH;
  // }

  // /**
  //  * Indicates whether the background is disabled.
  //  *
  //  * @deprecated Use ignoreBackground instead.
  //  * @return {Boolean} Whether the background is disabled.
  //  */

  // isBackgroundDisabled() {
  //   return this.ignoreBackground;
  // }

  // /**
  //  * Enables or disables the background.
  //  *
  //  * @deprecated Use ignoreBackground instead.
  //  * @param {Boolean} value - Whether the background should be disabled.
  //  */

  // setBackgroundDisabled(value) {
  //   this.ignoreBackground = value;
  // }

  // update(renderer, inputBuffer, deltaTime) {
  //   let renderTarget = inputBuffer;
  //   if (this.ignoreBackground) {
  //     this.depthPass.render(renderer);
  //     renderTarget = this.renderTargetMasked;
  //     this.clearPass.render(renderer, renderTarget);
  //     this.depthMaskPass.render(renderer, inputBuffer, renderTarget);

  //   super.update(renderer, renderTarget, deltaTime);
  //   }
  // }
}

export default GlobalBloomEffect;
