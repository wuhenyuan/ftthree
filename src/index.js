/**
 * @description
 * @param {*} value - 输入值
 * @return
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
