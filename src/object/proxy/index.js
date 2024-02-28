import BaseProxy from './BaseProxy';
import ModelProxy from './ModelProxy';

/**
 * @param context
 */
export default function registerProxy(context) {
  context.registerProxy(BaseProxy);
  context.registerProxy(ModelProxy);
}
