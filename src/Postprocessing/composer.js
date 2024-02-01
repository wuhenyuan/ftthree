/*
 * @Author: wenrongz 2920356983@qq.com
 * @Date: 2022-05-07 15:08:52
 * @LastEditors: wenrongz 2920356983@qq.com
 * @LastEditTime: 2024-01-19 11:07:47
 * @FilePath: \ftthree\src\Postprocessing\composer.js
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
 */

import {
  Color,
  PlaneGeometry,
  Vector2,
  LoadingManager,
  WebGLRenderTarget,
  ShaderMaterial,
  Vector3,
  HalfFloatType,
  LinearFilter,
  MathUtils
} from 'three';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer';
// import { GammaCorrectionShader } from 'three/examples/jsm/shaders/GammaCorrectionShader';
import { ShaderPass } from 'three/examples/jsm/postprocessing/ShaderPass';
import { SAOPass } from 'three/examples/jsm/postprocessing/SAOPass';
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
import { createBloomPass, createUnrealBloomPass } from './unrealBloom';
import EdgeBlurPass from './edgeBlurPass';
import CircleSweepPass from './circleSweepPass';
import GammaCorrectionShader from '../shaders/GammaCorrectionShader';
import ColorCorrectionShader2 from '../shaders/ColorCorrectionShader2';

/**
 * @description 后期处理类
 * @param {object} opts -  后处理参数
 * @param {boolean} opts.ssrEnabled - 是否开启环境反射
 * @param {number} opts.ssrDistance - 环境反射距离
 * @param {number} opts.ssrThickness - 环境反射强度
 * @param {boolean} opts.ssaoEnabled - 全局阴影
 * @param {number} opts.ssaoRadius - 全局投影半径
 * @param {number}  opts.ssaoMinDistance - 全局投影最小距离
 * @param {number} opts.ssaoMaxDistance - 全局投影最大距离
 * @param {boolean} opts.dofEnabled -  是否开启景深模糊
 * @param {number} opts.dofFocus -  景深焦距
 * @param {number} opts.dofAperture -  景深孔径
 * @param {number} opts.dofMaxblur -  景深最大模糊程度
 * @param {boolean} opts.unrealBloomEnabled - 是否开启泛光
 * @param {number} opts.bloomRadius -  泛光半径
 * @param {number} opts.bloomStrength -  泛光强度
 * @param {number} opts.bloomThreshold - 泛光线性衰减程度
 * @param {boolean} opts.lutEnabled -  是否开启
 * @param {number} opts.lutIntensity - lut强度
 * @param {number} opts.lutType - lut滤镜类型
 * @param {string} opts.lutUrl - lut滤镜素材地址
 * @param {boolean} opts.outlineEnabled -  是否泛光
 * @param {boolean} opts.gammaEnabled - 是否开启颜色校正
 * @param {boolean} opts.smaaEnabled -  是否开启smaa抗锯齿
 * @param {boolean} opts.distortEnabled - 是否开启色差
 * @param {number} opts.distortIntensity -  色差强度
 * @param {boolean} opts.fxaaEnabled -  是否开启fxaa抗锯齿
 * @param {boolean} opts.msaaEnabled -  是否开启msaa抗锯齿
 * @param {boolean} opts.samples -  msaa的重采样次数
 */
class Composer {
  constructor(sceneObj, opts) {
    this.sceneObj = sceneObj;
    Object.assign(this, sceneObj);
    this.composer = null;
    this.setPostProcessing(opts);
    this.samples = 4; // 重采样次数
  }

  /**
   * @description 是否开启后处理效果合成器
   * @param {boolean} enable - 是否开启
   */
  enableComposer(enable) {
    if (enable && !this.composer) {
      this.composer = new EffectComposer(this.renderer);
      this.renderPass = new RenderPass(this.scene, this.camera);
      this.composer.addPass(this.renderPass);
    }
  }

