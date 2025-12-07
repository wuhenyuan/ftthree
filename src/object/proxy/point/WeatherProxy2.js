/* eslint-disable no-lonely-if */
/* eslint-disable no-param-reassign */
/* eslint-disable no-undef */
/* eslint-disable import/no-cycle */
import BaseProxy from '../BaseProxy';

import { GPUParticleSystem } from '../../../utils/GPUParticleSystem/index';
import RegisterMaterialPlugin from '../../../materialPlugin/index';
import { _sceneLoadingEvent } from '../../../events';
import MeshReflectorMaterial from '../../../materials/MeshReflectorMaterial';
import MultiAlphaChannelMaterial from '../../../materials/MultiAlphaChannelMaterial';

export default class WeatherProxy2 extends BaseProxy {
  static type = 'Weather2';

  /**
   * @description 天气——雨、雪
   * @param {string} options.type - 天气类型
   * @param {number} options.globalWindSpeed - 全局风速
   * @param {number} options.globalWindDirection - 全局风向
   * @param {number} options.
   * @param app
   * @param params
   */
  constructor(app, params) {
    super(app, params);
    this.isWeather = true; // 标识

    this._removed = false;
    this._snowCoverStrength = 0.0;
    this.__rainCoverStrength = 0.0;
    this._rainScaleOffset = 150; //
    this._snowScaleOffset = 150; //
    this._rippleScale = 1.3;
    this._rippleEffectEnable = 1.0;
    this._rippleDensity = 0.1; // 涟漪密度
    this._rippleIntensity = 0.8; // 涟漪强度
    this._rippleThreshold = 0.8; // 涟漪阈值
    this._waterSmoothness = 0.95; // 水面光滑度
    this._waterSmoothnessThreshold = 0.8; // 光滑度阈值
    this._waterSmoothnessBlend = 0.12; // 光滑过渡宽度
    this._snowCoverMeshBounding = 0.0;
    this._weatherType = null; // 天气类型
    this._ignoreRaycast = true; // 是否忽略射线投射
    this._enableLightning = false; // 是否启用闪电系统
    this._lightningFrequency = 1.0; // 闪电频率 (0-1)，值越大闪电越频繁
    this._enableGroundLightning = true; // 是否启用云到地闪电（闪电条显示）

    // this.app.skyManager.addIgnoreMeshList(this);
    this.excludeFromDepthNormal(this);
  }

  // 走的初始化
  initEvent(weatherType) {
    this.app.eventsManger.addEventListener(_sceneLoadingEvent.type, ev => {
      if (ev.progress < 1) return;

      if (weatherType === 'snow' || weatherType === 'rain') {
        this.setWeatherCover(`${weatherType}Cover`);
      }
    });
  }

  set snowCoverStrength(value) {
    this._snowCoverStrength = value;
    this.app.sky.weatherGlobalConfig.snowCoverStrength = value;
  }

  get snowCoverStrength() {
    return this.app.sky.weatherGlobalConfig.snowCoverStrength || this._snowCoverStrength;
  }

  set snowStrength(value) {
    this.node.snowStrength = value;
    this.app.sky.weatherGlobalConfig.snowStrength = value;
  }

  get snowStrength() {
    return this.node.snowStrength || this.app.sky.weatherGlobalConfig.snowStrength;
  }

  set rainCoverStrength(value) {
    this._rainCoverStrength = value;
    this.app.sky.weatherGlobalConfig.rainCoverStrength = value;
  }

  get rainCoverStrength() {
    return this.app.sky.weatherGlobalConfig.rainCoverStrength || this._rainCoverStrength;
  }

  set rainScaleOffset(value) {
    this._rainScaleOffset = value;
    this.app.sky.weatherGlobalConfig.rainScaleOffset = value;
  }

  get rainScaleOffset() {
    return this.app.sky.weatherGlobalConfig.rainScaleOffset || this._rainScaleOffset;
  }

  set snowScaleOffset(value) {
    this._snowScaleOffset = value;
    this.app.sky.weatherGlobalConfig.snowScaleOffset = value;
  }

  get snowScaleOffset() {
    return this.app.sky.weatherGlobalConfig.snowScaleOffset || this._snowScaleOffset;
  }

  set rippleScale(value) {
    this._rippleScale = value;
    this.app.sky.weatherGlobalConfig.rippleScale = value;
  }

  get rippleScale() {
    return this.app.sky.weatherGlobalConfig.rippleScale || this._rippleScale;
  }

  set rippleDensity(value) {
    this._rippleDensity = value;
    this.app.sky.weatherGlobalConfig.rippleDensity = value;
  }

  get rippleDensity() {
    return this.app.sky.weatherGlobalConfig.rippleDensity || this._rippleDensity;
  }

  set rippleIntensity(value) {
    this._rippleIntensity = value;
    this.app.sky.weatherGlobalConfig.rippleIntensity = value;
  }

