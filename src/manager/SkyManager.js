/* eslint-disable eqeqeq */
import { Vector2, Vector3, Group, Vector4, Color, MathUtils } from 'three';
// eslint-disable-next-line import/no-named-as-default
import Sky from '../utils/sky/Sky';
import { BaseUtils, MathTool } from '../utils';
// eslint-disable-next-line import/no-cycle
import RegisterMaterialPlugin from '../materialPlugin/index';
import { _sceneLoadingEvent, _skyTimeChangeEvent } from '../events';
import LightningManager from '../utils/sky/LightningManager';
import { LensFlareSystem } from '../utils/sky/lensFlare/lensFlareSystem';
import { ThreeLensFlare as CustomLensflare } from '../utils/sky/lensFlare/lensflare';
import sparkTexture from '../assets/lensflare/spark.png';
import hexagon from '../assets/lensflare/hexagon.png';
import blur1 from '../assets/lensflare/hexagon_blur1.png';
import blur2 from '../assets/lensflare/hexagon_blur2.png';
/* eslint-disable no-console */
import BaseProxy from '../object/proxy/BaseProxy';
import MeshReflectorMaterial from '../materials/MeshReflectorMaterial';
import MultiAlphaChannelMaterial from '../materials/MultiAlphaChannelMaterial';
import MeshGlossMaterial from '../materials/MeshGlossMaterial';

// const sparkTexture = 'src/assets/lensflare/spark.png';
// const hexagon = 'src/assets/lensflare/hexagon.png';
// const blur1 = 'src/assets/lensflare/hexagon_blur1.png';
// const blur2 = 'src/assets/lensflare/hexagon_blur2.png';

/**
 * 天空管理器
 */
const Config = {
  type: 'sky',
  // skyType: 'dynamic', // 动态云
  skyType: 'static',
  cloudType: 1, // 0: 高层云 1: 双层云 2：积云 3：积雨云
  // cloudy: 0.52, // 云层密度 范围[0, 1]
  // speed: 0.04, // 速度 风速 范围[0, 1]
  // angle: 0, // 风向角度 范围[0, 360]
  enableSunLight: true, // 是否启用太阳光
  enableCloud: false, // 是否启用云效果
  time: 9.5, // 时间（单位时） 范围[0, 24] 日出6， 日落18
  // exposure: 1, // 曝光等级
  // height: 1500, // 云层高度
  // thickness: 0.8, // 云厚度 范围[0, 10],

  // sun
  sunAzimuth: 0,
  sunIntensity: 5,
  sunAffectSky: true,
  atmosphereAffectsSunColor: true,

  lensflareIntensity: 1,
  sunColor: '#ffffff',
  groundTint: '#000',
  aerialPerspectiveEnabled: false,
  modelAerialPerspectiveEnable: false,
  multiScatteringFactor: 1,
  rayleighExponentialDistribution: 8,
  rayleighScatteringScale: 0.0331,
  mieExponentialDistribution: 1.2,
  mieScatteringScale: 0.003996,
  mieAbsorptionScale: 0.00444,
  mieAnisotropy: 0.8,

  // 阴影配置
  shadowIntensity: 1,
  bias: 0.001,
  radius: 300,
  mapSize: '4096,4096',
  sunShadow: true, // 太眼光影子

  // CSM级联阴影配置
  isUseCSM: false, // 是否启用CSM
  fade: true, // 是否启用级联层级间过渡
  shadowFar: 1000, // 最大视锥深度（与场景大小匹配，建议500-2000）
  lightNear: 1, // 光源相机近裁剪面
  lightFar: 3000, // 光源相机远裁剪面（建议为shadowFar的2-3倍）
  cascades: 2, // 级联层数(2-4)，默认2层平衡性能与质量
  lightMargin: 100, // 级联相机边缘像素数
  lambda: 0.5, // 层级分布参数(0-1)，设为0.5获得更好的分布

  // 云属性
  cloudQuality: 0, // 0,1,2, low, mid, hig
  // primarySteps: 48,
  // lightSteps: 8,
  cloudAltitude: 0, // 1500
  cloudThickness: 0, // 4e3
  cloudControl: 'simple', // 'simple', 'advanced'
  cloudy: 0, // 云层占比0.5
  useDensityMap: false, // 是否使用云图
  densityMultiplier: 0, // 云层密度0.35
  shapeCoverage: 0, // 云层覆盖 0.6
  shapeScale: 0, // 云层重复度3.5
  erosionFactor: 0, // 云层侵蚀度1
  erosionScale: 0, // 寝室重复度80

  cirrusCloudy: 0, // 卷云占比
  cirrusType: 0, // 0, 0.5, 1,卷云类型 条纹状， 絮状，点状
  cirrusRain: 0, // 卷云密度
  scatteringTint: '#000000',
  cloudStandaloneWindControl: 'true', // 独立风场
  cloudWindSpeed: 0, // 风速 50
  cloudWindDirection: 0, // 风向
  castCloudShadow: false, // 云影

  lightShaft: false,
  bloomScale: 1,
  bloomTint: '#ffffff',
  bloomMaxBrightness: 1,

  // 闪电配置
  enableLightning: false, // 是否启用闪电系统
  lightningFrequency: 1.0, // 闪电频率 (0-1)，值越大闪电越频繁
  enableGroundLightning: true, // 是否启用云到地闪电（闪电条显示）
  lightningFlashLifetime: 0.3, // 闪电条持续时间（秒）
  lightningPeakDuration: 0.1 // 闪电峰值亮度持续时间（秒）
};

// // cache
// let _configCache = {
//   ...Config
// };