  /**
   * @description 是否开启颜色校正
   * @param {*} enable
   */
  enableGammaCorrect(enable) {
    if (enable && !this.gammaPass && this.composer) {
      const pass = new ShaderPass(GammaCorrectionShader);
      this.composer.addPass(pass);
      this.gammaPass = pass;
    } // 是否gamma校正
    if (this.gammaPass) {
      this.gammaPass.enabled = enable;
    }
  }

  /**
   * @description 是否开启颜色校正
   * @param {*} enable
   */
  enableColorCorrect(enable) {
    if (enable && !this.colorCorrectPass && this.composer) {
      const pass = new ShaderPass(ColorCorrectionShader2);
      this.composer.addPass(pass);
      this.colorCorrectPass = pass;
    } // 是否color校正
    if (this.colorCorrectPass) {
      this.colorCorrectPass.enabled = !!enable;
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
    if (this.colorCorrectPass && this.colorCorrectPass.enabled) {
      this.colorCorrectPass.uniforms.exposure.value = options.colorExposure || 0;
      this.colorCorrectPass.uniforms.brightness.value = options.colorBrightness || 0;
      this.colorCorrectPass.uniforms.contrast.value = options.colorContrast || 0;
      this.colorCorrectPass.uniforms.saturation.value = options.colorSaturation || 0;
      this.colorCorrectPass.uniforms.temperature.value = options.coloTemperature || 0;
      this.colorCorrectPass.uniforms.tint.value = options.colorTint || 0;
      const sin = Math.sin(MathUtils.degToRad(options.colorHue || 0));
      const cos = Math.cos(MathUtils.degToRad(options.colorHue || 0));
      this.colorCorrectPass.uniforms.hue.value
        .set(2 * cos, -Math.sqrt(3) * sin - cos, Math.sqrt(3) * sin - cos)
        .addScalar(1)
        .divideScalar(3);
    }
  }

  /**
   * @description sao开关
   * @param {boolean}enable
   */
  enableSaoPass(enable) {
    if (enable && !this.saoPass && this.composer) {
      const pass = new SAOPass(
        this.scene,
        this.camera,
        false,
        true,
        new Vector2(1 / this.canvas.clientWidth, 1 / this.canvas.clientHeight)
      );
      pass.setSize(this.canvas.clientWidth, this.canvas.clientHeight);
      pass.params.output = 0;
      // pass.params.saoBias = 0.5; // -1 - 1
      // pass.params.saoIntensity = 0.000836; // 0 - 1
      pass.params.saoScale = 5000; // 0 - 10
      pass.params.saoKernelRadius = 6; // 1 - 100
      // pass.params.saoMinResolution = 0; // 0 - 1
      this.composer.addPass(pass);
      this.saoPass = pass;
    }
    if (this.saoPass) {
      this.saoPass.enabled = enable;
    }
  }

  /**
   * @description 是否开启外轮廓高亮
   * @param  {boolean}enable
   */
  enableOutlinePass(enable) {
    if (enable && !this.outlinePass && this.composer) {
      const pass = new OutlinePass(
        new Vector2(this.canvas.clientWidth, this.canvas.clientHeight),
        this.scene,
        this.camera
      );
      pass.edgeStrength = 3;
      pass.edgeGlow = 0.1;
      pass.edgeThickness = 0.2;
      pass.pulsePeriod = 0; // 0: don't pulse
      pass.visibleEdgeColor.set(0xff9600);
      pass.hiddenEdgeColor.set(0x2b0d00);
      this.composer.addPass(pass);
      this.outlinePass = pass;
    }
    if (this.outlinePass) {
      this.outlinePass.enabled = enable;
    }
  }

  /**
   * @description 镜面反射开关
   * @param {boolean} enable -是否开启镜面反射
   * @param {number} radius - 反射直径
   * @param {Array} position - 反射平面位置
   */
  enableSsrPass(enable, radius, position = [0, 0, 0]) {
    if (enable && !this.ssrPass && this.composer) {
      const geometry = new PlaneGeometry(radius || 6000, radius || 6000);
      this.groundReflector = new ReflectorForSSRPass(geometry, {
        clipBias: 0.0003,
        textureWidth: this.canvas.clientWidth,
        textureHeight: this.canvas.clientHeight,
        color: 0x888888,
        useDepthTexture: true
      });
      this.groundReflector.position.set(...position);
      this.groundReflector.material.depthWrite = false;
      this.groundReflector.visible = false;
      this.groundReflector.rotation.x = -Math.PI / 2;
      this.groundReflector.name = 'groundReflector';

      this.scene.add(this.groundReflector);

      const pass = new SSRPass({
        renderer: this.renderer,
        scene: this.scene,
        camera: this.camera,
        width: this.canvas.clientWidth,
        height: this.canvas.clientHeight,
        groundReflector: this.groundReflector,
        selects: []
      });
      pass.infiniteThick = false;
      pass.opacity = 1;
      pass.maxDistance = 10;
      this.composer.addPass(pass);
      this.ssrPass = pass;
    }
    if (this.ssrPass) {
      this.ssrPass.enabled = enable;
    }
  }

  /**
   * @description 设置全局镜面反射开关
   * @param {boolean} enable -  - 是否开启
   */
  setSsrEnabled(enable) {
    if (this.ssrPass) {
      this.ssrPass.enabled = enable;
    }
  }

  /**
   *  @description 镜面反射距离
   *  @param {number} maxDistance -距离
   */
  setSsrDistance(maxDistance) {
    if (this.ssrPass) {
      this.ssrPass.maxDistance = maxDistance;
      this.ssrPass.groundReflector.maxDistance = this.ssrPass.maxDistance;
    }
  }

  /**
   * @description 镜面反射强度
   * @param {number} thickness -强度
   */
  setSsrThickness(thickness) {
    if (this.ssrPass) {
      this.ssrPass.thickness = thickness;
    }
  }

  /**
   * @description 开启泛光
   * @param {boolean} unrealBloomEnabled -是否开启泛光
   * @param {number} bloomRadius - 泛光半径
   * @param {number} bloomStrength - 泛光强度
   * @param {number}  bloomThreshold - 泛光线性衰减程度
   */
  enableUnrealBloomPass(unrealBloomEnabled, bloomRadius, bloomStrength, bloomThreshold) {
    if (unrealBloomEnabled && !this.unrealBloomPass && this.composer) {
      const { bloomComposer, bloomPass, shaderPass } = createBloomPass(this.sceneObj, {
        bloomRadius,
        bloomStrength,
        bloomThreshold
      });
      // bloomPass.needsSwap = true;  // 不交换缓冲区 避免抖动
      bloomComposer.addPass(this.renderPass);
      this.composer.addPass(shaderPass);
      bloomComposer.addPass(bloomPass);
      this.unrealBloomPass = bloomPass;
      this.bloomComposer = bloomComposer;
      this.outputUnrealBloomPass = shaderPass;
    }
    if (this.unrealBloomPass) {
      this.unrealBloomPass.enabled = unrealBloomEnabled;
      this.outputUnrealBloomPass.enabled = unrealBloomEnabled; // 同时关闭输出泛光通道
    }
  }

  /**
   * @description 开启全局泛光
   * @param {boolean} enable -是否开启泛光
   */
  enableGlobalUnrealBloomPass(enable) {
    if (enable && !this.globalUnrealBloomPass && this.composer) {
      const bloomPass = createUnrealBloomPass(this.sceneObj.canvas);
      this.composer.addPass(bloomPass);
      bloomPass.basic.color.set(0xffffff);
      this.globalUnrealBloomPass = bloomPass;
    }
    if (this.globalUnrealBloomPass) {
      this.globalUnrealBloomPass.enabled = !!enable;
    }
  }

  /**
   * @description 更新全局泛光
   * @param {boolean} unrealBloomEnabled -是否开启泛光
   * @param {number} globalBloomRadius - 泛光半径
   * @param {number} globalBloomStrength - 泛光强度
   * @param options
   * @param {number} globalBloomThreshold - 泛光线性衰减程度
   */
  setGlobalUnrealBloomPassProps(options) {
    if (this.globalUnrealBloomPass && this.globalUnrealBloomPass.enabled) {
      this.globalUnrealBloomPass.threshold = options.globalBloomThreshold || 0;
      this.globalUnrealBloomPass.strength = options.globalBloomStrength || 0;
      this.globalUnrealBloomPass.radius = options.globalBloomRadius || 0;
    }
  }

  /**
   * @description 是否开启泛光
   * @param {boolean} unrealBloomEnabled - 是否开启
   */
  setBloomPassEnabled(unrealBloomEnabled) {
    if (this.unrealBloomPass) {
      this.unrealBloomPass.enabled = unrealBloomEnabled;
      this.outputUnrealBloomPass.enabled = unrealBloomEnabled; // 同时关闭输出泛光通道
    }
  }

  /**
   * @description 设置泛光半径
   * @param {number} bloomRadius - 泛光半径
   */
  setBloomPassRadius(bloomRadius) {
    if (this.unrealBloomPass) {
      this.unrealBloomPass.radius = bloomRadius;
    }
  }

  /**
   * @description 设置泛光线性衰减程度
   * @param {number} bloomThreshold - 泛光线性衰减程度
   */
  setBloomPassThreshold(bloomThreshold) {
    if (this.unrealBloomPass) {
      this.unrealBloomPass.threshold = bloomThreshold;
    }
  }

  /**
   * @description 设置泛光强度
   * @param {number} bloomStrength - 泛光强度
   */
  setBloomPassStrength(bloomStrength) {
    if (this.unrealBloomPass) {
      this.unrealBloomPass.strength = bloomStrength;
    }
  }

  /**
   * @description 全局投影是否开启
   * @param {boolean} ssaoEnabled - 全局投影开关
   * @param {number} ssaoRadius - 全局投影半径
   * @param {number}  ssaoMinDistance - 全局投影最小距离
   * @param {number} ssaoMaxDistance - 全局投影最大距离
   */
  enableSsaoPass(ssaoEnabled, ssaoRadius = 12.32, ssaoMinDistance = 0.001, ssaoMaxDistance = 0.3) {
    if (ssaoEnabled && !this.ssaoPass && this.composer) {
      const ssaoPass = new SSAOPass(
        this.scene,
        this.camera,
        this.canvas.clientWidth,
        this.canvas.clientHeight
      );
      ssaoPass.kernelRadius = ssaoRadius;
      ssaoPass.maxDistance = ssaoMaxDistance;
      ssaoPass.minDistance = ssaoMinDistance;
      this.composer.addPass(ssaoPass);
      this.ssaoPass = ssaoPass;
      this.ssaoPass.beautyRenderTarget.dispose();
      const size = this.renderer.getDrawingBufferSize(new Vector2());
      this.ssaoPass.beautyRenderTarget = new WebGLRenderTarget(size.width, size.height, {
        samples: this.samples
      });
    }
    if (this.ssaoPass) {
      this.ssaoPass.enabled = ssaoEnabled;
    }
  }

  /**
   * @Description 设置全局阴影是否开启
   * @param {boolean} ssaoEnabled - 全局阴影是否开启
   */
  setSSAOEnabled(ssaoEnabled) {
    if (this.ssaoPass) {
      this.ssaoPass.enabled = ssaoEnabled;
    }
  }

  /**
   * @Description 设置全局投影半径
   * @param {number} ssaoRadius - 全局阴影半径
   */
  setSSAORadius(ssaoRadius) {
    if (this.ssaoPass) {
      this.ssaoPass.kernelRadius = ssaoRadius;
    }
  }

  /**
   * @Description 设置全局投影最大距离
   * @param {number} ssaoMaxDistance - 全局投影最大距离
   */
  setSsaoMaxDistance(ssaoMaxDistance) {
    if (this.ssaoPass) {
      this.ssaoPass.maxDistance = ssaoMaxDistance;
    }
  }

  /**
   * @Description 设置全局投影最小距离
   * @param {number} ssaoMinDistance - 全局投影最小距离
   */
  setSsaoMinDistance(ssaoMinDistance) {
    if (this.ssaoPass) {
      this.ssaoPass.minDistance = ssaoMinDistance;
    }
  }

  /**
   * @description 是否开启景深模糊
   * @param {boolean} dofEnabled - 景深开关
   * @param {number} dofFocus -  景深焦距
   * @param {number} dofAperture - 景深孔径
   * @param {number} dofMaxblur - 景深最大模糊程度
   */
  enableDofPass(dofEnabled, dofFocus, dofAperture, dofMaxblur) {
    if (dofEnabled && !this.dofPass && this.composer) {
      const dof = {
        focus: dofFocus || 100.0,
        aperture: dofAperture || 0.025,
        maxblur: dofMaxblur || 0.01,
        width: this.canvas.clientWidth,
        height: this.canvas.clientHeight
      };
      const pass = new BokehPass(this.scene, this.camera, dof);
      pass.needsSwap = true;
      this.composer.addPass(pass);
      this.dofPass = pass;
    }
    if (this.dofPass) {
      this.dofPass.enabled = dofEnabled;
    }
  }

  /**
   * @description 设置是否开启景深
   * @param {boolean} dofEnabled -  景深开关
   */
  setDofEnabled(dofEnabled) {
    if (this.dofPass) {
      this.dofPass.enabled = dofEnabled;
    }
  }

  /**
   * @description 设置景深孔径
   * @param {number} dofFocus - 景深孔径
   */
  setDofFocus(dofFocus) {
    if (this.dofPass) {
      this.dofPass.uniforms.focus.value = dofFocus;
    }
  }

  /**
   * @description 设置景深焦距
   * @param {number} dofAperture - 景深焦距
   */
  setDofAperture(dofAperture) {
    if (this.dofPass) {
      this.dofPass.uniforms.aperture.value = dofAperture * 0.00001;
    }
  }

  /**
   * @description 设置景深最大模糊程度
   * @param {number} dofMaxblur - 景深最大模糊程度
   */
  setDofMaxblur(dofMaxblur) {
    if (this.dofPass) {
      this.dofPass.uniforms.maxblur.value = dofMaxblur;
    }
  }

  /**
   * @description 是否开启smaa抗锯齿
   * @param {boolean} enable
   */
  enableSmaaPass(enable) {
    if (enable && !this.smaaPass && this.composer) {
      const pass = new SMAAPass(
        this.canvas.clientWidth * this.renderer.getPixelRatio(),
        this.canvas.clientHeight * this.renderer.getPixelRatio()
      );
      pass.enabled = true;
      this.composer.addPass(pass);
      this.smaaPass = pass;
    }
    if (this.smaaPass) {
      this.smaaPass.enabled = enable;
    }
  }

  /**
   * @description lut滤镜
   * @param {boolean} lutEnabled -  是否开启
   * @param {number} lutIntensity - lut强度
   * @param {number} lutType - lut滤镜类型
   * @param {string} lutUrl - lut滤镜素材地址
   */
  enableLUTPass(lutEnabled, lutIntensity = 1, lutType = 'Lenox 340', lutUrl) {
    if (lutEnabled && !this.lutPass && this.composer) {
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
        this.lutPass = new LUTPass();
        this.composer.addPass(this.lutPass);
        this.lutPass.intensity = lutIntensity;
        this.lutPass.lut = this.lutMap[lutType].texture3D;

        if (this.lutPass) {
          this.lutPass.enabled = lutEnabled;
        }
      };
      Object.keys(this.lutMap).forEach(name => {
        new LUTCubeLoader(MANAGER).load(`${lutUrl}/${name}.CUBE`, result => {
          this.lutMap[name] = result;
        });
      });
    }
  }

