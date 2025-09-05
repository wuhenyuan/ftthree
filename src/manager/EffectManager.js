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
  FXAAEffect,
  OutlineEffect,
  // DepthDownsamplingPass,
  NormalPass,
  // SSAOEffect,
  TextureEffect,
  KawaseBlurPass,
  SavePass,
  DepthOfFieldEffect,
  DepthPass,
  // Resolution,
  DepthEffect,
  // VignetteEffect，
  ToneMappingMode,
  ToneMappingEffect,
  ShaderPass
} from 'postprocessing';
import {
  Mesh,
  Object3D,
  Vector4,
  Color,
  Vector2,
  ShaderMaterial,
  // FloatType,
  HalfFloatType
} from 'three';
import postprocessingParams from '../config';
import UnRealBloomEffect from '../effect/UnRealBloomEffect';
import GlobalBloomEffect from '../effect/GlobalBloomEffect';
import { BaseUtils } from '../utils';
import LUTEffect from '../effect/LUTEffect';
import { PostEffectType } from '../enum';
import ColorCorrectEffect from '../effect/ColorCorrectEffect';
import SSREffect from '../effect/SsrEffect';
import FlowPass from '../pass/FlowPass'; //  从左到右扫光
import GTAOPass from '../pass/GTAOPass'; // ssao优化版本
import SweepLightTopBPass from '../pass/sweepLightTopBPass'; //  从下到上扫光
// import CacheBufferPass from '../pass/cacheBufferPass';
import UnrealBloomPass from '../pass/UnrealBloomPass';
import GlobalGodRayEffect from '../effect/GlobalGodRayEffect';
import SharpEffect from '../effect/SharpEffect';
import LightShaftPass from '../pass/LightShaftPass';
import LensflarePass from '../utils/sky/lensFlare/LensfalrePass';
import { GtaoDefaultParameters } from '../pass/config';
import LightBloomPass from '../pass/lightBloom/LightBloomPass';
import PerspectivePass from '../pass/PerspectivePass';
// import MRTRenderPass from '../pass/MRTRenderPass';

function getPassType(passName) {
  if (/ssr/i.test(passName)) {
    return 'ssr';
  }
  if (/gtao/i.test(passName)) {
    return 'gtao';
  }
  return 'unknown';
}

const effectGBufferConfig = {
  lightShaft: {
    needsDepth: true,
    needsNormal: false
  },
  lensflare: {
    needsDepth: true,
    needsNormal: false
  },
  perspective: {
    needsDepth: true,
    needsNormal: false
  },
  ssr: {
    needsDepth: false,
    needsNormal: true
  },
  gtao: {
    needsDepth: false,
    needsNormal: true
  }
};

const { DefaultAOParameters, DefaultPDParameters } = GtaoDefaultParameters;

class EffectManager {
  /**
   * 创建后处理效果管理器
   * @param {Object} sceneObj 场景对象
   * @param {THREE.Scene} sceneObj.scene 场景实例
   * @param {THREE.WebGLRenderer} sceneObj.renderer 渲染器实例
   * @param {THREE.Camera} sceneObj.camera 相机实例
   * @param {Object} sceneObj.objectManager 对象管理器
   * @param {string} [_publishQuality] 发布质量预设
   */
  constructor(sceneObj, _publishQuality) {
    this._config = BaseUtils.merge({}, postprocessingParams);
    this.domElement = sceneObj.domElement;
    this._effectList = []; // effect数组
    const { scene, renderer, camera, objectManager, app } = sceneObj;
    this._passes = {};
    this._scene = scene;
    this._app = app;
    this._renderer = renderer;
    this._camera = camera;
    this._objectManager = objectManager;
    this.cachedPasses = -1;
    this.maxSamples = 16; // 16按道理够用了
    this._publishQuality = _publishQuality;
    this._passOrder = [
      'renderPass',
      // 'mrtRenderPass',
      'godRayPass',
      'globalBloomPass',
      'lightBloomPass',
      'bloomPass',
      'lightShaftPass',
      'lensflarePass',
      'perspectivePass',
      'flowPass',
      'toneMappingPass',
      'normalSsrPass',
      'depthSSRPass',
      'ssrPass',
      'gtaoPass',
      'outputPass',
      'sharpenPass',
      'dofPass',
      'lutPass',
      'colorCorrectPass',
      'outlinePass',
      'savePass',
      'blurTexturePass',
      'blurPass',
      'sweepLightFromTopBPass',
      // 'cacheBufferPass', // 缓存缓冲区
      'smaaPass',
      'fxaaPass'

      // 'outputPass'
    ]; // 后处理排序,目前最优解排序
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

    // 质量预设处理
    if (this._publishQuality?.effect) {
      const quality = this._publishQuality.effect.toLowerCase();
      if (['medium', 'low', 'none'].includes(quality)) {
        _config.postEffect.enable = false;
      }
    }

    this.addPostEffect(_config.postEffect.enable);
    if (!_config.postEffect.enable) return;

    const post = _config.postEffect;

    const effectMap = {
      globalBloom: cfg => this.addGlobalBloom(cfg),
      bloom: cfg => this.addSelectBloomEffect(cfg),
      lightBloom: cfg => this.addLightBloom(cfg),
      godRay: cfg => this.addGodRayEffect(cfg),
      // toneEffect: () => ,

      ssr: cfg => {
        // if (cfg?.enable) {
        // this.addNormalPass(cfg.enable);
        // this.addSsrDepthPass();
        this.addSsrEffect(cfg);
        // }
      },

      gtao: cfg => {
        // if (cfg?.enable) this.addGtaoEffect(cfg);
        this.addGtaoEffect(cfg);
      },
      dof: cfg => this.addDofEffect(cfg),
      lut: cfg => this.addLutEffect(cfg),
      colorCorrect: cfg => this.addColorCorrectEffect(cfg),
      outline: cfg => this.addOutlineEffect(cfg),
      edgeBlur: cfg => this.addBlurEffect(cfg),

      flow: cfg => {
        // if (cfg?.enable) {
        this.addFlowEffect(cfg);
        // this.addEffect('flow'); // 确保正确顺序插入
        // }
      },

      sweepTop: cfg => this.addSweepLightFromTopB(cfg),
      smaa: cfg => this.addSmaaEffect(cfg),
      msaa: cfg => this.addMsaaEffect(cfg),
      fxaa: cfg => this.addFxaaEffect(cfg),
      sharpen: cfg => this.addSharpenPass(cfg)
    };

    // eslint-disable-next-line no-restricted-syntax
    for (const [key, fn] of Object.entries(effectMap)) {
      const cfg = post[key];
      try {
        if (typeof fn === 'function' && cfg !== undefined) {
          fn.call(this, cfg);
        }
      } catch (e) {
        console.warn(`[EffectManager] failed to apply effect: ${key}`, e);
      }
    }
    this.addToneEffect();
    this.addLightShaftEffect();
    this.addLensflareEffect();
    this.addPerspectiveEffect();
    this.addEffects();
    this.adjustPassEncodeOutput();
    // setTimeout(() => {
    this.setGlobalTexture();
    // }, 3000);
  }

  adjustPassEncodeOutput() {
    if (this.enableGtao) {
      this._effectList.sort((p1, p2) => p1.renderOrder - p2.renderOrder);
      if (this._effectList[this._effectList.length - 1].name === 'gtaoPass')
        this._passes.gtaoPass.encodeOutput = true;
      else this._passes.gtaoPass.encodeOutput = false;
    }
  }

  /**
   * 配置屏幕空间反射(SSR)参数
   * @param {Object} ssr 反射配置
   * @param {boolean} ssr.enable 启用/禁用SSR效果
   * @param {number} [ssr.maxDistance=100] 反射最大追踪距离（单位：世界单位）
   * @param {number} [ssr.thickness=0.1] 表面厚度检测阈值（防止自相交）
   * @param {number} [ssr.opacity=1.0] 反射强度（0.0-1.0）
   */
  set ssr(ssr) {
    if (!ssr) return;
    // if (!this._passes.ssrPass) {
    //   this.addNormalPass(true);
    //   this.addSsrDepthPass();
    //   this.addSsrEffect(ssr);
    // }
    this.enableSsr = ssr.enable;
    if (!ssr.enable) return;
    this.ssrMaxDistance = ssr.maxDistance;
    this.ssrThickness = ssr.thickness;
    this.ssrOpacity = ssr.opacity;
  }

  /**
   * 配置景深(DoF)参数
   * @param {Object} dof 景深配置
   * @param {boolean} dof.enable 启用/禁用景深效果
   * @param {number} [dof.quality=0.5] 虚化质量等级（0.1-1.0，影响性能）
   * @param {number} [dof.focalDistance=0.5] 焦点距离（0.0-1.0，基于相机裁切面比例）
   */
  set dof(dof) {
    if (!dof) return;
    this.enableDof = dof.enable;
    if (!dof.enable) return;
    this.dofQuality = dof.quality;
    this.dofFocalDistance = dof.focalDistance;
  }

  /**
   * 配置边缘模糊参数
   * @param {Object} edgeBlur 模糊配置
   * @param {boolean} edgeBlur.enable 启用/禁用边缘模糊
   * @param {number} [edgeBlur.opacity=0.3] 模糊叠加不透明度（0.0-1.0）
   * @param {number} [edgeBlur.resolution=512] 模糊缓冲区分辨率（像素）
   * @param {number} [edgeBlur.scale=2.0] 模糊扩散程度（建议1.0-5.0）
   */
  set edgeBlur(edgeBlur) {
    if (!edgeBlur) return;
    this.enableBlur = edgeBlur.enable;
    if (!edgeBlur.enable) return;
    this.blurOpacity = edgeBlur.opacity;
    this.blurResolution = edgeBlur.resolution;
    this.blurScale = edgeBlur.scale;
  }

  /**
   * 配置选择性泛光参数
   * @param {Object} bloom 泛光配置
   * @param {boolean} bloom.enable 启用/禁用高亮泛光
   * @param {number} [bloom.strength=1.0] 光晕强度倍增系数（0.0-5.0）
   * @param {number} [bloom.radius=0.5] 散射半径（0.1-2.0）
   * @param {number} [bloom.threshold=0.8] 亮度阈值（0.0-1.0，高于此值产生泛光）
   */
  set bloom(bloom) {
    if (!bloom) return;
    this.enableBloom = bloom.enable;
    if (!bloom.enable) return;
    this.bloomStrength = bloom.strength;
    this.bloomRadius = bloom.radius;
    this.bloomThreshold = bloom.threshold;
  }

  /**
   * 配置全局泛光参数
   * @param {Object} globalBloom 全局泛光配置
   * @param {boolean} globalBloom.enable 启用/禁用全局泛光
   * @param {number} [globalBloom.radius=0.7] 散射半径（0.1-2.0）
   * @param {number} [globalBloom.strength=1.2] 光晕强度倍增系数（0.0-5.0）
   * @param {boolean} [globalBloom.luminanceEnable=true] 使用亮度阈值过滤
   * @param {number} [globalBloom.threshold=0.6] 亮度阈值（0.0-1.0）
   * @param {number} [globalBloom.smoothing=0.4] 亮度过渡平滑度（0.0-1.0）
   * @param {number} [globalBloom.opacity=1.0] 最终叠加不透明度（0.0-1.0）
   */
  set globalBloom(globalBloom) {
    if (!globalBloom) return;
    this.enableGlobalBloom = globalBloom.enable;
    if (!globalBloom.enable) return;
    this.globalbloomRadius = globalBloom.radius;
    this.globalbloomStrength = globalBloom.strength;
    this.globalbloomLuminanceEnable = globalBloom.luminanceEnable;
    this.globalbloomThreshold = globalBloom.threshold;
    this.globalbloomSmoothing = globalBloom.smoothing;
    this.globalbloomOpacity = globalBloom.opacity;
  }

  set lightBloom(lightBloom) {
    if (!lightBloom) return;
    this.enableLightBloom = lightBloom.enable;
    if (!lightBloom.enable) return;
    this.ligthBloomInstensity = lightBloom.intensity;
  }

  /**
   * 配置颜色校正参数
   * @param {Object} colorCorrect 颜色校正配置
   * @param {boolean} colorCorrect.enable 启用/禁用颜色校正
   * @param {number} [colorCorrect.brightness=0.0] 亮度调整（-1.0到1.0）
   * @param {number} [colorCorrect.contrast=1.0] 对比度比例（0.5-2.0）
   * @param {number} [colorCorrect.hue=0.0] 色相旋转角度（0-360度）
   * @param {number} [colorCorrect.saturation=1.0] 饱和度比例（0.0-2.0）
   * @param {number} [colorCorrect.exposure=1.0] 曝光补偿（0.5-4.0）
   * @param {number} [colorCorrect.temperature=6500] 色温（开尔文温度，2000-15000）
   * @param {number} [colorCorrect.tint=0.0] 色调偏移（-1.0到1.0，绿-洋红轴）
   */
  set colorCorrect(colorCorrect) {
    if (!colorCorrect) return;
    this.enableColorCorrect = colorCorrect.enable;
    if (!colorCorrect.enable) return;
    this.colorCorrectBrightness = colorCorrect.brightness;
    this.colorCorrectContrast = colorCorrect.contrast;
    this.colorCorrectHue = colorCorrect.hue;
    this.colorCorrectSaturation = colorCorrect.saturation;
    this.colorCorrectExposure = colorCorrect.exposure;
    this.colorCorrectTemperature = colorCorrect.temperature;
    this.colorCorrectTint = colorCorrect.tint;
  }

