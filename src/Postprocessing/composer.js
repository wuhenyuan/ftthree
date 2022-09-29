/*
 * @Author: wenrongz 2920356983@qq.com
 * @Date: 2022-05-07 15:08:52
 * @LastEditors: wenrongz 2920356983@qq.com
 * @LastEditTime: 2022-09-29 14:58:15
 * @FilePath: \ftthree\src\Postprocessing\composer.js
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
 */

import { PlaneGeometry, Vector2 } from 'three';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer';
import { GammaCorrectionShader } from 'three/examples/jsm/shaders/GammaCorrectionShader';
import { ShaderPass } from 'three/examples/jsm/postprocessing/ShaderPass';
// import { SMAAPass } from 'three/examples/jsm/postprocessing/SMAAPass';
import { SAOPass } from 'three/examples/jsm/postprocessing/SAOPass';
import { OutlinePass } from 'three/examples/jsm/postprocessing/OutlinePass';
import { SSRPass } from 'three/examples/jsm/postprocessing/SSRPass';
import { ReflectorForSSRPass } from 'three/examples/jsm/objects/ReflectorForSSRPass';
import { FXAAShader } from 'three/examples/jsm/shaders/FXAAShader';
import { SSAOPass } from 'three/examples/jsm/postprocessing/SSAOPass';
// import { FocusShader } from 'three/examples/jsm/shaders/FocusShader';
import { SMAAPass } from 'three/examples/jsm/postprocessing/SMAAPass';
import { BokehPass } from 'three/examples/jsm/postprocessing/BokehPass';
import { createBloomPass } from './unrealBloom';
// import CircleSweepPass from './circleSweepPass';

/**
 * @description 后期处理类
 * @param {object}sceneObj - 场景对象
 * @param {object} opts -  后处理参数
 * @param {boolean} opts.outlineEnabled -  是否泛光
 * @param {number} opts.bloomRadius -  泛光半径
 * @param {number} opts.bloomStrength -  泛光强度
 * @param {number} opts.bloomThreshold - 泛光线性衰减程度
 * @param {boolean} opts.dofEnabled -  是否开启景深
 * @param {boolean} opts.unrealBloomEnabled - 是否开启泛光
 * @param {boolean}  opts.saoEnabled - 是否开sao
 * @param {boolean} opts.fxaaEnabled - 是否开启抗锯齿
 * @param {boolean} opts.ssaoEnabled - 环境光遮蔽
 * @param {number} opts.ssrDistance - 环境反射距离
 * @param {number} opts.ssrThickness - 环境反射强度
 * @param {boolean} opts.ssrEnabled - 是否开启环境反射
 * @param {boolean} opts.gammaEnabled - 是否开启颜色校正
 * @param {boolean} opts.smaaEnabled - 是否开启smaa抗锯齿
 * @param {boolean} opts.circleSweepEnabled - 是否开启光圈扩散
 * @param {number} opts.sweepCenter - 光圈中心
 * @param {number} opts.sweepInRadius - 光圈内圈半径
 * @param {number} opts.sweepOutRadius - 光圈外圈半径
 * @param {number} opts.fillType - 填充类型 pure 0 linear 1
 * @param {number} opts.fillColor - 光圈填充颜色
 * @param {number} dofFocus -  焦距，调整远近，对焦时才会清晰
 * @param {number} dofAperture -  孔径，类似相机孔径调节
 * @param {number} dofMaxblur -  最大模糊程度
 */
class Composer {
  constructor(sceneObj, opts) {
    this.sceneObj = sceneObj;
    Object.assign(this, sceneObj);
    this.composer = null;
    this.setPostProcessing(opts);
  }

  /**
   * @description 是否开启后处理效果合成器
   * @param {boolean} enable
   */
  enableComposer(enable) {
    this.composerEnabled = enable;
    if (enable && !this.composer) {
      // const parameters = { format: RGBEFormat };
      // const size = this.renderer.getDrawingBufferSize(new Vector2());
      // this.renderTarget = new WebGLMultisampleRenderTarget(size.width, size.height, parameters);
      // this.renderTarget.texture.minFilter = NearestFilter;
      // this.renderTarget.texture.magFilter = NearestFilter;
      // this.renderTarget.texture.type = FloatType;

      this.composer = new EffectComposer(this.renderer);
      this.renderPass = new RenderPass(this.scene, this.camera);
      this.composer.addPass(this.renderPass);
    }
  }