  /**
   * @description  是否开启lut滤镜
   * @param {boolean} lutEnabled -  是否开启
   */
  setlutEnabled(lutEnabled) {
    if (this.lutPass) {
      this.lutPass.enabled = lutEnabled;
    }
  }

  /**
   * @description  设置lut滤镜
   * @param {number} lutIntensity - lut滤镜强度
   */
  setLutIntensity(lutIntensity) {
    if (this.lutPass) {
      this.lutPass.intensity = lutIntensity;
    }
  }

  /**
   * @description 设置lut滤镜类型
   * @param {string}lutType - lut滤镜类型
   */
  setLutType(lutType) {
    if (this.lutPass) {
      this.lutPass.lut = this.lutMap[lutType].texture3D;
    }
  }

  /**
   * @description 设置色差
   * @param {boolean} enabled
   * @param {number} intensity
   */
  enableDistortPass(enabled, intensity) {
    if (enabled && !this.distortPass && this.composer) {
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
      this.distortPass = new ShaderPass(material, 'tDiffuse');
      this.distortPass.name = 'ChromaticAberrationPass';
      this.distortPass.distortMaterial = material;
      this.composer.addPass(this.distortPass);

      if (this.distortPass) {
        this.distortPass.enabled = enabled;
      }
      this.distortPass.distortMaterial.uniforms.bandOffset.value = 0.005 * intensity;
    }
  }

