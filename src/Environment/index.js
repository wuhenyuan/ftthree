/*
 * @Description:
 * @Autor: xjh
 * @Date: 2022-05-27 16:15:20
 * @LastEditors: xjh
 * @LastEditTime: 2022-05-30 18:01:11
 */
import * as THREE from 'three';
import SkyBox from './skybox';
import LightsController from './light';

export default class Environment {
  constructor(viewer, opts) {
    this.options = { ...opts };
    const { renderer, lights, skybox, fog } = this.options.data;
    this.lightGroup = null;
    this.scene = viewer.scene;
    this.renderer = viewer.renderer;
    this.setRenderer(renderer);
    this.initLights(lights);
    this.initSkybox(skybox);
    this.setFog(fog);
  }

  setRenderer(renderer) {
    const { exposure, shadowEnabled } = renderer;
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.shadowMap.enabled = shadowEnabled;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.outputEncoding = THREE.sRGBEncoding;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = exposure;
    this.renderer.logarithmicDepthBuffer = true;
  }

  initLights(lights) {
    this.lights = new LightsController({ scene: this.scene, data: lights });
  }

  initSkybox(skybox) {
    this.skybox = new SkyBox({ scene: this.scene, data: skybox });
    // this.skybox = ftThree.SkyUtils.createSky(4000, 64, 64, new ftThree.Vector3(0, 0, 0));
    // this.skybox.name = 'skybox';
    // this.scene.add(this.skybox);
  }

  setFog(fog) {
    const { isOpen, color, density, near, far } = fog;
    if (isOpen) this.scene.fog = new THREE.Fog(color, near, far, density);
  }

  changeTheme(themeConfig) {
    const { lights, skybox, fog, renderer } = themeConfig;
    this.clearEnvironment();
    this.setRenderer(renderer);
    this.lights.reload(lights);
    this.skybox.reload(skybox);
    this.setFog(fog);
  }

  clearEnvironment() {
    this.lights.clear();
  }
}
