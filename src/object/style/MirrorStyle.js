import BaseStyle from './BaseStyle';
import { BaseUtils, MathTool } from '../../utils';

export default class MirrorStyle extends BaseStyle {
  static type = 'Mirror'; // 样式类型

  constructor(object) {
    super(object);

    this._mixBlur = null; // 模糊强度 [0,1];
    this._mixStrength = null; // 反射强度
    this._mixContrast = null; //反射对比度
    this._resolution = null; // 非缓冲分辨率，低=更快，高=更好的质量，更慢
    this._mirror = null; // 镜像环境，0 = 纹理颜色，1 = 拾取环境颜色
    this._metalness = null; // 金属度
    this._color = null; // 颜色

    this.signRegistUpdate = false;
    this.animationKey = `${this.constructor.type}_Update_${this.uuid.toLocaleUpperCase()}`;

    // this.traverse(el => {
    //   this.changeMaterial(el, material => {
    //     material._getOriginal();
    //   });
    // });

    this.applyUpate();
  }

  reset(data) {
    super.reset(data);
  }

  /**
   * @description 设置/获取镜面模糊程度，范围[0, 1]
   * @param {number} value - 模糊程度
   */
  set mixBlur(value) {
    if (this._mixBlur === value) return;
    const _value = MathTool.clamp(BaseUtils.parseFloat(value), 0, 1);
    this._mixBlur = value;

    this.handleCommonProperty('mixBlur', _value);
  }

  get mixBlur() {
    return this._mixBlur;
  }

  /**
   * @description 设置/获取镜像环境, 0 = 纹理颜色，1 = 拾取环境颜色
   * @param {number} value - 模糊程度
   */
  set mirror(value) {
    if (this._mirror === value) return;
    const _value = BaseUtils.parseFloat(value);
    this._mirror = value;

    this.handleCommonProperty('mirror', _value);
  }

  get mirror() {
    return this._mirror;
  }

  /**
   * @description 设置/获取反射对比度
   * @param {number} value - 对比度
   */
  set mixContrast(value) {
    if (this._mixContrast === value) return;
    const _value = BaseUtils.parseFloat(value);
    this._mixContrast = value;

    this.handleCommonProperty('mixContrast', _value);
  }

  get mixContrast() {
    return this._mixContrast;
  }

  /**
   * @description 设置/获取反射强度
   * @param {number} value - 反射强度
   */
  set mixStrength(value) {
    if (this._mixStrength === value) return;
    const _value = BaseUtils.parseFloat(value);
    this._mixStrength = value;

    this.handleCommonProperty('mixStrength', _value);
  }

  get mixStrength() {
    return this._mixStrength;
  }

  applyCommonProperty(material, property, value) {
    const _value = value;
    // const _value = value || material._getOriginal().reflectorProps.value;
    if (_value === undefined) return;
    if (material.reflectorProps && material.reflectorProps[property] !== undefined) {
      material.reflectorProps[property] = _value;

      if (property === 'mixBlur') {
        if (value === 1.0) {
          material.reflectorProps.minDepthThreshold = 0.01;
          material.reflectorProps.maxDepthThreshold = 0.01;
        } else {
          material.reflectorProps.minDepthThreshold = 0.7;
          material.reflectorProps.maxDepthThreshold = 1.0;
        }
      }
    }
  }

  /**
   * @description 设置/获取金属度
   * @param {number} value - 金属强度[0, 1]
   */
  set metalness(value) {
    const _value = MathTool.clamp(BaseUtils.parseFloat(value), 0, 1);
    if (this._metalness === value) return;
    this._metalness = value;

    this.traverse(el => {
      if (!el.userData?.skipStyle) {
        this.changeMaterial(el, material => {
          material.metalness = _value;
        });
      }
    });
  }

  get metalness() {
    return this._metalness;
  }

  /**
   * @description 设置/获取镜面效果分辨率
   * @param {number} value - 分辨率大小
   */
  set resolution(value) {
    if (this._resolution === value) return;
    const _value = BaseUtils.parseFloat(value);
    this._resolution = value;

    this.traverse(el => {
      if (!el.userData?.skipStyle) {
        this.changeMaterial(el, material => {
          if (material.fbo1) {
            material.fbo1.setSize(_value, _value);
            material.fbo1.depthTexture.image.width = value;
            material.fbo1.depthTexture.image.height = value;
          }
          if (material.fbo2) material.fbo2.setSize(_value, _value);
          material.kawaseBlurPass.setSize(400, 100);
        });
      }
    });
  }

  get resolution() {
    return this._resolution;
  }

  get mirror() {
    return this.object?.mirror;
  }

  applyColor(material, color) {
    if (!material) return;
    if (!color) return;
    if (material.color && material.color.isColor) {
      material.color.copy(color);
    }
  }

  applyUpate() {
    if (!this.signRegistUpdate) {
      // 注册动画
      this.signRegistUpdate = true;
      this.object.app.animationManager.regist(this.animationKey, () => {
        if (this.mirror) {
          this.mirror.material.update();
        }
      });
    }
  }
}