  /**
   * @description 是否开启色差
   * @param enabled
   * @param {boolean} lutEnabled -  是否开启
   */
  setDistortPassEnabled(enabled) {
    if (this.distortPass) {
      this.distortPass.enabled = enabled;
    }
  }

  /**
   * @description 设置色差强度
   * @param intensity
   * @param {number} lutIntensity - 强度
   */
  seDistortPassIntensity(intensity) {
    if (this.distortPass) {
      this.distortPass.distortMaterial.uniforms.bandOffset.value = 0.005 * intensity;
    }
  }

  /**
   * @description 是否开启边角模糊
   * @param {boolean} enabled - 是否开启
   * @param {number} intensity -  强度
   * @param {number} radius - 半径
   */
  enableEdgeBlurPass(enabled, intensity, radius) {
    if (enabled && !this.edgeBlurPass && this.composer) {
      this.edgeBlurPass = new EdgeBlurPass();
      this.edgeBlurPass.name = 'EdgeBlurPass';
      this.composer.addPass(this.edgeBlurPass);
    }
    if (this.edgeBlurPass) {
      this.edgeBlurPass.enabled = enabled;
      this.edgeBlurPass.radius = 1 - radius;
      this.edgeBlurPass.scale = intensity;
    }
  }

  /**
   * @description 设置边角模糊是否开启
   * @param {boolean} enabled - 是否开启
   */
  setEdgeBlurEnabled(enabled) {
    if (this.edgeBlurPass) {
      this.edgeBlurPass.enabled = enabled;
    }
  }