export default class SkyManager extends BaseProxy {
  constructor(app, params = {}, publicPath, weatherSystemParams) {
    super(app, { type: 'SkyManager', id: '__skyManager' });
    this.app = app;

    this.node = new Group();
    this.node.name = 'SkyManager';
    this.node.isSkyGroup = true;
    this.node.ignoreRaycast = true;
    this.weatherSystemParams = weatherSystemParams;

    // 挂载skyManager
    // eslint-disable-next-line no-param-reassign
    app.scene._skyManager = this;

    this.sky = new Sky(
      this.app.renderer,
      this.app.scene,
      this.app.activeCamera,
      publicPath ? `${publicPath}version-test/assets/scene/` : `./assets/assets/scene/`,
      this.app
    );

    this._enabled = false;
    this._enableDepth = false;
    const group = new Group();
    this.node.add(group);
    group.add(this.skyMesh);
    // group.add(this.fogMesh);
    group.add(this.cloudMesh);
    this.dynamicGroup = group;
    this.node.add(this.sky.sunLight.node);
    // this.node.add(this.skyMesh);
    // this.node.add(this.fogMesh);
    // this.node.add(this.cloudMesh);
    // this.node.add(this.sky.sunLight.sunLight);

    this.addIgnoreMeshList(this.skyMesh);
    // this.addIgnoreMeshList(this.fogMesh);
    this.addIgnoreMeshList(this.cloudMesh);

    const { size } = this.app;
    this.resize(size[0], size[1]);

    this.app.objects.addObject(this);

    this.lightningManager = new LightningManager(this.cloud, app);

    this.app.animationManager.regist(
      `Sky_Render_${MathTool.generateUUID()}`,
      this.render.bind(this)
    );

    // 雨雪雾配置
    this.weatherGlobalConfig = {
      fogs: {
        fogColor: new Color('#000000'),
        fogDensity: 0,
        fogHeightDecay: 0.0,
        fogHeightOffset: 0.0,
        fogMaxOpacity: 0.83,
        fogStartDistance: 0.0,
        fogEndDistance: 0.0,
        fogMaxViewHeight: 0,
        fogColorAffectedByAtmosphere: false, // 颜色受大气影响
        ExponentialFogParameters: new Vector4(0.0, 5.0, 10.0, 0.0), // 主要雾：密度、高度衰减、最大观测高度、开始距离
        ExponentialFogParameters2: new Vector4(0.0, 5.0, 0.5, 15.0), // 次要雾：密度、高度衰减、消光范围、高度偏移
        ExponentialFogParameters3: new Vector4(0.8, 0.1, 0.0, 0.0), // 最大不透明度、颜色受太阳影响、颜色受大气影响、结束距离
        ExponentialFogColorParameter: new Vector4(0.8, 0.8, 0.8, 0.0), // 主要雾颜色 (RGB) 和最小不透明度
        DirectionalInscatteringColor: new Vector4(0.9, 0.9, 1.0, 16.0), // 入射光散射颜色 (RGB) 和散射强度
        InscatteringLightDirection: new Vector4(1.0, 0.0, 0.0, -1), // 主光方向 (XYZ) 和散射起始距离
        volumetricFogEnabled: 0.0, // 是否开启体积雾
        volumetricFogColor: new Color('#fcc522'),
        volumetricFogLUT: null, // LUT 纹理
        gridZParams: new Vector3(0.1, 0.2, 0.3), // 网格深度参数
        lutDepth: 256, // LUT 深度
        SunOnGroundColor: this.sky.sunLight.node.color, // 太阳光颜色
        mainLightDirection: this.sky.mainLightDirection, // 主光方向
        uDistantSkyLut: null, // 远处天空LUT
        mainLightIntensity: this.sky.mainLightIntensity // 主光强度
      },
      weather: {
        globalWindSpeed: 50,
        globalWindDirection: 0,
        weatherType:
          weatherSystemParams &&
          weatherSystemParams.weather &&
          weatherSystemParams.weather.weatherType
            ? weatherSystemParams.weather.weatherType
            : 'none'
      },
      tree: {
        // 树叶
        uBaseSwayStrength_LeavesSway: 0.5, // 基础摆动强度
        uNoiseInfluence_LeavesSway: 0.11, // 噪声影响强度
        uHeightFactor_LeavesSway: 2.8, // 高度因子
        uHeightNoiseScale_LeavesSway: 4.0, // 高度噪声缩放
        uWindInfluence_LeavesSway: 0.4, // 风力影响

        // 树干
        uBendStrength_BranchesSway: 0.26, // 弯曲强度
        uBendSpeed_BranchesSway: 2.0, // 弯曲速度
        uHeightInfluence_BranchesSway: 5.0 // 高度影响
      }
    };

    // 初始化参数
    // this.initMethods();
    // this.enabled = false;
    this.disableEffect = this.app.EffectManager.onlyBasePostEffect;
    this.createLensflare();
    this.initSkyParams();
    this.initFogsParams();
    this.update(params);
    this.updateFog();
    this.updateGlobalConfig();
    // console.log('111111', this.weatherGlobalConfig);
    this.initEvent();

    // 最后再次同步闪电配置（确保用户传入的 params 中的闪电配置生效）
    if (this.lightningManager) {
      if (this._enableLightning !== undefined) {
        this.lightningManager.isEnabled = this._enableLightning;
      }
      if (this._lightningFrequency !== undefined) {
        this.lightningManager.lightningFrequency = this._lightningFrequency;
      }
      if (this._enableGroundLightning !== undefined) {
        this.lightningManager.enableGroundLightning = this._enableGroundLightning;
      }
    }
  }

  bindId() {
    this.app.objects.save2Tree('__skyManager', this);
  }

  initSkyParams() {
    Object.keys(Config).forEach(key => {
      if (Object.hasOwnProperty.call(Config, key)) {
        const priviteKey = `_${key}`;
        this[priviteKey] = Config[key];
      }
    });
    this.updateSky();
    this.updateAtmosphere();
    this.updateLightShaft();

    // 同步闪电配置到 lightningManager（因为上面直接给私有变量赋值，不会触发 setter）
    if (this.lightningManager) {
      this.lightningManager.isEnabled = this._enableLightning ?? true;
      this.lightningManager.lightningFrequency = this._lightningFrequency ?? 1.0;
      this.lightningManager.enableGroundLightning = this._enableGroundLightning ?? true;
    }
  }

  initMethods() {
    this.updateSky = BaseUtils.debounce(this._updateSky.bind(this), 0);
    this.updateAtmosphere = BaseUtils.debounce(this._updateAtmosphere.bind(this), 0);
    this.updateCloud = BaseUtils.debounce(this.updateCloud.bind(this), 0);
  }

  addIgnoreMeshList(mesh) {
    this.sky.depthRenderer.addIgnoreMeshList(mesh);
  }

  initEvent() {
    this.app.eventsManger.addEventListener(_sceneLoadingEvent.type, ev => {
      if (ev.progress < 1) return;
      setTimeout(() => {
        this.initFogs();
        // this.updateGlobalConfig();
      }, 500);
      // this.bindId();
    });
  }

  initFogsParams() {
    if (!this.weatherSystemParams) return;
    const { fogs } = this.weatherSystemParams;
    const {
      fogColor, // 指数高度雾颜色
      fogColorAffectedByAtmosphere, // 颜色受大气影响
      fogColorAffectedBySun, // 颜色受大气影响
      fogDensity, // 主要雾密度
      fogHeightAttenuation, // 主要雾高度衰减
      fogMaximumObservationAltitude, // 主要雾最大观测高度
      fogStartDistance, // 主要雾开始距离
      fogEndDistance,
      fogMinimumOpacity, // 最小不透明度
      fogHeightOffset,

      fogSonDensity, // 次要雾密度
      fogSonHeightAttenuation, // 次要雾高度衰减
      fogSonHeightOffset,

      volumetricFogEnabled, // 是否开启体积雾
      volumetricFogColor // 体积雾颜色
      // volumetricFogExtinctionRange // 消光范围
    } = fogs;
    this.weatherGlobalConfig.fogs.fogColor = new Color(fogColor);
    this.weatherGlobalConfig.fogs.ExponentialFogParameters.x = fogDensity;
    this.weatherGlobalConfig.fogs.ExponentialFogParameters.z = fogHeightOffset;
    this.weatherGlobalConfig.fogs.ExponentialFogColorParameter.w = fogMinimumOpacity;
    this.weatherGlobalConfig.fogs.ExponentialFogParameters.y = fogHeightAttenuation;
    this.weatherGlobalConfig.fogs.ExponentialFogParameters.w = fogStartDistance;
    this.weatherGlobalConfig.fogs.ExponentialFogParameters3.w = fogEndDistance;
    this.weatherGlobalConfig.fogs.fogMaxViewHeight = fogMaximumObservationAltitude;
    this.weatherGlobalConfig.fogs.ExponentialFogParameters3.z = fogColorAffectedByAtmosphere
      ? 1.0
      : 0.0;
    this.weatherGlobalConfig.fogs.fogColorAffectedByAtmosphere = fogColorAffectedBySun;

    this.weatherGlobalConfig.fogs.ExponentialFogParameters2.x = fogSonDensity;
    this.weatherGlobalConfig.fogs.ExponentialFogParameters2.z = fogSonHeightOffset;
    this.weatherGlobalConfig.fogs.ExponentialFogParameters2.y = fogSonHeightAttenuation;

    this.weatherGlobalConfig.fogs.volumetricFogEnabled = volumetricFogEnabled ? 1.0 : 0.0;
    // todo 消光范围
    this.weatherGlobalConfig.fogs.volumetricFogColor = new Color(volumetricFogColor);
  }