  get rippleIntensity() {
    return this.app.sky.weatherGlobalConfig.rippleIntensity || this._rippleIntensity;
  }

  set rippleThreshold(value) {
    this._rippleThreshold = value;
    this.app.sky.weatherGlobalConfig.rippleThreshold = value;
  }

  get rippleThreshold() {
    return this.app.sky.weatherGlobalConfig.rippleThreshold || this._rippleThreshold;
  }

  set waterSmoothness(value) {
    this._waterSmoothness = value;
    this.app.sky.weatherGlobalConfig.waterSmoothness = value;
  }

  get waterSmoothness() {
    return this.app.sky.weatherGlobalConfig.waterSmoothness || this._waterSmoothness;
  }

  set waterSmoothnessThreshold(value) {
    this._waterSmoothnessThreshold = value;
    this.app.sky.weatherGlobalConfig.waterSmoothnessThreshold = value;
  }

  get waterSmoothnessThreshold() {
    return (
      this.app.sky.weatherGlobalConfig.waterSmoothnessThreshold || this._waterSmoothnessThreshold
    );
  }

  set waterSmoothnessBlend(value) {
    this._waterSmoothnessBlend = value;
    this.app.sky.weatherGlobalConfig.waterSmoothnessBlend = value;
  }

  get waterSmoothnessBlend() {
    return this.app.sky.weatherGlobalConfig.waterSmoothnessBlend || this._waterSmoothnessBlend;
  }

  set rippleEffectEnable(value) {
    this._rippleEffectEnable = value;
    if (value) {
      this.app.sky.weatherGlobalConfig.rippleEffectEnable = 1.0;
    } else {
      this.app.sky.weatherGlobalConfig.rippleEffectEnable = 0.0;
    }
  }

  get rippleEffectEnable() {
    return this.app.sky.weatherGlobalConfig.rippleEffectEnable || this._rippleEffectEnable;
  }

  set rainStrength(value) {
    this._rainStrength = value;
    const count = value * 4000 * 3;
    const spawnRate = value * 4000;
    if (this.node.rainEmitter) this.node.rainEmitter.spawnRate = spawnRate;
    if (this.node.meshRenderer && this.node.meshRenderer.mesh) {
      this.node.meshRenderer.mesh.count = count;
    }
  }

  get rainStrength() {
    return this._rainStrength;
  }

  get activeCamera() {
    return this._activeCamera;
  }

  set activeCamera(value) {
    this._activeCamera = value;
    this.node.activeCamera = value;
  }

  get globalWindSpeed() {
    return this._globalWindSpeed;
  }

  set globalWindSpeed(value) {
    this._globalWindSpeed = value;
    this.node.globalWindSpeed = value;
    if (this.app.skyManager) this.app.skyManager.globalWindSpeed = value;
  }

  get globalWindDirection() {
    return this._globalWindDirection;
  }

  set globalWindDirection(value) {
    this._globalWindDirection = value;
    this.node.globalWindDirection = value;
    if (this.app.skyManager) this.app.skyManager.globalWindDirection = value;
  }

  get rainMesh() {
    return this.node.rainMesh;
  }

  get snowMesh() {
    return this.node.snowMesh;
  }

  set weatherType(value) {
    if (value === this._weatherType) return;

    this.node.weatherType = value;

    if (!this._weatherType) {
      this._weatherType = value;
      return;
    }

    if (value === 'snow') {
      if (this._weatherType === 'rain') {
        this.node.removeRain();
      }
      this.node.addSnow(this.genGpuParticleSys(), this.app.activeCamera);
      this.enableCover('snowCover', true);
      this.globalWindDirection = this.node.globalWindDirection || 0;
      this.globalWindSpeed = this.node.globalWindSpeed || 0;
      this.enableCover('rainCover', false);
      // 降雪天气强制关闭闪电效果
      this.enableLightning = false;
      this.enableGroundLightning = false;
    } else if (value === 'rain') {
      if (this._weatherType === 'snow') {
        this.node.removeSnow();
      }
      this.node.addRain(this.genGpuParticleSys());
      this.enableCover('rainCover', true);
      this.enableCover('snowCover', false);
    } else {
      if (this._weatherType === 'rain') {
        this.node.removeRain();
      } else {
        this.node.removeSnow();
      }
      this.enableCover('rainCover', false);
      this.enableCover('snowCover', false);
    }

    this._weatherType = value;
    if (this.app.skyManager) this.app.skyManager.weatherGlobalConfig.weather.weatherType = value;
  }

  get weatherType() {
    return this._weatherType;
  }