  /**
   * @description 设置边角模糊半径
   * @param {number} radius - 半径
   */
  setEdgeBlurRadius(radius) {
    if (this.edgeBlurPass) {
      this.edgeBlurPass.radius = 1 - radius;
    }
  }

  /**
   * @description 设置边角模糊强度
   * @param {number} intensity - 强度
   */
  setEdgeBlurIntensity(intensity) {
    if (this.edgeBlurPass) {
      this.edgeBlurPass.edgeBlurPass.scale = intensity;
    }
  }

  enableCircleSweepPass(enabled, cirCenter, innerRadius, outerRadius, fillType, fillColor) {
    const options = {
      center: new Vector3(...cirCenter),
      innerRadius,
      outerRadius,
      fillType, // pure: 0 - linear: 1
      fillColor: new Color(fillColor)
    };
    const name = 'sweepCircle';
    if (enabled && !this.circleSweepPass && this.composer) {
      this.circleSweepPass = new CircleSweepPass(this.sceneObj, options);
      this.circleSweepPass.name = 'circleSweepPass';
      this.composer.addPass(this.circleSweepPass);
    }
    if (this.circleSweepPass) {
      if (enabled) {
        this.animationManager.regist(
          name.concat('Update_', '123'),
          this.updateCircleSweep.bind(this)
        );
      } else {
        this.animationManager.unload(''.concat(name, 'Update_').concat('123'));
      }
    }
  }

