/*
 * @Description:
 * @Autor: xjh
 * @Date: 2021-09-08 11:03:22
 * @LastEditors: xjh
 * @LastEditTime: 2021-09-08 11:37:29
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
