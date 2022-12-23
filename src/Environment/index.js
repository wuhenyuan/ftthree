/*
 * @Description:
 * @Autor: xjh
 * @Date: 2022-05-27 16:15:20
 * @LastEditors: xjh
 * @LastEditTime: 2022-12-23 18:34:38
 */
import FogController from '../Viewer/fogController';
// import SkyBox from './skybox';
import LightsController from '../Viewer/light';
// import SkyUtils from '../Viewer/skyUtils';
import BackGround from '../Viewer/backGround';

export default class Environment {
  constructor(viewer, opts) {
    this.options = { ...opts };
    const { renderer, lights, skyBox, fog, postProcessing } = this.options.data;
    this.lightGroup = null;
    this.scene = viewer.scene;
    this.renderer = viewer.renderer;
    this.composer = viewer.composer;
    this.animationManager = viewer.animationManager;
    this.viewer = viewer;
    this.FogController = new FogController(viewer);
    this.setRenderer(renderer);
    this.initLights(lights);
    this.initSkybox(skyBox);
    this.setFog(fog);
    this.setPostProcessing(postProcessing);
  }

  setRenderer(renderer) {
    const { exposure, shadowEnabled } = renderer;
    this.renderer.shadowMap.enabled = shadowEnabled;
    this.renderer.toneMappingExposure = exposure || 1; // 渲染器将允许多少光线进入
    // this.viewer.ambientLight.visible = !!isAmientLight;
    // this.viewer.ambientLight.intensity = intensity || 0;
    // this.viewer.ambientLight.intensity = 0.1;
    // this.renderer.logarithmicDepthBuffer = true;
  }

  initLights(lights) {
    this.lights = new LightsController({ scene: this.scene, data: lights });
  }

  initSkybox(opts) {
    // this.skyGroup = new Group();
    // this.skyGroup.name = 'skybox';
    // this.scene.add(this.skyGroup);
    // const type = skybox.type || 'sphere';
    // if (type === 'sphere') {
    //   this.skybox = new SkyBox({ group: this.skyGroup, data: skybox });
    // } else if (type === 'cube') {
    //   SkyUtils.createSkyFromTextures(skybox.texture).then(texture => {
    //     this.scene.background = texture;
    //   });
    // } else if (type === 'dynamic') {
    //   const sky1 = SkyUtils.createDynamicSky(skybox, this.animationManager);
    //   this.skyGroup.add(sky1);
    // }
    // eslint-disable-next-line no-unused-vars
    const defaultOpts = {
      type: 'noBackGround',
      skyType: '',
      texture: '',
      color: '',
      position: [0, 0, 0],
      radius: 0
    };
    const curOpt = { ...defaultOpts, ...opts };
    const background = new BackGround(this.viewer);
    background.addBackGround(curOpt);
  }

  setFog(fog) {
    const { isOpen, color, near, far } = fog;
    this.FogController.setFogs(isOpen, color, near, far);
  }

  setPostProcessing(postProcessing) {
    this.composer.setPostProcessing(postProcessing);
  }

  changeTheme(themeConfig) {
    const { lights, skybox, fog, renderer, postProcessing } = themeConfig;
    this.clearEnvironment();
    this.setRenderer(renderer);
    this.lights.reload(lights);
    // const type = skybox.type || 'sphere';
    // if (type === 'sphere') {
    //   // this.skybox.reload(skybox);
    //   this.skybox = new SkyBox({ group: this.skyGroup, data: skybox });
    // } else if (type === 'cube') {
    //   SkyUtils.createSkyFromTextures(skybox.texture).then(texture => {
    //     this.scene.background = texture;
    //   });
    // } else if (type === 'dynamic') {
    //   const sky1 = SkyUtils.createDynamicSky(skybox, this.animationManager);
    //   this.skyGroup.add(sky1);
    // }
    this.initSkybox(skybox);
    this.setFog(fog);
    this.setPostProcessing(postProcessing);
  }

  clearEnvironment() {
    this.lights.clear();
    this.scene.background = null;
  }
}
