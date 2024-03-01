import BaseNode from './BaseNode';
import ModelNode from './ModelNode';
import AmbientLightNode from '../light/AmbientLightNode';

/**
 * @param context
 */
export default function registerNode(context) {
  context.registerNode(BaseNode);
  context.registerNode(ModelNode);
  context.registerNode(AmbientLightNode);
}
