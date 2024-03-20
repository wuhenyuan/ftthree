import { BloomEffect } from "postprocessing";

class GlobalBloomEffect extends BloomEffect {
  constructor(opts) {
    super(opts);
    this.strength = opts.strength;
    this.threshold = opts.threshold;
    this.radius = opts.radius;
    this.name = 'globalBloom';
    this.inverted = false;
    this.enabled = false;
    this.ignoreBackground = true; // 忽略背景的泛光
    this.luminancePass.enabled = true;
    this.mipmapBlurPass.levels = 0.2;
    // this.blendMode.opacity.value = 0.4;
  }

  set enabled(value) {
    this._enabld = value;
  }

  get enabled() {
    return  this._enabld;
  }

  set strength(value) {
    this.intensity = value;
  }

  get strength() {
    return this.intensity;
  }

  set threshold(value) {
    this.luminanceMaterial.threshold = value;
  }

  get threshold() {
    return this.luminanceMaterial.threshold;
  }

  set radius(value) {
    this.mipmapBlurPass.radius = value;
  }

  get radius() {
    return this.mipmapBlurPass.radius;
  }
}

export default GlobalBloomEffect;
