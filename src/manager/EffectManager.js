import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass';
import {
  //   Color,
  PlaneGeometry,
  Vector2,
  LoadingManager,
  WebGLRenderTarget,
  ShaderMaterial,
  //   Vector3,
  HalfFloatType,
  LinearFilter,
  MathUtils
} from 'three';
import { ShaderPass } from 'three/examples/jsm/postprocessing/ShaderPass';
import { OutlinePass } from 'three/examples/jsm/postprocessing/OutlinePass';
import { SSRPass } from 'three/examples/jsm/postprocessing/SSRPass';
import { ReflectorForSSRPass } from 'three/examples/jsm/objects/ReflectorForSSRPass';
import { FXAAShader } from 'three/examples/jsm/shaders/FXAAShader';
import { SSAOPass } from 'three/examples/jsm/postprocessing/SSAOPass';
// import { FocusShader } from 'three/examples/jsm/shaders/FocusShader';
import { SMAAPass } from 'three/examples/jsm/postprocessing/SMAAPass';
import { BokehPass } from 'three/examples/jsm/postprocessing/BokehPass';
import { LUTPass } from 'three/examples/jsm/postprocessing/LUTPass';
import { LUTCubeLoader } from 'three/examples/jsm/loaders/LUTCubeLoader';
import { createBloomPass, createUnrealBloomPass } from '../effect/unrealBloom';
import { BaseUtils } from '../utils';
import postprocessingParams from '../config';
import EdgeBlurPass from '../effect/edgeBlurPass';
import GammaCorrectionShader from '../effect/GammaCorrectionShader';
import ColorCorrectionShader2 from '../effect/ColorCorrectionShader2';

class EffectManager {
  constructor(sceneObj) {
    this._sceneObj = sceneObj;
    this.domElement = sceneObj.domElement;
    this._effectList = [];
    this._config = BaseUtils.merge({}, postprocessingParams);
    this._scene = sceneObj.scene;
    this._renderer = sceneObj.renderer;
    this._camera = sceneObj.camera;
    this.enable = false;
  }

  /**
   * @param {string} name
   * @param {*} effect
   * @param {number} order
   * @returns
   */
  addEffect(name, effect, order = 0) {
    if (this.getEffect(name)) {
      console.warn('');
      return;
    }
    // eslint-disable-next-line no-param-reassign
    effect.name = name;
    this._effectList.push({ name, effect, order });
  }

  /**
   * @description  移除后处理
   * @param {*} name
   */
  removeEffect(name) {
    const index = this._effectList.findIndex(item => item.name === name);
    if (index > -1) {
      this._effectList.splice(index, 1);
    }
  }

  getEffect(name) {
    const target = this._effectList.find(item => item.name === name);
    if (target) {
      return target.effect;
    }
    return null;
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
    this.updateGlobalUnrealBloomPassProps(_config.postEffect.globalBloom);
    this.enableSsaoEffect(_config.postEffect.ssao);
    this.enableEdgeBlurEffect(_config.postEffect.edgeBlur);
    this.enableDofEffect(_config.postEffect.dof);
    this.enableMsaa(_config.postEffect.msaa);
    this.enablefxaaEffect(_config.postEffect.fxaa);
    this.enableLUTEffect(_config.postEffect.lut);
    this.enableDistortEffect(_config.postEffect.distort);
    this.enableOutlineEffect(_config.postEffect.outline);
    this.enableColorCorrect(_config.postEffect.colorCorrect);
  }

  addPostEffect(enable) {
    if (enable && !this.composer) {
      this.enable = enable;
      this.composer = new EffectComposer(this._renderer);
      this.renderPass = new RenderPass(this._scene, this._camera);
      this.composer.addPass(this.renderPass);
    }
  }

  addBloomEffect(opts) {
    if (this.composer && opts.enable && !this.bloomEffect) {
      const { bloomComposer, bloomPass, shaderPass } = createBloomPass(this._sceneObj, opts);
      bloomComposer.addPass(this.renderPass);
      this.composer.addPass(shaderPass);
      bloomComposer.addPass(bloomPass);
      this.bloomEffect = bloomPass;
      this.bloomComposer = bloomComposer;
      this.outputBloomEffect = shaderPass;
      this.addEffect('bloom', this.bloomEffect, 0); // 做全局索引表
    }
    if (this.bloomEffect) {
      this.bloomEffect.enabled = opts.enable;
      this.outputBloomEffect.enabled = opts.enable; // 同时关闭输出泛光通道
    }
  }