  /** 注册材质雾插件 */
  initFogs() {
    this.app.scene.traverse(el => {
      if (el.isMesh) {
        const { material } = el;

        if (material._pluginManager && material._pluginManager.pluginInstalled(`FogsPlugin`)) {
          return;
        }
        if (
          !material ||
          material.isShaderMaterial ||
          // material.name === 'GPUComputationShader' ||
          material instanceof MeshReflectorMaterial ||
          material instanceof MultiAlphaChannelMaterial ||
          material instanceof MeshGlossMaterial ||
          material.isSpriteMaterial
        ) {
          return;
        }
        if (!material._pluginManager || !material._pluginManager.pluginInstalled(`FogsPlugin`)) {
          RegisterMaterialPlugin.register(material, 'Fogs', this.app);

          if (el.userData && el.userData.__pId) {
            const obj = this.app.getObjectById(el.userData.__pId);
            if (obj && 'fogs' in obj && typeof obj.fogs === 'boolean') {
              const plugin = material._pluginManager.getPluginByName(`FogsPlugin`);
              if (plugin) {
                plugin.isEnabled = obj.fogs;
              }
            }
          }
        }
      }
    });
  }

  set enabled(value) {
    this._enabled = !!value;
    this.sky.enabled = value;
    // this.node.visible = !!value;
    this.dynamicGroup.visible = !!value;
    this.updateDepthBuffer();
  }

  get enabled() {
    return this._enabled;
  }

  render() {
    if (!this.sky) return;
    this.sky.cameraTarget.copy(this.app.camera.orbit.target);
    this.sky.update();
    if (!this.sky || !this.enabled) return;
    this.app.objects.entityLayer.visible = false;
    this.sky.render();
    this.app.objects.entityLayer.visible = true;
    // this.app.renderer.shadow.needUpdates = true;
  }

  updateGlobalWeatherConfig(config) {
    // eslint-disable-next-line no-restricted-syntax
    for (const key in this.weatherGlobalConfig) {
      if (
        Object.prototype.hasOwnProperty.call(this.weatherGlobalConfig, key) &&
        config[key] !== undefined
      ) {
        this.weatherGlobalConfig[key] = config[key];
      }
    }
  }

  update(config) {
    // this._config = {
    // ...this._config,
    // ...config
    // };
    Object.keys(config).forEach(key => {
      if (Object.hasOwnProperty.call(config, key) && key !== 'enabled') {
        this[key] = config[key];
      }
    });
    if (config.time !== undefined) this.time = config.time;
    // const _configCache = this._config;
    // // this.enabled = _configCache.enabled;
    // this.updateAtmosphere(_configCache);
    // this.updateCloud(_configCache);
    // this.updateSky(_configCache);
    // this.updateFog();
    // this.updateLightShaft(_configCache);
  }

  updateCloud() {
    // const scaleFactor = 10000.0; // 缩放因子

    const { cloud } = this.sky;
    // if (Number.isFinite(config.cloudQuality))
    //   cloud.traceQuality = parseInt(config.cloudQuality, 10);
    // const {
    //   useAdvancedProperties,
    //   cloudy,
    //   densityMultiplier,
    //   shapeCoverage,
    //   shapeScale,
    //   erosionFactor,
    //   erosionScale,
    //   cloudAltitude,
    //   cloudThickness,
    //   cirrusCloudy,
    //   cirrusType,
    //   cirrusRain
    // } = this;

    // if (!useAdvancedProperties) {
    // cloud.useAdvancedProperties = false;
    // cloud.cloudy = cloudy;
    // } else {
    // cloud.useAdvancedProperties = true;
    // this.sky.cloud.cloudType = config.cloudType;
    // cloud.densityMultiplier = densityMultiplier;
    // eslint-disable-next-line no-restricted-properties
    // cloud.shapeFactor = 1 - Math.pow(shapeCoverage, 3);
    // cloud.shapeScale = shapeScale;
    // cloud.erosionFactor = erosionFactor;
    // cloud.erosionScale = erosionScale;
    // }

    // cloud.lowestCloudAltitude = cloudAltitude;
    // cloud.cloudThickness = cloudThickness;
    // cloud.cirrusCoverage = cirrusCloudy;
    // cloud.cirrusType = cirrusType;
    // cloud.cirrusRain = cirrusRain;

    const {
      cloudStandaloneWindControl,
      cloudWindSpeed,
      cloudWindDirection,
      globalWindSpeed,
      globalWindDirection
    } = this;

    // const { globalWindSpeed, globalWindDirection } = this.weatherGlobalConfig.weather;

    if (cloudStandaloneWindControl) {
      cloud.windSpeed = cloudWindSpeed;
      cloud.windDirection = new Vector2(
        Math.cos((cloudWindDirection / 180) * Math.PI),
        Math.sin((cloudWindDirection / 180) * Math.PI)
      );
    } else {
      cloud.windSpeed = globalWindSpeed;
      cloud.windDirection = new Vector2(
        Math.cos((globalWindDirection / 180) * Math.PI),
        Math.sin((globalWindDirection / 180) * Math.PI)
      );
    }

    // cloud.scatteringTint.set(config.scatteringTint);
    // cloud.castCloudShadow = config.castCloudShadow;
    // this.sky.cloud.useAdvancedProperties = false;
    // this.sky.cloud.cloudy = config.cloudy;
    // this.sky.cloud.globalWindSpeed = config.speed * scaleFactor;
    // this.sky.cloud.verticalShapeWindSpeed = 400.0; // 垂直形状速度
    // this.sky.cloud.verticalErosionWindSpeed = 100.0; // 垂直侵蚀速度
    // this.sky.cloud.windDirection = new Vector2(
    //   Math.cos((config.angle / 180) * Math.PI),
    //   -Math.sin((config.angle / 180) * Math.PI)
    // );

    // this.sky.cloud.lowestCloudAltitude = Number(config.height);
    // this.sky.cloud.cloudThickness = config.thickness * scaleFactor;

    // this.sky.sunLight.visible = !!config.enableSunLight;

    // if (config.enableCloud) {
    // if (config.skyType === 'dynamic') {
    // this.sky.type = Sky.SKY_STATIC;
    // this.sky.type = Sky.SKY_DYNAMIC;
    // this.sky.cloud.setEnabled(true);
    // } else {
    // this.sky.type = Sky.SKY_STATIC;
    // }
    // } else {
    // this.sky.cloud.setEnabled(false);
    // }
  }

