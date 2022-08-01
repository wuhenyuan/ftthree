/*
 * @Author: wenrongz 2920356983@qq.com
 * @Date: 2022-07-21 15:13:16
 * @LastEditors: wenrongz 2920356983@qq.com
 * @LastEditTime: 2022-07-21 15:22:02
 * @FilePath: \ftthree\src\Viewer\VerticalOrigin.js
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AEEXPO
 */

/**
 * @description 原点相对于对象的垂直位置，将水平原点设置为LEFT或者RIGHT将在锚点位置的顶部或者底部显示css3d窗口
 */
const VerticalOrigin = {
  /**
   * @description 原点位于对象的水平中心
   */
  CENTER: 0,
  /**
   * @description 原点位于对象的底部
   */
  BOTTOM: 1,
  /**
   * @description 原点位于对象的顶部
   */
  TOP: 2
};

export default VerticalOrigin;
