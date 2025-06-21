import { ProxyMappingType } from '../../enum';
// eslint-disable-next-line import/no-cycle
import ModelProxy from './ModelProxy';

export default class HumanModelProxy extends ModelProxy {
  static type = ProxyMappingType.humanModel;

  constructor(app, params) {
    super(app, params);
    this.isHumanModel = true;
    // this._styleType = StyleMappingType[this.constructor.type]; // 当前样式类型， 需设置useStyle为true
  }
}