  addGlobalBloom(opts) {
    if (opts.enable && !this.globalBloomEffect && this.composer) {
      const bloomPass = createUnrealBloomPass(this.domElement);
      this.composer.addPass(bloomPass);
      bloomPass.basic.color.set(0xffffff);
      this.globalBloomEffect = bloomPass;
      this.addEffect('globalBloomEffect', this.globalBloomEffect, 1); // 做全局索引表
    }

    if (this.globalBloomEffect) {
      this.globalBloomEffect.enabled = !!opts.enable;
    }
  }

  /**
   * @description 更新全局泛光
   * @param {boolean} unrealBloomEnabled -是否开启泛光
   * @param {number} radius - 泛光半径
   * @param {number} strength - 泛光强度
   * @param options
   * @param {number} globalBloomThreshold - 泛光线性衰减程度
   */
  updateGlobalUnrealBloomPassProps(options) {
    if (this.globalBloomEffect && this.globalBloomEffect.enabled) {
      this.globalBloomEffect.threshold = options.threshold || 0;
      this.globalBloomEffect.strength = options.strength || 0;
      this.globalBloomEffect.radius = options.radius || 0;
    }
  }

  /**
   * @description 是否开启泛光
   * @param {boolean} unrealBloomEnabled - 是否开启
   */
  set bloomEnabled(enable) {
    if (this.bloomEffect) {
      this.bloomEffect.enabled = enable;
      this.outputBloomEffect.enabled = enable; // 同时关闭输出泛光通道
    }
  }

  get bloomEnabled() {
    return this.bloomEffect.enable;
  }

  /**
   * @description 设置泛光半径
   * @param {number} bloomRadius - 泛光半径
   */
  set bloomRadius(radius) {
    if (this.bloomEffect) {
      this.bloomEffect.radius = radius;
    }
  }

  get bloomRadius() {
    return this.bloomEffect.radius;
  }

  /**
   * @description 设置泛光线性衰减程度
   * @param {number} bloomThreshold - 泛光线性衰减程度
   */
  set bloomThreshold(threshold) {
    if (this.bloomEffect) {
      this.bloomEffect.threshold = threshold;
    }
  }

  get bloomThreshold() {
    return this.bloomEffect.threshold;
  }

  /**
   * @description 设置泛光强度
   * @param {number} bloomStrength - 泛光强度
   */
  set bloomStrength(strength) {
    if (this.bloomEffect) {
      this.bloomEffect.strength = strength;
    }
  }

  get bloomStrengh() {
    return this.bloomEffect.strength;
  }

  /**
   *
   * @param {*} opts
   */
  enableSsaoEffect(opts) {
    if (opts.enable && !this.ssaoEffect && this.composer) {
      const ssaoPass = new SSAOPass(
        this._scene,
        this._camera,
        this.domElement.clientWidth,
        this.domElement.clientHeight
      );
      ssaoPass.kernelRadius = opts.radius;
      ssaoPass.maxDistance = opts.distance;
      ssaoPass.minDistance = opts.minDistance;
      this.composer.addPass(ssaoPass);
      this.ssaoEffect = ssaoPass;
      this.ssaoEffect.beautyRenderTarget.dispose();
      const size = this._renderer.getDrawingBufferSize(new Vector2());
      this.ssaoEffect.beautyRenderTarget = new WebGLRenderTarget(size.width, size.height, {
        samples: this.samples
      });
      this.addEffect('ssaoEffect', this.ssaoEffect, 10); // 做全局索引表
    }
    if (this.ssaoEffect) {
      this.ssaoEffect.enabled = opts.enable;
    }
  }

