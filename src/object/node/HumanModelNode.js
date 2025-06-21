import ModelNode from './ModelNode';
import { NodeMappingType } from '../../enum';

export default class HumanModelNode extends ModelNode {
  static type = NodeMappingType.humanModel;

  constructor(...args) {
    super(...args);

    this.isHumanModelNode = true;
  }

  serialize() {
    return super.serialize();
  }

  deserialize(data) {
    super.deserialize(data);
  }
}
