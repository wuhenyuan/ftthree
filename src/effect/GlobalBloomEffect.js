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

  /**
   * 控制泛光效果全局开关
   * @param {boolean} value - 启用/禁用效果
   * @description 禁用时会完全关闭效果计算节省性能
   */
  set enabled(value) {
    this._enabld = value;
  }

  get enabled() {
    return this._enabld;
  }

  /**
   * 设置泛光强度（映射到intensity属性）
   * @param {number} value - 强度系数 (0.0-5.0，默认1.0)
   * @warning 超过3.0可能导致过曝
   */
  set strength(value) {
    this.intensity = value;
  }

  get strength() {
    return this.intensity;
  }

  /**
   * 设置泛光散射半径
   * @param {number} value - 散射范围 (0.0-2.0，默认0.5)
   * @description 控制光晕扩散范围
   */
  set radius(value) {
    this.mipmapBlurPass.radius = value;
  }

  get radius() {
    return this.mipmapBlurPass.radius;
  }

  /**
   * 启用亮度检测通道
   * @param {boolean} value - 是否启用亮度筛选
   * @description 禁用时将忽略threshold参数
   */
  set luminanceEnable(value) {
    this.luminancePass.enabled = value;
  }

  get luminanceEnable() {
    return this.luminancePass.enabled;
  }

  /**
   * 设置泛光亮度阈值
   * @param {number} value - 触发泛光的最小亮度 (0.0-1.0，默认0.2)
   * @example 0.5表示50%亮度以上区域发光
   */
  set threshold(value) {
    this.luminanceMaterial.threshold = value;
  }

  get threshold() {
    return this.luminanceMaterial.threshold;
  }

  /**
   * 设置亮度过渡平滑度
   * @param {number} value - 平滑系数 (0.0-0.1，默认0.0)
   * @description 消除亮度边缘锯齿
   */
  set smoothing(value) {
    this.luminanceMaterial.smoothing = value;
  }

  get smoothing() {
    return this.luminanceMaterial.smoothing;
  }

  /**
   * 设置泛光不透明度
   * @param {number} value - 叠加透明度 (0.0-1.0)
   * @animation 支持动态修改实现淡入效果
   */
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