  /**
   * 配置查色表(LUT)参数
   * @param {Object} lut LUT配置
   * @param {boolean} lut.enable 启用/禁用LUT效果
   * @param {number} [lut.intensity=1.0] LUT混合强度（0.0-1.0）
   * @param {string} [lut.type='neutral'] LUT预设类型（'vivid', 'film', 'bw'等）
   */
  set lut(lut) {
    if (!lut) return;
    this.enableLut = lut.enable;
    if (!lut.enable) return;
    this.lutIntensity = lut.intensity;
    this.lutType = lut.type;
  }

  /**
   * 配置动态流动效果参数
   * @param {Object} flow 流动效果配置
   * @param {boolean} flow.enable 启用/禁用流动效果
   * @param {Color|string} [flow.color=0x47fbe7] 流光颜色（HEX字符串或Color对象）
   * @param {number} [flow.speed=1.0] 流动速度（0.5-5.0）
   * @param {number} [flow.intensity=0.8] 光效强度（0.0-2.0）
   * @param {number[]} [flow.position=[0,0,0]] 光源起始位置（世界坐标）
   * @param {number} [flow.maxRadius=10] 最大照射半径（世界单位）
   */
  set flow(flow) {
    if (!flow) return;
    // if (!this._passes.flowPass) {
    //   this.addFlowEffect(flow);
    //   this.addEffect('flow'); // ✅ 确保正确顺序插入
    // }
    this.enableFlow = flow.enable;
    if (!flow.enable) return;
    this.flowColor = flow.color;
    this.flowSpeed = flow.speed;
    this.flowIntensity = flow.intensity;
    this.flowPosition = flow.position;
    this.flowMaxRadius = flow.maxRadius;
  }

  /**
   * 配置环境光遮蔽(GTAO)参数
   * @param {Object} gtao 环境光遮蔽配置
   * @param {boolean} gtao.enable 启用/禁用GTAO效果
   * @param {number} [gtao.intensity=1.0] 遮蔽强度（0.5-3.0）
   * @param {number} [gtao.radius=0.3] 采样半径（世界单位）
   * @param {number} [gtao.samples=16] 采样数量（8-32，影响质量）
   * @param {boolean} [gtao.screenSpaceRadius=false] 使用屏幕空间半径计算
   */
  set gtao(gtao) {
    if (!gtao) return;
    // if (!this._passes.gtaoPass) this.addGtaoEffect(gtao);
    this.enableGtao = gtao.enable;
    if (!gtao.enable) return;
    this.gtaoIntensity = gtao.intensity;
    this.gtaoRadius = gtao.radius;
    this.gtaoSamples = gtao.samples || 16;
    this.gtaoScreenSpaceRadius = gtao.screenSpaceRadius || false;

    this.gtaoDistanceExponent = gtao.distanceExponent || DefaultAOParameters.distanceExponent;
    this.gtaoThickness = gtao.thickness || DefaultAOParameters.thickness;
    this.gtaoDistanceFallOff = gtao.distanceFallOff || DefaultAOParameters.distanceFallOff;
    this.gtaoScale = gtao.scale || DefaultAOParameters.scale;

    this.gtaoPdLumaPhi = gtao.lumaPhi || DefaultPDParameters.lumaPhi;
    this.gtaoPdDepthPhi = gtao.depthPhi || DefaultPDParameters.depthPhi;
    this.gtaoPdNormalPhi = gtao.normalPhi || DefaultPDParameters.normalPhi;
    this.gtaoPdRadius = gtao.pdRadius || DefaultPDParameters.radius;
    this.gtaoPdRadiusExponent = gtao.radiusExponent || DefaultPDParameters.radiusExponent;
    this.gtaoPdRings = gtao.rings || DefaultPDParameters.rings;
    this.gtaoPdSamples = gtao.pdSamples || DefaultPDParameters.samples;
  }

  set lightShaft(opt) {
    if (!opt) return;
    const pass = this._passes.lightShaftPass;
    const { enable, bloomScale, bloomTint, bloomMaxBrightness } = opt;
    pass.bloomScale = bloomScale;
    // pass.bloomTint = bloomTint;
    pass.bloomMaxBrightness = bloomMaxBrightness;
    if (this._enableLightShaft === enable) return;
    this._enableLightShaft = enable;
    this._passes.lightShaftPass.enabled = enable;
    const lightShaft = 'lightShaft';
    if (!enable) {
      this.removeEffect(lightShaft);
    } else {
      this.addEffect(lightShaft);
    }
  }

  /** 暴露lensflarePass 给 skyManager进行更新 */
  get lensflarePass() {
    return this._passes.lensflarePass;
  }

  set lensflare(opt) {
    if (!opt) return;
    const lensflareName = 'lensflare';
    const pass = this._passes.lensflarePass;
    const { enable, intensity } = opt;
    pass.intensity = intensity;
    if (this._enableLensflare === enable) return;
    this._enableLensflare = enable;
    pass.enabled = enable;
    if (!enable) this.removeEffect(lensflareName);
    else this.addEffect(lensflareName);
  }

  /** 暴露fogPass 给 skyManager进行更新 */
  get fogPass() {
    return this._passes.fogPass;
  }

  set perspective(opt) {
    if (!opt) return;
    const effectName = 'perspective';
    const pass = this._passes.perspectivePass;
    const { enable } = opt;
    if (this._enablePerspective === enable) return;
    this._enablePerspective = enable;
    pass.enabled = enable;
    if (!enable) this.removeEffect(effectName);
    else this.addEffect(effectName);
  }

  /**
   * 配置体积光效(God Ray)参数
   * @param {Object} godRay 体积光配置
   * @param {boolean} godRay.enable 启用/禁用光效
   * @param {number} [godRay.resolutionScale=0.5] 降采样比例（0.2-1.0）
   * @param {number} [godRay.blurriness=2] 光晕模糊等级（1-5）
   * @param {number} [godRay.density=0.96] 光线密度（0.5-1.5）
   * @param {number} [godRay.decay=0.98] 光线衰减速度（0.9-0.999）
   * @param {number} [godRay.weight=0.3] 光线权重（0.1-1.0）
   * @param {number} [godRay.exposure=0.53] 最终曝光补偿（0.1-2.0）
   * @param {number} [godRay.clampMax=1.0] 亮度上限（防止过曝）
   * @param {number} [godRay.samples=32] 光线步进次数（16-64）
   * @param {Color|string} [godRay.color=0xFFEEDD] 光晕颜色
   * @param {number} [godRay.opacity=1.0] 整体不透明度
   * @param {number} [godRay.radius=40] 光源体积半径
   * @param {number[]} [godRay.position=[0,0,0]] 光源位置
   */
  set godRay(godRay) {
    if (!godRay) return;
    this.enableGodRay = godRay.enable;
    if (!godRay.enable) return;
    this.godRayResolutionScale = godRay.resolutionScale;
    this.godRayBlurriness = godRay.blurriness;
    this.godRayDensity = godRay.density;
    this.godRayDecay = godRay.decay;
    this.godRayWeight = godRay.weight;
    this.godRayExposure = godRay.exposure;
    this.godRayClampMax = godRay.clampMax;
    this.godRaySamples = godRay.samples;
    this.godRayColor = godRay.color;
    this.godRayOpacity = godRay.opacity;
    this.godRayRadius = godRay.radius;
    this.godRayPosition = godRay.position;
  }

  /**
   * 配置锐化参数
   * @param {Object} sharpen 锐化配置
   * @param {boolean} sharpen.enable 启用/禁用锐化
   * @param {number} [sharpen.sharpness=0.5] 锐化强度（0.0-1.0）
   */
  set sharpen(sharpen) {
    if (!sharpen) return;

    this.enableSharpen = sharpen.enable;
    if (!sharpen.enable) return;
    this.sharpness = sharpen.sharpness;
  }

  /**
   * 更新后处理效果配置（全量更新）
   * @description 此方法用于批量更新后处理管线配置，支持热更新运行时参数。当首次调用时会初始化效果管线，
   * 后续调用将保持现有管线结构仅更新参数值，避免重建带来的性能损耗。
   *
   * @param {Object} config 全量后处理配置对象
   * @param {boolean} config.enable 是否启用全局后处理
   * @param {PostEffectConfig} config.postEffect 后处理效果配置集
   *
   * @typedef {Object} PostEffectConfig
   * @property {SSRConfig} [ssr] 屏幕空间反射配置
   * @property {DOFConfig} [dof] 景深效果配置
   * @property {EdgeBlurConfig} [edgeBlur] 边缘模糊配置
   * @property {BloomConfig} [bloom] 选择性泛光配置
   * @property {GlobalBloomConfig} [globalBloom] 全局泛光配置
   * @property {ColorCorrectConfig} [colorCorrect] 颜色校正参数
   * @property {LUTConfig} [lut] 查色表配置
   * @property {OutlineConfig} [outline] 物体描边配置
   * @property {FXAAConfig} [fxaa] 快速近似抗锯齿
   * @property {SMAAConfig} [smaa] 增强子像素抗锯齿
   * @property {MSAAConfig} [msaa] 多重采样抗锯齿
   * @property {FlowEffectConfig} [flow] 动态流光效果
   * @property {GTAOConfig} [gtao] 环境光遮蔽配置
   * @property {GodRayConfig} [godRay] 体积光散射效果
   * @property {SharpenConfig} [sharpen] 锐化参数
   *
   * @example
   * // 典型调用示例
   * effectManager.updatePostEffect({
   *   enable: true,
   *   postEffect: {
   *     ssr: { enable: true, maxDistance: 50 },
   *     dof: { enable: true, focalDistance: 0.7 },
   *     bloom: { enable: true, strength: 1.5 }
   *   }
   * });
   *
   * @note 抗锯齿优先级策略：
   * - FXAA与SMAA同时启用时，优先使用SMAA
   * - 当启用FXAA/SMAA时自动禁用MSAA
   * - 全部禁用时使用引擎默认抗锯齿
   *
   * @performance 高频调用建议：
   * 对屏幕空间反射、环境光遮蔽等计算密集型效果，建议在运行时仅更新强度参数，
   * 避免频繁切换enable状态引发管线重构
   */
  updatePostEffect(config) {
    this.enable = config.enable;
    if (!this.composer) {
      this.setConfig({ postEffect: config });
    } else {
      this.ssr = config.ssr;
      this.dof = config.dof;
      this.edgeBlur = config.edgeBlur;
      this.bloom = config.bloom;
      this.globalBloom = config.globalBloom;
      this.lightBloom = config.lightBloom;
      this.colorCorrect = config.colorCorrect;
      this.lut = config.lut;

      // this.enableBloom = config.bloom.enable;
      // this.enableLut = config.lut.enable;
      this.enableOutline = config.outline?.enable ?? this.enableOutline;
      if (config.smaa && config.fxaa && config.msaa) {
        this.enableSmaa = config.smaa.enable;
        this.enableFxaa = config.fxaa.enable;
        // 如果开启fxaa或者smaa 关闭msaa的采样值
        if (!config.fxaa.enable && !config.smaa.enable) this.enableMsaa = config.msaa.enable;
        else if (!config.fxaa.enable || !config.smaa.enable) {
          this.enableMsaa = false;
        }
        this.samples = config.msaa.samples;
      }

      this.flow = config.flow;
      this.gtao = config.gtao;
      this.godRay = config.godRay;
      this.sharpen = config.sharpen;

      // this.enableFlow = config.flow.enable;
      // this.enableGtao = config.gtao.enable;

      // this.enableGodRay = config.godRay.enable;
      // this.enableSharpen = config.sharpen.enable;
      // this.sharpness = config.sharpen.sharpness;

      // 补充从下到上扫光后处理
      this.adjustPassEncodeOutput();
    }
  }

  /**
   * @description 设置最后一个pass渲染到屏幕上
   */
  setRenderToScreen() {
    // eslint-disable-next-line no-restricted-syntax
    for (const e of this.composer.passes) {
      e.renderToScreen = !1;
    }
    this.composer.passes[this.composer.passes.length - 1].renderToScreen = !0;
  }

