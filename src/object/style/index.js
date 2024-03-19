import StandardStyle from './StandardStyle';
import WaterStyle from './WaterStyle';
import MirrorStyle from './MirrorStyle';
import MultiAlphaChannelStyle from './MultiAlphaChannelStyle';

/**
 * @param context
 */
export default function registerStyle(context) {
  context.registerStyle(StandardStyle);
  context.registerStyle(WaterStyle);
  context.registerStyle(MirrorStyle);
  context.registerStyle(MultiAlphaChannelStyle);
}
