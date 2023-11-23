/* eslint-disable import/no-cycle */
/*
 * @Description:
 * @Autor: xjh
 * @Date: 2022-05-27 17:10:34
 * @LastEditors: wenrongz 2920356983@qq.com
 * @LastEditTime: 2023-11-22 18:52:52
 */
import Environment from '../Environment';
import EffectsManage from '../EffectsManage';
import LoadModels from '../LoadModels';
import IndexDBCache from '../LoadModels/indexDBCache';

export default class LoadConfig {
  constructor(viewer, opts) {
    const { staticSourceUrl, themeConfig, dbVersion, type, isLoadedIcon = false } = opts;
    const { environment, cameraConfig, effects } = themeConfig[0];
    let spaceEffectData = [...effects];
    this.option = { ...opts };
    this.viewer = viewer;
    this.currThemeIndex = 0;
    // 此处兼容BI场景编辑器的数据
    // if (type === 'BIJson') spaceEffectData = [...environment.spaceEffect];
    // else spaceEffectData = [...effects];
    // 默认不加载BI图标资源 则过滤
    if (!isLoadedIcon) spaceEffectData = spaceEffectData.filter(item => item.type !== 'icon');
    this.effectsLayer = new EffectsManage(this.viewer, {
      data: spaceEffectData,
      staticSourceUrl
    });
    this.modelLayer = new LoadModels(this.viewer);
    this.initEnviroment(staticSourceUrl, themeConfig[0].environment);
    // 此处兼容BI场景编辑器的数据
    if (type === 'BIJson') {
      this.setCameraState(environment.camera);
    } else this.setCameraState(cameraConfig);
    this.indexDB = new IndexDBCache(this.initModel.bind(this, opts), dbVersion);
  }

  initEnviroment(staticSourceUrl, environmentConfig) {
    this.sceneEnviroment = new Environment(staticSourceUrl, this.viewer, {
      data: environmentConfig
    });
  }

  // 视角漫游
  playCameraAnimations(position, target, flyTime, flyInterval = 0, i = 0) {
    let index = i;
    const p = position[index];
    const t = target[index];
    const f = flyTime[index];
    // console.log(111);
    this.viewer.cameraControl.setLookAt(...p, ...t, f || 1, () => {
      if (index === position.length - 1) {
        // console.log('end');
        return;
      }

      setTimeout(() => {
        this.playCameraAnimations(position, target, flyTime, flyInterval, ++index);
      }, flyInterval * 1000);
    });
  }

  setCameraState(cameraConfig, isFly = true) {
    const {
      to,
      distanceMin,
      distanceMax,
      dollySpeed,
      truckSpeed,
      polarRotateSpeed,
      azimuthRotateSpeed,
      dampingFactor,
      draggingDampingFactor,
      viewDistanceMin,
      viewDistanceMax,
      fov,
      inclinationAngleMin,
      inclinationAngleMax,
      position,
      target,
      flyTime,
      flyInterval
    } = cameraConfig;
    if (isFly) {
      if (to) {
        this.viewer.cameraControl.camera.position.set(...to.position);
        this.viewer.cameraControl.controls.target.set(...to.target);
      } else {
        // 兼容BI 可实现视角漫游
        this.playCameraAnimations(position, target, flyTime, flyInterval);
        // this.viewer.cameraControl.camera.position.set(...cameraConfig.position[0]);
        // this.viewer.cameraControl.controls.target.set(...cameraConfig.target[0]);
      }
    }
    this.viewer.camera.near = viewDistanceMin;
    this.viewer.camera.far = viewDistanceMax;
    this.viewer.fov = fov || 45; // 视场角
    this.viewer.cameraControl.controls.maxDistance = distanceMax;
    this.viewer.cameraControl.controls.minDistance = distanceMin || 0;
    this.viewer.cameraControl.controls.dollySpeed = dollySpeed;
    this.viewer.cameraControl.controls.truckSpeed = truckSpeed;
    this.viewer.cameraControl.controls.polarRotateSpeed = polarRotateSpeed;
    this.viewer.cameraControl.controls.azimuthRotateSpeed = azimuthRotateSpeed;
    this.viewer.cameraControl.controls.dampingFactor = dampingFactor;
    this.viewer.cameraControl.controls.draggingDampingFnangactor = draggingDampingFactor;
    this.viewer.cameraControl.controls.minPolarAngle = ((inclinationAngleMin + 90) / 180) * Math.PI;
    this.viewer.cameraControl.controls.maxPolarAngle = ((inclinationAngleMax + 90) / 180) * Math.PI;
    this.viewer.camera.updateProjectionMatrix(); // 刷新相机状态
    this.viewer.cameraControl.controls.update();
  }

