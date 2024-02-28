import BaseNode from './BaseNode';
import ModelNode from './ModelNode';

/**
 * @param context
 */
export default function registerNode(context) {
  context.registerNode(BaseNode);
  context.registerNode(ModelNode);
}
