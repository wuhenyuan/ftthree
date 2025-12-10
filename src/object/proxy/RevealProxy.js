import BaseProxy from './BaseProxy';
// eslint-disable-next-line import/no-cycle
import RevealEffect from '../../utils/revealEffect';
/**
 * 显示效果控制
 *
 */
export default class RevealProxy extends BaseProxy {
  constructor(app, params) {
    super(app, params);
    this.isReveal = true;
  }

  async deserialize(data) {
    if (this.node) {
      super.deserialize(data);
      if (this.isModel && !this.isInstanced) {
        // 默认是裁剪类型
        // this.revealEffect = new RevealEffect(this.node, this.app);
        // this.revealEffect.deserialize(data);

        this.revealEffect = {};
      }
    }
  }
}
