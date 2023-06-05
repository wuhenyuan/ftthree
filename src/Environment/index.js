/*
 * @Description:
 * @Autor: xjh
 * @Date: 2022-05-27 16:15:20
 * @LastEditors: wenrongz 2920356983@qq.com
 * @LastEditTime: 2023-06-05 15:10:59
 */
import { ACESFilmicToneMapping, LinearToneMapping, PCFSoftShadowMap } from 'three';
import FogController from '../Viewer/fogController';
// import SkyBox from './skybox';
import LightsController from '../Viewer/light';
// import SkyUtils from '../Viewer/skyUtils';
import BackGround from '../Viewer/backGround';
import EnvironmentHDR from '../Viewer/hdr';

export default class Environment {
  constructor(staticSourceUrl, viewer, opts) {
    this.options = { ...opts };
    const { renderer, lights, skyBox, fog, postProcessing } = this.options.data;
    this.lightGroup = null;
    this.viewer = viewer;
    this.scene = viewer.scene;
    this.renderer = viewer.renderer;
    this.composer = viewer.composer;
    this.animationManager = viewer.animationManager;
    this.viewer = viewer;
    this.FogController = new FogController(viewer);
    this.environmentHDR = new EnvironmentHDR({ renderer: this.renderer });
    this.staticSourceUrl = staticSourceUrl;
    this.background = new BackGround(this.viewer);
    this.setRenderer(renderer, this.staticSourceUrl);
    this.initLights(lights);
    this.initSkybox(skyBox);
    this.setFog(fog);
    this.setPostProcessing(postProcessing);
  }

  setRenderer(renderer, staticSourceUrl) {
    const {
      exposure,
      shadowEnabled,
      type = 'aces',
      envType = 'none',
      envHdr = '',
      pixelRatio
    } = renderer;
    this.renderer.shadowMap.enabled = shadowEnabled;
    this.renderer.shadowMap.type = PCFSoftShadowMap;
    this.renderer.toneMappingExposure = exposure || 1; // 渲染器将允许多少光线进入
    this.renderer.toneMapping = type === 'aces' ? ACESFilmicToneMapping : LinearToneMapping;
    if (pixelRatio) {
      this.renderer.setPixelRatio(pixelRatio);
    } else {
      Math.min(window.devicePixelRatio, 2);
    }
    // this.viewer.ambientLight.visible = !!isAmientLight;
    // this.viewer.ambientLight.intensity = intensity || 0;
    // this.viewer.ambientLight.intensity = 0.1;
    // this.renderer.logarithmicDepthBuffer = true;
    this.environmentHDR.getEquirectangularMapTexture(
      this.viewer.environmentHDR.pmremGenerator,
      staticSourceUrl + envHdr,
      //  `${sceneConfig.staticSourceUrl}/hd/footprint_court_2k.exr`,
      envmap => {
        if (envType === 'none') {
          this.viewer.scene.environment = null;
        } else {
          this.viewer.scene.environment = envmap;
        }
      },
      envType
    );
  }

  initLights(lights) {
    this.lights = new LightsController({ viewer: this.viewer, data: lights });
  }

  initSkybox(opts) {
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
    this.background.addBackGround(curOpt);
  }

  setFog(fog) {
    const { isOpen, color, near, far } = fog;
    this.FogController.setFogs(isOpen, color, near, far);
  }

  setPostProcessing(postProcessing) {
    this.composer.setPostProcessing(postProcessing);
  }

  changeTheme(themeConfig) {
    const { lights, skyBox, fog, renderer, postProcessing } = themeConfig;
    this.clearEnvironment();
    this.setRenderer(renderer, this.staticSourceUrl);
    this.lights.reload(lights);
    this.initSkybox(skyBox);
    this.setFog(fog);
    this.setPostProcessing(postProcessing);
  }

  clearEnvironment() {
    this.lights.clear();
    this.scene.background = null;
  }
}
