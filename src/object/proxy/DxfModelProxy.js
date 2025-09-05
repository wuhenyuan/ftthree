import { Vector3 } from 'three';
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

  
  focus(time = 1.5, direction = [0.001, 1, 0], expand = 1) {
    super.focus(time, direction, expand);
  }


  attachModel(model, animations) {
    super.attachModel(model, animations);

    this.node.model.rotateX(-Math.PI / 2);
    // this.node.model.scale.set(1,1,1);
    // this.node.scale.set(0.01,0.01,0.01);
    // this._scale = [0.01,0.01,0.01];

    ObjectUtils.utilsSetBoxLocal(this.node, undefined, undefined, true);

    // const bbox = new Box3Mixin().expandByObject(this.node.model, true)
    this.node.model.origin = model.origin;
    this.node.model.bounds = model.bounds;
    this.node.model.hasMissingChars = model.hasMissingChars;
    const box = new Box3Mixin();
    box.min.set((model.bounds.minX - model.origin.x) * 0.001, 0, -(model.bounds.maxY - model.origin.y) * 0.001);
    box.max.set((model.bounds.maxX - model.origin.x) * 0.001, 0, -(model.bounds.minY - model.origin.y) * 0.001);
    const center = box.getCenter(new Vector3()).multiplyScalar(-1);
    this.node.model.position.copy(center);
    this.node.model.position.y = 0.0001;
    box.min.add(center);
    box.max.add(center);
    this.node.model.boxLocal = box;
    this.node.boxLocal = box;
    // this.centerType = 'bottom';
  }
}
