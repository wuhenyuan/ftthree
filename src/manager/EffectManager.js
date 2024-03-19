/* eslint-disable no-param-reassign */
import { BlendFunction, EffectComposer, EffectPass, RenderPass } from 'postprocessing';
import postprocessingParams from '../config';
import UnRealBloomEffect from '../effect/UnRealBloomEffect';
import GlobalBloomEffect from '../effect/GlobalBloomEffect';
import { BaseUtils } from '../utils';

class EffectManager {
  constructor(sceneObj) {
    this._config = BaseUtils.merge({}, postprocessingParams);
    this.domElement = sceneObj.domElement;
    this._effectList = []; // pass数组
    this._scene = sceneObj.scene;
    this._renderer = sceneObj.renderer;
    this._camera = sceneObj.camera;
    this.enable = false;
    // this.bloomEnabled = false;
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
    this.addBloomEffect(_config.postEffect.bloom);
    this.addGlobalBloom(_config.postEffect.globalBloom);
    this.addEffects();
  }

  addPostEffect(enable) {
    if (enable && !this.composer) {
      this.composer = new EffectComposer(this._renderer, {
        multisampling: Math.min(4, this._renderer.capabilities.maxSamples)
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
      this.effectPass.setEffects(this._effectList);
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
      return target.effect;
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
      // blendFunction: BlendFunction.ADD,
      luminanceThreshold: opts.threshold || 0.3,
      luminanceSmoothing: opts.smoothing || 0.2,
      mipmapBlur: true,
      intensity: opts.strength || 1
    });

    effect.strength = opts.strength;
    effect.radius = opts.radius;
    effect.threshold = opts.threshold;

    this.bloomEffect = effect; // 泛光后处理pass
    this.bloomEnabled = opts.enable;
    if (opts.enable) this._effectList.push(effect);
  }

  /**
   * @description 泛光开启
   * @param {boolean} unrealBloomEnabled - 是否开启
   */
  set enableBloom(enable) {
    this.bloomEnabled = enable;
    this.bloomEffect.blendMode.opacity.value = enable ? 1 : 0; // 非常重要！！
    if (!enable) {
      this.removeEffect('bloom');
    } else {
      this.addEffect(this.bloomEffect, 'bloom');
    }
  }

  get enableBloom() {
    return this.bloomEnabled || false;
  }

  addGlobalBloom(opts) {
    const effect = new GlobalBloomEffect({
      blendFunction: BlendFunction.ADD,
      luminanceThreshold: opts.threshold,
      luminanceSmoothing: 0.01,
      resolutionScale: 0.5,
      intensity: opts.strength || 10,
      mipmapBlur: true
    });
    effect.strength = opts.strength;
    effect.radius = opts.radius;
    effect.threshold = opts.threshold;
    this.globalBloomEffect = effect;
    this.globalBloomEnabled = opts.enable;
    if (opts.enable) this._effectList.push(effect);
  }

    /**
     * @description 泛光开启
     * @param {boolean} unrealBloomEnabled - 是否开启
     */
    set enableGlobalBloom(enable) {
        this.globalBloomEnabled = enable;
        this.globalBloomEffect.blendMode.opacity.value = enable ? 1 : 0; // 非常重要！！
        if (!enable) {
          this.removeEffect('globalBloom');
        } else {
          this.addEffect(this.globalBloomEffect, 'globalBloom');
        }
      }
    
      get enableGlobalBloom() {
        return this.globalBloomEnabled || false;
      }


}

export default EffectManager;