  set style(value) {
    this._style = value;
    this.node.style = value;
    if (value) {
      this.weatherType = value.weatherType;
      this.snowStrength = value.snowStrength;
      this.snowCoverStrength = value.snowCoverStrength;
      this.rainStrength = value.rainStrength;
      this.rainCoverStrength = value.rainCoverStrength;
      this.rainScaleOffset = value.rainScaleOffset;
      this.snowScaleOffset = value.snowScaleOffset;
      this.rippleScale = value.rippleScale;
      this.rippleEffectEnable = value.rippleEffectEnable;
      this.rippleDensity = value.rippleDensity;
      this.rippleIntensity = value.rippleIntensity;
      this.rippleThreshold = value.rippleThreshold;
      this.lightningFrequency = value.lightningFrequency;
      this.waterSmoothnessThreshold = value.waterSmoothnessThreshold;
      this.waterSmoothness = value.waterSmoothness;
    }
  }

  genGpuParticleSys() {
    return new GPUParticleSystem(this.app.renderer);
  }

  /**
   *  序列化方法
   */
  serialize() {} //

  /**
   * 反序列化方法
   *
   * @param data
   */
  async deserialize(data) {
    data = { ...data };
    // 执行添加的操作
    if (!this.node) {
      const node = this.objects.createNode('weather2', data);
      this.node = node;
      if (node) {
        if (node.isReady()) {
          super.deserialize(data);
          this.addWeather(data);
          if (data.complete) data.complete(this);
        }
      }
    }
    // else this.updateWeather(data);
  }

  addWeather(data) {
    const {
      id,
      name,
      weatherType,
      globalWindSpeed,
      globalWindDirection,
      snowStrength,
      snowCoverStrength,
      rainStrength,
      rainCoverStrength,
      rainScaleOffset,
      snowScaleOffset,
      rippleScale,
      rippleEffectEnable,
      rippleDensity,
      rippleIntensity,
      rippleThreshold,
      waterSmoothness,
      waterSmoothnessThreshold,
      waterSmoothnessBlend,
      lightningFrequency
    } = data;

    const style = {
      snowStrength,
      snowCoverStrength,
      rainStrength,
      rainCoverStrength,
      rainScaleOffset,
      snowScaleOffset,
      rippleScale,
      rippleEffectEnable,
      rippleDensity,
      waterSmoothness,
      waterSmoothnessThreshold,
      waterSmoothnessBlend,
      rippleIntensity,
      rippleThreshold,
      lightningFrequency
    };
    this.style = style;

    this.activeCamera = this.app.activeCamera;

    this.material = [];
    this.app.animationManager.regist(`${name}Update_${id}`, this.update.bind(this));
    // 初始化
    switch (weatherType) {
      case 'rain':
        this.node.addRain(this.genGpuParticleSys());
        break;
      case 'snow':
        this.node.addSnow(this.genGpuParticleSys(), this.app.activeCamera);
        // this.setSnowCover();
        break;
      default:
        break;
    }

    this.weatherType = weatherType;
    this.globalWindSpeed = globalWindSpeed;
    this.globalWindDirection = globalWindDirection;
    this.snowStrength = snowStrength;
    this.snowCoverStrength = snowCoverStrength;
    this.rainStrength = rainStrength;
    this.rainCoverStrength = rainCoverStrength;
    this.rainScaleOffset = rainScaleOffset;
    this.snowScaleOffset = snowScaleOffset;
    this.rippleScale = rippleScale;
    this.rippleEffectEnable = rippleEffectEnable;
    this.rippleDensity = rippleDensity;
    this.rippleIntensity = rippleIntensity;
    this.rippleThreshold = rippleThreshold;
    this.waterSmoothness = waterSmoothness;
    this.waterSmoothnessThreshold = waterSmoothnessThreshold;
    this.waterSmoothnessBlend = waterSmoothnessBlend;
    this.initEvent(weatherType);
  }

  setWeatherCover(coverType) {
    const registeredMaterials = new WeakSet();
    const pluginMap = {
      rainCover: ['RainCover'],
      snowCover: ['SnowCover']
    };

    const pluginNames = pluginMap[coverType];

    if (!pluginNames) {
      console.warn(`Unsupported cover type: ${coverType}`);
      return;
    }

    this.app.scene.traverse(el => {
      if (el.isMesh) {
        const { material } = el;

        if (
          material &&
          material.name !== 'GPUComputationShader' &&
          !material.isSpriteMaterial &&
          !(material instanceof MeshReflectorMaterial) &&
          !(material instanceof MultiAlphaChannelMaterial) &&
          !material.isShaderMaterial
        ) {
          if (!registeredMaterials.has(material)) {
            if (
              !material._pluginManager ||
              !material._pluginManager.pluginInstalled(`${pluginNames[0]}Plugin`)
            ) {
              RegisterMaterialPlugin.register(material, pluginNames, this.app);
            }
            registeredMaterials.add(material);

            if (el.userData && el.userData.__pId) {
              const obj = this.app.getObjectById(el.userData.__pId);
              if (obj && coverType in obj && typeof obj[coverType] === 'boolean') {
                const plugin = material._pluginManager.getPluginByName(`${pluginNames[0]}Plugin`);
                if (plugin) {
                  plugin.isEnabled = obj[coverType];
                }
              }
            }

            material.needsUpdate = true;
          }
        }
      }
    });
  }

