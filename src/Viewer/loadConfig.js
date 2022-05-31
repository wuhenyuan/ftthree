/*
 * @Description:
 * @Autor: xjh
 * @Date: 2022-05-27 17:10:34
 * @LastEditors: xjh
 * @LastEditTime: 2022-05-30 17:34:22
 */
import TWEEN from '@tweenjs/tween.js';
import Environment from '../Environment';
import EffectsManage from '../EffectsManage';
import LoadModels from '../LoadModels';
import IndexDBCache from '../LoadModels/indexDBCache';

export default class LoadConfig {
  constructor(viewer, opts) {
    const { staticSourceUrl, themeConfig } = opts;
    this.option = { ...opts };
    this.viewer = viewer;
    this.currThemeIndex = 0;
    this.effectsLayer = new EffectsManage(this.viewer, {
      data: themeConfig[0].effects,
      staticSourceUrl
    });
    this.modelLayer = new LoadModels(this.viewer);
    this.initEnviroment(themeConfig[0].environment);
    this.setCameraState(themeConfig[0].cameraConfig);
    this.indexDB = new IndexDBCache(this.initModel.bind(this, opts));
  }

  initEnviroment(environmentConfig) {
    this.sceneEnviroment = new Environment(this.viewer, { data: environmentConfig });
  }

  setCameraState(cameraConfig) {
    const {
      to,
      maxDistance,
      dollySpeed,
      truckSpeed,
      polarRotateSpeed,
      azimuthRotateSpeed,
      dampingFactor,
      draggingDampingFactor,
      near,
      far
    } = cameraConfig;
    this.viewer.cameraControl.camera.position.set(...to.position);
    this.viewer.cameraControl.controls.target.set(...to.target);
    this.viewer.camera.near = near;
    this.viewer.camera.far = far;
    this.viewer.cameraControl.maxDistance = maxDistance;
    this.viewer.cameraControl.controls.dollySpeed = dollySpeed;
    this.viewer.cameraControl.controls.truckSpeed = truckSpeed;
    this.viewer.cameraControl.controls.polarRotateSpeed = polarRotateSpeed;
    this.viewer.cameraControl.controls.azimuthRotateSpeed = azimuthRotateSpeed;
    this.viewer.cameraControl.controls.dampingFactor = dampingFactor;
    this.viewer.cameraControl.controls.draggingDampingFactor = draggingDampingFactor;
  }

  initModel(sceneConfig) {
    const { reloadModel, themeConfig, staticSourceUrl } = sceneConfig;
    if (reloadModel) {
      themeConfig.map((item, index) => {
        this.modelLayer.addModelGroup(`scene${index}`);
        item.models.map(model => {
          this.initIndexdDB(staticSourceUrl, model, `scene${index}`);
          return model;
        });
      });
    }
  }

  initIndexdDB(staticSourceUrl, modelInfo, key) {
    const url = `${staticSourceUrl}/${modelInfo.url}`;
    this.indexDB.cacheModel(url).then(res => {
      this.modelLayer.addGltfModel(res, modelInfo.key, modelInfo, key);
      return res;
    });
  }

  changeTheme(themeIndex, callback) {
    const { environment, cameraConfig, effects } = this.option.themeConfig[themeIndex];
    new TWEEN.Tween({ x: 0 })
      .to({ x: 1 }, 2000)
      .onUpdate(obj => {
        this.modelLayer.setModelStateByTween(`scene${this.currThemeIndex}`, obj.x, false);
      })
      .onComplete(() => {
        this.sceneEnviroment.changeTheme(environment);
        this.setCameraState(cameraConfig);
        this.modelLayer.setModelStateByTween(`scene${themeIndex}`, 1, true);
        this.effectsLayer.reloadEffects(effects);
        this.viewer.cameraControl.setLookAt(
          ...cameraConfig.from.position,
          ...cameraConfig.from.target,
          1,
          () => {
            this.viewer.cameraControl.setLookAt(
              ...cameraConfig.to.position,
              ...cameraConfig.to.target,
              2
            );
            this.currThemeIndex = themeIndex;
            if (callback instanceof Function) callback();
          }
        );
      })
      .start();
  }
}