  // 设置全局共享深度贴图，法线贴图
  setGlobalTexture() {
    const noLinearDepth = this._app.depthNormalRenderer.getNonLinearDepthTexture();
    const normalTexture = this._app.depthNormalRenderer.getNormalTexture();
    this._passes.gtaoPass.setGBuffer(noLinearDepth, normalTexture);
    // todo 兼容一下
    this._passes.ssrPass.ssrEffect.setGBuffer(noLinearDepth, normalTexture);
  }

  findActivePassPosition(e) {
    if (!e) return -1;
    let t = -1;
    for (let i = 0; i < this.composer.passes.length; i++) {
      if (this.composer.passes[i].name === e) {
        t = i;
      }
    }

    return t;
  }

  /**
   * @description
   * @param name
   * @param {number} index
   * @returns
   */
  findPassPosition(name) {
    if (!name) return -1;
    let t = -1;
    for (let i = 0; i < this._passOrder.length; i++)
      if (this._passOrder[i] === name) {
        t = i;
      }
    return t;
  }

  /**
   * @param {string} name
   * @returns
   */
  addEffect(name) {
    // eslint-disable-next-line no-param-reassign
    const list = PostEffectType[name];
    if (list.length > 0) {
      for (let i = 0; i < list.length; i++) {
        const map = list[i];
        const effect = this.getEffect(map);
        if (effect) {
          if (this.findActivePassPosition(effect.name) > -1) return;
          const t = this.findPassPosition(effect.name);
          if (t < 1) return;
          let m = 0;
          for (let e = t - 1; e > 0; e--) {
            // eslint-disable-next-line no-shadow
            const t = this.findActivePassPosition(this._passOrder[e]);
            if (t !== -1) {
              m = t;
              break;
            }
          }
          if (effectGBufferConfig[name]) {
            if (effectGBufferConfig[name].needsDepth) {
              this._app.depthNormalRenderer.requestDepth();
            }
            if (effectGBufferConfig[name].needsNormal) {
              this._app.depthNormalRenderer.requestNormal();
            }
          }
          this.composer.addPass(effect, m + 1);
          this._effectList.push(effect);
        }
      }
      this.setRenderToScreen();
      // eslint-disable-next-line no-unused-expressions
      this.findActivePassPosition('cacheBufferPass') > -1
        ? (this.cachedPasses = this.findActivePassPosition('cacheBufferPass'))
        : (this.cachedPasses = -1);
    }
  }

  /**
   * @description  移除后处理
   * @param {*} name
   */
  removeEffect(name) {
    const list = PostEffectType[name];

    if (list.length > 0) {
      for (let i = 0; i < list.length; i++) {
        const indexName = list[i];
        const index = this._effectList.findIndex(item => item.name === indexName);
        if (index > -1) {
          // eslint-disable-next-line no-param-reassign
          const effect = this._effectList[index];
          this.composer.removePass(effect);
          this._effectList.splice(index, 1);
          this.setRenderToScreen();
          if (effectGBufferConfig[name]) {
            if (effectGBufferConfig[name].needsDepth) {
              this._app.depthNormalRenderer.releaseDepth();
            }
            if (effectGBufferConfig[name].needsNormal) {
              this._app.depthNormalRenderer.releaseNormal();
            }
          }
          // eslint-disable-next-line no-unused-expressions
          this.findActivePassPosition('cacheBufferPass') > -1
            ? (this.cachedPasses = this.findActivePassPosition('cacheBufferPass'))
            : (this.cachedPasses = -1);
        }
      }
    }
  }

  /**
   *
   * @param {renderPassName} name 'renderPass' | 'mrtRenderPasss'
   * @returns
   */
  // switchRenderPass(name) {
  //   const currentPassName = name === 'renderPass' ? 'mrtRenderPass' : 'renderPass';
  //   // const currentIndex = this._effectList.findIndex(item => item.name === currentPassName);
  //   // if (currentIndex === 0) {
  //   // const effect = this._effectList[currentIndex];
  //   this.composer.removePass(this.getEffect(currentPassName));
  //   // this._effectList.splice(currentIndex, 1);
  //   // } else {
  //   // console.warn('renderPass is not first pass');
  //   // }

  //   const effect = this.getEffect(name);
  //   if (effect) {
  //     // if (this.findActivePassPosition(effect.name) > -1) return;
  //     this.composer.addPass(effect, 0);
  //     this._effectList.unshift(effect);
  //   }
  // }

  /**
   * @description 获取后处理
   * @param {string} name
   * @returns
   */
  getEffect(name) {
    const target = this._passes[name];
    if (target) {
      return target;
    }
    return null;
  }

  /**
   * @description  增加所有后处理方法
   */
  addEffects() {
    Object.values(this._passes).forEach(pass => {
      pass.renderOrder = this.findPassPosition(pass.name);
    });

    this._effectList.sort((p1, p2) => p1.renderOrder - p2.renderOrder);

    if (this._effectList.length > 0 && this.enable) {
      for (let i = 0; i < this._effectList.length; i++) {
        const pass = this._effectList[i];
        this.composer.addPass(pass);
        const { name } = pass;

        const configName = getPassType(name);
        if (effectGBufferConfig[configName]) {
          if (effectGBufferConfig[configName].needsDepth) {
            this._app.depthNormalRenderer.requestDepth();
          }
          if (effectGBufferConfig[configName].needsNormal) {
            this._app.depthNormalRenderer.requestNormal();
          }
        }
      }
      this.setRenderToScreen();
      // eslint-disable-next-line no-unused-expressions
      this.findActivePassPosition('cacheBufferPass') > -1
        ? (this.cachedPasses = this.findActivePassPosition('cacheBufferPass'))
        : (this.cachedPasses = -1);
    }
  }

  addPostEffect(enable) {
    if (enable && !this.composer) {
      this.composer = new EffectComposer(this._renderer, {
        multisampling: 0,
        // frameBufferType: FloatType //
        frameBufferType: HalfFloatType // 贴图自发光跟泛光修复
      });

      this._passes.renderPass = new RenderPass(this._scene, this._camera);

      this._passes.renderPass.name = 'renderPass';
      this.composer.addPass(this._passes.renderPass);

      this.enable = enable;

      // const mrtRenderPass = new MRTRenderPass(this._scene, this._camera);
      // this._passes.mrtRenderPass = mrtRenderPass;
      // this._passes.renderPass.name = 'mrtRenderPass';
      // // 设置共享输出贴图
      // this._app.gBufferManager.globalColorTexture = this.composer.inputBuffer.texture;
      // const { mrt } = this._app.gBufferManager;
      // mrtRenderPass.mrt = mrt;
    }
  }

  /**
   * 兼容renderer的tonemapping
   * Constructs a new tone mapping effect.
   * The additional parameters only affect the Reinhard2 operator.
   *
   * @param {object} [options] - The options.
   * @param {BlendFunction} [options.blendFunction=BlendFunction.SRC] - The blend function of this effect.
   * @param {boolean} [options.adaptive=false] - Deprecated. Use mode instead.
   * @param {ToneMappingMode} [options.mode=ToneMappingMode.AGX] - The tone mapping mode.
   * @param {number} [options.resolution=256] - The resolution of the luminance texture. Must be a power of two.
   * @param {number} [options.maxLuminance=4.0] - Deprecated. Same as whitePoint.
   * @param {number} [options.whitePoint=4.0] - The white point.
   * @param {number} [options.middleGrey=0.6] - The middle grey factor.
   * @param {number} [options.minLuminance=0.01] - The minimum luminance. Prevents very high exposure in dark scenes.
   * @param {number} [options.averageLuminance=1.0] - The average luminance. Used for the non-adaptive Reinhard operator.
   * @param {number} [options.adaptationRate=1.0] - The luminance adaptation rate.
   */
  addToneEffect() {
    let toneType = null;
    if (this._renderer.toneMapping === 1) {
      toneType = ToneMappingMode.LINEAR;
    } else if (this._renderer.toneMapping === 4) {
      toneType = ToneMappingMode.ACES_FILMIC;
    }
    const effect = new ToneMappingEffect({
      mode: toneType,
      resolution: 256,
      whitePoint: 16.0,
      middleGrey: 1,
      minLuminance: 0.01,
      averageLuminance: 0.01,
      adaptationRate: 1.0
    });

    this.toneMappingEffect = effect;
    this._passes.tonemappingPass = new EffectPass(this._camera, this.toneMappingEffect);
    this._passes.tonemappingPass.name = 'toneMappingPass';
    this._effectList.push(this._passes.tonemappingPass);
  }

  // addCacheBufferEffect() {
  //   const pass = new CacheBufferPass();
  //   pass.name = 'cacheBufferPass';
  //   this._passes.cacheBufferPass = pass;
  //   this._effectList.push(this._passes.cacheBufferPass);
  // }

  /**
   * 增加lightShaft通道
   * @param {*} opts
   */
  addLightShaftEffect(opts) {
    const pass = new LightShaftPass(this._app, this._scene, this._camera, {
      enable: opts?.enable ?? false,
      bloomScale: opts?.bloomScale ?? 1,
      bloomTint: opts?.bloomTint ?? '#ffffff',
      bloomMaxBrightness: opts?.bloomMaxBrightness ?? 1
    });

    pass.needsSwap = true;
    pass.name = 'lightShaftPass';
    this._passes.lightShaftPass = pass;
    pass.enabled = !!opts?.enable;
  }

  /**
   * 增加lightShaft通道
   * @param {*} opts
   */
  addLensflareEffect() {
    const pass = new LensflarePass(this._app, this._scene, this.camera, {
      intensity: 0,
      enable: false
    });

    // pass.needsSwap = true;
    pass.needsSwap = false;

    pass.name = 'lensflarePass';
    this._passes.lensflarePass = pass;
    pass.enabled = false;
  }

  /**
   * 增加fogPass
   */
  addPerspectiveEffect() {
    const pass = new PerspectivePass(this._app, this._scene, this._camera);

    pass.needsSwap = true;
    pass.name = 'perspectivePass';
    this._passes.perspectivePass = pass;
  }

  /**
   * 增加gadRay通道
   *
   * @param {object} opts
   * @description godRay属性
   */
  addGodRayEffect(opts) {
    if (!opts) {
      return;
    }

    // const mainLight = new PointLight(0xffefd5, 1);
    // mainLight.position.set(...opts.position);
    // mainLight.castShadow = true;
    // mainLight.shadow.bias = 0.0000125;
    // mainLight.shadow.mapSize.width = 2048;
    // mainLight.shadow.mapSize.height = 2048;
    // if(window.innerWidth < 720) {

    //   mainLight.shadow.mapSize.width = 512;
    //   mainLight.shadow.mapSize.height = 512;

    // } else if(window.innerWidth < 1280) {

    //   mainLight.shadow.mapSize.width = 1024;
    //   mainLight.shadow.mapSize.height = 1024;

    // }

    // this._scene.add(mainLight);

    const godRayEffect = new GlobalGodRayEffect(this._scene, this._camera, {
      position: opts.position || [1500, 150, 1500],
      radius: opts.radius || 40,
      samples: opts.samples || 32,
      density: opts.density || 0.96,
      decay: opts.decay || 0.98,
      weight: opts.weight || 0.3,
      exposure: opts.exposure || 0.53,
      clampMax: opts.clampMax || 1.0,
      // 012345
      kernelSize: opts.blurriness || 1,
      opacity: opts.opacity,
      color: opts.color,
      // 是否开启blur
      blur: true,
      resolutionScale: 0.5
    });

    const pass = new EffectPass(this._camera, godRayEffect);
    pass.name = 'godRayPass';
    pass.enabled = opts.enable;
    this._passes.godRayPass = pass;
    this._passes.godRayPass.godRayEffect = godRayEffect;
    if (opts.enable) {
      this._effectList.push(pass);
    }
  }

  addSharpenPass(opts) {
    const effect = new SharpEffect(opts.sharpness);
    effect.enabled = opts.enable;
    const pass = new EffectPass(this._camera, effect);
    this._passes.sharpenPass = pass;
    this._passes.sharpenPass.sharpenEffect = effect;
    pass.name = 'sharpenPass';
    pass.enabled = opts.enable;
    // this._passes.sharpenPass.encodeOutput = !this._passes.gtaoPass?.enabled ?? true;
    // this._passes.sharpenPass.encodeOutput = true;

    this._passes.sharpenPass.sharpenEffect.sharpness = opts.sharpness;
    // this._passes.sharpenPass.encodeOutput = !this._passes.gtaoPass.enabled;
    if (opts.enable) {
      this._effectList.push(pass);
    }
  }