  updateCircleSweep() {
    if (this.circleSweepPass.depthMaterial.uniforms.innerRadius.value > 100) {
      this.circleSweepPass.depthMaterial.uniforms.innerRadius.value = -5;
      this.circleSweepPass.depthMaterial.uniforms.outerRadius.value = 0;
    }
    this.circleSweepPass.depthMaterial.uniforms.innerRadius.value += 0.4;
    this.circleSweepPass.depthMaterial.uniforms.outerRadius.value += 0.8;
  }

  enableFxaaPass(fxaaEnabled) {
    if (fxaaEnabled && !this.fxaaPass && this.composer) {
      const fxaaPass = new ShaderPass(FXAAShader);
      // const copyPass = new ShaderPass(CopyShader);
      // this.composer.addPass(copyPass);
      const pixelRatio = this.renderer.getPixelRatio();
      fxaaPass.material.uniforms.resolution.value.x = 1 / (this.canvas.clientWidth * pixelRatio);
      fxaaPass.material.uniforms.resolution.value.y = 1 / (this.canvas.clientHeight * pixelRatio);

      this.composer.addPass(fxaaPass);
      this.fxaaPass = fxaaPass;
    }
    if (this.fxaaPass) {
      this.fxaaPass.enabled = fxaaEnabled;
    }
  }

