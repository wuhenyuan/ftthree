/*
 * @Description:
 * @Autor: xjh
 * @Date: 2021-08-30 15:57:38
 * @LastEditors: xjh
 * @LastEditTime: 2021-08-30 17:50:58
 */
import { Scene, PerspectiveCamera, WebGLRenderer, AmbientLight } from 'three';
import CameraControls from 'camera-controls';

/**
 * @description  初始化场景
 * @returns {Viewer} 返回场景viewer
 * @version 1.0.0
 */
class Viewer {
  /**
   * 初始化Viewer
   * @param {domElement/domElementId} dom dom元素或者domid
   */
  constructor(dom) {
    let isDOM =
      typeof HTMLElement === "object"
        ? function (dom) {
            return dom instanceof HTMLElement;
          }
        : function (dom) {
            return (
              dom &&
              typeof obj === "object" &&
              obj.nodeType === 1 &&
              typeof obj.nodeName === "string"
            );
          };
    const canvas = isDOM ? dom : document.getElementById(dom);

    /**
     * @description 场景
     * @type {scene}
     */
    this.scene = new Scene();
    /**
     * @description 基础灯光
     * @type {camera}
     */
    this.ambientLight = new AmbientLight(0xffffff); // soft white light
    this.ambientLight.intensity = 1;
    this.scene.add(this.ambientLight);

    /**
     * @description 透视相机
     * @type {camera}
     */
    this.camera = new PerspectiveCamera(
      45,
      1 * (canvas.clientWidth / canvas.clientHeight),
      5,
      13000
    );
    // camera.position.set(877.8443418436102, -622.4167268505374, 666.0409706449788);
    camera.up.set(0, 0, 1);
    Object3D.up.set(0, 0, 1);
    scene.add(camera);

    /**
     * @description 相机控制器
     * @type {cameraControl}
     */
    CameraControls.install({ THREE });
    this.cameraControl = new CameraControls(camera, canvas);
    this.cameraControl.minPolarAngle = 0;
    this.cameraControl.maxPolarAngle = (Math.PI / 180) * 85;
    this.cameraControl.mouseButtons.left = CameraControls.ACTION.TRUCK;
    this.cameraControl.mouseButtons.right = CameraControls.ACTION.ROTATE;
    this.cameraControl.minDistance = 1;
    this.cameraControl.maxDistance = 10000;

    /**
     * @description 渲染器
     * @type {renderer}
     */
    this.renderer = new WebGLRenderer({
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

    window.addEventListener('resize', () => {
      // Update camera
      camera.aspect = canvas.clientWidth / canvas.clientHeight;
      camera.updateProjectionMatrix();
      // Update renderer
      renderer.setSize(canvas.clientWidth, canvas.clientHeight);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    });
  }
}

export default Viewer;
