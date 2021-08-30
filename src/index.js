/*
 * @Description:
 * @Autor: xjh
 * @Date: 2021-08-30 15:57:38
 * @LastEditors: xjh
 * @LastEditTime: 2021-08-30 17:50:50
 */
/**
 * @description
 * @param {*} value - 输入值
 * @returns
 * @version 1.0.0
 */
import Viewer from './Viewer';

class ftthree {
  constructor(canvasId) {
    /**
     * @type {THREE.Viewer}
     */
    this.viewer = new Viewer(canvasId);
  }
}
export default ftthree;
