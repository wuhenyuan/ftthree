import BaseNode from './BaseNode';
import ModelNode from './ModelNode';
import AmbientLightNode from './light/AmbientLightNode';
import DirectionalLightNode from './light/DirectionalLightNode';
import HemisphereLightNode from './light/HemisphereLightNode';
import SpotLightNode from './light/SpotLightNode';
import PointLightNode from './light/PointLightNode';
import SpriteLineNode from './line/SpriteLineNode';
import FlowCurveNode from './line/FlowCurveNode';
import SoildLineNode from './line/SoildLineNode';
import CurveLineNode from './line/CurveLineNode';
import FlowLineNode from './line/FlowLineNode';
import RiverLineNode from './line/RiverLineNode';
import SimpleRiverLineNode from './line/SimpleRiverLineNode';
import RepeatWallNode from './wall/RepeatWallNode';
import EffectGroundNode from './surface/EffectGroundNode';
import BasicHeatMapNode from './surface/BasicHeatMapNode';
import CubeHeatMapNode from './surface/CubeHeatMapNode';
import IconNode from './icon/IconNode';
import SmokeNode from './point/smokeNode';
import SkyFlyLineNode from './line/SkyFlyLineNode';
import RiseCloudNode from './point/RiseCloudNode';
import WeatherNode from './point/weatherNode';
import LayerNode from './LayerNode';
import VolumeLightNode from './light/volumeLight/VolumeLightNode';
import GroupNode from './GroupNode';
import TileSetNode from './TileSetNode';
import TextNode from './TextNode';
import SmogNode from './point/SmogNode';
import MaterialNode from './MaterialNode';
import GuassianNode from './GuassianNode';
import RectAreaLightNode from './light/rectAreaLight/rectAreaLightNode';
import ParticleEmitterNode from './point/ParticleEmitterNode';
import DirectionParticleEmitterNode from './point/DirectionPartocleEmitterNode';
import BoxParticleEmitterNode from './point/BoxParticleEmitterNode';
import TwinIconNode from './TwinIconNode';

// eslint-disable-next-line jsdoc/require-description
/**
 * @param context
 */
export default function registerNode(context) {
  context.registerNode(BaseNode);
  context.registerNode(ModelNode);
  context.registerNode(AmbientLightNode);
  context.registerNode(DirectionalLightNode);
  context.registerNode(HemisphereLightNode);
  context.registerNode(SpotLightNode);
  context.registerNode(PointLightNode);
  context.registerNode(SpriteLineNode);
  context.registerNode(FlowCurveNode);
  context.registerNode(SoildLineNode);
  context.registerNode(CurveLineNode);
  context.registerNode(FlowLineNode);
  context.registerNode(RiverLineNode);
  context.registerNode(SimpleRiverLineNode);
  context.registerNode(RepeatWallNode);
  context.registerNode(EffectGroundNode);
  context.registerNode(BasicHeatMapNode);
  context.registerNode(CubeHeatMapNode);
  context.registerNode(IconNode);
  context.registerNode(SmokeNode);
  context.registerNode(SkyFlyLineNode);
  context.registerNode(RiseCloudNode);
  context.registerNode(WeatherNode);
  context.registerNode(LayerNode);
  context.registerNode(VolumeLightNode);
  context.registerNode(GroupNode);
  context.registerNode(TileSetNode);
  context.registerNode(TextNode);
  context.registerNode(SmogNode);
  context.registerNode(MaterialNode);
  context.registerNode(GuassianNode);
  context.registerNode(RectAreaLightNode);
  context.registerNode(ParticleEmitterNode);
  context.registerNode(DirectionParticleEmitterNode);
  context.registerNode(BoxParticleEmitterNode);
  context.registerNode(TwinIconNode);
}
