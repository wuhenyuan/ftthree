/*
 * @Description:
 * @Autor: xjh
 * @Date: 2021-08-30 15:57:38
<<<<<<< Updated upstream
 * @LastEditors: wenrongz 2920356983@qq.com
<<<<<<< Updated upstream
 * @LastEditTime: 2022-05-13 16:18:53
=======
 * @LastEditors: cy
 * @LastEditTime: 2022-05-10 16:08:36
>>>>>>> Stashed changes
=======
 * @LastEditTime: 2022-05-10 16:05:14
>>>>>>> Stashed changes
 */
import * as THREE from 'three';
// import CameraControls from 'camera-controls';

import TWEEN from '@tweenjs/tween.js';
import FTCameraControls from './ftCameraControls';
import EnvironmentHDR from './hdr';
import ClickHandle from '../Handle/clickHandle';

import AnimationManager from './animationManager';
import Composer from '../Postprocessing/composer';

/**
 * @description  初始化场景
 * @returns {Viewer} 返回场景viewer
 * @version 1.0.0
 */
class Viewer {
  /**
   *
   * 初始化Viewer
   *
   * @param dom - dom元素或者domid
   * @param options -场景初始化参数
   * @example
   * const container = document.getElementById("map");
   * const viewer = new Viewer(container,{center: [0, 0],height: 100, up:'z'})
   */
  constructor(dom, options) {
    const opts = { ...options };
    const isDOM = dom instanceof HTMLElement;

    /**
     * @description 场景canvas对象
     * @type {HTMLCanvasElement}
     */
    this.canvas = isDOM ? dom : document.getElementById(dom);

    /**
     * @description 场景
     * @type {THREE.Scene}
     */
    this.scene = new THREE.Scene();
    /**
     * @description 基础灯光
     * @type {THREE.AmbientLight}
     */
    this.ambientLight = new THREE.AmbientLight(0xffffff); // soft white light
    this.ambientLight.intensity = 1;
    this.scene.add(this.ambientLight);

    /**
     * @description 透视相机
     * @type {THREE.PerspectiveCamera}
     */
    this.camera = new THREE.PerspectiveCamera(
      45,
      1 * (this.canvas.clientWidth / this.canvas.clientHeight),
      5,
      13000
    );
    if (opts.up === 'z') {
      this.camera.up.set(0, 0, 1);
      THREE.Object3D.DefaultUp.set(0, 0, 1);
    }
    this.camera.position.set(opts.center[0], opts.center[1], opts.height);
    this.scene.add(this.camera);

    /**
     * @description 相机控制器
     * @type {FTCameraControl}
     */

    this.cameraControl = new FTCameraControls(this.camera, this.canvas);
    this.cameraControl.minPolarAngle = 0;
    this.cameraControl.maxPolarAngle = (Math.PI / 180) * 85;
    this.cameraControl.minDistance = 1;
    this.cameraControl.maxDistance = 10000;
    // this.cameraControl.rotateTo(opts.pitch, opts.bearing, true);

    /**
     * @description 渲染器
     * @type {THREE.WebGLRenderer}
     */
    this.renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true
    });
    // this.renderer.setClearColor(new THREE.Color("#000000"));
    this.renderer.setSize(this.canvas.clientWidth, this.canvas.clientHeight);
    const backColor = opts.backColor ? opts.backColor : '#000000';
    this.renderer.setClearColor(new THREE.Color(backColor));
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.outputEncoding = THREE.sRGBEncoding;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1;
    this.canvas.appendChild(this.renderer.domElement);

    this.entities = [];
    /**
     * @description 动画控制器
     * @type {animationManager}
     */
    this.animationManager = new AnimationManager();
    this.environmentHDR = new EnvironmentHDR({ renderer: this.renderer });

    const sceneObj = {
      scene: this.scene,
      camera: this.camera,
      renderer: this.renderer,
      canvas: this.canvas
    };

    /**
     * @description 后处理效果合成器
     * @type {Composer}
     */
    this.composer = new Composer(sceneObj).composer;
    // this.finalComposer = composer.composer;

    // 注册entity的click事件
    ClickHandle.initClickEvent(this);

    // const clock = new THREE.Clock();
    window.addEventListener('resize', () => {
      this.resize();
    });
    const render = () => {
      // const delta = clock.getDelta();
      this.cameraControl.update();
      TWEEN.update();
      this.animationManager.excute();
      // this.renderer.render(this.scene, this.camera);
      this.composer.render();
    };
    const animate = () => {
      render();
      window.requestAnimationFrame(animate);
    };
    animate();
  }

  addEntity(entity) {
    if (!entity) {
      throw new Error('entity is null');
    } else if (entity.hasEventListener) {
      entity.hasEventListener('entity_add');
      entity.viewer = this;
      entity.fireEvent({
        type: 'entity_add',
        viewer: this
      });
    }
    this.entities.push(entity);
  }

  removeEntity(entity) {
    if (this.entities.indexOf(entity) > -1) {
      entity.fireEvent({
        type: 'entity_remove',
        viewer: this
      });
      this.entities.splice(this.entities.indexOf(entity), 1);
    }
  }

  // 画布尺寸变化时，渲染器也变化
  resize() {
    // Update camera
    this.camera.aspect = this.canvas.clientWidth / this.canvas.clientHeight;
    this.camera.updateProjectionMatrix();
    // Update renderer
    this.renderer.setSize(this.canvas.clientWidth, this.canvas.clientHeight);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.composer.setSize(this.canvas.clientWidth, this.canvas.clientHeight);
  }
}

export default Viewer;