  /**
   * @description 增加泛光通道
   * @param {object} opts
   */
  addBloomEffect(opts) {
    const bloomEffect = new UnRealBloomEffect(this._scene, this._camera, {
      blendFunction: BlendFunction.ADD,
      luminanceThreshold: opts.threshold || 0.01,
      luminanceSmoothing: 0.01,
      mipmapBlur: true,
      resolutionScale: 0.5,
      intensity: opts.strength || 1
    });

    bloomEffect.strength = opts.strength;
    bloomEffect.radius = opts.radius;
    bloomEffect.threshold = opts.threshold;
    bloomEffect.enabled = opts.enable;
    // this.bloomEffect = effect; // 泛光后处理pass
    bloomEffect.selection.layer = 1;
    const pass = new EffectPass(this._camera, bloomEffect);
    pass.bloomEffect = bloomEffect;
    this._passes.bloomPass = pass;
    pass.name = 'bloomPass';
    pass.enabled = opts.enable;
    if (opts.enable) {
      this._effectList.push(pass);
    }
  }

  getBloomBloomPassMaterial() {
    const fragmentShader = this.isAlpha
      ? `uniform sampler2D baseTexture;
        uniform sampler2D bloomTexture;

        varying vec2 vUv;

        void main() {

          vec4 baseColor = texture2D( baseTexture, vUv );
          vec3 bloom = texture2D( bloomTexture, vUv ).rgb;
          //approximate alpha for bloom pixel when baseColor.a is 0 (transparent)
          //you can adjust it to make it more intense or softer
          float bloomAlpha = sqrt((bloom.r + bloom.g + bloom.b) / 3.0);
          //only use bloomAlpha when baseColor.a is 0
          float alpha = mix(bloomAlpha, baseColor.a, sign(baseColor.a));
          gl_FragColor = vec4(baseColor.rgb + bloom, alpha);


          // gl_FragColor = ( texture2D( baseTexture, vUv ) + vec4( 1.0 ) * texture2D( bloomTexture, vUv ) );

        }`
      : `uniform sampler2D baseTexture;
        uniform sampler2D bloomTexture;

        varying vec2 vUv;

        void main() {
          gl_FragColor = ( texture2D( baseTexture, vUv ) + vec4( 1.0 ) * texture2D( bloomTexture, vUv ) );
        }`;

    return new ShaderMaterial({
      uniforms: {
        baseTexture: { value: null },
        bloomTexture: { value: this.bloomComposer.inputBuffer.texture }
      },
      vertexShader: `varying vec2 vUv;
        void main() {

          vUv = uv;

          gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

        }`,
      depthWrite: false,
      fragmentShader,
      defines: {}
    });
  }

  enableBloomAlpha(isAlpha) {
    if (!this.enableBloom) return;
    if (!!this.isAlpha === isAlpha) return;
    this.isAlpha = isAlpha;
    // this._passes.baseBloomPass.enableBloomAlpha(isAlpha);
    const { bloomPass } = this._passes;
    bloomPass.fullScreenMaterial = this.getBloomBloomPassMaterial();
  }

  addSelectBloomEffect(opts) {
    const pass = new UnrealBloomPass(this._scene, this._camera, {
      resolution: new Vector2(this.domElement.clientWidth, this.domElement.clientHeight),
      strength: opts.strength,
      radius: opts.radius,
      threshold: opts.threshold
    });
    const renderPass = new RenderPass(this._scene, this._camera);
    this._passes.baseBloomPass = pass;
    this._passes.baseBloomPass.enabled = opts.enable;
    // this.bloomComposer = new EffectComposer(this._renderer);
    this.bloomComposer = new EffectComposer(this._renderer, { multisampling: 8 });
    this.bloomComposer.autoRenderToScreen = false;
    this.bloomComposer.addPass(renderPass);
    this.bloomComposer.addPass(this._passes.baseBloomPass);
    this.bloomComposer.renderToScreen = false;
    this.isAlpha = this._renderer.getClearAlpha() === 0.0;
    // this.isAlpha = false;
    const bloomPass = new ShaderPass(this.getBloomBloomPassMaterial(), 'baseTexture');
    bloomPass.needsSwap = true;
    bloomPass.name = 'bloomPass';
    this._passes.bloomPass = bloomPass;
    this._passes.bloomPass.enabled = opts.enable;
    if (opts.enable) {
      this._effectList.push(this._passes.bloomPass);
    }
  }

  /**
   * @description 增加全局泛光
   * @param {*} opts
   */
  addGlobalBloom(opts) {
    const effect = new GlobalBloomEffect(this._scene, this._camera, {
      blendFunction: BlendFunction.ADD,
      luminanceThreshold: opts.threshold || 0.01,
      luminanceSmoothing: 0.01,
      resolutionScale: 0.5,
      intensity: opts.strength || 1,
      mipmapBlur: true
    });
    effect.strength = opts.strength;
    effect.radius = opts.radius;
    effect.enabled = opts.enable;
    effect.luminanceEnable = opts.luminanceEnable;
    effect.threshold = opts.threshold;
    effect.smoothing = opts.smoothing;
    effect.opacity = opts.opacity;

    // this.globalBloomEffect = effect;
    const pass = new EffectPass(this._camera, effect);
    pass.globalBloomEffect = effect;
    this._passes.globalBloomPass = pass;
    pass.name = 'globalBloomPass';
    pass.enabled = opts.enable;
    if (opts.enable) {
      this._effectList.push(pass);
    }
  }

  addLightBloom(opts) {
    const pass = new LightBloomPass(
      this._app,
      this._scene,
      this._camera,
      this.domElement.clientWidth,
      this.domElement.clientHeight,
      opts
    );
    pass.name = 'lightBloomPass';
    this._passes.lightBloomPass = pass;
    pass.intensity = opts.intensity;
    pass.enabled = opts.enable;
    if (opts.enable) {
      this._effectList.push(pass);
    }
  }

  /**
   * @description 增加smaa抗锯齿
   * @param {object} opts
   */
  addSmaaEffect(opts) {
    const effect = new SMAAEffect({
      blendFunction: BlendFunction.NORMAL,
      preset: SMAAPreset.MEDIUM,
      // edgeDetectionMode: EdgeDetectionMode.COLOR,
      // predicationMode: PredicationMode.DEPTH
      edgeDetectionMode: EdgeDetectionMode.ULTRA,
      predicationMode: PredicationMode.COLOR
    });
    const pass = new EffectPass(this._camera, effect);
    // pass.encodeOutput = true;
    pass.name = 'smaaPass';
    pass.enabled = opts.enable;
    this._passes.smaaPass = pass;
    // tofix 验证后删除注释
    // this._passes.smaaPass.encodeOutput = !this._passes.gtaoPass?.enabled ?? true;
    this._passes.smaaPass.smaaEffect = effect;
    this._passes.smaaPass.smaaEffect.enabled = opts.enable;
    if (opts.enable) {
      this._effectList.push(pass);
    }
  }

  addMsaaEffect(opts) {
    this.enableMsaa = opts.enable;
    this.composer.multisampling = opts.enable ? opts.samples || 4 : 0;
    this._samples = opts.samples;
  }

  addFxaaEffect(opts) {
    const effect = new FXAAEffect({ blendFunction: BlendFunction.NORMAL });
    effect.samples = 16;
    effect.minEdgeThreshold = 0.03;
    effect.maxEdgeThreshold = 0.3;
    effect.subpixelQuality = 1;
    effect.enabled = opts.enable;
    effect.name = 'fxaa';
    this.fxaaEffect = effect;

    // this.fxaaEffect.blendMode.opacity.value= 0;
    const pass = new EffectPass(this._camera, this.fxaaEffect);
    pass.encodeOutput = true;
    pass.name = 'fxaaPass';
    pass.enabled = opts.enable;
    this._passes.fxaaPass = pass;
    // tofix 验证后删除注释
    // this._passes.fxaaPass.encodeOutput = !this._passes.gtaoPass?.enabled ?? true;
    if (opts.enable) {
      this._effectList.push(pass);
    }
  }

  addLutEffect(opts) {
    const lutManager = new LUTEffect(opts, this._renderer);
    lutManager.loadingManager.onLoad = () => {
      this.LUTEffect = lutManager.effect;
      this._lutManager = lutManager;
      const pass = new EffectPass(this._camera, this.LUTEffect);
      this._passes.lutPass = pass;
      pass.encodeOutput = true;
      pass.renderOrder = this.findPassPosition('lutPass');
      this._passes.lutPass.name = 'lutPass';
      this._passes.lutPass.enabled = opts.enable;
      // this._passes.lutPass.encodeOutput = !this._passes.gtaoPass?.enabled ?? true;
      this.lutIntensity = opts.intensity;
      if (opts.enable) {
        this.addEffect('lut');
      }
    };
  }

  /**
   * @param opts
   * @description
   */
  addOutlineEffect(opts) {
    const multisampling = Math.min(4, this._renderer.capabilities.maxSamples);
    const effect = new OutlineEffect(this._scene, this._camera, {
      blendFunction: BlendFunction.SCREEN,
      patternScale: 40,
      visibleEdgeColor: opts.visColor || 0xffffff,
      hiddenEdgeColor: opts.hidColor || 0x22090a,
      edgeStrength: opts.strength || 32,
      resolutionScale: 0.5,
      blur: false,
      xRay: true,
      multisampling
    });
    effect.enabled = opts.enable;
    // this.outlineEffect = effect;
    const pass = new EffectPass(this._camera, effect);
    pass.encodeOutput = true;
    pass.name = 'outlinePass';
    pass.enabled = opts.enable;
    pass.outlineEffect = effect;
    this._passes.outlinePass = pass;
    // this._passes.outlinePass.encodeOutput = !this._passes.gtaoPass?.enabled ?? true;
    if (opts.enable) {
      this._effectList.push(pass);
    }
  }

  // addSsaoEffect(opts) {
  //   // const normalPass = new NormalPass(this._scene, this._camera);
  //   this.depthDownsamplingPass = new DepthDownsamplingPass({
  //     normalBuffer: this._passes.normalSsrPass.texture,
  //     resolutionScale: 1
  //   });
  //   this.depthDownsamplingPass.name = 'depthPass';
  //   this._passes.depthPass = this.depthDownsamplingPass; // ssao专属
  //   const normalDepthBuffer = this._renderer.capabilities.isWebGL2
  //     ? this.depthDownsamplingPass.texture
  //     : null;
  //   const ssaoEffect = new SSAOEffect(this._camera, this._passes.normalSsrPass.texture, {
  //     blendFunction: BlendFunction.MULTIPLY,
  //     distanceScaling: true,
  //     depthAwareUpsampling: true,
  //     normalDepthBuffer,
  //     samples: 16,
  //     rings: 2,
  //     distanceThreshold: 0.02, // Render up to a distance of ~20 world units
  //     distanceFalloff: 0.0025, // with an additional ~2.5 units of falloff.
  //     rangeThreshold: 0.0003, // Occlusion proximity of ~0.3 world units
  //     rangeFalloff: 0.0001, // with ~0.1 units of falloff.
  //     luminanceInfluence: 0.7,
  //     minRadiusScale: 0.33,
  //     radius: opts.radius || 0.1,
  //     intensity: opts.intensity || 5,
  //     bias: 0.096,
  //     fade: 0.01,
  //     color: null,
  //     resolutionScale: 1
  //   });
  //   const textureEffect = new TextureEffect({
  //     blendFunction: BlendFunction.SKIP,
  //     texture: this.depthDownsamplingPass.texture
  //   });
  //   this.ssaoEffect = ssaoEffect;
  //   const pass = new EffectPass(this._camera, ssaoEffect, textureEffect);
  //   pass.name = 'ssaoPass';
  //   pass.enabled = opts.enable;
  //   this._passes.ssaoPass = pass;
  //   if (opts.enable) {
  //     if (this._renderer.capabilities.isWebGL2) {
  //       this._effectList.push(this.depthDownsamplingPass);
  //     } else {
  //       console.log('WebGL 2 not supported, falling back to naive depth downsampling');
  //     }
  //     this._effectList.push(pass);
  //   }
  // }

  addBlurEffect(opts) {
    const savePass = new SavePass();
    savePass.name = 'savePass';
    const pass = new KawaseBlurPass({
      height: 480
    });
    pass.name = 'blurPass';
    this.textureEffect = new TextureEffect({
      texture: savePass.renderTarget.texture
    });
    this.textureEffect.blendMode.opacity.value = opts.opacity || 0.0;
    const texturePass = new EffectPass(this._camera, this.textureEffect);
    texturePass.name = 'blurTexturePass';
    this._passes.blurPass = pass;
    this._passes.savePass = savePass;
    this._passes.texturePass = texturePass;

    this._passes.blurPass.setScale(Number(opts.scale || 0.01));
    this._passes.blurPass.resolution.height = opts.resolution || 1024;

    if (opts.enable) {
      this._effectList.push(pass);
      this._effectList.push(savePass);
      this._effectList.push(texturePass);
    }
  }

