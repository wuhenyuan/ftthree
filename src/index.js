/*
 * @Description:
 * @Autor: xjh
 * @Date: 2021-08-30 15:57:38
 * @LastEditors: xjh
 * @LastEditTime: 2021-08-30 18:03:29
 */
/**
 * @description 基于three封装的npm私库
 * @param {*} value - dom元素
 * @returns  ftthree
 * @version 1.0.0
 */
import Viewer from './Viewer';

class ftthree {
  constructor(dom) {
    /**
     * @type {Viewer}
     */
    this.viewer = new Viewer(dom);
  }
}
export default ftthree;
