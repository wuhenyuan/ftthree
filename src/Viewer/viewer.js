/*
 * @Description:
 * @Autor: xjh
 * @Date: 2021-08-30 15:57:38
 * @LastEditors: xjh
 * @LastEditTime: 2021-08-30 17:50:58
 */
// import {
//   Scene,
//   PerspectiveCamera,
//   WebGLRenderer,
//   AmbientLight,
//   sRGBEncoding,
//   ACESFilmicToneMapping,
//   PlaneGeometry,
//   MeshBasicMaterial,
//   Color,
//   Mesh
// } from 'three';
import * as THREE from 'three';
import CameraControls from 'camera-controls';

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
   *
   * @param dom - dom元素或者domid
   * @param options -场景初始化参数
   */
  constructor(dom, options) {
    const opts = { ...options };
    const isDOM = dom instanceof HTMLElement;
    const canvas = isDOM ? dom : document.getElementById(dom);

    /**
     * @description 场景
     * @type {scene}
     */
    this.scene = new THREE.Scene();
    /**
     * @description 基础灯光
     * @type {camera}
     */
    this.ambientLight = new THREE.AmbientLight(0xffffff); // soft white light
    this.ambientLight.intensity = 1;
    this.scene.add(this.ambientLight);

    /**
     * @description 透视相机
     * @type {camera}
     */
    this.camera = new THREE.PerspectiveCamera(
      45,
      1 * (canvas.clientWidth / canvas.clientHeight),
      5,
      13000
    );
    // this.camera.up.set(0, 0, 1);
    this.camera.position.set(opts.center[0], opts.center[1], opts.height);
    this.scene.add(this.camera);

    /**
     * @description 相机控制器
     * @type {cameraControl}
     */

    CameraControls.install({ THREE });
    this.cameraControl = new CameraControls(this.camera, canvas);
    this.cameraControl.minPolarAngle = 0;
    this.cameraControl.maxPolarAngle = (Math.PI / 180) * 85;
    this.cameraControl.mouseButtons.left = CameraControls.ACTION.TRUCK;
    this.cameraControl.mouseButtons.right = CameraControls.ACTION.ROTATE;
    this.cameraControl.minDistance = 1;
    this.cameraControl.maxDistance = 10000;
    this.cameraControl.rotateTo(opts.pitch, opts.bearing, true);

    /**
     * @description 渲染器
     * @type {renderer}
     */
    this.renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true
    });
    // this.renderer.setClearColor(new THREE.Color("#000000"));
    this.renderer.setSize(canvas.clientWidth, canvas.clientHeight);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.outputEncoding = THREE.sRGBEncoding;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1;
    canvas.appendChild(this.renderer.domElement);

    /**
     * @description 动画控制器
     * @type {animationManager}
     */
    this.animationManager = [];

    // 测试
    const clock = new THREE.Clock();
    window.addEventListener('resize', () => {
      // Update camera
      this.camera.aspect = canvas.clientWidth / canvas.clientHeight;
      this.camera.updateProjectionMatrix();
      // Update renderer
      this.renderer.setSize(canvas.clientWidth, canvas.clientHeight);
      this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    });
    const render = () => {
      const delta = clock.getDelta();
      this.cameraControl.update(delta);
      this.animationManager.map(item => {
        if (item.renderCallback) {
          item.renderCallback(item.data);
        }
      });
      this.renderer.render(this.scene, this.camera);
    };
    const animate = () => {
      render();
      window.requestAnimationFrame(animate);
    };
    animate();
  }
}

export default Viewer;