  /**
   * @description 景深
   * @param {object} opts - 景深参数
   * @param {number} opts.quality - 虚化强度
   * @param {number} opts.focalDistance - 景深范围
   */
  addDofEffect(opts) {
    const depthOfFieldEffect = new DepthOfFieldEffect(this._camera, {
      blendFunction: BlendFunction.NORMAL,
      focusDistance: 0,
      focalLength: 0.048,
      bokehScale: 5 * opts.quality || 2,
      height: 720
    });
    depthOfFieldEffect.blurPass.kernelSize = 5;
    const cocTextureEffect = new TextureEffect({
      blendFunction: BlendFunction.SKIP,
      texture: depthOfFieldEffect.renderTargetCoC.texture
    });
    const depthEffect = new DepthEffect({
      blendFunction: BlendFunction.SKIP
    });
    const pass = new EffectPass(
      this._camera,
      depthOfFieldEffect,
      // vignetteEffect,
      depthEffect,
      cocTextureEffect
    );
    pass.name = 'dofPass';
    pass.depthOfFieldEffect = depthOfFieldEffect;
    pass.cocTextureEffect = cocTextureEffect;
    pass.depthEffect = depthEffect;

    pass.enabled = opts.enable;
    this._passes.dofPass = pass;
    pass.encodeOutput = true;
    // this._passes.dofPass.encodeOutput = !this._passes.gtaoPass?.enabled ?? true;
    this.dofFocalDistance = opts.focalDistance;

    this.dofQuality = opts.quality;
    // 异步更新dof值，等待相机参数更新
    setTimeout(() => {
      this.dofFocalDistance = opts.focalDistance;
    });
    if (opts.enable) {
      this._effectList.push(pass);
    }
  }

  /**
   * @description 更正颜色校正
   * @param {object} opts - 颜色校正参数
   * @param {number} opts.exposure - 曝光
   * @param {number} opts.brightness - 亮度
   * @param {number} opts.contrast - 对比度
   * @param {number} opts.saturation - 饱和度
   * @param {number} opts.temperature - 色温
   * @param {number} opts.tint - 色偏
   * @param {number} opts.hue - 色相
   */
  addColorCorrectEffect(opts) {
    const effect = new ColorCorrectEffect(opts);
    // this.colorCorrectEffect = effect;
    const pass = new EffectPass(this._camera, effect);
    pass.encodeOutput = true;
    pass.colorCorrectEffect = effect;
    pass.enabled = opts.enable;
    pass.name = 'colorCorrectPass';
    this._passes.colorCorrectPass = pass;
    // this._passes.colorCorrectPass.encodeOutput = !this._passes.gtaoPass?.enabled ?? true;;
    if (opts.enable) {
      this._effectList.push(pass);
    }
  }

  addSsrDepthPass() {
    const pass = new DepthPass(this._scene, this._camera);
    pass.name = 'depthSSRPass';
    this._passes.depthSSRPass = pass;
  }

  addNormalPass(enable) {
    const pass = new NormalPass(this._scene, this._camera);
    pass.name = 'normalSsrPass';
    this._passes.normalSsrPass = pass;
    if (enable) {
      this._effectList.push(this._passes.normalSsrPass);
    }
  }

  addSsrEffect(opts) {
    const effect = new SSREffect(this._camera, {
      // depthBuffer: this._passes.depthSSRPass.texture,
      // normalBuffer: this._passes.normalSsrPass.texture,
      width: this.domElement.clientWidth,
      height: this.domElement.clientHeight,
      scene: this._objectManager.modelLayer,
      opacity: 1,
      selects: [...this._objectManager.modelLayer.children],
      enable: true
    });
    // this.ssrEffect = effect;
    const pass = new EffectPass(this._camera, effect);
    pass.name = 'ssrPass';
    pass.enabled = opts.enable;
    this._passes.ssrPass = pass;
    this._passes.ssrPass.ssrEffect = effect;
    this.ssrOpacity = opts.opacity;
    this.ssrThickness = opts.thickness;
    this.ssrMaxDistance = opts.maxDistance;
    if (opts.enable) {
      // this._effectList.push(this._passes.depthSSRPass);
      // this._effectList.push(this._passes.normalSsrPass);
      this._effectList.push(this._passes.ssrPass);
    }
  }

  /**
   * @description 后处理扫光
   * @param {*} opts
   */
  addFlowEffect(opts) {
    if (opts === undefined) {
      opts = {
        enable: false,
        intensity: 0.5,
        color: 0x47fbe7,
        position: [0, 0, 0],
        maxRadius: 10,
        speed: 0.5
      };
    }
    // const lightColor = opts.color ? BaseUtils.hexToRgb(opts.color) : BaseUtils.hexToRgb('0x47fbe7');
    const lightColor = opts.color ? new Color(opts.color) : new Color('0x47fbe7');
    const pass = new FlowPass(this._renderer, this._scene, this._camera, {
      intensity: opts.intensity,
      speed: opts.speed || 1,
      color: new Vector4(lightColor.r, lightColor.g, lightColor.b, 1.0),
      enabled: false, // ⚠️ 传入 false，避免构造阶段误操作
      position: opts.position,
      maxRadius: opts.maxRadius || 10
    });

    pass.name = 'flowPass';
    this._passes.flowPass = pass;

    pass.enabled = opts.enable; // ✅ 主动触发 set enabled

    if (opts.enable) {
      this._effectList.push(this._passes.flowPass);
    }
  }

  /**
   * @description 全局投影后处理
   * @param {*} opts
   */
  addGtaoEffect(opts) {
    // const param = { intensity: 1, radius: 0.25, ...opts };
    const pass = new GTAOPass(
      this._scene,
      this._camera,
      this.domElement.clientWidth,
      this.domElement.clientHeight
    );
    pass.name = 'gtaoPass';
    pass.enabled = opts.enable;
    this._passes.gtaoPass = pass;
    this.gtaoIntensity = opts.intensity;
    this.gtaoRadius = opts.radius;

    // const outpass = new OutputPass();
    // outpass.name = 'outputPass';
    // this._passes.outputPass = outpass;
    if (opts.enable) {
      this._effectList.push(this._passes.gtaoPass);
      // this._effectList.push(this._passes.outputPass);
      // this._app.gBufferManager.outputNormal = true;
      // this.enableNormalOutput = true;
    }
  }

  addOutputEffect() {
    this._effectList.push(this._passes.outputPass);
  }

  addSweepLightFromTopB(opts) {
    if (opts === undefined) {
      opts = {
        enable: false,
        color: 0x47fbe7,
        width: 3,
        speed: 100
      };
    }
    const lightColor = opts.color ? new Color(opts.color) : new Color('0x47fbe7');
    const pass = new SweepLightTopBPass(this._renderer, this._scene, this._camera, {
      speed: opts.speed || 100,
      color: new Vector4(lightColor.r, lightColor.g, lightColor.b, 1.0),
      enabled: opts.enable,
      width: opts.width || 10
    });
    pass.name = 'sweepLightFromTopBPass';
    this._passes.sweepLightFromTopBPass = pass;
    if (opts.enable) {
      this._effectList.push(this._passes.sweepLightFromTopBPass);
    }
  }

  set enable(value) {
    this._enable = value;
  }

  get enable() {
    return this._enable;
  }

  /**
   * @description 泛光开启
   * @param {boolean} unrealBloomEnabled - 是否开启
   */
  set enableBloom(enable) {
    if (this._enableBloom === enable) return;
    this._enableBloom = enable;
    // this._passes.bloomPass.bloomEffect.enabled = enable;
    // this._passes.bloomPass.bloomEffect.blendMode.opacity.value = enable ? 1 : 0; // 非常重要！！
    // this._passes.bloomPass.enabled = enable;
    // if (!enable) {
    //   this.removeEffect('bloom');
    // } else {
    //   this.addEffect('bloom');
    // }   // if (!enable) {
    //   this.removeEffect('bloom');
    // } else {
    //   this.addEffect('bloom');
    // }
    this._passes.baseBloomPass.enabled = enable;
    this._passes.bloomPass.enabled = enable;
    if (!enable) {
      this.removeEffect('bloom');
    } else {
      this.addEffect('bloom');
    }
  }

  get enableBloom() {
    return this._passes.baseBloomPass?.enabled || false;
  }

  /**
   * 设置泛光效果散射半径
   * @param {number} value - 散射范围 (0.1-2.0，默认0.5)
   * @description 值越大光晕扩散范围越广
   * @example effectManager.bloomRadius = 0.7 // 中等散射范围
   */
  set bloomRadius(value) {
    // this._passes.bloomPass.bloomEffect.radius = value;
    this._passes.baseBloomPass.radius = value;
  }

  get bloomRadius() {
    // return this._passes.bloomPass.bloomEffect.radius;
    return this._passes.bloomPass.radius;
  }

  /**
   * 设置泛光亮度触发阈值
   * @param {number} value - 亮度阈值 (0.0-1.0，默认0.8)
   * @description 高于此值的区域会产生泛光效果
   * @note 设置为0时禁用亮度筛选
   */
  set bloomThreshold(value) {
    // if (value > 0) {
    //   this._passes.bloomPass.bloomEffect.luminancePass.enabled = true;
    // } else {
    //   this._passes.bloomPass.bloomEffect.luminancePass.enabled = false;
    // }
    // this._passes.bloomPass.bloomEffect.threshold = value;
    this._passes.baseBloomPass.threshold = value;
  }

  get bloomThreshold() {
    // return this._passes.bloomPass.bloomEffect.threshold;
    return this._passes.baseBloomPass.threshold;
  }

  /**
   * 调整泛光强度倍增系数
   * @param {number} value - 强度值 (0.0-5.0，默认1.0)
   * @warning 超过3.0可能导致严重过曝
   * @performance 高强度值会增加光晕计算开销
   */
  set bloomStrength(value) {
    this._passes.baseBloomPass.strength = value;
  }

  get bloomStrength() {
    return this._passes.baseBloomPass.strength;
  }

  /**
   * @description 泛光开启
   * @param {boolean} unrealBloomEnabled - 是否开启
   */
  set enableGlobalBloom(enable) {
    if (this._enableGlobalBloom === enable) return;
    this._enableGlobalBloom = enable;
    this._passes.globalBloomPass.globalBloomEffect.enabled = enable;
    this._passes.globalBloomPass.globalBloomEffect.blendMode.opacity.value = enable ? 1 : 0; // 非常重要！！
    this._passes.globalBloomPass.enabled = enable;
    if (!enable) {
      this.removeEffect('globalBloom');
    } else {
      this.addEffect('globalBloom');
    }
  }

  get enableGlobalBloom() {
    return this._passes.globalBloomPass.enabled;
  }

  /**
   * 设置全局泛光散射半径
   * @param {number} value - 散射范围 (0.1-2.0，默认0.7)
   * @description 值越大光晕扩散范围越广
   */
  set globalbloomRadius(value) {
    this._passes.globalBloomPass.globalBloomEffect.radius = value;
  }

  get globalbloomRadius() {
    return this._passes.globalBloomPass.globalBloomEffect.radius;
  }

  /**
   * 控制亮度阈值过滤开关
   * @param {boolean} value - 是否启用亮度筛选
   * @description 启用后只有高于阈值的区域会产生泛光
   */
  set globalbloomLuminanceEnable(value) {
    this._passes.globalBloomPass.globalBloomEffect.luminanceEnable = value;
  }

  get globalbloomLuminanceEnable() {
    return this._passes.globalBloomPass.globalBloomEffect.luminanceEnable;
  }

  /**
   * 设置泛光亮度阈值
   * @param {number} value - 触发泛光的最小亮度 (0.0-1.0)
   * @example 0.6表示60%亮度以上的区域发光
   */
  set globalbloomThreshold(value) {
    this._passes.globalBloomPass.globalBloomEffect.threshold = value;
  }

  get globalbloomSmoothing() {
    return this._passes.globalBloomPass.globalBloomEffect.smoothing;
  }

  /**
   * 调整亮度过渡平滑度
   * @param {number} value - 平滑系数 (0.0-1.0)
   * @description 值越高亮度过渡越自然
   */
  set globalbloomSmoothing(value) {
    this._passes.globalBloomPass.globalBloomEffect.smoothing = value;
  }

  get globalbloomThreshold() {
    return this._passes.globalBloomPass.globalBloomEffect.threshold;
  }

  /**
   * 设置泛光不透明度
   * @param {number} value - 叠加透明度 (0.0-1.0)
   * @animation 支持动态修改实现淡入效果
   */
  set globalbloomOpacity(value) {
    this._passes.globalBloomPass.globalBloomEffect.opacity = value;
  }

  get globalbloomOpacity() {
    return this._passes.globalBloomPass.globalBloomEffect.opacity;
  }

  /**
   * 调整泛光强度倍增
   * @param {number} value - 强度系数 (0.0-5.0)
   * @warning 超过3.0可能导致过曝
   */
  set globalbloomStrength(value) {
    this._passes.globalBloomPass.globalBloomEffect.strength = value;
  }

