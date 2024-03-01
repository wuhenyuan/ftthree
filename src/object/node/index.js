import BaseNode from './BaseNode';
import ModelNode from './ModelNode';
import LightNode from './LightNode';

/**
 * @param context
 */
export default function registerNode(context) {
  context.registerNode(BaseNode);
  context.registerNode(ModelNode);
  context.registerNode(LightNode);
}
