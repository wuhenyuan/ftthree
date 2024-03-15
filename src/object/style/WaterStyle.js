import BaseStyle from './BaseStyle';
import { BaseUtils } from '../../utils';

export default class WaterStyle extends BaseStyle {
  static type = 'Water'; // 样式类型

  constructor(object) {
    super(object);

    this._waterColor = null; // 水颜色
    this._sunColor = null;  // 太阳颜色
    this._alpha = null;  // 水面透明度
    this._distortionScale = null;  // 波浪强度
    this._size = null;  // 波浪密度
    this._direction = 1;  // 流向 1正向 -1反向
    this._flowSpeed = 60;

    this.signRegistUpdate = false;
    this.animationKey = `${this.constructor.type}_Update_${this.uuid.toLocaleUpperCase()}`;

    this.traverse(el => {
      this.changeMaterial(el, material => {
        material._getOriginal();
      });
    });

    this.applyUpdate();
  }

  reset(data) {
    super.reset(data);
  }

  /**
   * @description 设置/获取水的颜色
   * @param {number|string|Color} value - 水颜色
   */
  set waterColor(value) {
    if (value === this._waterColor) return;
    const c = BaseUtils.parseColor(value);
    this._waterColor = value;

    this.traverse(el => {
      if (!el.userData?.skipStyle) {
        this.changeMaterial(el, material => {
          this.applyColor2(material, 'waterColor', c);
        });
      }
    });
  }

  get waterColor() {
    return this._waterColor;
  }

  /**
   * @description 设置/获取太阳光的颜色
   * @param {number|string|Color} value - 太阳光颜色
   */
  set sunColor(value) {
    if (value === this._sunColor) return;
    const c = BaseUtils.parseColor(value);
    this._sunColor = value;

    this.traverse(el => {
      if (!el.userData?.skipStyle) {
        this.changeMaterial(el, material => {
          this.applyColor2(material, 'sunColor', c);
        });
      }
    });
  }

  get sunColor() {
    return this._sunColor;
  }

  /**
   * @description 设置/获取水的透明度
   * @param {number} value - 透明度
   */
  set alpha(value) {
    if (this._alpha === value) return;
    const _value = BaseUtils.parseFloat(value);
    this._alpha = value;

    this.handleCommonProperty('alpha', _value);
  }

  get alpha() {
    return this._alpha;
  }

  /**
   * @description 设置/获取波浪的强度
   * @param {number} value - 波浪的强度
   */
  set distortionScale(value) {
    if (this._distortionScale === value) return;
    const _value = BaseUtils.parseFloat(value);
    this._distortionScale = value;

    this.handleCommonProperty('distortionScale', _value);
  }

  get distortionScale() {
    return this._distortionScale;
  }

  /**
   * @description 设置/获取波浪的密度
   * @param {number} value - 波浪的密度
   */
  set size(value) {
    if (this._size === value) return;
    const _value = BaseUtils.parseFloat(value);
    this._size = value;

    this.handleCommonProperty('size', _value);
  }

  get size() {
    return this._size;
  }

  /**
   * @description 设置/获取水流向
   * @param {number} value - 1 正向 -1 反向
   */
  set direction(value) {
    if (this._direction === value) return;
    this._direction = value;
  }

  get direction() {
    return this._direction;
  }

  /**
   * @description 设置/获取水流速度
   * @param {number} value -流速
   */
  set flowSpeed(value) {
    if (this._direction === value) return;
    this._flowSpeed = value;
  }

  get flowSpeed() {
    return this._flowSpeed;
  }

  applyCommonProperty(material, property, value) {
    const _value = value || material._getOriginal().uniforms[property].value;
    if (!_value) return;
    if (material.uniforms && material.uniforms[property]) {
      material.uniforms[property].value = _value;

      if (property === 'alpha') {
        material.transparent = _value < 1.0;
        material.needsUpdate = true;
      }
    }
  }

  applyColor2(material, property, color) {
    if (!material) return;
    const _color = color || material._getOriginal().uniforms[property].value;
    if (!_color) return;
    if (
      material.uniforms &&
      material.uniforms[property] &&
      material.uniforms[property].value.isColor
    ) {
      material.uniforms[property].value.copy(_color);
    }
  }

  get water() {
    return this.object?.water;
  }

  applyUpdate() {
    if (!this.signRegistUpdate) {
      // 注册动画
      this.signRegistUpdate = true;
      this.object.app.animationManager.regist(this.animationKey, () => {
        if(this.water) {  
          this.water.material.uniforms.time.value += this.flowSpeed * this.direction * 0.0005;
        }
      });
    }
    // if (this.signRegistUpdate) {
    //   // 移除动画
    //   this.object.app.animationManager.unload(this.animationKey);
    //   this.signRegistUpdate = false;
    // }
  }
}
