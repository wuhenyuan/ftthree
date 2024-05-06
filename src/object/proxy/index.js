import BaseProxy from './BaseProxy';
import ModelProxy from './ModelProxy';
import AmbientLightProxy from './AmbientLightProxy';
import DirectionalLightProxy from './DirectionalLightProxy';
import HemisphereLightProxy from './HemisphereLightProxy';
import PointLightProxy from './PointLightProxy';
import SpotLightProxy from './SpotLightProxy';
import SpriteLineProxy from './line/SpriteLineProxy';
import FlowCurveProxy from './line/FlowCurveProxy';
import SoildLineProxy from './line/SoildLineProxy';
import RepeatWallProxy from './wall/RepeatWallProxy';
import EffectGroundProxy from './surface/EffectGroundProxy';
import BasicHeatMapProxy from './surface/BasicHeatMapProxy';
import CubeHeatMapProxy from './surface/CubeHeatMapProxy';
import CommonProxy from './CommonProxy';
import IconProxy from './IconProxy';
import SmokeProxy from './point/SmokeProxy';
import SkyFlyLineProxy from './line/SkyFlyLineProxy';
import RiseCloudProxy from './point/RiseCloudProxy';
import WeatherProxy from './point/WeatherProxy';
import LayerProxy from './LayerProxy';
import VolumeLightProxy from './VolumeLightProxy';
import GroupProxy from './GroupProxy';
import LightIconProxy from './LightIconProxy';

// eslint-disable-next-line jsdoc/require-description
/**
 * @param context - 可创建代理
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
  context.registerProxy(FlowCurveProxy);
  context.registerProxy(SoildLineProxy);
  context.registerProxy(RepeatWallProxy);
  context.registerProxy(EffectGroundProxy);
  context.registerProxy(BasicHeatMapProxy);
  context.registerProxy(CubeHeatMapProxy);
  context.registerProxy(CommonProxy);
  context.registerProxy(IconProxy);
  context.registerProxy(SmokeProxy);
  context.registerProxy(SkyFlyLineProxy);
  context.registerProxy(RiseCloudProxy);
  context.registerProxy(WeatherProxy);
  context.registerProxy(LayerProxy);
  context.registerProxy(VolumeLightProxy);
  context.registerProxy(GroupProxy);
  context.registerProxy(LightIconProxy);
}