  /**
   * @Description 设置全局阴影是否开启
   * @param {boolean} ssaoEnabled - 全局阴影是否开启
   */
  set SSAOEnabled(enable) {
    if (this.ssaoEffect) {
      this.ssaoEffect.enabled = enable;
    }
  }

  get SSAOEnabled() {
    return this.ssaoEffect.enabled;
  }

  /**
   * @Description 设置全局投影半径
   * @param {number} ssaoRadius - 全局阴影半径
   */
  set SSAORadius(radius) {
    if (this.ssaoEffect) {
      this.ssaoEffect.kernelRadius = radius;
    }
  }

  get SSAORadius() {
    return this.ssaoEffect.kernelRadius;
  }

  /**
   * @Description 设置全局投影最大距离
   * @param {number} ssaoMaxDistance - 全局投影最大距离
   */
  set SsaoMaxDistance(maxDistance) {
    if (this.ssaoEffect) {
      this.ssaoEffect.maxDistance = maxDistance;
    }
  }

  get SsaoMaxDistance() {
    return this.ssaoEffect.maxDistance;
  }

  /**
   * @Description 设置全局投影最小距离
   * @param {number} minDistance - 全局投影最小距离
   */
  set SsaoMinDistance(minDistance) {
    if (this.ssaoEffect) {
      this.ssaoEffect.minDistance = minDistance;
    }
  }

  get SsaoMinDistance() {
    return this.ssaoEffect.minDistance;
  }

  /**
   * @description 是否开启msaa抗锯齿
   * @param msaaEnabled - 是否开启
   * @param opts
   * @param samples - 重采样次数
   */
  enableMsaa(opts) {
    if (this.composer) {
      const size = this._renderer.getDrawingBufferSize(new Vector2());
      const renderTarget = new WebGLRenderTarget(size.width, size.height, {
        samples: opts.enable ? opts.samples : 0,
        type: HalfFloatType,
        minFilter: LinearFilter,
        magFilter: LinearFilter
      });
      this.composer.reset(renderTarget);
      this.samples = opts.samples;
    }
  }

  enablefxaaEffect(opts) {
    if (opts.enable && !this.fxaaEffect && this.composer) {
      const fxaaEffect = new ShaderPass(FXAAShader);
      // const copyPass = new ShaderPass(CopyShader);
      // this.composer.addPass(copyPass);
      const pixelRatio = this._renderer.getPixelRatio();
      fxaaEffect.material.uniforms.resolution.value.x =
        1 / (this.domElement.clientWidth * pixelRatio);
      fxaaEffect.material.uniforms.resolution.value.y =
        1 / (this.domElement.clientHeight * pixelRatio);
      this.composer.addPass(fxaaEffect);
      this.fxaaEffect = fxaaEffect;
      this.addEffect('fxaaEffect', this.fxaaEffect, 15); // 做全局索引表
    }
    if (this.fxaaEffect) {
      this.fxaaEffect.enabled = opts.enable;
    }
  }

  /**
   * @description 是否开启边角模糊
   * @param {boolean} enabled - 是否开启
   * @param {number} intensity -  强度
   * @param opts
   * @param {number} radius - 半径
   */
  enableEdgeBlurEffect(opts) {
    if (opts.enable && !this.edgeBlurEffect && this.composer) {
      this.edgeBlurEffect = new EdgeBlurPass();
      this.composer.addPass(this.edgeBlurEffect);
    }
    if (this.edgeBlurEffect) {
      this.edgeBlurEffect.enabled = opts.enable;
      this.edgeBlurEffect.radius = 1 - opts.radius;
      this.edgeBlurEffect.scale = opts.intensity;
      this.addEffect('edgeBlurEffect', this.edgeBlurEffect, 20); // 做全局索引表
    }
  }

  /**
   * @description 设置边角模糊是否开启
   * @param {boolean} enabled - 是否开启
   */
  set EdgeBlurEnabled(enabled) {
    if (this.edgeBlurEffect) {
      this.edgeBlurEffect.enabled = enabled;
    }
  }

  /**
   * @description 设置边角模糊半径
   * @param {number} radius - 半径
   */
  set EdgeBlurRadius(radius) {
    if (this.edgeBlurEffect) {
      this.edgeBlurEffect.radius = 1 - radius;
    }
  }