  get globalbloomStrength() {
    return this._passes.globalBloomPass.globalBloomEffect.strength;
  }

  set enableLightBloom(val) {
    if (this._enableLightBloom === val) return;
    this._enableLightBloom = val;
    this._passes.lightBloomPass.enabled = val;
    if (!val) {
      this.removeEffect('lightBloom');
    } else {
      this.addEffect('lightBloom');
    }
  }

  get enableLightBloom() {
    return this._enableLightBloom;
  }

  set ligthBloomInstensity(val) {
    this._passes.lightBloomPass.intensity = val;
  }

  get ligthBloomInstensity() {
    return this._passes.lightBloomPass.intensity;
  }

  /**
   * 控制FXAA快速抗锯齿开关
   * @param {boolean} enable - 启用/禁用快速近似抗锯齿
   * @performance 低消耗但可能使文字变模糊
   * @conflict 与SMAA/MSAA互斥
   */
  set enableFxaa(enable) {
    if (this._enableFxaa === enable) return;
    this._enableFxaa = enable;
    this._passes.fxaaPass.enabled = enable;
    if (!enable) {
      this.removeEffect('fxaa');
    } else {
      this.addEffect('fxaa');
    }
  }

  get enableFxaa() {
    return this._passes.fxaaPass.enabled || false;
  }

  /**
   * 控制多重采样抗锯齿(MSAA)
   * @param {boolean} enable - 启用/禁用硬件级抗锯齿
   * @description 需要WebGL 2.0支持
   * @performance 显存消耗随采样数线性增加
   * @default 启用时默认4x采样
   */
  set enableMsaa(enable) {
    if (this._enableMsaa === enable) return;
    this._enableMsaa = enable;
    if (this.samples === 0 && enable) this.samples = 4;
    this.composer.multisampling = enable ? this.samples : 0;
  }

  get enableMsaa() {
    return this._enableMsaa;
  }

  /**
   * @description
   */
  set samples(value) {
    if (value > this.maxSamples) value = this.maxSamples;
    this.composer.multisampling = this._enableMsaa ? value : 0; // 如果msaa为false,采样值应为0
    this._samples = value;
  }

  get samples() {
    return this.composer.multisampling;
  }

  /**
   * 控制SMAA抗锯齿开关
   * @param {boolean} enable - 启用/禁用增强型子像素抗锯齿
   * @description 启用时会自动插入SMAA效果到渲染管线
   * @performance 消耗约2-3ms渲染时间（4K分辨率）
   */
  set enableSmaa(enable) {
    if (this._enableSmaa === enable) return;
    this._enableSmaa = enable;
    this._passes.smaaPass.enabled = enable;
    if (!enable) {
      this.removeEffect('smaa');
    } else {
      this.addEffect('smaa');
    }
  }

  get enableSmaa() {
    return this._passes.smaaPass.enabled || false;
  }

  /**
   * 设置颜色查找表类型
   * @param {string} value - LUT预设类型
   * @example 'vivid'=鲜艳风格, 'film'=电影质感, 'bw'=黑白
   */
  set lutType(value) {
    this._lutType = value;
    if (this._lutManager) this._lutManager.type = value;
  }

  get lutType() {
    return this._lutManager.type;
  }

  /**
   * 设置LUT混合强度
   * @param {number} value - 强度系数 (0.0-1.0)
   * @description 0=原色，1=完全应用LUT效果
   */
  set lutIntensity(value) {
    this._lutIntensity = value;
    if (this._lutManager) this._lutManager.intensity = value;
  }

  get lutIntensity() {
    return this._lutManager.intensity;
  }

  /**
   * 控制颜色查找表开关
   * @param {boolean} enable - 启用/禁用颜色分级效果
   * @requires 需要预先加载LUT纹理资源
   */
  set enableLut(enable) {
    if (this._enableLut === enable) return;
    this._enableLut = enable;
    if (this._passes.lutPass && this._lutManager) {
      this._passes.lutPass.enabled = enable;
      if (!enable) {
        this.removeEffect('lut');
      } else {
        this.addEffect('lut');
      }
    }
  }

  get enableLut() {
    return this._passes.lutPass?.enabled;
  }

  /**
   * 控制物体轮廓描边开关
   * @param {boolean} enable - 启用/禁用轮廓高亮
   * @description 基于法线/深度边缘检测实现
   * @performance 复杂场景可能增加5-8%绘制调用
   */
  set enableOutline(enable) {
    if (this._enableOutline === enable) return;
    this._enableOutline = enable;
    this._passes.outlinePass.enabled = enable;
    if (!enable) {
      this.removeEffect('outline');
    } else {
      this.addEffect('outline');
    }
  }

  get enableOutline() {
    return this._passes.outlinePass.enabled;
  }

  /**
   * @description 外轮廓高亮某个对象
   * @param {Mesh} object
   */
  highLightObject(object, isClear = true) {
    const selectObj = object.isProxy ? object.node : object;
    if (!this._passes.outlinePass && this._passes.outlinePass.effect[0]) return;
    if (!this.enableOutline) {
      this.enableOutline = true;
      this.adjustPassEncodeOutput();
    }
    if (isClear) this._passes.outlinePass.outlineEffect.selection.clear();
    if (selectObj instanceof Object3D) {
      selectObj.traverse(obj => {
        if (obj instanceof Mesh) {
          this._passes.outlinePass.outlineEffect.selection.add(obj);
        }
      });
    }
  }

  /**
   * @description 取消外轮廓高亮
   * @param {Mesh} deselectObj - 取消高亮的物体(可选参数，不传则清空所有高亮)
   */
  cancelHighLightObject(deselectObj) {
    if (!this._passes.outlinePass && this._passes.outlinePass.effect[0]) return;
    if (!deselectObj) {
      this._passes.outlinePass.outlineEffect.selection.clear();
    } else {
      const cancelObj = deselectObj.isProxy ? deselectObj.node : deselectObj;
      if (cancelObj instanceof Object3D) {
        cancelObj.traverse(obj => {
          if (obj instanceof Mesh) {
            this._passes.outlinePass.outlineEffect.selection.delete(obj);
          }
        });
      }
    }
  }

  setOutlineStyle(style) {
    this.outlineStrength = style.outlineIntensity;
    this.outlineColor = style.outlineColor;
  }

  // set enableNormalOutput(value) {
  //   if (this._enableNormalOutput === value) return;
  //   this._enableNormalOutput = value;
  //   // setTimeout(() => {
  //   this._app.gBufferManager.outputNormal = value;
  //   // this.switchRenderPass(value ? 'mrtRenderPass' : 'renderPass');
  //   // });
  // }

  // get enableNormalOutput() {
  //   return this._enableNormalOutput;
  // }

  // 描边强度
  set outlineStrength(value) {
    this._outlineStrength = value;
    this._passes.outlinePass.outlineEffect.edgeStrength = value;
  }

  get outlineStrength() {
    return this._passes.outlinePass.outlineEffect.edgeStrength;
  }

  // 描边颜色
  set outlineColor(value) {
    this._outlineColor = value;
    this._passes.outlinePass.outlineEffect.visibleEdgeColor.set(value);
    this._passes.outlinePass.outlineEffect.hiddenEdgeColor.set(value);
  }

  get outlineColor() {
    return this._passes.outlinePass.outlineEffect.visibleEdgeColor;
  }

  /**
   * @description 设置是否开启gtao
   * @param {boolean} value
   */
  set enableGtao(enable) {
    if (this._enableGtao === enable) return;
    this._enableGtao = enable;
    this._passes.gtaoPass.enabled = enable;
    if (!enable) {
      this.removeEffect('gtao');
      // this._passes.fxaaPass.encodeOutput = true;
      // this._passes.smaaPass.encodeOutput = true;
      // this._passes.dofPass.encodeOutput = true;
      // this._passes.colorCorrectPass.encodeOutput = true;
      // this._passes.lutPass.encodeOutput = true;
      // this._passes.sharpenPass.encodeOutput = true;
      // this._passes.outlinePass.encodeOutput = true;
    } else {
      this.addEffect('gtao');
      // this._passes.fxaaPass.encodeOutput = false;
      // this._passes.smaaPass.encodeOutput = false;
      // this._passes.dofPass.encodeOutput = false;
      // this._passes.colorCorrectPass.encodeOutput = false;
      // this._passes.lutPass.encodeOutput = false;
      // this._passes.sharpenPass.encodeOutput = false;
      // this._passes.outlinePass.encodeOutput = false;
    }
    // if (this.enableLut || this.enableColorCorrect) this._passes.gtaoPass.encodeOutput = false;
    // else this._passes.gtaoPass.encodeOutput = true;
  }

  get enableGtao() {
    return this._passes.gtaoPass.enabled;
  }

  /**
   * @description 设置gtao半径
   * @param {boolean} value
   */
  set gtaoRadius(value) {
    this._gtaoRadius = value;
    this._passes.gtaoPass.updateGtaoMaterial({ radius: value });
  }

  get gtaoRadius() {
    return this._gtaoRadius;
  }

  /**
   * @description 设置gtao采样数
   * @param {number} value
   */
  set gtaoSamples(value) {
    this._gtaoSamples = value;
    this._passes.gtaoPass.updateGtaoMaterial({ samples: value });
  }

  get gtaoSamples() {
    return this._gtaoSamples;
  }

  /**
   * @description 是否开启gtao屏幕空间配置
   * @param {boolean} value
   */
  set gtaoScreenSpaceRadius(value) {
    this._gtaoScreenSpaceRadius = value;
    this._passes.gtaoPass.updateGtaoMaterial({ screenSpaceRadius: value });
  }

  get gtaoScreenSpaceRadius() {
    return this._gtaoRadius;
  }

  /**
   * @description 设置gtao强度
   * @param {number} value
   */
  set gtaoIntensity(value) {
    this._gtaoIntensity = value;
    this._passes.gtaoPass.blendIntensity = value;
  }

  get gtaoIntensity() {
    return this._gtaoIntensity;
  }

  /**
   * @description 设置gtao衰减指数
   * @param {number} value
   */
  set gtaoDistanceExponent(value) {
    this._gtaoDistanceExponent = value;
    this._passes.gtaoPass.updateGtaoMaterial({ distanceExponent: value });
  }

  get gtaoDistanceExponent() {
    return this._gtaoDistanceExponent;
  }

  /**
   * @description 设置gtao厚度补偿
   * @param {number} value
   */
  set gtaoThickness(value) {
    this._gtaoThickness = value;
    this._passes.gtaoPass.updateGtaoMaterial({ thickness: value });
  }

  get gtaoThickness() {
    return this._gtaoThickness;
  }

  /**
   * @description 设置gtao距离衰减
   * @param {number} value
   */
  set gtaoDistanceFallOff(value) {
    this._gtaoDistanceFallOff = value;
    this._passes.gtaoPass.updateGtaoMaterial({ distanceFallOff: value });
  }

  get gtaoDistanceFallOff() {
    return this._gtaoDistanceFallOff;
  }

  /**
   * @description 设置gtao强度缩放
   * @param {number} value
   */
  set gtaoScale(value) {
    this._gtaoScale = value;
    this._passes.gtaoPass.updateGtaoMaterial({ scale: value });
  }

  get gtaoScale() {
    return this._gtaoScale;
  }

  /**
   * @description 设置gtao亮度差异,越小越保留明暗边缘，越大越模糊
   * @param {number} value
   */
  set gtaoPdLumaPhi(value) {
    this._gtaoPdLumaPhi = value;
    this._passes.gtaoPass.updatePdMaterial({ lumaPhi: value });
  }

  get gtaoPdLumaPhi() {
    return this._gtaoPdLumaPhi;
  }

  /**
   * @description 设置gtao景深差异,越小越保留明暗边缘，越大越模糊
   * @param {number} value
   */
  set gtaoPdDepthPhi(value) {
    this._gtaoPddepthPhi = value;
    this._passes.gtaoPass.updatePdMaterial({ depthPhi: value });
  }

  get gtaoPdDepthPhi() {
    return this._gtaoPddepthPhi;
  }

  /**
   * @description 设置gtao法线角度差异，影响对表面边缘的保留程度
   * @param {number} value
   */
  set gtaoPdNormalPhi(value) {
    this._gtaoPdNormalPhi = value;
    this._passes.gtaoPass.updatePdMaterial({ normalPhi: value });
  }

  get gtaoPdNormalPhi() {
    return this._gtaoPdNormalPhi;
  }

  /**
   * @description 设置gtao每次模糊采样范围
   * @param {number} value
   */
  set gtaoPdRadius(value) {
    this._gtaoPdRadius = value;
    this._passes.gtaoPass.updatePdMaterial({ radius: value });
  }

  get gtaoPdRadius() {
    return this._gtaoPdRadius;
  }

