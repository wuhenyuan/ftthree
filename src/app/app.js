/*
 * @Author: wenrongz 2920356983@qq.com
 * @Date: 2024-01-31 14:54:53
 * @LastEditors: error: error: git config user.name & please set dead value or install git && error: git config user.email & please set dead value or install git & please set dead value or install git
 * @LastEditTime: 2024-02-18 11:55:52
 * @FilePath: \ftthree\src\app\app.js
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
 */

import {
  Scene,
  AmbientLight,
  WebGLRenderer,
  Color,
  PCFSoftShadowMap,
  ACESFilmicToneMapping
} from 'three';
import Camera from './camera';

class App {
  
  constructor(dom, params) {
    // this.private = new WeakMap(); // 私有化获取
    this.sceneOpts = params;
    /**
     * @description 版本号
     * @type {REVISION}
     */
    this.REVISION = `1.0.0-alpha.0`;

    const isDOM = dom instanceof HTMLElement;
    /**
     * @description 场景domElement对象
     * @type {HTMLdomElementElement}
     */
    this.domElement = isDOM ? dom: document.getElementById(this.sceneOpts.dom);
    
    this.initScene();
    this.initCamera();
    this.initLights();
    this.initRenderer();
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

  initLights() {
    const ambientLight = new AmbientLight({
      name: 'mainAmbientLight',
      intensity: 1,
      color: 0xffffff
    }); // Create main light
    this.scene.add(ambientLight);

  }

  initModel() {}

  initFog() {}

  initRenderer() {
    this.renderer = new WebGLRenderer({
      antialias: true, // three 默认抗锯齿为msaa
      alpha: !!this.params.attribution
      // logarithmicDepthBuffer: true, // 用来处理图层交叉闪烁问题
      // preserveDrawingBuffer: true
    });
    this.renderer.setSize(this.domElement.clientWidth, this.domElement.clientHeight);
    // this.renderer.physicallyCorrectLights = true;
    this.renderer.setClearColor(new Color(this.params.background || '#000000'));
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.shadowMap.enabled = false;
    this.renderer.shadowMap.type = PCFSoftShadowMap;
    // this.renderer.outputEncoding = sRGBEncoding;
    this.renderer.toneMapping = ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1;
    this.domElement.appendChild(this.renderer.domElement);
  }

  initController() {
    
  }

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