  /**
   * @description 设置边角模糊强度
   * @param {number} intensity - 强度
   */
  set EdgeBlurIntensity(intensity) {
    if (this.edgeBlurEffect) {
      this.edgeBlurEffect.edgeBlurPass.scale = intensity;
    }
  }

  /**
   * @description 是否开启景深模糊
   * @param {boolean} dofEnabled - 景深开关
   * @param {number} dofFocus -  景深焦距
   * @param {number} dofAperture - 景深孔径
   * @param opts
   * @param {number} dofMaxblur - 景深最大模糊程度
   */
  enableDofEffect(opts) {
    if (opts.enable && !this.dofEffect && this.composer) {
      const dof = {
        focus: opts.focus || 100.0,
        aperture: opts.aperture || 0.025,
        maxblur: opts.maxblur || 0.01,
        width: this.domElement.clientWidth,
        height: this.domElement.clientHeight
      };
      const pass = new BokehPass(this._scene, this._camera, dof);
      pass.needsSwap = true;
      this.composer.addPass(pass);
      this.dofEffect = pass;
      this.addEffect('dofEffect', this.dofEffect, 25); // 做全局索引表
    }
    if (this.dofEffect) {
      this.dofEffect.enabled = opts.enable;
    }
  }

  /**
   * @description 设置是否开启景深
   * @param {boolean} dofEnabled -  景深开关
   */
  set dofEnabled(enable) {
    if (this.dofEffect) {
      this.dofEffect.enabled = enable;
    }
  }

  get dofEnabled() {
    return this.dofEffect.enabled;
  }

  /**
   * @description 设置景深孔径
   * @param {number} dofFocus - 景深孔径
   */
  set dofFocus(focus) {
    if (this.dofEffect) {
      this.dofEffect.uniforms.focus.value = focus;
    }
  }

  get dofFocus() {
    return this.dofEffect.uniforms.focus.value;
  }

  /**
   * @description 设置景深焦距
   * @param {number} dofAperture - 景深焦距
   */
  set dofAperture(aperture) {
    if (this.dofEffect) {
      this.dofEffect.uniforms.aperture.value = aperture * 0.00001;
    }
  }

  get dofAperture() {
    return this.dofEffect.uniforms.aperture.value;
  }

  /**
   * @description 设置景深最大模糊程度
   * @param maxblur
   * @param {number} dofMaxblur - 景深最大模糊程度
   */
  setdofMaxblur(maxblur) {
    if (this.dofEffect) {
      this.dofEffect.uniforms.maxblur.value = maxblur;
    }
  }

  get dofMaxblur() {
    return this.dofEffect.uniforms.maxblur.value;
  }

  /**
   * @description lut滤镜
   * @param {boolean} lutEnabled -  是否开启
   * @param {number} lutIntensity - lut强度
   * @param {number} lutType - lut滤镜类型
   * @param opts
   * @param {string} lutUrl - lut滤镜素材地址
   */
  enableLUTEffect(opts) {
    if (opts.enable && !this.lutEffect && this.composer) {
      this.lutMap = {
        'Arabica 12': null, // 暮光
        'Chemical 168': null, // 青松
        'Clayton 33': null, // 灰度
        'Django 25': null, // 老街
        'Faded 47': null, // 褪色
        'Fusion 88': null, // 庞贝城
        'Hyla 68': null, // 粉黛
        'Lenox 340': null, // 碧波
        'Lucky 64': null, // 白日梦
        'Paladin 1875': null, // 沙尘暴
        'Pasadena 21': null, // 西西里
        'Pitaya 15': null, // 莫奈
        'Sprocket 231': null, // 江南
        'Teigen 28': null, // 糖果
        'Zeke 39': null // 暗房
      };
      const MANAGER = new LoadingManager();
      MANAGER.onLoad = () => {
        this.lutEffect = new LUTPass();
        this.composer.addPass(this.lutEffect);
        this.lutEffect.intensity = opts.intensity;
        this.lutEffect.lut = this.lutMap[opts.type].texture3D;
        this.addEffect('lutEffect', this.lutEffect, 30); // 做全局索引表

        if (this.lutEffect) {
          this.lutEffect.enabled = opts.enable;
        }
      };
      Object.keys(this.lutMap).forEach(name => {
        new LUTCubeLoader(MANAGER).load(`${opts.url}/${name}.CUBE`, result => {
          this.lutMap[name] = result;
        });
      });
    }
  }