  /**
   * @description 设置gtao半径衰减系数
   * @param {number} value
   */
  set gtaoPdRadiusExponent(value) {
    this._gtaoPdRadiusExponent = value;
    this._passes.gtaoPass.updatePdMaterial({ radiusExponent: value });
  }

  get gtaoPdRadiusExponent() {
    return this._gtaoPdRadiusExponent;
  }

  /**
   * @description 设置gtao模糊环数
   * @param {number} value
   */
  set gtaoPdRings(value) {
    this._gtaoPdRings = value;
    this._passes.gtaoPass.updatePdMaterial({ rings: value });
  }

  get gtaoPdRings() {
    return this._gtaoPdRings;
  }

  /**
   * @description 设置gtao采样点数
   * @param {number} value
   */
  set gtaoPdSamples(value) {
    this._gtaoPdSamples = value;
    this._passes.gtaoPass.updatePdMaterial({ samples: value });
  }

  get gtaoPdSamples() {
    return this._gtaoPdSamples;
  }

  /**
   * 控制模糊效果全局开关
   * @param {boolean} enable - 启用/禁用模糊效果
   * @description 修改状态时会自动更新渲染管线
   */
  set enableBlur(enable) {
    if (this._enableBlur === enable) return;
    this._enableBlur = enable;
    this._passes.blurPass.enabled = enable;
    if (!enable) {
      this.removeEffect('blur');
    } else {
      this.addEffect('blur');
    }
  }

  get enableBlur() {
    return this._enableBlur;
  }

  /**
   * 设置模糊效果叠加透明度
   * @param {number} value - 范围0.0（全透明）到1.0（完全不透明）
   */
  set blurOpacity(value) {
    this._blurOpacity = value;
    this.textureEffect.blendMode.opacity.value = value;
  }

  get blurOpacity() {
    return this.textureEffect.blendMode.opacity.value;
  }

  /**
   * 配置模糊缓冲分辨率
   * @param {number} value - 垂直分辨率像素值（默认512）
   */
  set blurResolution(value) {
    this._blurResolution = value;
    this._passes.blurPass.resolution.height = value;
  }

  get blurResolution() {
    return this._passes.blurPass.resolution.height;
  }

  /**
   * 调整模糊扩散强度
   * @param {number} value - 有效范围1.0（轻微）到5.0（强烈）
   */
  set blurScale(value) {
    this._blurScale = value;
    this._passes.blurPass.setScale(Number(value));
  }

  get blurScale() {
    return this._passes.blurPass.scale;
  }

  /**
   * 控制景深效果开关
   * @param {boolean} enable - 启用/禁用景深效果
   * @description 修改后自动更新混合模式
   */
  set enableDof(enable) {
    if (this._enableDof === enable) return;
    this._enableDof = enable;
    this._passes.dofPass.enabled = enable;
    this._passes.dofPass.depthOfFieldEffect.blendMode.setBlendFunction(
      enable ? BlendFunction.NORMAL : BlendFunction.SKIP
    );
    if (!enable) {
      this.removeEffect('dof');
    } else {
      this.addEffect('dof');
    }
  }

  get enableDof() {
    return this._passes.dofPass.enabled;
  }

  /**
   * @description 景深距离
   */
  get dofFocalDistance() {
    return this._passes.dofPass.depthOfFieldEffect.cocMaterial.uniforms.focalLength.value;
  }

  /**
   * @description 景深范围
   * @param {number} value - 范围
   */
  set dofFocalDistance(value) {
    this._dofFocalDistance = value;
    this._passes.dofPass.depthOfFieldEffect.cocMaterial.uniforms.focalLength.value =
      // eslint-disable-next-line no-restricted-properties
      Math.pow(Math.E, 10 * value) / (this._camera.far - this._camera.near);
  }

  /**
   * @description 虚化强度
   *  @param {number} value - 虚化强度
   */
  set dofQuality(value) {
    this._dofQuality = value || 0.5;
    this._passes.dofPass.depthOfFieldEffect.bokehScale = 5 * value;
  }

  get dofQuality() {
    return this._passes.dofPass.depthOfFieldEffect.bokehScale / 5;
  }

  // /**
  //  * @description 目前暂时没用上  景深距离
  //  */
  // set dofDistance(value) {
  //   this._passes.dofPass.depthOfFieldEffect.circleOfConfusionMaterial.uniforms.focusDistance.value = value;
  // }

  // get dofDistance() {
  //   return this._passes.dofPass.depthOfFieldEffect.circleOfConfusionMaterial.uniforms.focusDistance.value;
  // }

  /**
   * @description 是否开启颜色校正
   * @param {boolean} value
   */
  set enableColorCorrect(enable) {
    if (this._enableColorCorrect === enable) return;
    this._enableColorCorrect = enable;
    this._passes.colorCorrectPass.enabled = enable;
    if (!enable) {
      this.removeEffect('colorCorrect');
    } else {
      this.addEffect('colorCorrect');
    }
  }

  get enableColorCorrect() {
    return this._passes.colorCorrectPass.enabled;
  }

  /**
   * 设置颜色校正曝光值
   * @param {number} value 曝光补偿值（0.0-4.0，1.0为原始曝光）
   * @example
   * // 设置+1档曝光补偿
   * EffectManager.colorCorrectExposure = 2.0;
   */
  set colorCorrectExposure(value) {
    this._passes.colorCorrectPass.colorCorrectEffect.exposure = value;
  }

  get colorCorrectExposure() {
    return this._passes.colorCorrectPass.colorCorrectEffect.exposure;
  }

  /**
   * 设置亮度调整
   * @param {number} value 亮度偏移值（-1.0到1.0，0为原始亮度）
   * @description 正值为提亮，负值为压暗
   */
  set colorCorrectBrightness(value) {
    this._passes.colorCorrectPass.colorCorrectEffect.brightness = value;
  }

  get colorCorrectBrightness() {
    return this._passes.colorCorrectPass.colorCorrectEffect.brightness;
  }

  /**
   * 设置对比度强度
   * @param {number} value 对比度比例（0.5-2.0，1.0为原始对比）
   * @description >1增强对比，<1减弱对比
   */
  set colorCorrectContrast(value) {
    this._passes.colorCorrectPass.colorCorrectEffect.contrast = value;
  }

  get colorCorrectContrast() {
    return this._passes.colorCorrectPass.colorCorrectEffect.contrast;
  }

  /**
   * 设置饱和度强度
   * @param {number} value 饱和度比例（0.0-2.0，1.0为原始饱和度）
   * @description 0为黑白，1为正常，>1过饱和
   */
  set colorCorrectSaturation(value) {
    this._passes.colorCorrectPass.colorCorrectEffect.saturation = value;
  }

  get colorCorrectSaturation() {
    return this._passes.colorCorrectPass.colorCorrectEffect.saturation;
  }

  /**
   * 设置色温调节
   * @param {number} value 色温值（开尔文温度，2000-15000）
   * @description 低值偏暖黄，高值偏冷蓝
   */
  set colorCorrectTemperature(value) {
    this._passes.colorCorrectPass.colorCorrectEffect.temperature = value;
  }

  get colorCorrectTemperature() {
    return this._passes.colorCorrectPass.colorCorrectEffect.temperature;
  }

  /**
   * 设置色调偏移
   * @param {number} value 色调偏移值（-1.0到1.0）
   * @description 正值为洋红偏移，负值为绿色偏移
   */
  set colorCorrectTint(value) {
    this._passes.colorCorrectPass.colorCorrectEffect.tint = value;
  }

  get colorCorrectTint() {
    return this._passes.colorCorrectPass.colorCorrectEffect.tint;
  }

  /**
   * 设置色相旋转
   * @param {number} value 色相角度（0-360度）
   * @description 按色相环整体偏移颜色
   */
  set colorCorrectHue(value) {
    this._passes.colorCorrectPass.colorCorrectEffect.hue = value;
  }

  get colorCorrectHue() {
    return this._passes.colorCorrectPass.colorCorrectEffect.hue;
  }

  /**
   * 设置锐化强度
   * @param {number} value 锐化强度（0.0-2.0）
   * @description 0为不锐化，1为默认强度，>1可能产生过冲伪影
   */
  set sharpness(value) {
    this._passes.sharpenPass.sharpenEffect.sharpness = value;
  }

  get sharpness() {
    return this._passes.sharpenPass.sharpenEffect.sharpness;
  }

  /**
   * @description 是否开启锐化
   * @param {boolean} value
   */
  set enableSharpen(enable) {
    if (this._enableSharpen === enable) return;
    this._enableSharpen = enable;
    this._passes.sharpenPass.enabled = enable;
    if (!enable) {
      this.removeEffect('sharpen');
      if (this.enableDof) {
        // 手动更新
        this.removeEffect('dof');
        this.addEffect('dof');
      }
    } else {
      this.addEffect('sharpen');
    }
  }

  get enableSharpen() {
    return this._passes.sharpenPass.enabled;
  }

  /**
   * @description 设置屏幕空间反射是否开启
   * @param {boolean} value
   */
  set enableSsr(enable) {
    if (this._enableSsr === enable) return;
    this._enableSsr = enable;
    if (!enable) this._passes.ssrPass.ssrEffect?.recoverMaterial();
    this._passes.ssrPass.enabled = enable;
    // eslint-disable-next-line no-unused-expressions
    this._passes.ssrPass.enabled ? this.addEffect('normal') : this.removeEffect('normal');
    if (!enable) {
      this.removeEffect('ssr');
    } else {
      this.addEffect('ssr');
    }
  }

  get enableSsr() {
    return this._passes.ssrPass.enabled;
  }

  /**
   * @description 设置屏幕空间反射透明度
   * @param {number} value
   */
  set ssrOpacity(value) {
    this._passes.ssrPass.ssrEffect.opacity = value;
  }

  get ssrOpacity() {
    return this._passes.ssrPass.ssrEffect.opacity;
  }

  /**
   * @description 设置屏幕空间反射厚度
   * @param {number} value
   */
  set ssrThickness(value) {
    this._passes.ssrPass.ssrEffect.thickness = value;
  }

  get ssrThickness() {
    return this._passes.ssrPass.ssrEffect.thickness;
  }

  /**
   * @description 设置屏幕空间反射强度
   * @param {number} value
   */
  set ssrIntensity(value) {
    this._passes.ssrPass.ssrEffect.intensity = value;
  }

  get ssrIntensity() {
    return this._passes.ssrPass.ssrEffect.intensity;
  }

  /**
   * @description 设置屏幕空间反射的最大距离
   */
  set ssrMaxDistance(value) {
    this._passes.ssrPass.ssrEffect.maxDistance = value;
  }

  get ssrMaxDistance() {
    return this._passes.ssrPass.ssrEffect.maxDistance;
  }

  /**
   * @description 设置扫光对象数组
   * @param  {Array}
   */
  set flowSelectObject(value) {
    if (Array.isArray(value)) {
      this._passes.flowPass.selectedObjects = value;
    }
  }

  get flowSelectObject() {
    return this._passes.flowPass.selectedObjects;
  }

  /**
   * @description 设置是否开启扫光
   * @param  {boolean}
   */
  set enableFlow(enable) {
    if (this._enableFlow === enable) return;
    this._enableFlow = enable;
    this._passes.flowPass.enabled = enable;
    if (!enable) {
      this.removeEffect('flow');
    } else {
      this.addEffect('flow');
    }
  }

  get enableFlow() {
    return this._passes.flowPass.enabled;
  }

  /**
   * @description 设置扫光速度
   * @param {number} value
   */
  set flowSpeed(value) {
    this._passes.flowPass.speed = value;
  }

  get flowSpeed() {
    return this._passes.flowPass.speed;
  }

  /**
   * @description 设置扫光颜色
   * @param {string} value
   */
  set flowColor(value) {
    this._flowColor = value;
    if (BaseUtils.isColorString(value)) {
      const color = new Color(value);
      // eslint-disable-next-line prefer-destructuring
      this._passes.flowPass.lightColor.x = color.r;
      // eslint-disable-next-line prefer-destructuring
      this._passes.flowPass.lightColor.y = color.g;
      // eslint-disable-next-line prefer-destructuring
      this._passes.flowPass.lightColor.z = color.b;
    }
  }

  get flowColor() {
    return this._flowColor;
  }

  /**
   * @description 设置扫光出生点
   * @param {string} value
   */
  set flowPosition(value) {
    this._flowPosition = value || [0, 0, 0];
    this._passes.flowPass.lightOrigin = value;
  }

  /**
   * @description 获取扫光出生点
   */
  get flowPosition() {
    return this._flowPosition;
  }

  /**
   * @description 设置扫光强度
   * @param {number} value
   */
  set flowIntensity(value) {
    this._passes.flowPass.lightIntensity = value;
  }

  /**
   * @description 获取扫光强度
   */
  get flowIntensity() {
    return this._passes.flowPass.lightIntensity;
  }

