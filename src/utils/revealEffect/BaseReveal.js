import ObjectUtils from '../ObjectUtils';
import BaseUtils from '../BaseUtils';
import MathTool from '../MathTool';

export const AxisMapping = {
  left: 'x',
  right: 'x',
  top: 'y',
  bottom: 'y',
  front: 'z',
  back: 'z'
};

let _IDCounter = 0;

export default class BaseReveal {
  constructor(object) {
    this.enabled = false;
    ObjectUtils.utilsSetBoxLocal(object);
    this.object = object;

    this.object._hasClipEffect = true;
    // 是否最内层的效果设置
    this.object.isDeepestRevealEffect = true;

    this._checkIsDeepest();

    // 是否强制更新
    this.forceUpdate = false;

    this._left = 0;
    this._right = 0;
    this._top = 0;
    this._bottom = 0;
    this._front = 0;
    this._back = 0;

    this._IDCounter = _IDCounter++;
  }

  set enabled(value) {
    this._enabled = !!value;

    if (this._enabled) {
      this._checkIsDeepest();
    }
  }

  get enabled() {
    return this._enabled;
  }

  /**
   * 左平面裁剪的百分比
   */
  set left(value) {
    if (BaseUtils.isNumber(value) || (BaseUtils.isNumberString(value) && this._left !== value)) {
      this._left = MathTool.clamp(value, 0.0, 1.0);
      this.forceUpdate = true;
    }
  }

  get left() {
    return this._left;
  }

  /**
   * 右平面裁剪的百分比
   */
  set right(value) {
    if (BaseUtils.isNumber(value) || (BaseUtils.isNumberString(value) && this._right !== value)) {
      this._right = MathTool.clamp(value, 0.0, 1.0);
      this.forceUpdate = true;
    }
  }

  get right() {
    return this._right;
  }

  /**
   * 上平面裁剪的百分比
   */
  set top(value) {
    if (BaseUtils.isNumber(value) || (BaseUtils.isNumberString(value) && this._top !== value)) {
      this._top = MathTool.clamp(value, 0.0, 1.0);
      this.forceUpdate = true;
    }
  }

  get top() {
    return this._top;
  }

  /**
   * 下平面裁剪的百分比
   */
  set bottom(value) {
    if (BaseUtils.isNumber(value) || (BaseUtils.isNumberString(value) && this._bottom !== value)) {
      this._bottom = MathTool.clamp(value, 0.0, 1.0);
      this.forceUpdate = true;
    }
  }

  get bottom() {
    return this._bottom;
  }

  /**
   * 前平面裁剪的百分比
   */
  set front(value) {
    if (BaseUtils.isNumber(value) || (BaseUtils.isNumberString(value) && this._front !== value)) {
      this._front = MathTool.clamp(value, 0.0, 1.0);
      this.forceUpdate = true;
    }
  }

  get front() {
    return this._front;
  }

  /**
   * 后平面裁剪的百分比
   */
  set back(value) {
    if (BaseUtils.isNumber(value) || (BaseUtils.isNumberString(value) && this._back !== value)) {
      this._back = MathTool.clamp(value, 0.0, 1.0);
      this.forceUpdate = true;
    }
  }

  get back() {
    return this._back;
  }

  /**
   * 检测当前效果设置是否最深层的
   */
  _checkIsDeepest() {
    if (!this._enabled) {
      if (this.object.isDeepestRevealEffect) {
        this.object.isDeepestRevealEffect = false;

        const parents = ObjectUtils.utilsFindParents(
          this.object,
          o => o._hasClipEffect && o !== this.object
        );
        if (parents.length) {
          parents[0].isDeepestRevealEffect = true;
        }
      }
    } else {
      const childs = ObjectUtils.utilsGetObjects(
        this.object,
        o => o.isDeepestRevealEffect && o !== this.object
      );
      if (childs.length) {
        this.object.isDeepestRevealEffect = false;
      } else {
        this.object.isDeepestRevealEffect = true;

        const parents = ObjectUtils.utilsFindParents(
          this.object,
          o => o.isDeepestRevealEffect && o !== this.object
        );
        if (parents.length) {
          parents[0].isDeepestRevealEffect = false;
        }
      }
    }
  }
}