  /**
   * @description 是否开启lut滤镜
   * @param enable
   * @param {boolean} lutEnabled -  是否开启
   */
  setlutEnabled(enable) {
    if (this.lutEffect) {
      this.lutEffect.enabled = enable;
    }
  }

  get lutEnabled() {
    return this.lutEffect.enabled;
  }

  /**
   * @description  设置lut滤镜
   * @param {number} lutIntensity - lut滤镜强度
   */
  set lutIntensity(intensity) {
    if (this.lutEffect) {
      this.lutEffect.intensity = intensity;
    }
  }

  get lutIntensity() {
    return this.lutEffect.intensity;
  }

  /**
   * @description 设置lut滤镜类型
   * @param {string}lutType - lut滤镜类型
   */
  set lutType(type) {
    if (this.lutEffect) {
      this.lutEffect.lut = this.lutMap[type].texture3D;
    }
  }

  get lutType() {
    return this.lutEffect.lut;
  }

  /**
   * @description 设置色差
   * @param {boolean} enabled
   * @param opts
   * @param {number} intensity
   */
  enableDistortEffect(opts) {
    if (opts.enable && !this.distortEffect && this.composer) {
      const LensDistortionShader = {
        defines: { BAND_MODE: 2, CHROMA_SAMPLES: 1 },
        uniforms: {
          tDiffuse: { value: null },
          baseIor: { value: 0.075 },
          bandOffset: { value: 0.003 },
          jitterIntensity: { value: 1 },
          jitterOffset: { value: 0 }
        },
        vertexShader:
          '\n\t\tvarying vec2 vUv; \n\t\tvarying vec3 viewDir;\n\t\tvoid main() {\n\t\t\tvUv = uv;\n\t\t\tgl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );\n\t\t\tviewDir = normalize( ( modelViewMatrix * vec4( position, 1.0 ) ).xyz );\n\t\t}\n\t',
        fragmentShader:
          '\n\t\tvarying vec2 vUv;\n\t\tvarying vec3 viewDir;\n\t\tuniform float baseIor;\n\t\tuniform float bandOffset;\n\t\tuniform float jitterIntensity;\n\t\tuniform float jitterOffset;\n\t\tuniform sampler2D tDiffuse;\n\n\t\t#include <common>\n\t\tvoid main() {\n\n\t\t\tvec3 normal = vec3( ( 2.0 * vUv - vec2( 1.0 ) ), 1.0 );\n\t\t\tnormal.z = 1.0;\n\t\t\tnormal = normalize( normal );\n\n\t\t\tvec3 color;\n\n\t\t\t// if NO BANDS\n\t\t\t#if BAND_MODE == 0\n\n\t\t\tvec3 refracted = refract( vec3( 0.0, 0.0, - 1.0 ), normal, baseIor );\n\t\t\tcolor = texture2D( tDiffuse, vUv + refracted.xy ).rgb;\n\n\t\t\t// if RGB or RYGCBV BANDS\n\t\t\t#else\n\n\t\t\tfloat index, randValue, offsetValue;\n\t\t\tfloat r, g, b, r_ior, g_ior, b_ior;\n\t\t\tvec3 r_refracted, g_refracted, b_refracted;\n\t\t\tvec4 r_sample, g_sample, b_sample;\n\n\t\t\t#if BAND_MODE == 2\n\t\t\tfloat y, c, v, y_ior, c_ior, v_ior;\n\t\t\tvec3 y_refracted, c_refracted, v_refracted;\n\t\t\tvec4 y_sample, c_sample, v_sample;\n\t\t\t#endif\n\n\t\t\tfor ( int i = 0; i < CHROMA_SAMPLES; i ++ ) {\n\t\t\t\tindex = float( i );\n\t\t\t\trandValue = rand( sin( index + 1. ) * gl_FragCoord.xy + vec2( jitterOffset, - jitterOffset ) ) - 0.5;\n\t\t\t\toffsetValue = index / float( CHROMA_SAMPLES ) + randValue * jitterIntensity;\n\t\t\t\t#if BAND_MODE == 1\n\t\t\t\trandValue *= 2.0;\n\t\t\t\t#endif\n\n\t\t\t\t// Paper describing functions for creating yellow, cyan, and violet bands and reforming\n\t\t\t\t// them into RGB:\n\t\t\t\t// https://web.archive.org/web/20061108181225/http://home.iitk.ac.in/~shankars/reports/dispersionraytrace.pdf\n\t\t\t\tr_ior = 1.0 + bandOffset * ( 0.0 + offsetValue );\n\t\t\t\tg_ior = 1.0 + bandOffset * ( 2.0 + offsetValue );\n\t\t\t\tb_ior = 1.0 + bandOffset * ( 4.0 + offsetValue );\n\n\t\t\t\tr_refracted = refract( vec3( 0.0, 0.0, - 1.0 ), normal, baseIor / r_ior );\n\t\t\t\tg_refracted = refract( vec3( 0.0, 0.0, - 1.0 ), normal, baseIor / g_ior );\n\t\t\t\tb_refracted = refract( vec3( 0.0, 0.0, - 1.0 ), normal, baseIor / b_ior );\n\n\t\t\t\tr_sample = texture2D( tDiffuse, vUv + r_refracted.xy );\n\t\t\t\tg_sample = texture2D( tDiffuse, vUv + g_refracted.xy );\n\t\t\t\tb_sample = texture2D( tDiffuse, vUv + b_refracted.xy );\n\n\t\t\t\t#if BAND_MODE == 2\n\t\t\t\ty_ior = 1.0 + bandOffset * ( 1.0 + offsetValue );\n\t\t\t\tc_ior = 1.0 + bandOffset * ( 3.0 + offsetValue );\n\t\t\t\tv_ior = 1.0 + bandOffset * ( 5.0 + offsetValue );\n\n\t\t\t\ty_refracted = refract( vec3( 0.0, 0.0, - 1.0 ), normal, baseIor / y_ior );\n\t\t\t\tc_refracted = refract( vec3( 0.0, 0.0, - 1.0 ), normal, baseIor / c_ior );\n\t\t\t\tv_refracted = refract( vec3( 0.0, 0.0, - 1.0 ), normal, baseIor / v_ior );\n\n\t\t\t\ty_sample = texture2D( tDiffuse, vUv + y_refracted.xy );\n\t\t\t\tc_sample = texture2D( tDiffuse, vUv + c_refracted.xy );\n\t\t\t\tv_sample = texture2D( tDiffuse, vUv + v_refracted.xy );\n\n\t\t\t\tr = r_sample.r / 2.0;\n\t\t\t\ty = ( 2.0 * y_sample.r + 2.0 * y_sample.g - y_sample.b ) / 6.0;\n\t\t\t\tg = g_sample.g / 2.0;\n\t\t\t\tc = ( 2.0 * c_sample.g + 2.0 * c_sample.b - c_sample.r ) / 6.0;\n\t\t\t\tb = b_sample.b / 2.0;\n\t\t\t\tv = ( 2.0 * v_sample.b + 2.0 * v_sample.r - v_sample.g ) / 6.0;\n\n\t\t\t\tcolor.r += r + ( 2.0 * v + 2.0 * y - c ) / 3.0;\n\t\t\t\tcolor.g += g + ( 2.0 * y + 2.0 * c - v ) / 3.0;\n\t\t\t\tcolor.b += b + ( 2.0 * c + 2.0 * v - y ) / 3.0;\n\t\t\t\t#else\n\t\t\t\tcolor.r += r_sample.r;\n\t\t\t\tcolor.g += g_sample.g;\n\t\t\t\tcolor.b += b_sample.b;\n\t\t\t\t#endif\n\t\t\t}\n\t\t\tcolor /= float( CHROMA_SAMPLES );\n\t\t\t#endif\n\t\t\tgl_FragColor = vec4( color, 1.0 );\n\t\t}\n\t'
      };

      const material = new ShaderMaterial(LensDistortionShader);
      material.shaderType = 'LensDistortionShader';
      material.defines.BAND_MODE = 2;
      material.defines.CHROMA_SAMPLES = 16;
      material.uniforms.baseIor.value = 1;
      material.uniforms.bandOffset.value = 0;
      material.uniforms.jitterIntensity.value = 0.5;
      this.distortEffect = new ShaderPass(material, 'tDiffuse');
      this.distortEffect.name = 'ChromaticAberrationPass';
      this.distortEffect.distortMaterial = material;
      this.composer.addPass(this.distortEffect);
      this.distortEffect.distortMaterial.uniforms.bandOffset.value = 0.005 * opts.intensity;
      this.addEffect('distortEffect', this.distortEffect, 35);
    }
    if (this.distortEffect) {
      this.distortEffect.enabled = opts.enable;
    }
  }