  updateSky() {
    // this.sky.dayTime = config.time;
    // this.sky.autoSun = false;
    // this.sky.numLightSteps = 12;

    const {
      time: daytime,
      sunAzimuth,
      sunIntensity,
      sunAffectSky,
      atmosphereAffectsSunColor,
      sunShadow,
      sunColor,
      lensflareIntensity
    } = this;
    this.sky.dayTime = daytime;
    const sunRad = ((daytime - 6) / 12) * Math.PI;
    const azimuthRad = (sunAzimuth / 180) * Math.PI;
    const y = Math.sin(sunRad);
    const direction = new Vector3(-Math.cos(sunRad), y, Math.sin(azimuthRad)).normalize();

    // eslint-disable-next-line no-restricted-properties
    const boosted = Math.pow(Math.max(y, 0), 0.6); // 提升清晨亮度
    const scale = MathUtils.clamp(boosted * lensflareIntensity, 0, 1);
    this.updateLensflare({ intensity: scale });

    // this.sky.sunLight.lastDirection.copy(direction);
    // this.sky.sunLight.position.copy(direction).multiplyScalar(3e4);

    this.sky.sunLight.direction = direction;

    this.sky.sunLight.updateShadowConfig(this);
    this.sky.sunLight.updateLightObjPosition();

    // if (this.sky.sunLight.direction.dot(DirectY) === 1) {
    //   this.sky.sunLight.direction.z = 0.01;
    // }
    this.sky.sunLight._direction = direction;

    this.sky.sunAffectSky = sunAffectSky;
    this.sky.atmosphereAffectsSunColor = atmosphereAffectsSunColor;
    this.sky.sunLight.intensity = y > 0 ? sunIntensity : 0;
    this.sky.sunIntensity = sunAffectSky ? sunIntensity : 5;
    this.sky.moonIntensity = sunIntensity / 20;

    // this.sky.exposure = _config.exposure;
    this.sky.sunColor = sunColor;
    // this.sunLight.color.set(sunColor);
    this.sky.updateSunLight();

    // 设置阴影状态 - 必须在CSM配置之前
    this.sky.sunLight.castShadow = sunShadow;

    // 更新CSM配置 - 这里会根据isUseCSM正确设置castShadow/castCascadeShadow
    this.updateCSM();
  }

  updateCSM() {
    const { isUseCSM, fade, shadowFar, lightNear, lightFar, cascades, lightMargin, lambda } = this;

    const { sunLight } = this.sky;

    // 检查csmManager是否就绪
    if (!this.app.csmManager) {
      console.warn('CSMManager未初始化，延迟CSM配置应用');
      // 延迟重试CSM配置
      setTimeout(() => {
        this.updateCSM();
      }, 100);
      return;
    }

    // 更新CSM相关配置
    sunLight.isUseCSM = isUseCSM;

    if (isUseCSM) {
      sunLight.fade = fade;
      sunLight.shadowFar = shadowFar;
      sunLight.lightNear = lightNear;
      sunLight.lightFar = lightFar;
      sunLight.cascades = cascades;
      sunLight.lightMargin = lightMargin;
      sunLight.lambda = lambda;

      // 如果CSM实例存在，更新它
      if (sunLight.csm) {
        sunLight.updateCSM();
      }
    }
  }

  updateAtmosphere() {
    // const { groundTint, aerialPerspectiveEnabled, multiScatteringFactor } = this;
    const { atmosphere } = this;
    // atmosphere.groundTint = groundTint;
    // atmosphere.aerialPerspectiveEnabled = aerialPerspectiveEnabled;

    const {
      multiScatteringFactor,
      rayleighExponentialDistribution,
      rayleighScatteringScale,
      mieExponentialDistribution,
      mieScatteringScale,
      mieAbsorptionScale,
      mieAnisotropy
    } = this;
    atmosphere.multiScatteringFactor = multiScatteringFactor;
    atmosphere.rayleighExponentialDistribution = rayleighExponentialDistribution;
    atmosphere.rayleighScatteringScale = rayleighScatteringScale;
    atmosphere.mieExponentialDistribution = mieExponentialDistribution;
    atmosphere.mieScatteringScale = mieScatteringScale;
    atmosphere.mieAbsorptionScale = mieAbsorptionScale;
    atmosphere.mieAnisotropy = mieAnisotropy;
    this.sky.updateSunLight();
  }

  /**
   * 参数传递到天空雾
   */
  updateFog() {
    const { fogs } = this.weatherGlobalConfig;
    const { fog } = this.sky;

    fog.fogColor = fogs.fogColor;
    fog.fogDensity = fogs.fogDensity;
    fog.fogHeightDecay = fogs.fogHeightDecay;
    fog.fogHeightOffset = fogs.fogHeightOffset;
    fog.fogMaxOpacity = fogs.fogMaxOpacity;
    fog.fogStartDistance = fogs.fogStartDistance;
    fog.fogEndDistance = fogs.fogEndDistance;
    fog.fogMaxViewHeight = fogs.fogMaxViewHeight;
    fog.fogColorAffectedByAtmosphere = fogs.fogColorAffectedByAtmosphere;
    fog.ExponentialFogParameters = fogs.ExponentialFogParameters;
    fog.ExponentialFogParameters2 = fogs.ExponentialFogParameters2;
    fog.ExponentialFogParameters3 = fogs.ExponentialFogParameters3;
    fog.exponentialFogColorParameter = fogs.ExponentialFogColorParameter;
    fog.DirectionalInscatteringColor = fogs.DirectionalInscatteringColor;
    fog.InscatteringLightDirection = fogs.InscatteringLightDirection;
    fog._volumetricFogEnabled = fogs.volumetricFogEnabled; // 是否开启体积雾

    fog.gridZParams = fogs.gridZParams;
    fog.LUTDepth = fogs.lutDepth;

    fogs.volumetricFogLUT = fog.volumetricFogLUT;
    fogs.uDistantSkyLut = this.sky.atmosphere._distantSkyLUT.texture;
    fogs.gridZParams = fog.gridZParams;

    fog.enabled = true;

    // 是否开启体积雾
    if (fogs.volumetricFogEnabled === 1.0) {
      // fog.enabled(true);
    } else {
      // fog.enabled(false);
    }
  }

  updateGlobalConfig() {
    if (!this.weatherGlobalConfig) return;
    this.weatherGlobalConfig.weather.globalWindSpeed =
      this.weatherSystemParams.weather.globalWindSpeed;
    this.weatherGlobalConfig.weather.globalWindDirection =
      this.weatherSystemParams.weather.globalWindDirection;
    this.globalWindSpeed = this.weatherGlobalConfig.weather.globalWindSpeed;
    this.globalWindDirection = this.weatherGlobalConfig.weather.globalWindDirection;
  }

  // _updateFog() {
  //   // const { fogs } = this.weatherGlobalConfig;
  //   const fogs = this;
  //   const { fog } = this.sky;

  //   const {
  //     fogColorAffectedBySun,
  //     fogColor,
  //     fogDensity,
  //     fogHeightOffset,
  //     fogMinimumOpacity,
  //     fogHeightAttenuation,
  //     fogStartDistance,
  //     fogEndDistance,
  //     fogMaximumObservationAltitude,
  //     fogColorAffectedByAtmosphere,
  //     fogSonDensity,
  //     fogSonHeightOffset,
  //     fogSonHeightAttenuation
  //   } = this;

  //   this.fog.fogColorAffectedByAtmosphere = fogColorAffectedBySun;

  //   this.fog.fogColor = new Color(fogColor);
  //   this.fog.ExponentialFogParameters.x = fogDensity;
  //   this.fog.ExponentialFogParameters.z = fogHeightOffset;
  //   this.fog.ExponentialFogColorParameter.w = fogMinimumOpacity;
  //   this.fog.ExponentialFogParameters.y = fogHeightAttenuation;
  //   this.fog.ExponentialFogParameters.w = fogStartDistance;

