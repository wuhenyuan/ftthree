/*
 * @Author: wenrongz 2920356983@qq.com
 * @Date: 2022-05-07 11:37:38
 * @LastEditors: wenrongz 2920356983@qq.com
 * @LastEditTime: 2022-06-02 11:57:04
 * @FilePath: \ftthree\src\Viewer\reflector.js
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
 */

/**
 * @description  轮廓高亮效果设置
 */
class OutLine {
  /**
   * @description 对指定的“子模型元素”，外轮廓高亮显示
   * @param composer - 后处理效果类
   * @param {object} object - 子模型元素
   */
  static addOutLineObject(composer, object) {
    const effect = composer;
    effect.composerEnabled = true;
    effect.enableOutlinePass(true);
    effect.outlinePass.selectedObjects = [object];
  }

  /**
   * @description 设置外轮廓高亮的样式
   * @param composer - 后处理效果类
   * @param {*} options - 样式参数
   * @param {number} options.edgeStrength - 外轮廓高亮的强度
   * @param {number} options.edgeGlow -  光晕
   * @param {number} options.edgeThickness - 粗细
   * @param {number} options.pulsePeriod -  闪烁（0为不闪烁，一直常显）
   * @param {*} options.visibleEdgeColor -  外轮廓颜色
   * @param {*} options.hiddenEdgeColor- -  被挡住的颜色
   */
  static setOutlineStyle(composer, options) {
    const {
      edgeStrength,
      edgeGlow,
      edgeThickness,
      pulsePeriod,
      visibleEdgeColor,
      hiddenEdgeColor
    } = options;
    const effect = composer;
    effect.composerEnabled = true;
    effect.enableOutlinePass(true);
    effect.outlinePass.edgeStrength = edgeStrength;
    effect.outlinePass.edgeGlow = edgeGlow;
    effect.outlinePass.edgeThickness = edgeThickness;
    effect.outlinePass.pulsePeriod = pulsePeriod; // 0: don't pulse
    effect.outlinePass.visibleEdgeColor.set(visibleEdgeColor);
    effect.outlinePass.hiddenEdgeColor.set(hiddenEdgeColor);
  }
}

export default OutLine;