  /**
   * @description 是否开启色差
   * @param enabled
   * @param {boolean} lutEnabled -  是否开启
   */
  set distortPassEnabled(enabled) {
    if (this.distortEffect) {
      this.distortEffect.enabled = enabled;
    }
  }

  get distortPassEnabled() {
    return this.distortEffect.enabled;
  }

  /**
   * @description 设置色差强度
   * @param intensity
   * @param {number} lutIntensity - 强度
   */
  set distortIntensity(intensity) {
    if (this.distortEffect) {
      this.distortEffect.distortMaterial.uniforms.bandOffset.value = 0.005 * intensity;
    }
  }

  get distortIntensity() {
    return this.distortEffect.distortMaterial.uniforms.bandOffset.value;
  }

  enableSsrEffect(opts) {
    if (opts.enable && !this.ssrEffect && this.composer) {
      const geometry = new PlaneGeometry(opts.radius || 6000, opts.radius || 6000);
      this.groundReflector = new ReflectorForSSRPass(geometry, {
        clipBias: 0.0003,
        textureWidth: this.domElement.clientWidth,
        textureHeight: this.domElement.clientHeight,
        color: 0x888888,
        useDepthTexture: true
      });
      this.groundReflector.position.set(...opts.position);
      this.groundReflector.material.depthWrite = false;
      this.groundReflector.visible = false;
      this.groundReflector.rotation.x = -Math.PI / 2;
      this.groundReflector.name = 'groundReflector';

      this._scene.add(this.groundReflector);

      const pass = new SSRPass({
        renderer: this._renderer,
        scene: this._scene,
        camera: this._camera,
        width: this.domElement.clientWidth,
        height: this.domElement.clientHeight,
        groundReflector: this.groundReflector,
        selects: []
      });
      pass.infiniteThick = false;
      pass.opacity = 1;
      pass.maxDistance = 10;
      this.composer.addPass(pass);
      this.ssrEffect = pass;
      this.addEffect('ssrEffect', this.ssrEffect, 40);
    }
    if (this.ssrEffect) {
      this.ssrEffect.enabled = opts.enable;
    }
  }