  //   this.fog.ExponentialFogParameters3.w = fogEndDistance;
  //   this.fog.fogMaxViewHeight = fogMaximumObservationAltitude;
  //   this.fog.ExponentialFogParameters3.z = fogColorAffectedByAtmosphere ? 1.0 : 0.0;

  //   this.fog.ExponentialFogParameters2.x = fogSonDensity;
  //   this.fog.ExponentialFogParameters2.z = fogSonHeightOffset;
  //   this.fog.ExponentialFogParameters2.y = fogSonHeightAttenuation;

  //   fog.fogHeightDecay = fogs.fogHeightDecay;
  //   fog.fogHeightOffset = fogs.fogHeightOffset;
  //   fog.fogMaxOpacity = fogs.fogMaxOpacity;
  //   fog.fogStartDistance = fogs.fogStartDistance;
  //   fog.fogEndDistance = fogs.fogEndDistance;
  //   fog.fogMaxViewHeight = fogs.fogMaxViewHeight;
  //   fog.fogColorAffectedByAtmosphere = fogs.fogColorAffectedByAtmosphere;
  //   fog.exponentialFogColorParameter = fogs.ExponentialFogColorParameter;
  //   fog.DirectionalInscatteringColor = fogs.DirectionalInscatteringColor;
  //   fog.InscatteringLightDirection = fogs.InscatteringLightDirection;
  //   fog._volumetricFogEnabled = fogs.volumetricFogEnabled; // 是否开启体积雾

  //   fog.gridZParams = fogs.gridZParams;
  //   fog.LUTDepth = fogs.lutDepth;

  //   // fogs.volumetricFogLUT = fog.volumetricFogLUT;
  //   // fogs.uDistantSkyLut = this.sky.atmosphere._distantSkyLUT.texture;
  //   // fogs.gridZParams = fog.gridZParams;

  //   fog.enabled = true;

  //   // 是否开启体积雾
  //   if (fogs.volumetricFogEnabled === 1.0) {
  //     // fog.setEnabled(true);
  //   } else {
  //     // fog.setEnabled(false);
  //   }
  // }

  updateLightShaft() {
    if (this.disableEffect) return;
    const { lightShaft, bloomScale, bloomMaxBrightness, bloomTint } = this;
    const lightShaftConfig = {
      enable: lightShaft,
      lightShaft,
      bloomScale,
      bloomMaxBrightness,
      bloomTint
    };
    this.app.EffectManager.lightShaft = lightShaftConfig;
  }

  updateAerialPerspective(enable) {
    if (this.disableEffect) return;
    const config = {
      enable
    };
    this.app.EffectManager.perspective = config;
  }

  updateLensflare(config) {
    if (this.disableEffect) return;
    const { intensity } = config;

    // this.lensflareColor.copy(this.color).multiplyScalar(intensity);
    // for (const ls of this.lensflareElements) {
    //   ls.color.copy(this.lensflareColor);
    // }
    const lensflareConfig = {
      enable: intensity > 0,
      color: this.sunLight.color,
      intensity
    };
    this.lensflareSystem.update(lensflareConfig);
    this.app.EffectManager.lensflare = lensflareConfig;
  }

  createLensflare() {
    // const sparkTexture = 'src/assets/lensflare/spark.png';
    // const hexagon = 'src/assets/lensflare/hexagon.png';
    // const blur1 = 'src/assets/lensflare/hexagon_blur1.png';
    // const blur2 = 'src/assets/lensflare/hexagon_blur2.png';

    if (this.disableEffect) return;

    const lensFlareSystem = new LensFlareSystem(this.app, this.sky.sunLight);

    this.lensflareSystem = lensFlareSystem;
    this.lensflares = [];
    this.lensflares.push(
      new CustomLensflare(0.3, 1, new Color(1, 1, 1), sparkTexture, lensFlareSystem)
    );
    this.lensflares.push(
      new CustomLensflare(0.08, 0.6, new Color(1, 1, 1), hexagon, lensFlareSystem)
    );
    this.lensflares.push(
      new CustomLensflare(0.1, 0.3, new Color(1, 1, 1), hexagon, lensFlareSystem)
    );
    this.lensflares.push(
      new CustomLensflare(0.3, -0.2, new Color(1, 1, 1), blur1, lensFlareSystem)
    );
    this.lensflares.push(
      new CustomLensflare(0.4, -0.6, new Color(1, 1, 1), blur2, lensFlareSystem)
    );
    this.lensflares.push(new CustomLensflare(0.5, -1, new Color(1, 1, 1), blur2, lensFlareSystem));
    this.app.EffectManager.lensflarePass.lensflareSystem = lensFlareSystem;
  }

  resize(w, h) {
    if (this.sky) this.sky.resize(w, h);
  }

  dispose() {
    // 1. 销毁 cloud 相关贴图和 mesh
    if (this.sky && this.sky.cloud) {
      const { cloud } = this.sky;
      // 销毁贴图
      if (cloud._worleyNoise) {
        cloud._worleyNoise.dispose();
        cloud._worleyNoise = null;
      }
      if (cloud._perlinNoise) {
        cloud._perlinNoise.dispose();
        cloud._perlinNoise = null;
      }
      if (cloud._blueNoise) {
        cloud._blueNoise.dispose?.();
        cloud._blueNoise = null;
      }
      if (cloud._cirrusTexture) {
        cloud._cirrusTexture.dispose?.();
        cloud._cirrusTexture = null;
      }
      if (cloud._defaultDensityTexture) {
        cloud._defaultDensityTexture.dispose?.();
        cloud._defaultDensityTexture = null;
      }
      // 销毁 cloud mesh
      if (cloud._cloudMesh) {
        cloud._cloudMesh.geometry?.dispose?.();
        cloud._cloudMesh.material?.dispose?.();
        cloud._cloudMesh.parent?.remove(cloud._cloudMesh);
        cloud._cloudMesh = null;
      }
    }
    this.sky.dispose();
    // 4. 销毁 fog
    if (this.sky && this.sky._fog) {
      this.sky._fog.dispose?.();
      this.sky._fog = null;
    }
    // 5. 销毁 sunLight
    if (this.sky && this.sky._sunLight && this.sky._sunLight.node) {
      this.sky._sunLight.node.parent?.remove(this.sky._sunLight.node);
      this.sky._sunLight.dispose?.();
      this.sky._sunLight = null;
    }
    // 6. 销毁捕获相机和贴图
    if (this.sky && this.sky._capturedCubeCamera) {
      this.sky._capturedCubeCamera = null;
    }

    this.sky.dispose();
    // 10. 清空引用
    this.sky = null;
    // this.dynamicGroup = null;
    // this.node = null;
  }

  updateDepthBuffer() {
    const needDepth = this._enabled && this._enableCloud;
    if (this._enableDepth === needDepth) return;
    this._enableDepth = needDepth;
    if (needDepth) this.app.depthNormalRenderer.requestDepth();
    else this.app.depthNormalRenderer.releaseDepth();
  }

  get fogMesh() {
    return this.sky.fogMesh;
  }

  get skyMesh() {
    return this.sky._skyMesh;
  }

  get cloudMesh() {
    return this.sky.cloud._cloudMesh;
  }

  get cloud() {
    return this.sky.cloud;
  }

  get sunLight() {
    return this.sky.sunLight;
  }

  get atmosphere() {
    return this.sky.atmosphere;
  }

  get fog() {
    return this.sky.fog;
  }

