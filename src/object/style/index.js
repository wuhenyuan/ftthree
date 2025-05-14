import StandardStyle from './StandardStyle';
import WaterStyle from './WaterStyle';
import MirrorStyle from './MirrorStyle';
import MultiAlphaChannelStyle from './MultiAlphaChannelStyle';
import IconStyle from './IconStyle';
import LightIconStyle from './LightIconStyle';
import GlossStyle from './GlossStyle';
// eslint-disable-next-line import/no-cycle
import Water2Style from './Water2Style';
import TwinIconStyle from './TwinIconStyle';
import TwinPanelIconStyle from './TwinPanelIconStyle';

/**
 * @param context - 可创建样式
 */
export default function registerStyle(context) {
  context.registerStyle(StandardStyle);
  context.registerStyle(WaterStyle);
  context.registerStyle(MirrorStyle);
  context.registerStyle(MultiAlphaChannelStyle);
  context.registerStyle(IconStyle);
  context.registerStyle(LightIconStyle);
  context.registerStyle(GlossStyle);
  context.registerStyle(Water2Style);
  context.registerStyle(TwinIconStyle);
  context.registerStyle(TwinPanelIconStyle);
}
