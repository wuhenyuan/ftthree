import BaseProxy from './BaseProxy';
import ModelProxy from './ModelProxy';
import AmbientLightProxy from './AmbientLightProxy';
import DirectionalLightProxy from './DirectionalLightProxy';
import HemisphereLightProxy from './HemisphereLightProxy';
import PointLightProxy from './PointLightProxy';
import SpotLightProxy from './SpotLightProxy';
import SpriteLineProxy from './line/SpriteLineProxy';
import CommonProxy from './CommonProxy';

/**
 * @param context
 */
export default function registerProxy(context) {
  context.registerProxy(BaseProxy);
  context.registerProxy(ModelProxy);
  context.registerProxy(AmbientLightProxy);
  context.registerProxy(DirectionalLightProxy);
  context.registerProxy(PointLightProxy);
  context.registerProxy(HemisphereLightProxy);
  context.registerProxy(SpotLightProxy);
  context.registerProxy(SpriteLineProxy);
  context.registerProxy(CommonProxy);
}
