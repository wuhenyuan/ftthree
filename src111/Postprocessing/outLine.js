/*
 * @Author: wenrongz 2920356983@qq.com
 * @Date: 2022-05-07 11:37:38
 * @LastEditors: wenrongz 2920356983@qq.com
 * @LastEditTime: 2023-03-15 14:59:47
 * @FilePath: \ftthree\src\Viewer\reflector.js
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
 */

/**
 * @description 对指定的“子模型元素”，外轮廓高亮显示
 * @param {Viewer} viewer - 场景类
 * @param {string} object - 字符串，“子模型元素”的名称。或者为包含该字符串的数组。
 */
function outLineObject(viewer, object) {
  const effect = viewer.composer;
  effect.composerEnabled = true;
  effect.enableOutlinePass(true); // 其实在sceneconfig配置了的话为啥这里要设置呢。思考ing
  const models = viewer.scene.children;
  const list = [];
  for (let i = 0; i < models.length; i++) {
    models[i].traverse(child => {
      if (child.isMesh && typeof child.name === 'string') {
        if (Array.isArray(object)) {
          for (let c = 0; c < object.length; c++) {
            if (child.name.indexOf(object[c]) === 0) {
              list.push(child);
            }
          }
        } else if (child.name.indexOf(object) === 0) {
          list.push(child);
        }
      }
    });
  }
  if (list === undefined) {
    effect.outlinePass.selectedObjects = [];
  } else if (list.constructor === Array) {
    const selectedObjects = [];
    for (let i = 0; i < list.length; i++) {
      selectedObjects.push(list[i]);
    }
    effect.outlinePass.selectedObjects = selectedObjects;
  } else {
    const selectedObjects = [];
    selectedObjects.push(list);
    effect.outlinePass.selectedObjects = selectedObjects;
  }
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
function setOutlineStyle(composer, options) {
  const { edgeStrength, edgeGlow, edgeThickness, pulsePeriod, visibleEdgeColor, hiddenEdgeColor } =
    options;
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

export { setOutlineStyle, outLineObject };