  // 具体属性
  set time(value) {
    if (this._time === value) return;
    const previous = this._time;
    this._time = value;
    this.updateSky();
    this._notifyTimeChange(previous, value);
  }

  _notifyTimeChange(prev, current) {
    // 仅在对象管理器支持夜间可见功能时触发批量更新，避免旧场景报错
    if (!this.app?.events || !this.app.objects?.supportsNightVisibility) return;
    const phase = this._resolveDayPhase(current);
    const prevPhase = this._resolveDayPhase(prev);
    // 阶段未变化且时间差极小，视为无效更新，避免重复遍历
    if (prevPhase === phase && Math.abs((prev ?? 0) - current) < 1e-6) return;
    const payload = { time: current, phase };
    // 对外广播 skyTimeChange 事件，方便脚本层监听
    this.app.events.emit(_skyTimeChangeEvent.type, null, payload);
    // 通知 ObjectManager 批量切换需要参与昼夜控制的代理对象
    this.app.objects.updateVisibilityBySky(payload);
  }

  /**
   * @description 解析时间对应的阶段
   * @param {number} time - 时间
   * @returns {string} - 阶段
   */
  _resolveDayPhase(time) {
    if (!BaseUtils.isNumber(time)) return 'unknown';
    const normalized = ((time % 24) + 24) % 24;
    if (normalized >= 6.25 && normalized < 17.5) return 'day';
    return 'night';
  }

  get time() {
    return this._time;
  }

  set lensflareIntensity(value) {
    if (this._lensflareIntensity === value) return;
    this._lensflareIntensity = value;
    this.updateSky();
  }

  get lensflareIntensity() {
    return this._lensflareIntensity;
  }

  set sunIntensity(value) {
    if (this._sunIntensity === value) return;
    this._sunIntensity = value;
    this.updateSky();
  }

  get sunIntensity() {
    return this._sunIntensity;
  }

  set sunColor(value) {
    if (this._sunColor === value) return;
    this._sunColor = value;
    this.updateSky();
  }

  get sunColor() {
    return this._sunColor;
  }

  set sunAffectSky(value) {
    if (this._sunAffectSky === value) return;
    this._sunAffectSky = value;
    this.updateSky();
  }

  get sunAffectSky() {
    return this._sunAffectSky;
  }

  set atmosphereAffectsSunColor(value) {
    if (this._atmosphereAffectsSunColor === value) return;
    this._atmosphereAffectsSunColor = value;
    this.updateSky();
  }

  get atmosphereAffectsSunColor() {
    return this._atmosphereAffectsSunColor;
  }

  set sunAzimuth(value) {
    if (this._sunAzimuth === value) return;
    this._sunAzimuth = value;
    this.updateSky();
  }

  get sunAzimuth() {
    return this._sunAzimuth;
  }

  set sunShadow(value) {
    if (this._sunShadow === value) return;
    this._sunShadow = value;
    this.updateSky();
  }

  get sunShadow() {
    return this._sunShadow;
  }

  set sunShadowIntensity(value) {
    if (this._sunShadowIntensity === value) return;
    this._sunShadowIntensity = value;
    this.updateSky();
  }

  get sunShadowIntensity() {
    return this._sunShadowIntensity;
  }

  set mapSize(value) {
    if (this._mapSize === value) return;
    this._mapSize = value;
    this.updateSky();
  }

  get mapSize() {
    return this._mapSize;
  }

  set radius(value) {
    if (this._radius === value) return;
    this._radius = value;
    this.updateSky();
  }

  get radius() {
    return this._radius;
  }

  set bias(value) {
    if (this._bias === value) return;
    this._bias = value;
    this.updateSky();
  }

  get bias() {
    return this._bias;
  }

  set shadowIntensity(value) {
    if (this._shadowIntensity === value) return;
    this._shadowIntensity = value;
    this.updateSky();
  }

  get shadowIntensity() {
    return this._shadowIntensity;
  }

  set lightShaft(value) {
    if (this._lightShaft === value) return;
    this._lightShaft = value;
    this.updateLightShaft();
  }

  get lightShaft() {
    return this._lightShaft;
  }

  set bloomScale(value) {
    if (this._bloomScale === value) return;
    this._bloomScale = value;
    this.updateLightShaft();
  }

  get bloomScale() {
    return this._bloomScale;
  }

  set bloomMaxBrightness(value) {
    if (this._bloomMaxBrightness === value) return;
    this._bloomMaxBrightness = value;
    this.updateLightShaft();
  }

  get bloomMaxBrightness() {
    return this._bloomMaxBrightness;
  }

  set groundTint(value) {
    if (this._groundTint === value) return;
    this._groundTint = value;
    // this.updateSky();
    this.atmosphere.groundTint = value;
  }

  get groundTint() {
    return this._groundTint;
  }

  set aerialPerspectiveEnabled(value) {
    if (this._aerialPerspectiveEnabled === value) return;
    this._aerialPerspectiveEnabled = value;
    this.atmosphere.aerialPerspectiveEnabled = value;
    // this.updateAerialPerspective(value);
  }

  get aerialPerspectiveEnabled() {
    return this._aerialPerspectiveEnabled;
  }

  set modelAerialPerspectiveEnable(value) {
    if (this._modelAerialPerspectiveEnable === value) return;
    this._modelAerialPerspectiveEnable = value;
    this.atmosphere.modelAerialPerspectiveEnable = value;
    this.updateAerialPerspective(value);
  }

  get modelAerialPerspectiveEnable() {
    return this._modelAerialPerspectiveEnable;
  }

  set multiScatteringFactor(value) {
    if (this._multiScatteringFactor === value) return;
    this._multiScatteringFactor = value;
    this.updateAtmosphere();
  }

  get multiScatteringFactor() {
    return this._multiScatteringFactor;
  }

  set rayleighExponentialDistribution(value) {
    if (this._rayleighExponentialDistribution === value) return;
    this._rayleighExponentialDistribution = value;
    this.updateAtmosphere();
  }

  get rayleighExponentialDistribution() {
    return this._rayleighExponentialDistribution;
  }

  set rayleighScatteringScale(value) {
    if (this._rayleighScatteringScale === value) return;
    this._rayleighScatteringScale = value;
    this.updateAtmosphere();
  }

  get rayleighScatteringScale() {
    return this._rayleighScatteringScale;
  }

  set mieExponentialDistribution(value) {
    if (this._mieExponentialDistribution === value) return;
    this._mieExponentialDistribution = value;
    this.updateAtmosphere();
  }

  get mieExponentialDistribution() {
    return this._mieExponentialDistribution;
  }

  set mieScatteringScale(value) {
    if (this._mieScatteringScale === value) return;
    this._mieScatteringScale = value;
    this.updateAtmosphere();
  }

  get mieScatteringScale() {
    return this._mieScatteringScale;
  }

  set mieAbsorptionScale(value) {
    if (this._mieAbsorptionScale === value) return;
    this._mieAbsorptionScale = value;
    this.updateAtmosphere();
  }

  get mieAbsorptionScale() {
    return this._mieAbsorptionScale;
  }

  set mieAnisotropy(value) {
    if (this._mieAnisotropy === value) return;
    this._mieAnisotropy = value;
    this.updateAtmosphere();
  }

  get mieAnisotropy() {
    return this._mieAnisotropy;
  }

