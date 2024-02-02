/*
 * @Author: wenrongz 2920356983@qq.com
 * @Date: 2024-01-31 14:54:53
 * @LastEditors: wenrongz 2920356983@qq.com
 * @LastEditTime: 2024-02-02 17:28:44
 * @FilePath: \ftthree\src\app\app.js
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
 */

import { Scene } from 'three';
import Camera from './camera';

class App {
  /**
   * @param {object} param
   * @param options
   */
  constructor(options) {
    /**
     * @description 版本号
     * @type {REVISION}
     */
    this.REVISION = `1.0.0-alpha.0`;

    const isDOM = options.dom instanceof HTMLElement;
    /**
     * @description 场景canvas对象
     * @type {HTMLCanvasElement}
     */
    this.canvas = isDOM ? options.dom : document.getElementById(options.dom);

    const items = new WeakMap(); // 类部分参数私有化
    console.log(items);
  }

  initEvents() {}

  initPicker() {}

  initCamera(options) {
    const defaultOpts = {
      viewDistanceMin: 0.1,
      viewDistanceMax: 13000,
      fov: 45
    };
    const opts = Object.assign(defaultOpts, options);
    this.camera = new Camera(opts);
    this.scene.add(this.camera);
  }

  initScene() {
    this.scene = new Scene();
  }

  initLights() {}

  initModel() {}

  initFog() {}

  /**
   * @description 创建物体
   * @param  {object}params - 参数列表
   * @param {string} params.type -  参数
   * @param {number|string} params.id - 物体 ID，可通过 Utils.generateUUID() 生成唯一标识
   * @param {string} params.name -  名称
   * @param {string} params.url -  模型资源地址/图片资源地址/页面资源地址
   * @param {Array} params.position -  物体在世界坐标系下的位置
   * @param {Array} params.complete - 物体加载完成后的回调函数
   * @returns {ftthree.BaseObject}
   */
  create(params) {
    console.log(params);
  }
}

export default App;
