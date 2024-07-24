import { BaseUtils, ObjectUtils } from '../utils';
import Base from '../object/Base';

/**
 * @description 十字线辅助工具
 */
export default class BaseHelper extends Base {
  constructor(app) {
    super(app);
    this.isHelper = true;
    this.offsetY = 0.001;
    this.rendererOrder = 99;
    this._node = null;
  }

  set node(value) {
    if (value && value.isObject3D) {
      this._node = value;
      this._node._helper = this;
    }
  }

  get node() {
    return this._node;
  }

  /**
   * @description 设置/获取圆柱辅助的颜色
   * @param {number|string} value - 颜色
   */
  set color(value) {
    if (BaseUtils.isValid(value)) {
      this.node.material.color.set(value);
      this._color = value;
    }
  }

  get color() {
    return this._color;
  }

  /**
   * @description 设置/获取圆柱辅助的不透明度
   * @param {number} value - 不透明度
   */
  set opacity(value) {
    if (BaseUtils.isColorString(value)) {
      this.node.material.opacity = value;
      this._opacity = value;
      this.node.material.transparent = this._opacity < 1.0;
    }
  }

  get opacity() {
    return this._opacity;
  }

  dispose() {
    if (this.node) ObjectUtils.utilsDisposeMesh(this.node);
  }
}
