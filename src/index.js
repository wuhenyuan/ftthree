/**
 * @description 基于three封装的npm私库
 * @param {*} value - dom元素
 * @return  ftthree
 * @version 1.0.0
 */
import Viewer from "./Viewer";
class ftthree {
  constructor(canvasId) {
    /**
     * @type {THREE.Viewer}
     */
    this.viewer = new Viewer(canvasId);
  }
}
export default ftthree;
