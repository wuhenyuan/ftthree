/*
 * @Description:
 * @Autor: xjh
 * @Date: 2021-09-08 11:03:22
 * @LastEditors: xjh
 * @LastEditTime: 2022-09-19 17:05:44
 */
/**
 * DOM utilities used internally.
 * Learned a lot from Leaflet.DomUtil
 *
 * @class
 * @name DomUtil
 */

/**
 * Stop browser event propagation
 *
 * @param  {Event} e - browser event.
 * @returns {Event} e
 */
export function stopPropagation(e) {
  if (e.stopPropagation) {
    e.stopPropagation();
  } else {
    e.cancelBubble = true;
  }
  return this;
}

/**
 * 判断是否为html字符串
 *
 * @param {str} str -
 * @returns {str} 返回正则后的字符串
 */
export function isHTML(str) {
  return /<[a-z\][\s\S]*>/i.test(str);
}

/**
 * 通过布局设置获取dom的位置
 *
 * @param {viewPosition} viewPosition -场景可视范围
 * @returns {positionArr} 返回视图的位置
 */
export function getLogoPosition(viewPosition) {
  let vLeft = 0;
  let vBottom = 0;
  const { position, width, height } = viewPosition;
  const vWidth = Math.floor(window.innerWidth * width);
  const vHeight = Math.floor(window.innerHeight * height);
  switch (position) {
    case 'bottom-right':
      vLeft = Math.floor(window.innerWidth * (1 - width));
      vBottom = Math.floor(window.innerHeight * 0);
      break;
    case 'bottom-left':
      vLeft = Math.floor(window.innerWidth * 0);
      vBottom = Math.floor(window.innerHeight * 0);
      break;
    case 'top-right':
      vLeft = Math.floor(window.innerWidth * (1 - width));
      vBottom = Math.floor(window.innerHeight * (1 - height));
      break;
    case 'top-left':
      vLeft = Math.floor(window.innerWidth * 0);
      vBottom = Math.floor(window.innerHeight * (1 - height));
      break;
    default:
      vLeft = Math.floor(window.innerWidth * 0);
      vBottom = Math.floor(window.innerHeight * 0);
      break;
  }
  return [vWidth, vHeight, vLeft, vBottom];
}
