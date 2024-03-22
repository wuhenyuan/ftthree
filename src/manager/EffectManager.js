/* eslint-disable no-param-reassign */
import {
  BlendFunction,
  EffectComposer,
  EffectPass,
  RenderPass,
  SMAAEffect,
  SMAAPreset,
  EdgeDetectionMode,
  PredicationMode,
  FXAAEffect
} from 'postprocessing';
import postprocessingParams from '../config';
import UnRealBloomEffect from '../effect/UnRealBloomEffect';
import GlobalBloomEffect from '../effect/GlobalBloomEffect';
import { BaseUtils } from '../utils';

class EffectManager {
  constructor(sceneObj) {
    this._config = BaseUtils.merge({}, postprocessingParams);
    this.domElement = sceneObj.domElement;
    this._effectList = []; // effect数组
    this._passes = [];
    this._scene = sceneObj.scene;
    this._renderer = sceneObj.renderer;
    this._camera = sceneObj.camera;
    this.enable = false;
  }

  setConfig(value) {
    this._config = BaseUtils.merge(this._config, value);
    this._syncConfig();
  }

  getConfig() {
    return this._config;
  }

  _syncConfig() {
    const { _config } = this;
    this.addPostEffect(_config.postEffect.enable);
    this.addGlobalBloom(_config.postEffect.globalBloom);
    this.addBloomEffect(_config.postEffect.bloom);
    this.addSmaaEffect(_config.postEffect.smaa);
    this.addMsaaEffect(_config.postEffect.msaa);
    this.addFxaaEffect(_config.postEffect.fxaa);
    this.addEffects();
  }

  addPostEffect(enable) {
    if (enable && !this.composer) {
      this.composer = new EffectComposer(this._renderer, {
        // multisampling: Math.min(4, this._renderer.capabilities.maxSamples)
      });
      this.composer.addPass(new RenderPass(this._scene, this._camera));
      this.enable = enable;
    }
  }

  /**
   * @param {string} name
   * @param {*} effect
   * @returns
   */
  addEffect(effect, name) {
    if (this.getEffect(effect.name)) {
      console.warn('');
      return;
    }
    // eslint-disable-next-line no-param-reassign
    effect.name = name;
    this._effectList.push(effect);
    this.effectPass.effects.push(effect);
  }

  /**
   * @description  移除后处理
   * @param {*} name
   */
  removeEffect(name) {
    const index = this._effectList.findIndex(item => item.name === name);
    if (index > -1) {
      this._effectList.splice(index, 1);
      this.effectPass.effects.splice(index, 1);
    }
  }

  /**
   * @description 获取后处理
   * @param {string} name
   * @returns
   */
  getEffect(name) {
    const target = this._effectList.find(item => item.name === name);
    if (target) {
      return target;
    }
    return null;
  }

  /**
   * @description  增加所有后处理方法
   */
  addEffects() {
    if (this._effectList.length > 0) {
      const effectPass = new EffectPass(this._camera, ...this._effectList);
      effectPass.renderToScreen = true;
      this.effectPass = effectPass;
      this.composer.addPass(effectPass);
    }
  }

  /**
   * @description 增加泛光通道
   * @param {object} opts
   */
  addBloomEffect(opts) {
    const effect = new UnRealBloomEffect(this._scene, this._camera, {
      blendFunction: BlendFunction.SCREEN,
      luminanceThreshold: opts.threshold || 0.4,
      luminanceSmoothing: opts.smoothing || 0.1,
      mipmapBlur: false,
      intensity: opts.strength || 1
    });

    effect.strength = opts.strength;
    effect.radius = opts.radius;
    effect.threshold = opts.threshold;

    this.bloomEffect = effect; // 泛光后处理pass
    this.bloomEffect.enabled = opts.enable;
    this.bloomEffect.selection.layer = 1;
    if (opts.enable) this._effectList.push(effect);
  }

  /**
   * @description 泛光开启
   * @param {boolean} unrealBloomEnabled - 是否开启
   */
  set enableBloom(enable) {
    this.bloomEffect.enabled = enable;
    this.bloomEffect.blendMode.opacity.value = enable ? 1 : 0; // 非常重要！！
    if (!enable) {
      this.removeEffect('bloom');
    } else {
      this.addEffect(this.bloomEffect, 'bloom');
    }
  }

