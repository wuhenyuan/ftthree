/*
 * @Author: wenrongz 2920356983@qq.com
 * @Date: 2022-05-07 11:37:38
 * @LastEditors: wenrongz 2920356983@qq.com
 * @LastEditTime: 2022-05-10 16:20:23
 * @FilePath: \ftthree\src\Viewer\reflector.js
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
 */
import { SSRPass } from 'three/examples/jsm/postprocessing/SSRPass';

/**
 * @description  指定物体对周边环境的镜面反射
 * @param {object}viewer - 场景类
 */
class Reflector {
  constructor(viewer) {
    const { scene, camera, renderer, canvas } = viewer;
    this.scene = scene;
    this.camera = camera;
    this.renderer = renderer;
    this.canvas = canvas;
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
        renderer: this.renderer,
        scene: this.scene,
        camera: this.camera,
        width: this.canvas.clientWidth,
        height: this.canvas.clientHeight,
        selects,
        opacity,
        maxDistance
      });
      return reflector;
    }
    return null;
  }
}

export default Reflector;