  /**
   * @description 设置全局镜面反射开关
   * @param {boolean} enable -  - 是否开启
   */
  set ssrEnabled(enable) {
    if (this.ssrEffect) {
      this.ssrEffect.enabled = enable;
    }
  }

  get ssrEnabled() {
    return this.ssrEffect.enabled;
  }

  /**
   *  @description 镜面反射距离
   *  @param {number} maxDistance -距离
   */
  set SsrDistance(maxDistance) {
    if (this.ssrEffect) {
      this.ssrEffect.maxDistance = maxDistance;
      this.ssrEffect.groundReflector.maxDistance = this.ssrEffect.maxDistance;
    }
  }

  /**
   * @description 镜面反射强度
   * @param {number} thickness -强度
   */
  set ssrThickness(thickness) {
    if (this.ssrEffect) {
      this.ssrEffect.thickness = thickness;
    }
  }

  get ssrThickness() {
    return this.ssrEffect.thickness;
  }

  enableSmaaEffect(opts) {
    if (opts.enable && !this.smaaEffect && this.composer) {
      const pass = new SMAAPass(
        this.domElement.clientWidth * this._renderer.getPixelRatio(),
        this.domElement.clientHeight * this._renderer.getPixelRatio()
      );
      pass.enabled = true;
      this.composer.addPass(pass);
      this.smaaEffect = pass;
      this.addEffect('smaaEffect', this.smaaEffect, 40);
    }
    if (this.smaaEffect) {
      this.smaaEffect.enabled = opts.enable;
    }
  }