  /**
   * @description 是否开启msaa抗锯齿
   * @param msaaEnabled - 是否开启
   * @param samples - 重采样次数
   */
  enableMsaa(msaaEnabled, samples = 4) {
    if (this.composer) {
      if (this.composer.renderTarget1.samples !== this.samples) {
        const size = this.renderer.getDrawingBufferSize(new Vector2());
        const renderTarget = new WebGLRenderTarget(size.width, size.height, {
          samples: msaaEnabled ? samples : 0,
          type: HalfFloatType,
          minFilter: LinearFilter,
          magFilter: LinearFilter
        });
        this.composer.reset(renderTarget);
        this.samples = samples;
      }
    }
  }

  /**
   * @description 设置后处理参数
   * @param {object} opts -  后处理参数
   * @param {boolean} opts.ssrEnabled - 是否开启镜面反射
   * @param {Array} opts.ssrPosition - 镜面坐标数组
   * @param {number} opts.ssrRadius - 镜面反射范围
   * @param {number} opts.ssrDistance - 镜面反射距离
   * @param {number} opts.ssrThickness - 镜面反射强度
   * @param {boolean} opts.ssaoEnabled - 全局阴影
   * @param {number} opts.ssaoRadius - 全局投影半径
   * @param {number}  opts.ssaoMinDistance - 全局投影最小距离
   * @param {number} opts.ssaoMaxDistance - 全局投影最大距离
   * @param {boolean} opts.dofEnabled -  是否开启景深模糊
   * @param {number} opts.dofFocus -  景深焦距
   * @param {number} opts.dofAperture -  景深孔径
   * @param {number} opts.dofMaxblur -  景深最大模糊程度
   * @param {boolean} opts.unrealBloomEnabled - 是否开启泛光
   * @param {number} opts.bloomRadius -  泛光半径
   * @param {number} opts.bloomStrength -  泛光强度
   * @param {number} opts.bloomThreshold - 泛光线性衰减程度
   * @param {boolean} opts.lutEnabled -  是否开启
   * @param {number} opts.lutIntensity - lut强度
   * @param {number} opts.lutType - lut滤镜类型
   * @param {string} opts.lutUrl - lut滤镜素材地址
   * @param {boolean} opts.outlineEnabled -  是否泛光
   * @param {boolean} opts.gammaEnabled - 是否开启颜色校正
   * @param {boolean} opts.smaaEnabled -  是否开启smaa抗锯齿
   * @param {number} opts.distortIntensity -  色差强度
   * @param {boolean} opts.fxaaEnabled -  是否开启fxaa抗锯齿
   * @param {boolean} opts.msaaEnabled -  是否开启msaa抗锯齿
   * @param {boolean} opts.samples -  msaa的重采样次数
   */
  setPostProcessing(opts) {
    const {
      outlineEnabled, // 是否开启外轮廓高亮
      bloomRadius, // 泛光半径
      bloomStrength, // 泛光强度
      dofEnabled, // 景深
      unrealBloomEnabled, // 是否开启泛光
      globalUnrealBloomEnabled, // 是否开启全局泛光
      ssaoEnabled, // 环境光遮蔽
      ssaoRadius,
      ssaoMinDistance,
      ssaoMaxDistance,
      ssrEnabled, // 是否开启环境反射
      ssrPosition,
      ssrRadius,
      ssrDistance,
      ssrThickness,
      gammaEnabled,
      enabled,
      smaaEnabled,
      bloomThreshold,
      dofFocus,
      dofAperture,
      dofMaxblur,
      lutEnabled,
      lutIntensity,
      lutType,
      lutUrl,
      distortEnabled = false,
      distortIntensity = 1,
      edgeBlurEnabled = false,
      edgeIntensity = 1,
      edgeRadius = 1,
      fxaaEnabled = false,
      msaaEnabled = true,
      samples = 4,
      colorCorrectEnabled = false
    } = opts;
    this.composerEnabled = enabled || false;
    this.enableComposer(this.composerEnabled);
    // this.enableToneMapping(
    //   toneMappingEnabled,
    //   toneMappingBrightness,
    //   toneMappingContrast,
    //   toneMappingHue,
    //   toneMappingSaturation
    // ); // 设置色调
    this.enableFxaaPass(fxaaEnabled);
    this.enableLUTPass(lutEnabled, lutIntensity, lutType, lutUrl);
    // this.enableSaoPass(saoEnabled);
    this.enableSsaoPass(ssaoEnabled, ssaoRadius, ssaoMinDistance, ssaoMaxDistance);
    this.enableOutlinePass(outlineEnabled);
    this.enableUnrealBloomPass(unrealBloomEnabled, bloomRadius, bloomStrength, bloomThreshold);
    this.enableGlobalUnrealBloomPass(globalUnrealBloomEnabled);
    this.enableSsrPass(ssrEnabled, ssrRadius, ssrPosition);
    this.enableDofPass(dofEnabled, dofFocus, dofAperture, dofMaxblur);
    this.enableDistortPass(distortEnabled, distortIntensity);
    this.enableEdgeBlurPass(edgeBlurEnabled, edgeIntensity, edgeRadius);
    if (ssrEnabled) {
      this.ssrPass.thickness = ssrThickness;
      this.ssrPass.maxDistance = ssrDistance;
      this.groundReflector.maxDistance = ssrDistance;
    }
    this.enableSmaaPass(smaaEnabled);
    this.enableGammaCorrect(gammaEnabled);
    this.enableColorCorrect(colorCorrectEnabled);
    this.enableMsaa(msaaEnabled, samples);
    // // 增加重采样
    // if (enabled && this.composer && msaaEnabled) {
    //   if (this.composer.renderTarget1.samples !== this.samples) {
    //     const size = this.renderer.getDrawingBufferSize(new Vector2());
    //     const renderTarget = new WebGLRenderTarget(size.width, size.height, {
    //       samples: this.samples
    //     });
    //     this.composer.reset(renderTarget);
    //   }
    // }
  }
}

export default Composer;