  // /**
  //  * @description 是否开启smaa抗锯齿
  //  * @param {boolean} enable
  //  */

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
      pass.params.saoBias = 0.5; // -1 - 1
      pass.params.saoIntensity = 0.000836; // 0 - 1
      pass.params.saoScale = 3.4; // 0 - 10
      pass.params.saoKernelRadius = 40; // 1 - 100
      pass.params.saoMinResolution = 0; // 0 - 1
      // pass.params.saoBlur = true;
      // pass.params.saoBlurRadius = 8; // 0 - 200
      // pass.params.saoBlurStdDev = 4; // 0.5 - 150
      // pass.params.saoBlurDepthCutoff = 0.01; // 0 - 0.1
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
      pass.edgeStrength = 5;
      pass.edgeGlow = 0.8;
      pass.edgeThickness = 1.0;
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
   * @description 环境反射开关
   * @param {boolean}enable -是否开启环境反射
   */
  enableSsrPass(enable) {
    if (enable && !this.ssrPass && this.composer) {
      const geometry = new PlaneGeometry(6000, 6000);
      this.groundReflector = new ReflectorForSSRPass(geometry, {
        clipBias: 0.0003,
        textureWidth: this.canvas.clientWidth,
        textureHeight: this.canvas.clientHeight,
        color: 0x888888,
        useDepthTexture: true
      });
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
        selects: null
      });
      this.composer.addPass(pass);
      // this.groundReflector.distanceAttenuation = pass.distanceAttenuation;
      // this.groundReflector.opacity = pass.opacity;
      // this.groundReflector.fresnel = pass.fresnel;
      this.ssrPass = pass;
    }
    if (this.ssrPass) {
      this.ssrPass.enabled = enable;
    }
  }

  /**
   * @description  开启泛光
   * @param {*} param -  -泛光参数
   * @param {boolean} param.unrealBloomEnabled -是否开启单个泛光
   * @param {number} param.bloomRadius -泛光半径
   * @param {number} param.bloomStrength - 泛光强度
   * @param {number} param.bloomThreshold - 泛光强度
   */
  enableUnrealBloomPass({ unrealBloomEnabled, bloomRadius, bloomStrength, bloomThreshold }) {
    if (unrealBloomEnabled && !this.unrealBloomPass && this.composer) {
      const { bloomComposer, bloomPass, shaderPass } = createBloomPass(this.sceneObj, {
        bloomRadius,
        bloomStrength,
        bloomThreshold
      });
      bloomPass.needsSwap = true;
      bloomComposer.addPass(this.renderPass);
      this.composer.addPass(shaderPass);
      bloomComposer.addPass(bloomPass);
      this.unrealBloomPass = bloomPass;
      this.bloomComposer = bloomComposer;
    }
    if (this.unrealBloomPass) {
      this.unrealBloomPass.enabled = unrealBloomEnabled;
    }
  }

  /**
   * @description  开启fxaa抗锯齿
   * @param {boolean}enable -是否开启
   */
  enableFxaaPass(enable) {
    if (enable && !this.effectFxaaPass && this.composer) {
      const pass = new ShaderPass(FXAAShader);
      // eslint-disable-next-line
      pass.uniforms['resolution'].value.set(
        1 / this.canvas.clientWidth,
        1 / this.canvas.clientHeight
      );
      pass.setSize(this.width, this.height);
      pass.renderToScreen = true;
      this.composer.addPass(pass);
      this.effectFxaaPass = pass;
    }
    if (this.effectFxaaPass) {
      this.effectFxaaPass.enabled = enable;
    }
  }

  /**
   * @description 环境光遮蔽是否开启
   * @param {boolean}enable - 是否开启
   */
  enableSsaoPass(enable) {
    if (enable && !this.ssaoPass && this.composer) {
      const ssaoPass = new SSAOPass(
        this.scene,
        this.camera,
        this.canvas.clientWidth,
        this.canvas.clientHeight
      );
      ssaoPass.kernelRadius = 12.32;
      ssaoPass.maxDistance = 0.3;
      ssaoPass.minDistance = 0.001;
      this.composer.addPass(ssaoPass);
      this.ssaoPass = ssaoPass;
    }
    if (this.ssaoPass) {
      this.ssaoPass.enabled = enable;
    }
  }

  /**
   * @description 是否开启景深模糊，突出中心主要目标的视觉效果，目标中心清晰，周边模糊。
   * @param  {boolean} enable - 是否开启
   * @param {object} dofOpts -  景深后处理参数配置
   * @param {number} dofOpts.focus -  焦距，调整远近，对焦时才会清晰
   * @param {number} dofOpts.aperture -  孔径，类似相机孔径调节
   * @param {number} dofOpts.maxblur -  最大模糊程度
   */
  enableFocusPass(enable, dofOpts) {
    if (enable && !this.focusPass && this.composer) {
      let dof = {
        focus: 100.0,
        aperture: 0.025,
        maxblur: 0.01,
        width: this.canvas.clientWidth,
        height: this.canvas.clientHeight
      };
      dof = Object.assign(dof, dofOpts);
      const pass = new BokehPass(this.scene, this.camera, dof);
      pass.needsSwap = true;
      this.composer.addPass(pass);
      this.focusPass = pass;
    }
    if (this.focusPass) {
      this.focusPass.enabled = enable;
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
      this.composer.addPass(pass);
      this.smaaPass = pass;
    }
    if (this.smaaPass) {
      this.smaaPass.enabled = enable;
    }
  }

  /**
   * @description 是否开启光圈扩散
   * @param {object} opts -  - 参数
   * @param {boolean} opts.circleSweepEnabled - 是否开启光圈扩散
   * @param {number} opts.sweepCenter - 光圈中心
   * @param {number} opts.sweepInRadius - 光圈内圈半径
   * @param {number} opts.sweepOutRadius - 光圈外圈半径
   * @param {number} opts.fillType - 填充类型 pure 0 linear 1
   * @param {number} opts.fillColor - 光圈填充颜色
   */
  // enableCircleSWeepPass({
  //   circleSweepEnabled,
  //   sweepCenter,
  //   sweepInRadius,
  //   sweepOutRadius,
  //   fillType,
  //   fillColor
  // }) {
  //   if (circleSweepEnabled && !this.circleSweep && this.composer) {
  //     const pass = new CircleSweepPass(this.sceneObj, {
  //       sweepCenter,
  //       sweepInRadius,
  //       sweepOutRadius,
  //       fillType,
  //       fillColor
  //     });
  //     this.composer.addPass(pass);
  //     this.circleSweepPass = pass;
  //   }

  //   if (this.circleSweepPass) {
  //     this.circleSweepPass.enabled = circleSweepEnabled;
  //   }
  // }

  /**
   * @description 设置后处理参数
   * @param {object} opts -  后处理参数
   * @param {boolean} opts.outlineEnabled -  是否泛光
   * @param {number} opts.bloomRadius -  泛光半径
   * @param {number} opts.bloomStrength -  泛光强度
   * @param {number} opts.bloomThreshold - 泛光线性衰减程度
   * @param {boolean} opts.dofEnabled -  是否开启景深
   * @param {boolean} opts.unrealBloomEnabled - 是否开启泛光
   * @param {boolean}  opts.saoEnabled - 是否开sao
   * @param {boolean} opts.fxaaEnabled - 是否开启抗锯齿
   * @param {boolean} opts.ssaoEnabled - 环境光遮蔽
   * @param {number} opts.ssrDistance - 环境反射距离
   * @param {number} opts.ssrThickness - 环境反射强度
   * @param {boolean} opts.ssrEnabled - 是否开启环境反射
   * @param {boolean} opts.gammaEnabled - 是否开启颜色校正
   * @param {boolean} opts.smaaEnabled -  是否开启smaa抗锯齿
   * @param {boolean} opts.circleSweepEnabled - 是否开启光圈扩散
   * @param {number} opts.sweepCenter - 光圈中心
   * @param {number} opts.sweepInRadius - 光圈内圈半径
   * @param {number} opts.sweepOutRadius - 光圈外圈半径
   * @param {number} opts.fillType - 填充类型 pure 0 linear 1
   * @param {number} opts.fillColor - 光圈填充颜色
   * @param {number} dofFocus -  焦距，调整远近，对焦时才会清晰
   * @param {number} dofAperture -  孔径，类似相机孔径调节
   * @param {number} dofMaxblur -  最大模糊程度
   */
  setPostProcessing(opts) {
    const {
      outlineEnabled, // 是否开启外轮廓高亮
      bloomRadius, // 泛光半径
      bloomStrength, // 泛光强度
      dofEnabled, // 景深
      unrealBloomEnabled, // 是否开启泛光
      saoEnabled,
      fxaaEnabled, // 是否开启抗锯齿
      ssaoEnabled, // 环境光遮蔽
      ssrDistance,
      ssrThickness,
      ssrEnabled, // 是否开启环境反射
      gammaEnabled,
      enabled,
      smaaEnabled,
      bloomThreshold,
      dofFocus,
      dofAperture,
      dofMaxblur
    } = opts;
    this.composerEnabled = enabled || false;
    this.enableComposer(this.composerEnabled);
    this.enableFxaaPass(fxaaEnabled);
    this.enableSaoPass(saoEnabled);
    this.enableSsaoPass(ssaoEnabled);
    this.enableOutlinePass(outlineEnabled);
    this.enableUnrealBloomPass({ unrealBloomEnabled, bloomRadius, bloomStrength, bloomThreshold });
    this.enableSmaaPass(smaaEnabled);
    this.enableSsrPass(ssrEnabled);
    this.enableFocusPass(dofEnabled, {
      focus: dofFocus || 100.0,
      aperture: dofAperture || 0.025,
      maxblur: dofMaxblur || 0.01
    });
    if (ssrEnabled) {
      this.ssrPass.thickness = ssrThickness;
      this.ssrPass.maxDistance = ssrDistance;
      this.groundReflector.maxDistance = ssrDistance;
    }
    this.enableGammaCorrect(gammaEnabled);
  }
}

export default Composer;
