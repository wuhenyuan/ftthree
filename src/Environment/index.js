/*
 * @Description:
 * @Autor: xjh
 * @Date: 2022-05-27 16:15:20
 * @LastEditors: wenrongz 2920356983@qq.com
 * @LastEditTime: 2022-11-08 18:21:05
 */
import { Fog, Group } from 'three';
import SkyBox from './skybox';
import LightsController from '../Viewer/light';
import SkyUtils from '../Viewer/skyUtils';

export default class Environment {
  constructor(viewer, opts) {
    this.options = { ...opts };
    const { renderer, lights, skybox, fog, postProcessing } = this.options.data;
    this.lightGroup = null;
    this.scene = viewer.scene;
    this.renderer = viewer.renderer;
    this.composer = viewer.composer;
    this.fogExp = viewer.fogExp;
    this.animationManager = viewer.animationManager;
    this.setRenderer(renderer);
    this.initLights(lights);
    this.initSkybox(skybox);
    this.setFog(fog);
    this.setPostProcessing(postProcessing);
  }

  setRenderer(renderer) {
    const { exposure, shadowEnabled } = renderer;
    this.renderer.shadowMap.enabled = shadowEnabled;
    this.renderer.toneMappingExposure = exposure || 1; // 渲染器将允许多少光线进入
    // this.renderer.logarithmicDepthBuffer = true;
  }

  initLights(lights) {
    this.lights = new LightsController({ scene: this.scene, data: lights });
  }

  initSkybox(skybox) {
    this.skyGroup = new Group();
    this.skyGroup.name = 'skybox';
    this.scene.add(this.skyGroup);
    const type = skybox.type || 'sphere';
    if (type === 'sphere') {
      this.skybox = new SkyBox({ group: this.skyGroup, data: skybox });
    } else if (type === 'cube') {
      SkyUtils.createSkyFromTextures(skybox.texture).then(texture => {
        this.scene.background = texture;
      });
    } else if (type === 'dynamic') {
      const sky1 = SkyUtils.createDynamicSky(skybox, this.animationManager);
      this.skyGroup.add(sky1);
    }
  }

  setFog(fog) {
    const { isOpen, color, near, far } = fog;
    if (isOpen) {
      this.scene.fog = new Fog(color, near, far);
    } else {
      this.scene.fog = undefined;
    }
    this.fogExp = fog;
  }

  setPostProcessing(postProcessing) {
    this.composer.setPostProcessing(postProcessing);
  }

  changeTheme(themeConfig) {
    const { lights, skybox, fog, renderer, postProcessing } = themeConfig;
    this.clearEnvironment();
    this.setRenderer(renderer);
    this.lights.reload(lights);
    const type = skybox.type || 'sphere';
    if (type === 'sphere') {
      // this.skybox.reload(skybox);
      this.skybox = new SkyBox({ group: this.skyGroup, data: skybox });
    } else if (type === 'cube') {
      SkyUtils.createSkyFromTextures(skybox.texture).then(texture => {
        this.scene.background = texture;
      });
    } else if (type === 'dynamic') {
      const sky1 = SkyUtils.createDynamicSky(skybox, this.animationManager);
      this.skyGroup.add(sky1);
    }
    this.setFog(fog);
    this.setPostProcessing(postProcessing);
  }

  clearEnvironment() {
    this.lights.clear();
    this.skyGroup.clear();
    this.scene.background = null;
  }
}
