import { AxesHelper as Axes } from 'three';
import { BaseUtils } from '../utils';
import BaseHelper from './BaseHelper';

/**
 * @description 坐标轴对象辅助
 */
export default class AxesHelper extends BaseHelper {
  constructor(app) {
    super(app);
    this._size = 1;
    this.node = new Axes(this._size);
    this.node.renderOrder = this.rendererOrder;
    this.visible = false;
    this._position = [0, 1, 0];
    this.ignoreRaycast = true;
    this.node.position.setY(0.2);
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
