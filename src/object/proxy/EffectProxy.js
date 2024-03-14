import BaseProxy from './BaseProxy';
import { BaseUtils } from '../../utils';

/**
 * 基于节点的效果控制
 * 
 */
export default class EffectProxy extends BaseProxy {
  constructor(app, params) {
    super(app, params);
    this._glow = false;
  }

   /**
    * @description 设置/获取对象是否泛光
    * @param {boolean} value - 是否泛光
    */
  set glow(value) {
    const _value = BaseUtils.parseBoolean(value);
    if (_value === this._glow || !this.node) return;
    this._glow = value;
    this.node._setGlow(value);
  }

  get glow() {
    return this._glow;
  }

  async deserialize(data) {
    super.deserialize(data);
    if (this.node) {
      this.glow = data.glow;
    }
  }

}
