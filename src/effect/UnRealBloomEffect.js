import { SelectiveBloomEffect } from 'postprocessing';

class UnRealBloomEffect extends SelectiveBloomEffect {
  constructor(scene, cameras, opts) {
    super(scene, cameras, opts);
    this.name = 'bloom';
    this.strength = opts.strength || 1;
    this.radius = opts.radius || 0;
    this.threshold = opts.threshold || 0.2;
    this.mipmapBlurPass.levels = 0.2;
    this.ignoreBackground = true; // 忽略背景的泛光
    this.inverted = false;
    this.enabled = false;
    this.luminancePass.enabled = true;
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

  set radius(value) {
    this.mipmapBlurPass.radius = value;
  }

  get radius() {
    return this.mipmapBlurPass.radius;
  }

  set threshold(value) {
    this.luminanceMaterial.threshold = value;
  }

  get threshold() {
    return this.luminanceMaterial.threshold;
  }
}

export default UnRealBloomEffect;
