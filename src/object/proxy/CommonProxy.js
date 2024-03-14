import EffectProxy from './EffectProxy';
import { StyleMappingType } from '../../enum';

/**
 * 公共代理（模型子节点）
 */
export default class CommonProxy extends EffectProxy {
  static type = 'Common';

  constructor(app, params) {
    super(app, params);

    this.isCommonProxy = true;
    this._useStyle = true;
    this._styleType = StyleMappingType[this.constructor.type]; // 当前样式类型， 需设置useStyle为true
  }

  async deserialize(data) {
    super.deserialize(data);
    if (this.node?.isMesh) {
      // 待补充
    }
  }
}
