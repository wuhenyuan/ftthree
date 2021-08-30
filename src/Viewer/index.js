/*
 * @Description:
 * @Autor: xjh
 * @Date: 2021-08-30 15:57:38
 * @LastEditors: xjh
 * @LastEditTime: 2021-08-30 17:50:58
 */
import { Scene, PerspectiveCamera, WebGLRenderer, AmbientLight } from 'three';
import CameraControls from 'camera-controls';

class Viewer {
  /**
   * 初始化Viewer
   *
   * @param {domElement} canvas
   */
  constructor(canvas) {
    this.scene = new Scene();

    // Base Light
    this.AmbientLight = new AmbientLight(0xffffff); // soft white light
    this.AmbientLight.intensity = 1;
    this.scene.add(this.AmbientLight);

    // Base camera
    this.camera = new PerspectiveCamera(
      45,
      1 * (canvas.clientWidth / canvas.clientHeight),
      5,
      13000
    );
    // camera.position.set(877.8443418436102, -622.4167268505374, 666.0409706449788);
    camera.up.set(0, 0, 1);
    scene.add(camera);

    // base control
    CameraControls.install({ THREE });
    this.cameraControl = new CameraControls(camera, canvas);
    this.cameraControl.minPolarAngle = 0;
    this.cameraControl.maxPolarAngle = (Math.PI / 180) * 85;
    this.cameraControl.mouseButtons.left = CameraControls.ACTION.TRUCK;
    this.cameraControl.mouseButtons.right = CameraControls.ACTION.ROTATE;
    this.cameraControl.minDistance = 1;
    this.cameraControl.maxDistance = 10000;

    // base renderer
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
