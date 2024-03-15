import StandardStyle from './StandardStyle';
import WaterStyle from './WaterStyle';

/**
 * @param context
 */
export default function registerStyle(context) {
  context.registerStyle(StandardStyle);
  context.registerStyle(WaterStyle);
}
