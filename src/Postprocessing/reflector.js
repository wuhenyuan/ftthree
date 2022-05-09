/*
 * @Author: wenrongz 2920356983@qq.com
 * @Date: 2022-05-07 11:37:38
 * @LastEditors: wenrongz 2920356983@qq.com
 * @LastEditTime: 2022-05-09 16:49:07
 * @FilePath: \ftthree\src\Viewer\reflector.js
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
 */
import { SSRPass } from 'three/examples/jsm/postprocessing/SSRPass';

/**
 * @description  指定物体对周边环境的镜面反射
 * @param {Array}selects - 网格数组，指定反射的网格
 * @param {number}opacity -  反射通透率0-1
 * @param {number}maxDistance -  反射周边物体的距离
 * @param {boolean}enabled -  反射功能是否开启
 *
 */
class Reflector {
  constructor() {
    this.reflector = null;
  }

  /**
   * @description 开启反射
   * @param {Array}selects - 网格数组，指定反射的网格
   * @param {number}opacity -  反射通透率0-1
   * @param {number}maxDistance -  反射周边物体的距离
   * @param {boolean}enabled -  反射功能是否开启
   * @returns reflector
   */
  static initReflector(selects, opacity, maxDistance, enabled) {
    if (enabled) {
      const reflector = new SSRPass({
        renderer: this.viewer.renderer,
        scene: this.viewer.scene,
        camera: this.viewer.camera,
        width: this.viewer.canvas.clientWidth,
        height: this.viewer.canvas.clientHeight,
        selects,
        opacity,
        maxDistance
      });
      this.reflector = reflector;
      return reflector;
    }
    return null;
  }
}

export default Reflector;
