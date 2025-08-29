/*
 * @Author: xiejiahao john@frontop.cn
 * @Date: 2024-05-08 11:23:58
 * @LastEditors: xiejiahao john@frontop.cn
 * @LastEditTime: 2024-05-08 11:30:25
 * @FilePath: \ftthree\src\object\proxy\index.js
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
 */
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
import PathPointHeatMapProxy from './line/PathPointHeatMapProxy';
import CurveLineProxy from './line/CurveLineProxy';
import RiverLineProxy from './line/RiverLineProxy';
import SimpleRiverLineProxy from './line/SimpleRiverLineProxy';
import RepeatWallProxy from './wall/RepeatWallProxy';
import CircularRepeatWallProxy from './wall/CircularRepeatWallProxy';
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
import TileSetProxy from './TileSetProxy';
import TextProxy from './TextProxy';
import SmogProxy from './point/SmogProxy';
import MaterialProxy from './MaterialProxy';
import ProjectVideoProxy from './ProjectVideoProxy';
import FlowLineProxy from './line/FlowLineProxy';
import GuassianProxy from './GuassianProxy';
import RectAreaLightProxy from './RectAreaLightProxy';
import VisualBoxProxy from './VisualBoxProxy';
import TwinIconProxy from './TwinIconProxy';
import TwinRunnerProxy from './TwinRunnerProxy';
import TwinPanelIconProxy from './TwinPanelIconProxy';
import ParticleSystemProxy from './point/ParticleSystemProxy';
import DirectionParticleEmitterProxy from './point/DirectionParticleEmitterproxy';
import RevealProxy from './RevealProxy';
import BarHeatMapProxy from './BarHeatMapProxy';
import PeriodictableProxy from './PeriodictableProxy';
import IndustrialModelProxy from './IndustrialModelProxy';
import IndustrialGroupProxy from './IndustrialGroupProxy';
import IndustrialUnitProxy from './IndustrialUnitProxy';
import DxfModelProxy from './DxfModelProxy';
import HumanModelProxy from './HumanModelProxy';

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
  context.registerProxy(PathPointHeatMapProxy);
  context.registerProxy(CurveLineProxy);
  context.registerProxy(FlowLineProxy);
  context.registerProxy(RiverLineProxy);
  context.registerProxy(SimpleRiverLineProxy);
  context.registerProxy(RepeatWallProxy);
  context.registerProxy(CircularRepeatWallProxy);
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
  context.registerProxy(TileSetProxy);
  context.registerProxy(TextProxy);
  context.registerProxy(SmogProxy);
  context.registerProxy(MaterialProxy);
  context.registerProxy(ProjectVideoProxy);
  context.registerProxy(GuassianProxy);
  context.registerProxy(RectAreaLightProxy);
  context.registerProxy(TwinIconProxy);
  context.registerProxy(TwinRunnerProxy);
  context.registerProxy(TwinPanelIconProxy);
  context.registerProxy(ParticleSystemProxy);
  context.registerProxy(DirectionParticleEmitterProxy);
  context.registerProxy(RevealProxy);
  context.registerProxy(BarHeatMapProxy);
  context.registerProxy(PeriodictableProxy);
  context.registerProxy(IndustrialModelProxy);
  context.registerProxy(IndustrialGroupProxy);
  context.registerProxy(IndustrialUnitProxy);
  context.registerProxy(VisualBoxProxy);
  context.registerProxy(DxfModelProxy);
  context.registerProxy(HumanModelProxy);
}