  /**
   * @description 设置扫光最大半径
   * @param {number} value
   */
  set flowMaxRadius(value) {
    this._passes.flowPass.maxRadius = value;
  }

  /**
   * @description 获取扫光最大半径
   */
  get flowMaxRadius() {
    return this._passes.flowPass.maxRadius;
  }

  /**
   * @description 设置扫光对象数组
   * @param  {Array}
   */
  set sweepSelectObject(value) {
    if (Array.isArray(value)) {
      this._passes.flowPass.selectedObjects = value;
    }
  }

  /**
   * @description 设置是否开启上下扫光
   * @param  {boolean}
   */
  set enableSweepTop(enable) {
    if (this._enableSweepTop === enable) return;
    this._enableSweepTop = enable;
    this._passes.sweepLightFromTopBPass.enabled = enable;
    if (!enable) {
      this.removeEffect('sweepTop');
    } else {
      this.addEffect('sweepTop');
    }
  }

  get enableSweepTop() {
    return this._passes.sweepLightFromTopBPass.enabled;
  }

  /**
   * @description 设置上下扫光速度
   * @param {number} value
   */
  set sweepTopSpeed(value) {
    this._passes.sweepLightFromTopBPass.speed = value;
  }

  get sweepTopSpeed() {
    return this._passes.sweepLightFromTopBPass.speed;
  }

  /**
   * @description 设置上下扫光颜色
   * @param {string} value
   */
  set sweepTopColor(value) {
    this._flowColor = value;
    if (BaseUtils.isColorString(value)) {
      const color = new Color(value);
      // eslint-disable-next-line prefer-destructuring
      this._passes.sweepLightFromTopBPass.lightColor.x = color.r;
      // eslint-disable-next-line prefer-destructuring
      this._passes.sweepLightFromTopBPass.lightColor.y = color.g;
      // eslint-disable-next-line prefer-destructuring
      this._passes.sweepLightFromTopBPass.lightColor.z = color.b;
    }
  }

  get sweepTopColor() {
    return this._sweepTopColor;
  }

  /**
   * @description 设置上下扫光宽度
   * @param {number} value
   */
  set flowTopBWidth(value) {
    this._passes.sweepLightFromTopBPass.flowWidth = value;
  }

  get flowTopBMaxRadius() {
    return this._passes.sweepLightFromTopBPass.flowWidth;
  }

  /**
   * @description 设置耶稣光
   * @param {boolean} enable
   */
  set enableGodRay(enable) {
    if (this._enableGodRay === enable) return;
    this._enableGodRay = enable;
    this._passes.godRayPass.enabled = enable;
    if (!enable) {
      this.removeEffect('godRay');
    } else {
      this.addEffect('godRay');
    }
  }

  get enableGodRay() {
    return this._passes.godRayPass.enabled;
  }

  /**
   * 设置体积光渲染分辨率缩放比例
   * @param {number} val - 分辨率比例 (0.1-1.0)
   * @example effectManager.godRayResolutionScale = 0.7 // 使用70%分辨率渲染
   * @performance 降低分辨率可提升性能但会增加锯齿
   */
  set godRayResolutionScale(val) {
    this._passes.godRayPass.godRayEffect.resolutionScale = val;
  }

  get godRayResolutionScale() {
    return this._passes.godRayPass.godRayEffect.resolutionScale;
  }

  /**
   * 设置体积光线密度系数
   * @param {number} value - 光线密度 (0.5-2.0)
   * @note 高密度需要配合更多samples值
   */
  set godRayDensity(value) {
    this._passes.godRayPass.godRayEffect.density = value;
  }

  get godRayDensity() {
    return this._passes.godRayPass.godRayEffect.density;
  }

  /**
   * 设置光线能量衰减速率
   * @param {number} value - 衰减系数 (0.9-0.999)
   * @description 0.99表示光线传播距离增加10倍
   */
  set godRayDecay(value) {
    this._passes.godRayPass.godRayEffect.decay = value;
  }

  get godRayDecay() {
    return this._passes.godRayPass.godRayEffect.decay;
  }

  /**
   * 设置光晕模糊迭代次数
   * @param {number} value - 模糊等级 (1-5)
   * @performance 每增加1级消耗增加15%
   */
  set godRayBlurriness(value) {
    this._passes.godRayPass.godRayEffect.blurriness = value;
  }

  get godRayBlurriness() {
    return this._passes.godRayPass.godRayEffect.blurriness;
  }

  /**
   * 设置单条光线能量权重
   * @param {number} value - 权重系数 (0.1-1.0)
   * @relation 与density参数共同影响最终亮度
   */
  set godRayWeight(value) {
    this._passes.godRayPass.godRayEffect.weight = value;
  }

  get godRayWeight() {
    return this._passes.godRayPass.godRayEffect.weight;
  }

  /**
   * 设置体积光HDR曝光补偿
   * @param {number} value - 曝光值 (0.1-4.0)
   * @example effectManager.godRayExposure = 1.2 // +20%曝光
   */
  set godRayExposure(value) {
    this._passes.godRayPass.godRayEffect.exposure = value;
  }

  get godRayExposure() {
    return this._passes.godRayPass.godRayEffect.exposure;
  }

  /**
   * 设置光线最大亮度限制
   * @param {number} value - 亮度上限 (0.5-3.0)
   * @description 防止高亮区域过曝
   */
  set godRayClampMax(value) {
    this._passes.godRayPass.godRayEffect.clampMax = value;
  }

  get godRayClampMax() {
    return this._passes.godRayPass.godRayEffect.clampMax;
  }

  /**
   * 设置光线步进采样次数
   * @param {number} value - 采样数 (16-64)
   * @quality 16=低质量，32=平衡，64=电影级
   */
  set godRaySamples(value) {
    this._passes.godRayPass.godRayEffect.samples = value;
  }

  get godRaySamples() {
    return this._passes.godRayPass.godRayEffect.samples;
  }

  /**
   * 设置体积光染色
   * @param {THREE.Color|string|number} value - 颜色值
   * @example
   * effectManager.godRayColor = '#FFA500' // 橙色光线
   * effectManager.godRayColor = 0x00FF00 // 绿色光线
   */
  set godRayColor(value) {
    this._passes.godRayPass.godRayEffect.color = value;
  }

  get godRayColor() {
    return this._passes.godRayPass.godRayEffect.color;
  }

  /**
   * 设置体积光整体透明度
   * @param {number} value - 不透明度 (0.0-1.0)
   * @animation 支持动态修改实现淡入淡出
   */
  set godRayOpacity(value) {
    this._passes.godRayPass.godRayEffect.opacity = value;
  }

  get godRayOpacity() {
    return this._passes.godRayPass.godRayEffect.opacity;
  }

  /**
   * 设置光源体积半径
   * @param {number} value - 半径值（世界单位）
   * @description 影响光线散射范围
   */
  set godRayRadius(value) {
    this._passes.godRayPass.godRayEffect.radius = value;
  }

  get godRayRadius() {
    return this._passes.godRayPass.godRayEffect.radius;
  }

  /**
   * 设置光源世界坐标
   * @param {number[]} value - 三维坐标数组[x,y,z]
   * @example effectManager.godRayPosition = [100, 50, 200]
   */
  set godRayPosition(value) {
    this._passes.godRayPass.godRayEffect.sunPosition = value;
  }

  get godRayPosition() {
    return this._passes.godRayPass.godRayEffect.sunPosition;
  }

  // 补充后处理的销毁方法
  dispose() {
    this._passes = [];
    this.composer?.dispose();
    this._effectList = []; // effect数组
    this._passes = {};

    if (this._lutManager && this._lutManager._assets) {
      this._lutManager._assets.forEach(el => {
        el.dispose();
        if (el?.image?.data) el.image.data = null;
      });
      this._lutManager._assets.clear();
    }
  }

  /**
   * @description 设置后处理效果尺寸
   * @param {number} width - 宽度
   * @param {number} height - 高度
   */
  setSize(width, height) {
    if (!this.composer) return;

    // 获取设备像素比，计算实际渲染尺寸
    const pixelRatio = this._renderer.getPixelRatio();
    const actualWidth = Math.floor(width * pixelRatio);
    const actualHeight = Math.floor(height * pixelRatio);

    // 设置主composer尺寸
    this.composer.setSize(width, height);
    // 设置bloom composer尺寸
    if (this.bloomComposer) {
      this.bloomComposer.setSize(width, height);
    }
    // 设置各个pass的尺寸，使用实际渲染尺寸
    if (this._passes.gtaoPass && this._passes.gtaoPass.setSize) {
      this._passes.gtaoPass.setSize(actualWidth, actualHeight);
    }

    if (this._passes.flowPass && this._passes.flowPass.setSize) {
      this._passes.flowPass.setSize(actualWidth, actualHeight);
    }

    if (this._passes.sweepLightFromTopBPass && this._passes.sweepLightFromTopBPass.setSize) {
      this._passes.sweepLightFromTopBPass.setSize(actualWidth, actualHeight);
    }

    if (this._passes.baseBloomPass && this._passes.baseBloomPass.setSize) {
      this._passes.baseBloomPass.setSize(actualWidth, actualHeight);
    }

    // 设置模糊pass的分辨率
    if (this._passes.blurPass && this._passes.blurPass.resolution) {
      this._passes.blurPass.resolution.width = actualWidth;
      this._passes.blurPass.resolution.height = actualHeight;
    }

    // 设置保存pass的尺寸
    if (this._passes.savePass && this._passes.savePass.setSize) {
      this._passes.savePass.setSize(actualWidth, actualHeight);
    }

    // 设置各个postprocessing effect的尺寸
    // ToneMappingEffect
    if (this.toneMappingEffect && this.toneMappingEffect.setSize) {
      this.toneMappingEffect.setSize(actualWidth, actualHeight);
    }

    // SMAAEffect
    if (
      this._passes.smaaPass &&
      this._passes.smaaPass.smaaEffect &&
      this._passes.smaaPass.smaaEffect.setSize
    ) {
      this._passes.smaaPass.smaaEffect.setSize(actualWidth, actualHeight);
    }

    // FXAAEffect
    if (this.fxaaEffect && this.fxaaEffect.setSize) {
      this.fxaaEffect.setSize(actualWidth, actualHeight);
    }

    // OutlineEffect
    if (
      this._passes.outlinePass &&
      this._passes.outlinePass.outlineEffect &&
      this._passes.outlinePass.outlineEffect.setSize
    ) {
      this._passes.outlinePass.outlineEffect.setSize(actualWidth, actualHeight);
    }

    // DepthOfFieldEffect
    if (
      this._passes.dofPass &&
      this._passes.dofPass.depthOfFieldEffect &&
      this._passes.dofPass.depthOfFieldEffect.setSize
    ) {
      this._passes.dofPass.depthOfFieldEffect.setSize(actualWidth, actualHeight);
    }

    // TextureEffect (cocTextureEffect)
    if (
      this._passes.dofPass &&
      this._passes.dofPass.cocTextureEffect &&
      this._passes.dofPass.cocTextureEffect.setSize
    ) {
      this._passes.dofPass.cocTextureEffect.setSize(actualWidth, actualHeight);
    }

    // TextureEffect (blur textureEffect)
    if (this.textureEffect && this.textureEffect.setSize) {
      this.textureEffect.setSize(actualWidth, actualHeight);
    }

    // 自定义effect的setSize调用
    // GlobalBloomEffect
    if (
      this._passes.globalBloomPass &&
      this._passes.globalBloomPass.globalBloomEffect &&
      this._passes.globalBloomPass.globalBloomEffect.setSize
    ) {
      this._passes.globalBloomPass.globalBloomEffect.setSize(actualWidth, actualHeight);
    }

    // GodRayEffect
    if (
      this._passes.godRayPass &&
      this._passes.godRayPass.godRayEffect &&
      this._passes.godRayPass.godRayEffect.setSize
    ) {
      this._passes.godRayPass.godRayEffect.setSize(actualWidth, actualHeight);
    }

    // SSREffect
    if (
      this._passes.ssrPass &&
      this._passes.ssrPass.ssrEffect &&
      this._passes.ssrPass.ssrEffect.setSize
    ) {
      this._passes.ssrPass.ssrEffect.setSize(actualWidth, actualHeight);
    }

    // ColorCorrectEffect
    if (
      this._passes.colorCorrectPass &&
      this._passes.colorCorrectPass.colorCorrectEffect &&
      this._passes.colorCorrectPass.colorCorrectEffect.setSize
    ) {
      this._passes.colorCorrectPass.colorCorrectEffect.setSize(actualWidth, actualHeight);
    }

    // LUTEffect
    if (this.LUTEffect && this.LUTEffect.setSize) {
      this.LUTEffect.setSize(actualWidth, actualHeight);
    }
  }
}

export default EffectManager;