  initModel(sceneConfig) {
    const { reloadModel, themeConfig, staticSourceUrl, type } = sceneConfig;
    if (type === 'BIJson') {
      // themeConfig.map((item, index) => {
      //   this.modelLayer.addModelGroup(`scene${index}`);
      //   item.models.map(model => {
      //     this.initIndexdDB4BI(model, `scene${index}`);
      //     return model;
      //   });
      // });
      // 2023/04/12 修改BI初始化模型 默认仅以状态一内容初始化模型
      // 因为不同状态下 模型/图标除矩阵信息 显隐外一致
      const { models } = themeConfig[0];
      this.modelLayer.addModelGroup(`defaultScene`);
      models.forEach(model => {
        this.initIndexdDB4BI(model, `defaultScene`);
      });
    } else if (reloadModel) {
      themeConfig.map((item, index) => {
        this.modelLayer.addModelGroup(`scene${index}`);
        item.models.map(model => {
          this.initIndexdDB(staticSourceUrl, model, `scene${index}`);
          return model;
        });
      });
    } else {
      this.option.indexdDBCallback();
    }
  }

  addModelByConfig(modelConfig, name) {
    if (!name) {
      throw new Error('modelGroup name is null');
    }
    this.modelLayer.addModelGroup(`modelGroup_${name}`);
    modelConfig.map(model => {
      this.initIndexdDB(this.option.staticSourceUrl, model, `modelGroup_${name}`);
      return model;
    });
  }

  removeModelGroup(groupName) {
    const group = this.modelLayer.modelGroupsObj[`modelGroup_${groupName}`];
    if (group) {
      this.modelLayer.clearGroup(group);
      this.viewer.scene.remove(group);
    }
  }

  initIndexdDB(staticSourceUrl, modelInfo, key) {
    const url = `${staticSourceUrl}/${modelInfo.url}`;
    this.indexDB.cacheModel(url).then(res => {
      // eslint-disable-next-line no-prototype-builtins
      if (!modelInfo.hasOwnProperty('modelType')) {
        // eslint-disable-next-line no-param-reassign
        modelInfo.modelType = 'glb'; // 默认模型格式为glb
      }
      switch (modelInfo.modelType) {
        case 'glb':
          this.modelLayer.addGltfModel(
            res,
            modelInfo.key,
            modelInfo,
            key,
            this.option.modelCallback
          );
          break;
        case 'fbx':
          this.modelLayer.addFbxModel(
            res,
            modelInfo.key,
            modelInfo,
            key,
            this.option.modelCallback
          );
          break;
        default:
          break;
      }
      return res;
    });
  }

  initIndexdDB4BI(modelInfo, key) {
    const { options } = modelInfo;
    this.indexDB.cacheModel(options.url).then(res => {
      this.modelLayer.addGltfModel(
        res,
        modelInfo.key,
        options,
        key,
        this.option.modelCallback,
        'BI'
      );
      return res;
    });
  }

  /**
   * @description 切换场景环境要素，后处理，以及相机相关参数
   * @param {object} environment -  环境要素
   * @param {object} cameraConfig -  相机相关参数
   * @param {boolean} isFly - 相机动画是否飞行
   */
  changeEffect(environment, cameraConfig, isFly) {
    this.sceneEnviroment.changeTheme(environment);
    this.setCameraState(cameraConfig, isFly);
  }

  /**
   * @description 模型渐隐渐现效果切换
   * @param {number} themeIndex - 主题索引
   * @param {number} progress - 进度 0-1
   * @param {boolean} isShow - 是否展示
   */
  setModelStateByTween(themeIndex, progress, isShow) {
    this.modelLayer.setModelStateByTween(`scene${themeIndex}`, progress, isShow);
  }

  /**
   * @description 通过配置切换专题
   * @param {number} themeIndex - 主题索引
   * @param {boolean} isFadeOut - 是否渐隐渐现
   * @param {Function} callback - 回调方法
   */
  changeTheme(themeIndex, isFadeOut, callback) {
    const { environment, cameraConfig, effects } = this.option.themeConfig[themeIndex];
    const that = this;
    if (isFadeOut) {
      that.viewer.createTween({
        startObject: {
          x: 0
        },
        endObject: {
          x: 1
        },
        update(obj) {
          that.modelLayer.setModelStateByTween(`scene${that.currThemeIndex}`, obj.x, false);
        },
        duration: 2000,
        done() {
          that.sceneEnviroment.changeTheme(environment);
          that.setCameraState(cameraConfig, true);
          that.modelLayer.setModelStateByTween(`scene${themeIndex}`, 1, true);
          that.effectsLayer.reloadEffects(effects);
          that.viewer.cameraControl.setLookAt(
            ...cameraConfig.from.position,
            ...cameraConfig.from.target,
            cameraConfig.flyTime || 1,
            () => {
              that.viewer.cameraControl.setLookAt(
                ...cameraConfig.to.position,
                ...cameraConfig.to.target,
                2
              );
              that.currThemeIndex = themeIndex;
              if (callback instanceof Function) callback();
            }
          );
        }
      });
    } else {
      that.sceneEnviroment.changeTheme(environment);
      that.setCameraState(cameraConfig, true);
      that.modelLayer.setModelStateByTween(`scene${themeIndex}`, 1, true);
      that.effectsLayer.reloadEffects(effects);
      that.viewer.cameraControl.setLookAt(
        ...cameraConfig.to.position,
        ...cameraConfig.to.target,
        0
      );
      that.currThemeIndex = themeIndex;
      if (callback instanceof Function) callback();
    }
  }
}