  get enableBloom() {
    return this.bloomEffect.enabled || false;
  }

  /**
   * @description 增加全局泛光
   * @param {*} opts
   */
  addGlobalBloom(opts) {
    const effect = new GlobalBloomEffect({
      blendFunction: BlendFunction.SCREEN,
      luminanceThreshold: opts.threshold || 0.4,
      luminanceSmoothing: opts.smoothing || 0.1,
      resolutionScale: 1,
      intensity: opts.strength || 1,
      mipmapBlur: false
    });
    effect.strength = opts.strength;
    effect.radius = opts.radius;
    effect.threshold = opts.threshold;
    this.globalBloomEffect = effect;
    this.globalBloomEffect.enabled = opts.enable;
    if (opts.enable) this._effectList.push(effect);
  }

  /**
   * @description 泛光开启
   * @param {boolean} unrealBloomEnabled - 是否开启
   */
  set enableGlobalBloom(enable) {
    this.globalBloomEffect.enabled = enable;
    this.globalBloomEffect.blendMode.opacity.value = enable ? 1 : 0; // 非常重要！！
    if (!enable) {
      this.removeEffect('globalBloom');
    } else {
      this.addEffect(this.globalBloomEffect, 'globalBloom');
    }
  }

  get enableGlobalBloom() {
    return this.globalBloomEffect.enabled || false;
  }

  /**
   * @description 增加smaa抗锯齿
   * @param {object} opts
   */
  addSmaaEffect(opts) {
    const effect = new SMAAEffect({
      blendFunction: BlendFunction.NORMAL,
      preset: SMAAPreset.MEDIUM,
      edgeDetectionMode: EdgeDetectionMode.COLOR,
      predicationMode: PredicationMode.DEPTH
    });
    effect.name = 'smaa';
    this.smaaEffect = effect;
    effect.enabled = opts.enable;
    // this.enableSmaa = opts.enable;
    if (opts.enable) this._effectList.push(effect);
  }

  set enableSmaa(enable) {
    this.smaaEffect.enabled = enable;
    if (!enable) {
      this.removeEffect('smaa');
    } else {
      this.addEffect(this.smaaEffect, 'smaa');
    }
  }

  get enableSmaa() {
    return this.smaaEffect.enabled || false;
  }

  addMsaaEffect(opts) {
    if (opts.enable) {
      this.composer.multisampling = opts.enable ? opts.samples || 4 : 0;
      this.maxSamples = opts.samples;
    }
  }

  set enableMsaa(enable) {
    if (this.samples === 0 && enable) this.samples = 4;
    this.composer.multisampling = enable ? this.samples : 0;
  }

  get enableMsaa() {
    return this._enableSmaa;
  }

  /**
   * @description
   */
  set samples(samples) {
    if (samples > this._renderer.capabilities.maxSamples)
      samples = this._renderer.capabilities.maxSamples;
    this.composer.multisampling = samples;
  }

  get samples() {
    return this.composer.multisampling;
  }

  addFxaaEffect(opts) {
    const effect = new FXAAEffect({ blendFunction: BlendFunction.SET });
    effect.samples = opts.samples || 16;
    effect.minEdgeThreshold = opts.minEdgeThreshold || 0.01;
    effect.maxEdgeThreshold = opts.maxEdgeThreshold || 1;
    effect.subpixelQuality = opts.subpixelQuality || 1;
    effect.enabled = opts.enable;
    effect.name = 'fxaa';
    this.fxaaEffect = effect;
    if (opts.enable) this._effectList.push(this.fxaaEffect);
  }

  set enableFxaa(enable) {
    this.fxaaEffect.enabled = enable;
    if (!enable) {
      this.removeEffect('fxaa');
    } else {
      this.addEffect(this.fxaaEffect, 'fxaa');
    }
  }

  get enableFxaa() {
    return this.fxaaEffect.enabled;
  }
}

export default EffectManager;