  enableCover(coverType, enable) {
    const pluginMap = {
      rainCover: 'RainCoverPlugin',
      snowCover: 'SnowCoverPlugin'
    };

    const pluginName = pluginMap[coverType];

    if (!pluginName) {
      console.warn(`Unsupported cover type: ${coverType}`);
      return;
    }

    let needsPluginInstallation = false;

    this.app.scene.traverse(el => {
      if (el.isMesh) {
        const { material } = el;

        const plugin = material._pluginManager?.getPluginByName?.(pluginName);
        if (material.defines) {
          if (coverType === 'rainCover') {
            if (material.defines && typeof material.defines === 'object') {
              material.defines.RAINCOVER = enable;
            }
          } else if (coverType === 'snowCover') {
            if (material.defines && typeof material.defines === 'object') {
              material.defines.SNOWCOVER = enable;
            }
          }
        }

        if (material && material._pluginManager) {
          if (material._pluginManager.pluginInstalled(pluginName)) {
            if (plugin) {
              plugin.isEnabled = enable;
            }
          } else if (enable) {
            needsPluginInstallation = true;
          }
        }
        material.needsUpdate = true;
      }
    });

    if (needsPluginInstallation) {
      console.log(`Installing and enabling ${coverType}`);
      this.setWeatherCover(coverType);
    }
  }

  get enableLightning() {
    return this._enableLightning;
  }

  set enableLightning(value) {
    // 降雪天气强制禁用闪电效果
    if (this._weatherType === 'snow') {
      this._enableLightning = false;
      this.app.skyManager.enableLightning = false;
      return;
    }
    this._enableLightning = value;
    this.app.skyManager.enableLightning = value;
  }

  get lightningFrequency() {
    return this._lightningFrequency;
  }

  set lightningFrequency(value) {
    this._lightningFrequency = value;
    this.app.skyManager.lightningFrequency = value;
  }

  get enableGroundLightning() {
    return this._enableGroundLightning;
  }

  set enableGroundLightning(value) {
    // 降雪天气强制禁用地面闪电效果
    if (this._weatherType === 'snow') {
      this._enableGroundLightning = false;
      this.app.skyManager.enableGroundLightning = false;
      return;
    }
    this._enableGroundLightning = value;
    this.app.skyManager.enableGroundLightning = value;
  }

  updateWeatherConfig(config) {
    if (typeof config !== 'object' || config === null) {
      console.warn('Invalid config: Expected an object.');
      return;
    }

    let hasChanged = false;

    Object.entries(config).forEach(([key, value]) => {
      if (key in this && this[key] !== value) {
        if (key === 'weatherType') {
          this[key] = value;

          const {
            globalWindDirection,
            globalWindSpeed,
            rainCoverStrength,
            rainScaleOffset,
            snowScaleOffset,
            rippleScale,
            rippleEffectEnable,
            rippleDensity,
            rippleIntensity,
            rippleThreshold,
            rainStrength,
            snowCoverStrength,
            snowStrength,
            waterSmoothness,
            waterSmoothnessThreshold,
            waterSmoothnessBlend,
            enableLightning,
            lightningFrequency,
            enableGroundLightning
          } = config;
          this.globalWindSpeed = globalWindSpeed;
          this.globalWindDirection = globalWindDirection;
          this.snowStrength = snowStrength;
          this.snowCoverStrength = snowCoverStrength;
          this.rainStrength = rainStrength;
          this.rainCoverStrength = rainCoverStrength;
          this.rainScaleOffset = rainScaleOffset;
          this.snowScaleOffset = snowScaleOffset;
          this.rippleScale = rippleScale;
          this.rippleEffectEnable = rippleEffectEnable;
          this.rippleDensity = rippleDensity;
          this.rippleIntensity = rippleIntensity;
          this.rippleThreshold = rippleThreshold;
          this.waterSmoothness = waterSmoothness;
          this.waterSmoothnessThreshold = waterSmoothnessThreshold;
          this.waterSmoothnessBlend = waterSmoothnessBlend;
          this.enableLightning = enableLightning;
          this.lightningFrequency = lightningFrequency;
          this.enableGroundLightning = enableGroundLightning;
        } else {
          // 只在值变化时赋值
          this[key] = value;
        }

        hasChanged = true;
      }
    });

    if (!hasChanged) {
      console.log('No changes detected, skipping update.');
    }
  }

  update(dt, time) {
    this.node.update(dt, time);
  }
}