  enableGammaCorrect(enable) {
    if (enable && !this.gammaEffect && this.composer) {
      const pass = new ShaderPass(GammaCorrectionShader);
      this.composer.addPass(pass);
      this.gammaEffect = pass;
      this.addEffect('gmaaEffect', this.gmaaEffect, 45);
    } // 是否gamma校正
    if (this.gammaEffect) {
      this.gammaEffect.enabled = enable;
    }
  }

  /**
   * @description 是否开启颜色校正
   * @param opts
   * @param {*} enable
   */
  enableColorCorrect(opts) {
    if (opts.enable && !this.colorCorrectEffect && this.composer) {
      const pass = new ShaderPass(ColorCorrectionShader2);
      this.composer.addPass(pass);
      this.colorCorrectEffect = pass;
      this.addEffect('colorCorrectEffect', this.colorCorrectEffect, 48);
    } // 是否color校正
    if (this.colorCorrectEffect) {
      this.colorCorrectEffect.enabled = !!opts.enable;
    }
  }

  /**
   * @description 更新颜色校正
   * @param {object} options
   * @param {number} options.colorExposure - 曝光
   * @param {number} options.colorBrightness - 亮度
   * @param {number} options.colorContrast - 对比度
   * @param {number} options.colorSaturation - 饱和度
   * @param {number} options.coloTemperature - 色温
   * @param {number} options.colorTint - 色偏
   * @param {number} options.colorHue - 色相
   */
  setColorCorrectPassProps(options) {
    if (this.colorCorrectEffect && this.colorCorrectEffect.enabled) {
      this.colorCorrectEffect.uniforms.exposure.value = options.colorExposure || 0;
      this.colorCorrectEffect.uniforms.brightness.value = options.colorBrightness || 0;
      this.colorCorrectEffect.uniforms.contrast.value = options.colorContrast || 0;
      this.colorCorrectEffect.uniforms.saturation.value = options.colorSaturation || 0;
      this.colorCorrectEffect.uniforms.temperature.value = options.coloTemperature || 0;
      this.colorCorrectEffect.uniforms.tint.value = options.colorTint || 0;
      const sin = Math.sin(MathUtils.degToRad(options.colorHue || 0));
      const cos = Math.cos(MathUtils.degToRad(options.colorHue || 0));
      this.colorCorrectEffect.uniforms.hue.value
        .set(2 * cos, -Math.sqrt(3) * sin - cos, Math.sqrt(3) * sin - cos)
        .addScalar(1)
        .divideScalar(3);
    }
  }

  /**
   * @description 是否开启外轮廓高亮
   * @param opts
   * @param {boolean} enable
   */
  enableOutlineEffect(opts) {
    if (opts.enable && !this.outlineEffect && this.composer) {
      const pass = new OutlinePass(
        new Vector2(this.domElement.clientWidth, this.domElement.clientHeight),
        this._scene,
        this._camera
      );
      pass.edgeStrength = opts.strength || 0.3;
      pass.edgeGlow = opts.edgeGlow || 0.1;
      pass.edgeThickness = opts.edgeThickness || 0.2;
      pass.pulsePeriod = opts.pulsePeriod || 0; // 0: don't pulse
      pass.visibleEdgeColor.set(opts.visColor || 0xff9600);
      pass.hiddenEdgeColor.set(opts.hidColor || 0x2b0d00);
      this.composer.addPass(pass);
      this.outlineEffect = pass;
      this.addEffect('outlineEffect', this.outlineEffect, 50);
    }
    if (this.outlineEffect) {
      this.outlineEffect.enabled = opts.enable;
    }
  }
}

export default EffectManager;
