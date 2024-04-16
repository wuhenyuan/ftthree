import { AxesHelper as Axes } from 'three';
import { BaseUtils } from '../utils';
import BaseHelper from './BaseHelper';

/**
 * @description 坐标轴对象辅助
 */
export default class AxesHelper extends BaseHelper {
  constructor() {
    super();
    this._size = 1;
    this.node = new Axes(this._size);
    this.node.renderOrder = this.rendererOrder;
    this.node.ignoreRaycast = this.ignoreRaycast;
    this.visible = false;
    this._position = [0, 0, 0];
  }

  set size(value) {
    if (BaseUtils.isNumber(value)) {
      this.scale = [value, value, value];
      this._size = value;
    }
  }

  get size() {
    return this._size;
  }
}