  set enableCloud(value) {
    if (this._enableCloud === value) return;
    this._enableCloud = value;
    this.sky.cloud.setEnabled(value);
    this.updateDepthBuffer();
  }

  get enableCloud() {
    return this._enableCloud;
  }

  set useAdvancedProperties(value) {
    if (this._useAdvancedProperties === value) return;
    this._useAdvancedProperties = value;
    this.cloud.useAdvancedProperties = value;
  }

  get useAdvancedProperties() {
    return this._useAdvancedProperties;
  }

  set cloudQuality(value) {
    if (this._cloudQuality === value) return;
    this._cloudQuality = value;
    this.cloud.traceQuality = value;
  }

  get cloudQuality() {
    return this._cloudQuality;
  }

  set cloudAltitude(value) {
    if (this._cloudAltitude === value) return;
    this._cloudAltitude = value;
    this.cloud.lowestCloudAltitude = value;
  }

  get cloudAltitude() {
    return this._cloudAltitude;
  }

  set cloudThickness(value) {
    if (this._cloudThickness === value) return;
    this._cloudThickness = value;
    this.cloud.cloudThickness = value;
  }

  get cloudThickness() {
    return this._cloudThickness;
  }

  set cloudControl(value) {
    if (this._cloudControl === value) return;
    this._cloudControl = value;
    this.updateSky();
  }

  get cloudControl() {
    return this._cloudControl;
  }

  set cloudy(value) {
    if (this._cloudy === value) return;
    this._cloudy = value;
    this.cloud.cloudy = value;
  }

  get cloudy() {
    return this._cloudy;
  }

  set densityMultiplier(value) {
    if (this._densityMultiplier === value) return;
    this._densityMultiplier = value;
    this.cloud.densityMultiplier = value;
  }

  get densityMultiplier() {
    return this._densityMultiplier;
  }

  set shapeCoverage(value) {
    if (this._shapeCoverage === value) return;
    this._shapeCoverage = value;
    // eslint-disable-next-line no-restricted-properties
    this.cloud.shapeFactor = 1 - Math.pow(value, 3);
  }

  get shapeCoverage() {
    return this._shapeCoverage;
  }

  set shapeScale(value) {
    if (this._shapeScale === value) return;
    this._shapeScale = value;
    this.cloud.shapeScale = value;
  }

  get shapeScale() {
    return this._shapeScale;
  }

  set erosionFactor(value) {
    if (this._erosionFactor === value) return;
    this._erosionFactor = value;
    this.cloud.erosionFactor = value;
  }

  get erosionFactor() {
    return this._erosionFactor;
  }

  set erosionScale(value) {
    if (this._eerofscale === value) return;
    this._eerofscale = value;
    this.cloud.erosionScale = value;
  }

  get erosionScale() {
    return this._eerofscale;
  }

  set cirrusCloudy(value) {
    if (this._cirrusCloudy === value) return;
    this._cirrusCloudy = value;
    this.cloud.cirrusCoverage = value;
  }

  get cirrusCloudy() {
    return this._cirrusCloudy;
  }

  set cirrusType(value) {
    if (this._cirrusType === value) return;
    this._cirrusType = value;
    this.cloud.cirrusType = value;
  }

  get cirrusType() {
    return this._cirrusType;
  }

  set cirrusRain(value) {
    if (this._cirrusRain === value) return;
    this._cirrusRain = value;
    this.cloud.cirrusRain = value;
  }

  get cirrusRain() {
    return this._cirrusRain;
  }

  set scatteringTint(value) {
    if (this._scatteringTint === value) return;
    this._scatteringTint = value;
    this.cloud.scatteringTint.set(value);
  }

  get scatteringTint() {
    return this._scatteringTint;
  }

  set cloudStandaloneWindControl(value) {
    if (this._cloudStandaloneWindControl === value) return;
    this._cloudStandaloneWindControl = value;
    this.updateCloud();
  }

  get cloudStandaloneWindControl() {
    return this._cloudStandaloneWindControl;
  }

  set cloudWindSpeed(value) {
    if (this._cloudWindSpeed === value) return;
    this._cloudWindSpeed = value;
    this.updateCloud();
  }

  get cloudWindSpeed() {
    return this._cloudWindSpeed;
  }

  set cloudWindDirection(value) {
    if (this._cloudWindDirection === value) return;
    this._cloudWindDirection = value;
    this.updateCloud();
  }

  get cloudWindDirection() {
    return this._cloudWindDirection;
  }

  set castCloudShadow(value) {
    if (this._castCloudShadow === value) return;
    this._castCloudShadow = value;
    this.cloud.castCloudShadow = value;
  }

  get castCloudShadow() {
    return this._castCloudShadow;
  }

  set fogColor(value) {
    // 只在值变化时更新
    if (typeof value === 'string') {
      const current = this.weatherGlobalConfig.fogs.fogColor;
      const newColor = new Color(value);
      // 判断颜色值是否相同
      if (current && current.isColor && current.getHexString() === newColor.getHexString()) return;
      this.weatherGlobalConfig.fogs.fogColor = newColor;
    }
  }

  get fogColor() {
    const color = this.weatherGlobalConfig.fogs.fogColor;
    if (color && color.isColor) {
      return color.getStyle(); // 返回字符串格式
    }
    return '#000000';
  }

  set fogDensity(value) {
    if (this.weatherGlobalConfig.fogs.ExponentialFogParameters.x === value) return;
    this.weatherGlobalConfig.fogs.ExponentialFogParameters.x = value;
  }

  get fogDensity() {
    return this.weatherGlobalConfig.fogs.ExponentialFogParameters.x;
  }

  set fogHeightOffset(value) {
    if (this.weatherGlobalConfig.fogs.ExponentialFogParameters.z === value) return;
    this.weatherGlobalConfig.fogs.ExponentialFogParameters.z = value;
  }

  get fogHeightOffset() {
    return this.weatherGlobalConfig.fogs.ExponentialFogParameters.z;
  }

  set fogMinimumOpacity(value) {
    if (this.weatherGlobalConfig.fogs.ExponentialFogColorParameter.w === value) return;
    this.weatherGlobalConfig.fogs.ExponentialFogColorParameter.w = value;
  }

  get fogMinimumOpacity() {
    return this.weatherGlobalConfig.fogs.ExponentialFogColorParameter.w;
  }

  set fogHeightAttenuation(value) {
    if (this.weatherGlobalConfig.fogs.ExponentialFogParameters.y === value) return;
    this.weatherGlobalConfig.fogs.ExponentialFogParameters.y = value;
  }

  get fogHeightAttenuation() {
    return this.weatherGlobalConfig.fogs.ExponentialFogParameters.y;
  }

  set fogStartDistance(value) {
    if (this.weatherGlobalConfig.fogs.ExponentialFogParameters.w === value) return;
    this.weatherGlobalConfig.fogs.ExponentialFogParameters.w = value;
  }

  get fogStartDistance() {
    return this.weatherGlobalConfig.fogs.ExponentialFogParameters.w;
  }

  set fogEndDistance(value) {
    if (this.weatherGlobalConfig.fogs.ExponentialFogParameters3.w === value) return;
    this.weatherGlobalConfig.fogs.ExponentialFogParameters3.w = value;
  }

  get fogEndDistance() {
    return this.weatherGlobalConfig.fogs.ExponentialFogParameters3.w;
  }

  set fogMaximumObservationAltitude(value) {
    if (this.weatherGlobalConfig.fogs.fogMaxViewHeight === value) return;
    this.weatherGlobalConfig.fogs.fogMaxViewHeight = value;
  }

