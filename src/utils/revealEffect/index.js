import { Color } from 'three';
import BaseUtils from '../BaseUtils';
import ClipEffect from './ClipEffect';
// eslint-disable-next-line import/no-cycle
import DissolveEffect from './DissolveEffect';

const Types = [
  'Clip', // 裁剪效果，默认裁剪
  'Dissolve' // 溶解效果
];

export default class RevealEffect {
  constructor(node, app) {
    this.node = node;
    this.app = app;
    this._type = 'Clip';
    this._left = 0;
    this._right = 0;
    this._top = 0;
    this._bottom = 0;
    this._front = 0;
    this._back = 0;
    this._currEffect = null;
    this._color = new Color(1, 0, 0);
    this._density = 1.0;
    this._size = 0.28;
    this._enabled = false;
  }

  set enabled(value) {
    this._enabled = !!value;

    if (this._enabled) {
      this._setCurrEffect();
    }
  }

  get enabled() {
    return this._enabled;
  }

  _setCurrEffect() {
    if (this._currEffect) this._currEffect.enabled = false;
    if (this.type === `Clip`) this._currEffect = this._clipEffect;
    if (this.type === `Dissolve`) this._currEffect = this._dissolveEffect;
    if (this._currEffect) this._currEffect.enabled = this._enabled;
  }

  deserialize(data) {
    if (!data.revealEffect) return;
    this.type = data.revealEffect.type;
    this.enabled = data.revealEffect.enabled;
    this.left = data.revealEffect.left;
    this.right = data.revealEffect.right;
    this.top = data.revealEffect.top;
    this.bottom = data.revealEffect.bottom;
    this.front = data.revealEffect.front;
    this.back = data.revealEffect.back;
  }

  set type(value) {
    if (!Types.includes(value)) {
      console.warn(`类型设置错误，${value}`);
      return;
    }
    if (value === `Dissolve` && this.node.isIconNode) {
      console.warn(`图标无法设置该类型, ${value}`);
      return;
    }
    this._type = value;
    this._setCurrEffect();
    this._update(`left`);
    this._update(`right`);
    this._update(`top`);
    this._update(`bottom`);
    this._update(`front`);
    this._update(`back`);
    if (this._type === 'Dissolve') {
      this._update(`color`);
      this._update(`density`);
      this._update(`size`);
    }
  }

  get type() {
    return this._type;
  }

  _createEffect() {
    if (this.type === `Clip`) {
      if (!this._clipEffect) this._clipEffect = new ClipEffect(this.node, this.app);
    }

    if (this.type === `Dissolve`) {
      if (!this._dissolveEffect) this._dissolveEffect = new DissolveEffect(this.node, this.app);
    }

    this._setCurrEffect();
  }

  _update(orientation) {
    if (this._currEffect) {
      this._currEffect[orientation] = this[orientation];
    }
  }

  /**
   * @description 设置/获取对象左剖切面比例[0,1]
   * @param {string} value - 剖切面比例
   */
  set left(value) {
    if (BaseUtils.isNumber(value) || (BaseUtils.isNumberString(value) && this._left !== value)) {
      this._createEffect();
      this._left = value;
      this._update(`left`);
    }
  }

  get left() {
    return this._left;
  }

  /**
   * @description 设置/获取对象右剖切面比例[0,1]
   * @param {string} value - 剖切面比例
   */
  set right(value) {
    if (BaseUtils.isNumber(value) || (BaseUtils.isNumberString(value) && this._right !== value)) {
      this._createEffect();
      this._right = value;
      this._update(`right`);
    }
  }

  get right() {
    return this._right;
  }

  /**
   * @description 设置/获取对象上剖切面比例[0,1]
   * @param {string} value - 剖切面比例
   */
  set top(value) {
    if (BaseUtils.isNumber(value) || (BaseUtils.isNumberString(value) && this._top !== value)) {
      this._createEffect();
      this._top = value;
      this._update(`top`);
    }
  }

  get top() {
    return this._top;
  }

  /**
   * @description 设置/获取对象下剖切面比例[0,1]
   * @param {string} value - 剖切面比例
   */
  set bottom(value) {
    if (BaseUtils.isNumber(value) || (BaseUtils.isNumberString(value) && this._bottom !== value)) {
      this._createEffect();
      this._bottom = value;
      this._update(`bottom`);
    }
  }

  get bottom() {
    return this._bottom;
  }

  /**
   * @description 设置/获取对象前剖切面比例[0,1]
   * @param {string} value - 剖切面比例
   */
  set front(value) {
    if (this.node.isIcon) return;
    if (BaseUtils.isNumber(value) || (BaseUtils.isNumberString(value) && this._front !== value)) {
      this._createEffect();
      this._front = value;
      this._update(`front`);
    }
  }

  get front() {
    return this._front;
  }

  /**
   * @description 设置/获取对象后剖切面比例[0,1]
   * @param {string} value - 剖切面比例
   */
  set back(value) {
    if (this.node.isIcon) return;
    if (BaseUtils.isNumber(value) || (BaseUtils.isNumberString(value) && this._back !== value)) {
      this._createEffect();
      this._back = value;
      this._update(`back`);
    }
  }

  get back() {
    return this._back;
  }

  set color(value) {
    if (!this._currEffect || this.type !== 'Dissolve') return;
    if (BaseUtils.isColorString(value)) {
      this._createEffect();
      this._color = value;
      this._currEffect.color = value;
    }
  }

  get color() {
    return this._color;
  }

  set density(value) {
    if (!this._currEffect || this.type !== 'Dissolve') return;
    if (BaseUtils.isNumber(value) || (BaseUtils.isNumberString(value) && this._density !== value)) {
      this._createEffect();
      this._density = value;
      this._currEffect.density = value;
    }
  }

  get density() {
    return this._density;
  }

  set size(value) {
    if (!this._currEffect || this.type !== 'Dissolve') return;
    if (BaseUtils.isNumber(value) || (BaseUtils.isNumberString(value) && this._size !== value)) {
      this._createEffect();
      this._size = value;
      this._currEffect.size = value;
    }
  }

  get size() {
    return this._size;
  }
}
