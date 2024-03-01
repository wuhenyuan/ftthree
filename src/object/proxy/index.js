import BaseProxy from './BaseProxy';
import ModelProxy from './ModelProxy';
import AmbientLightProxy from './AmbientLightProxy';

/**
 * @param context
 */
export default function registerProxy(context) {
  context.registerProxy(BaseProxy);
  context.registerProxy(ModelProxy);
  context.registerProxy(AmbientLightProxy);
}
