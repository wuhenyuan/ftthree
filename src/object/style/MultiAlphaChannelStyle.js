import MultiAlphaChannelMaterial from '../../materials/MultiAlphaChannelMaterial';
import MaterialStyle from './MaterialStyle';
import { BaseUtils } from '../../utils';

export default class MultiAlphaChannelStyle extends MaterialStyle {
  static type = 'MultiAlphaChannel'; // 样式类型

  constructor(object) {
    super(object);

    // this.content = [];

    this._color = null; // 颜色
    this._alphaMap = `default`; // 透明通道1
    this._alphaMap1 = `default`; // 透明通道2
    this._intensity = null; // 整体强度
    this._speed = null; // 运动速度
    this._density = null; // 通道1的密度
    this._density1 = null; // 通道2的密度

    // this.signRegistUpdate = false;
    // this.animationKey = `${this.constructor.type}_Update_${this.uuid.toLocaleUpperCase()}`;

    // this.applyUpate();
    this.entering = false;
  }

  reset(data) {
    // super.reset(data);
    this.resetProperties(
      ['color', 'alphaMap', 'alphaMap1', 'intensity', 'speed', 'density', 'density1'],
      data
    );
  }

  enter() {
    if (this.entering) return;
    this.traverse(el => {
      if (el.isMesh) {
        this.materialConvert(el);
      }
    });

    this.entering = true;
  }

  // 材质转换
  materialConvert(target) {
    const _multiAlpha = target._multiAlpha || this.node._multiAlpha;
    if (!_multiAlpha) {
      target._multiAlpha = { material: new MultiAlphaChannelMaterial() };
    }
    if (!target._multiAlpha) target._multiAlpha = _multiAlpha;
    

    target._multiAlpha.material.visible = true;
    target.material = target._multiAlpha.material;
  }

  // 材质被切换后处理
  exit() {
    this.traverse(el => {
      if (el._multiAlpha) el._multiAlpha.material.visible = false;
    });

    this.entering = false;
  }

  /**
   * @description 设置/获取通道1灰度贴图（透明度贴图）资源路径, 黑色：完全透明；白色：完全不透明, 取消贴图设置null
   * @param {string|null} value - url
   */
  set alphaMap(value) {
    if ((value === this._alphaMap && value !== null) || value === 'default') return;
    this._alphaMap = value;
    super.handleMapProperty('alphaMap', value);
  }

  get alphaMap() {
    return this._alphaMap;
  }

  /**
   * @description 设置/获取通道2灰度贴图（透明度贴图）资源路径, 黑色：完全透明；白色：完全不透明, 取消贴图设置null
   * @param {string|null} value - url
   */
  set alphaMap1(value) {
    if ((value === this._alphaMap1 && value !== null) || value === 'default') return;
    this._alphaMap1 = value;
    super.handleMapProperty('alphaMap1', value);
  }

  get alphaMap1() {
    return this._alphaMap1;
  }

  /**
   * @description 设置/获取整体的贴图强度
   * @param {number} value - 贴图强度
   */
  set intensity(value) {
    const _value = BaseUtils.parseFloat(value);
    if (this._intensity === value) return;
    this._intensity = value;

    this.handleCommonProperty('intensity', _value);
  }

  get intensity() {
    return this._intensity || this.object.node?.material?.intensity;
  }

  /**
   * @description 设置/获取动画速度
   * @param {number} value - 速度
   */
  set speed(value) {
    const _value = BaseUtils.parseFloat(value);
    if (this._speed === value) return;
    this._speed = value;

    this.handleCommonProperty('speed', _value);
  }

  get speed() {
    return this._speed || this.object.node?.material?.speed;
  }

  /**
   * @description 设置/获取通道1密度
   * @param {number} value - 通道1密度
   */
  set density(value) {
    const _value = BaseUtils.parseFloat(value);
    if (this._density === value) return;
    this._density = value;

    this.handleCommonProperty('density', _value);
  }

  get density() {
    return this._density || this.object.node?.material?.density;
  }

  /**
   * @description 设置/获取通道2密度
   * @param {number} value - 通道2密度
   */
  set density1(value) {
    const _value = BaseUtils.parseFloat(value);
    if (this._density1 === value) return;
    this._density1 = value;

    this.handleCommonProperty('density1', _value);
  }

  get density1() {
    return this._density1 || this.object.node?.material?.density1;
  }

  applyCommonProperty(material, property, value) {
    material[property] = value;
  }

  applyUpate() {}
}
