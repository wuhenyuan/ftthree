import { ProxyMappingType } from '../../enum';
// eslint-disable-next-line import/no-cycle
import ModelProxy from './ModelProxy';
import Box3Mixin from '../box/Box3Mixin';
import { ObjectUtils } from '../../utils';

export default class DxfModelProxy extends ModelProxy {
  static type = ProxyMappingType.dxfModel;

  constructor(app, params) {
    super(app, params);
    this.isDxfModel = true;
    this._useStyle = false; // 使用样式标识, 只有设置true, getStyle才有效
    this._styleType = null;
  }

  applyUpate() {}

  deserializeChildren() {
    console.log(111);
  }

  focus(time = 1.5, direction = [0.001, 1, 0], expand = 0.1) {
    super.focus(time, direction, expand);
  }


  attachModel(model, animations) {
    super.attachModel(model, animations);

    this.node.model.rotateX(-Math.PI / 2);
    // this.node.model.scale.set(1,1,1);
    // this.node.scale.set(0.01,0.01,0.01);
    // this._scale = [0.01,0.01,0.01];

    ObjectUtils.utilsSetBoxLocal(this.node, undefined, undefined, true);

    const bbox = new Box3Mixin().expandByObject(this.node.model, true)
    console.log(bbox);

    // this.centerType = 'bottom';
  }
}
