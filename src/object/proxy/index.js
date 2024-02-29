import BaseProxy from './BaseProxy';
import ModelProxy from './ModelProxy';
import LightProxy from './LightProxy';

/**
 * @param context
 */
export default function registerProxy(context) {
  context.registerProxy(BaseProxy);
  context.registerProxy(ModelProxy);
  context.registerProxy(LightProxy);
}