  get fogMaximumObservationAltitude() {
    return this.weatherGlobalConfig.fogs.fogMaxViewHeight;
  }

  set fogColorAffectedByAtmosphere(value) {
    if (this.weatherGlobalConfig.fogs.ExponentialFogParameters3.z === value) return;
    this.weatherGlobalConfig.fogs.ExponentialFogParameters3.z = value ? 1.0 : 0.0;
  }

  get fogColorAffectedByAtmosphere() {
    return this.weatherGlobalConfig.fogs.ExponentialFogParameters3.z === 1.0;
  }

  set fogColorAffectedBySun(value) {
    if (this.weatherGlobalConfig.fogs.fogColorAffectedByAtmosphere === value) return;
    this.weatherGlobalConfig.fogs.fogColorAffectedByAtmosphere = value;
  }

  get fogColorAffectedBySun() {
    return this.weatherGlobalConfig.fogs.fogColorAffectedByAtmosphere;
  }

  set fogSonDensity(value) {
    if (this.weatherGlobalConfig.fogs.ExponentialFogParameters2.x === value) return;
    this.weatherGlobalConfig.fogs.ExponentialFogParameters2.x = value;
  }

  get fogSonDensity() {
    return this.weatherGlobalConfig.fogs.ExponentialFogParameters2.x;
  }

  set fogSonHeightOffset(value) {
    if (this.weatherGlobalConfig.fogs.ExponentialFogParameters2.z === value) return;
    this.weatherGlobalConfig.fogs.ExponentialFogParameters2.z = value;
  }

  get fogSonHeightOffset() {
    return this.weatherGlobalConfig.fogs.ExponentialFogParameters2.z;
  }

  set fogSonHeightAttenuation(value) {
    if (this.weatherGlobalConfig.fogs.ExponentialFogParameters2.y === value) return;
    this.weatherGlobalConfig.fogs.ExponentialFogParameters2.y = value;
  }

  get fogSonHeightAttenuation() {
    return this.weatherGlobalConfig.fogs.ExponentialFogParameters2.y;
  }

  set volumetricFogEnabled(value) {
    if (this._volumetricFogEnabled === value) return;
    this._volumetricFogEnabled = value;
  }

  get volumetricFogEnabled() {
    return this._volumetricFogEnabled;
  }

  set volumetricFogColor(value) {
    if (this._volumetricFogColor === value) return;
    this._volumetricFogColor = value;
  }

  get volumetricFogColor() {
    return this._volumetricFogColor;
  }

  set volumetricFogExtinctionRange(value) {
    if (this._volumetricFogExtinctionRange === value) return;
    this._volumetricFogExtinctionRange = value;
  }

  get volumetricFogExtinctionRange() {
    return this._volumetricFogExtinctionRange;
  }

  set globalWindSpeed(value) {
    if (!this._globalWindSpeed === value) return;
    this._globalWindSpeed = value;
    this.weatherGlobalConfig.weather.globalWindSpeed = value;
    this.updateCloud();
  }

  get globalWindSpeed() {
    return this._globalWindSpeed;
  }

  set globalWindDirection(value) {
    if (!this._globalWindDirection === value) return;
    this._globalWindDirection = value;
    this.weatherGlobalConfig.weather.globalWindDirection = value;
    this.updateCloud();
  }

  get globalWindDirection() {
    return this._globalWindDirection;
  }

  // CSM级联阴影相关属性
  set isUseCSM(value) {
    if (this._isUseCSM === value) return;
    this._isUseCSM = !!value;
    this.updateCSM();
  }

  get isUseCSM() {
    return this._isUseCSM;
  }

  set fade(value) {
    if (this._fade === value) return;
    this._fade = !!value;
    this.updateCSM();
  }

  get fade() {
    return this._fade;
  }

  set shadowFar(value) {
    if (this._shadowFar === value) return;
    this._shadowFar = value;
    this.updateCSM();
  }

  get shadowFar() {
    return this._shadowFar;
  }

  set lightNear(value) {
    if (this._lightNear === value) return;
    this._lightNear = value;
    this.updateCSM();
  }

  get lightNear() {
    return this._lightNear;
  }

  set lightFar(value) {
    if (this._lightFar === value) return;
    this._lightFar = value;
    this.updateCSM();
  }

  get lightFar() {
    return this._lightFar;
  }

  set cascades(value) {
    if (this._cascades === value) return;
    this._cascades = value;
    this.updateCSM();
  }

  get cascades() {
    return this._cascades;
  }

  set lightMargin(value) {
    if (this._lightMargin === value) return;
    this._lightMargin = value;
    this.updateCSM();
  }

  get lightMargin() {
    return this._lightMargin;
  }

  set lambda(value) {
    if (this._lambda === value) return;
    this._lambda = value;
    this.updateCSM();
  }

  get lambda() {
    return this._lambda;
  }

  // 便捷方法：快速访问CSM调试功能
  get csmDebug() {
    if (!this.app.csmManager) {
      console.warn('CSMManager未初始化，无法使用调试功能');
      return null;
    }
    return this.app.csmManager;
  }

  // ==================== 闪电系统控制 ====================

  /**
   * 是否启用闪电系统
   * 控制整个闪电系统的开关（包括云层闪光和地面闪电条）
   */
  set enableLightning(value) {
    if (this._enableLightning === value) return;
    this._enableLightning = !!value;
    if (this.lightningManager) {
      this.lightningManager.isEnabled = this._enableLightning;
    }
  }

  get enableLightning() {
    return this._enableLightning;
  }

  /**
   * 闪电频率
   * 范围 [0, 1]，值越大闪电越频繁
   * 0 = 不触发闪电，1 = 最高频率
   */
  set lightningFrequency(value) {
    if (this._lightningFrequency === value) return;
    this._lightningFrequency = Math.min(1, Math.max(0, value));
    if (this.lightningManager) {
      this.lightningManager.lightningFrequency = this._lightningFrequency;
    }
  }

  get lightningFrequency() {
    return this._lightningFrequency;
  }

  /**
   * 是否启用云到地闪电（闪电条显示）
   * true = 显示从云层到地面的闪电条
   * false = 只有云层闪光，不显示闪电条
   */
  set enableGroundLightning(value) {
    if (this._enableGroundLightning === value) return;
    this._enableGroundLightning = !!value;
    if (this.lightningManager) {
      this.lightningManager.enableGroundLightning = this._enableGroundLightning;
    }
  }

  get enableGroundLightning() {
    return this._enableGroundLightning;
  }

  /**
   * 闪电条持续时间（秒）
   * 控制地面闪电条从出现到消失的总时长
   */
  set lightningFlashLifetime(value) {
    if (this._lightningFlashLifetime === value) return;
    this._lightningFlashLifetime = Math.max(0.1, value);
    // 注意：需要在下次闪电触发时生效，不会影响正在显示的闪电
  }

  get lightningFlashLifetime() {
    return this._lightningFlashLifetime;
  }

  /**
   * 闪电峰值亮度持续时间（秒）
   * 控制闪电条最亮阶段的持续时间
   */
  set lightningPeakDuration(value) {
    if (this._lightningPeakDuration === value) return;
    this._lightningPeakDuration = Math.max(0.01, value);
    // 注意：需要在下次闪电触发时生效
  }

  get lightningPeakDuration() {
    return this._lightningPeakDuration;
  }
}
