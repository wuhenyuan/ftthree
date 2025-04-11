import ModelNode from "./ModelNode";
import { NodeMappingType } from "../../enum";

export default class DxfModelNode extends ModelNode {
  static type = NodeMappingType.dxfModel;

  constructor(...args) {
    super(...args);

    this.isDxfModelNode = true;
  }

  serialize() {
    return super.serialize();
  }

  deserialize(data) {
    super.deserialize(data);
  }




}