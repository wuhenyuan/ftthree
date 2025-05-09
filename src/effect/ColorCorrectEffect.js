import { BlendFunction, Effect } from 'postprocessing';
import { MathUtils, Uniform, Vector3 } from 'three';
// import ColorCorrectionShader from './shader/ColorCorrectionShader';
// import fragmentShader from "./glsl/colorCorrect.frag";
// import vertexShader from "./glsl/colorCorrect.vert";

class ColorCorrectEffect extends Effect {
  constructor({
    blendFunction = BlendFunction.NORMAL,
    brightness = 0.0,
    contrast = 0.0,
    exposure = 0.0,
    saturation = 0.0,
    temperature = 0.0,
    tint = 0.0,
    hue = 0.0
  } = {}) {
    super(
      'ColorCorrectEffect',
      'uniform float exposure; // 曝光\nuniform float brightness; // 亮度\nuniform float contrast; // 对比度\nuniform float highlight; // 对比度\nuniform float shadow; // 对比度\nuniform float saturation; // 饱和度\nuniform vec3 hue; // 色相\nuniform float naturalSaturation; // 自然饱和度\nuniform float temperature; // 色温\nuniform float tint; // 色偏\nuniform float clarity; // 清晰度\n\nvoid mainImage(const in vec4 inputColor,const in vec2 uv,out vec4 outputColor) {\n\n    vec4 color = vec4(inputColor);\n\n    // 曝光\n    color.rgb *= pow(2.0, exposure * 5.0);\n\n    // 饱和度\n    float average = (color.r + color.g + color.b) / 3.0;\n    color.rgb = mix(vec3(average), color.rgb, saturation + 1.0);\n\n    // 自然饱和度\n\n\n    // 亮度\n    color.rgb += vec3(brightness * 0.2 - 0.5);\n\n    // 对比度\n    if(contrast > 0.0) {\n\n      color.rgb /= vec3(1.0 - contrast * 0.2);\n\n    } else {\n\n      color.rgb *= vec3(1.0 + contrast * 0.2);\n\n    }\n\n\t  color.rgb += vec3(0.5);\n\n    // 色相\n    color.rgb = vec3(dot(color.rgb, hue.xyz), dot(color.rgb, hue.zxy), dot(color.rgb, hue.yzx));\n\n    // 高光\n    if (average < 0.5) {\n      // color.rgb *= pow(2.0, shadow * 5.0);\n      color.rgb *= pow(2.0, shadow * 0.5);\n    } else if (average > 0.5) {\n      color.rgb *= pow(2.0, highlight * 0.2);\n    // } else {\n    //     float ratio = (average - 0.33) / 0.34;\n    //     color.rgb *= ratio;\n    }\n\n    // 色温\n    color.r += temperature * 0.5;\n    color.b -= temperature * 0.5;\n\n    // 色偏\n    color.r += tint * 0.5;\n    color.g -= tint * 0.5;\n\n    // 清晰度\n    // vec3 edge = texture(tex, gl_TexCoord[0].xy + vec2(1.0)/textureSize(tex, 0)).rgb;\n    // edge -= color.rgb;\n    // color.rgb += edge * clarity;\n\n    outputColor = vec4(color);\n}',
      {
        //   vertexShader: ColorCorrectionShader.vertexShader,
        blendFunction,
        //   attributes: EffectAttribute.NONE,
        uniforms: new Map([
          ['exposure', new Uniform(exposure)],
          ['brightness', new Uniform(brightness)],
          ['contrast', new Uniform(contrast)],
          ['saturation', new Uniform(saturation)],
          ['temperature', new Uniform(temperature)],
          ['tint', new Uniform(tint)],
          ['hue', new Uniform(new Vector3(0, 0, 0))],
          ['tDiffuse', new Uniform(0)],
          ['highlight', new Uniform(0)],
          ['shadow', new Uniform(0)],
          ['naturalSaturation', new Uniform(0)]
        ])
      }
    );
    this.exposure = exposure;
    this.brightness = brightness;
    this.contrast = contrast;
    this.saturation = saturation;
    this.temperature = temperature;
    this.tint = tint;
    this.hue = hue;
  }

  /**
   * 设置曝光补偿值
   * @param {number} value - 曝光强度 (-2.0~2.0，默认0)
   * @example 0.5=+0.5档曝光，-1=降低一档曝光
   */
  set exposure(value) {
    this.uniforms.get('exposure').value = value || 0;
  }

  get exposure() {
    return this.uniforms.get('exposure').value;
  }

  /**
   * 设置全局亮度偏移
   * @param {number} value - 亮度系数 (-1.0~1.0，默认0)
   * @description 正值提亮画面，负值压暗画面
   */
  set brightness(value) {
    this.uniforms.get('brightness').value = value || 0;
  }

  get brightness() {
    return this.uniforms.get('brightness').value;
  }

  /**
   * 设置对比度强度
   * @param {number} value - 对比度比例 (0.5~2.0，默认1.0)
   * @description 1.0为原始对比，>1增强对比，<1减弱对比
   */
  set contrast(value) {
    this.uniforms.get('contrast').value = value || 0;
  }

  get contrast() {
    return this.uniforms.get('contrast').value;
  }

  /**
   * 设置色彩饱和度
   * @param {number} value - 饱和度比例 (0.0~2.0，默认1.0)
   * @description 0=黑白，1=正常，>1过饱和
   */
  set saturation(value) {
    this.uniforms.get('saturation').value = value;
  }

  get saturation() {
    return this.uniforms.get('saturation').value;
  }

  /**
   * 设置色温调节
   * @param {number} value - 开尔文温度 (2000~15000，默认6500)
   * @example 2000=暖黄，6500=中性白，15000=冷蓝
   */
  set temperature(value) {
    this.uniforms.get('temperature').value = value;
  }

  get temperature() {
    return this.uniforms.get('temperature').value;
  }

  /**
   * 设置色调偏移
   * @param {number} value - 偏移系数 (-1.0~1.0，默认0)
   * @description 正值偏洋红，负值偏绿
   */
  set tint(value) {
    this.uniforms.get('tint').value = value || 0;
  }

  get tint() {
    return this.uniforms.get('tint').value;
  }

  /**
   * 设置色相旋转角度
   * @param {number} value - 旋转角度 (0~360度)
   * @description 使用3x3色相旋转矩阵实现全色相偏移
   */
  set hue(value) {
    const sin = Math.sin(MathUtils.degToRad(value || 0));
    const cos = Math.cos(MathUtils.degToRad(value || 0));
    this.uniforms.get('hue').value = new Vector3(
      2 * cos,
      -Math.sqrt(3) * sin - cos,
      Math.sqrt(3) * sin - cos
    )
      .addScalar(1)
      .divideScalar(3);
  }

  get hue() {
    return this.uniforms.get('hue').value;
  }
}

export default ColorCorrectEffect;
