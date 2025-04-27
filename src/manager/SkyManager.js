import { Vector2, Vector3, Group, Vector4, Color, MathUtils } from 'three';
// eslint-disable-next-line import/no-named-as-default
import Sky from '../utils/sky/Sky';
import { MathTool } from '../utils';
// eslint-disable-next-line import/no-cycle
import RegisterMaterialPlugin from '../materialPlugin/index';
import { _sceneLoadingEvent } from '../events';
import LightningManager from '../utils/sky/LightningManager';
import { LensFlareSystem } from '../utils/sky/lensFlare/lensFlareSystem';
import { ThreeLensFlare as CustomLensflare } from '../utils/sky/lensFlare/lensflare';
import sparkTexture from '../assets/lensflare/spark.png';
import hexagon from '../assets/lensflare/hexagon.png';
import blur1 from '../assets/lensflare/hexagon_blur1.png';
import blur2 from '../assets/lensflare/hexagon_blur2.png';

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
  enableCloud: true, // 是否启用云效果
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
  mapSize: 4096,
  sunShadow: true, // 太眼光影子

  // 云属性
  cloudQuality: 0, // 0,1,2, low, mid, hig
  // primarySteps: 48,
  // lightSteps: 8,
  cloudAltitude: 1500,
  cloudThickness: 4e3,
  cloudControl: 'simple', // 'simple', 'advanced'
  cloudy: 0.5, // 云层占比
  useDensityMap: false, // 是否使用云图
  densityMultiplier: 0.35, // 云层密度
  shapeCoverage: 0.6, // 云层覆盖
  shapeScale: 3.5, // 云层重复度
  erosionFactor: 1, // 云层侵蚀度
  erosionScale: 80, // 寝室重复度

  cirrusCloudy: 1, // 卷云占比
  cirrusType: 0, // 0, 0.5, 1,卷云类型 条纹状， 絮状，点状
  cirrusRain: 1, // 卷云密度
  scatteringTint: '#000000',
  cloudStandaloneWindControl: 'true', // 独立风场
  cloudWindSpeed: 50, // 风速
  cloudWindDirection: 0, // 风向
  castCloudShadow: false, // 云影

  lightShaft: false,
  bloomScale: 1,
  bloomTint: '#ffffff',
  bloomMaxBrightness: 1
};

// cache
let _configCache = {
  ...Config
};

export default class SkyManager {
  constructor(app, params = {}, publicPath, weatherSystemParams) {
    this.app = app;

    this.node = new Group();
    this.node.name = 'SkyManager';
    this.node.isSkyGroup = true;
    this.node.ignoreRaycast = true;
    this.weatherSystemParams = weatherSystemParams;

    this.sky = new Sky(
      this.app.renderer,
      this.app.scene,
      this.app.activeCamera,
      publicPath
        ? `${publicPath}version-test/assets/scene/skyTextures/`
        : `./assets/assets/scene/skyTextures/`,
      this.app
    );

    const group = new Group();
    this.node.add(group);
    group.add(this.skyMesh);
    group.add(this.fogMesh);
    group.add(this.cloudMesh);
    this.dynamicGroup = group;
    this.node.add(this.sky.sunLight.node);
    // this.node.add(this.skyMesh);
    // this.node.add(this.fogMesh);
    // this.node.add(this.cloudMesh);
    // this.node.add(this.sky.sunLight.sunLight);

    this.addIgnoreMeshList(this.skyMesh);
    this.addIgnoreMeshList(this.fogMesh);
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
        ExponentialFogParameters2: new Vector4(0.0, 5.0, 0.0, 15.0), // 次要雾：密度、高度衰减、消光范围、高度偏移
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
        globalWindSpeed: 25,
        globalWindDirection: 0,
        weatherType: weatherSystemParams.weather.weatherType || 'none'
      }
    };
    // this.enabled = false;
    this.initFogsParams();
    this.createLensflare();
    this.update(params);
    // console.log('111111', this.weatherGlobalConfig);
    this.initEvent();
  }

  addIgnoreMeshList(mesh) {
    this.sky.depthRenderer.addIgnoreMeshList(mesh);
  }

  initEvent() {
    this.app.eventsManger.addEventListener(_sceneLoadingEvent.type, ev => {
      if (ev.progress < 1) return;
      console.log('fogsParams', this.weatherGlobalConfig.fogs);
      this.initFogs();
    });
  }

  initFogsParams() {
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
        if (
          !material ||
          material.isShaderMaterial ||
          // material.name === 'GPUComputationShader' ||
          material.isSpriteMaterial
        ) {
          return;
        }
        if (!material._pluginManager || !material._pluginManager.pluginInstalled(`FogPlugin`)) {
          RegisterMaterialPlugin.register(material, 'Fogs', this.app);
        }
      }
    });
  }

  set enabled(value) {
    this._enabled = !!value;
    // this.node.visible = !!value;
    this.dynamicGroup.visible = !!value;
  }

  get enabled() {
    return this._enabled;
  }

  render() {
    if (!this.sky || !this.enabled) return;
    this.app.objects.entityLayer.visible = false;
    this.sky.cameraTarget.copy(this.app.camera.orbit.target);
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
    _configCache = {
      ..._configCache,
      ...config
    };

    // this.enabled = _configCache.enabled;
    this.updateAtmosphere(_configCache);
    this.updateCloud(_configCache);
    this.updateSky(_configCache);
    this.updateFog();
    this.updateLightShaft(_configCache);
  }

  updateCloud(config) {
    // const scaleFactor = 10000.0; // 缩放因子

    const { cloud } = this.sky;
    if (Number.isFinite(config.cloudQuality))
      cloud.traceQuality = parseInt(config.cloudQuality, 10);
    const {
      useAdvancedProperties,
      cloudy,
      densityMultiplier,
      shapeCoverage,
      shapeScale,
      erosionFactor,
      erosionScale,
      cloudAltitude,
      cloudThickness,
      cirrusCloudy,
      cirrusType,
      cirrusRain
    } = config;

    if (!useAdvancedProperties) {
      cloud.useAdvancedProperties = false;
      cloud.cloudy = cloudy;
    } else {
      cloud.useAdvancedProperties = true;
      // this.sky.cloud.cloudType = config.cloudType;
      cloud.densityMultiplier = densityMultiplier;
      // eslint-disable-next-line no-restricted-properties
      cloud.shapeFactor = 1 - Math.pow(shapeCoverage, 3);
      cloud.shapeScale = shapeScale;
      cloud.erosionFactor = erosionFactor;
      cloud.erosionScale = erosionScale;
    }

    cloud.lowestCloudAltitude = cloudAltitude;
    cloud.cloudThickness = cloudThickness;
    cloud.cirrusCoverage = cirrusCloudy;
    cloud.cirrusType = cirrusType;
    cloud.cirrusRain = cirrusRain;

    const { cloudStandaloneWindControl, cloudWindSpeed, cloudWindDirection } = config;

    const { globalWindSpeed, globalWindDirection } = this.weatherGlobalConfig.weather;

    if (cloudStandaloneWindControl) {
      cloud.windSpeed = cloudWindSpeed;
      cloud.windDirection = new Vector2(
        Math.cos((cloudWindDirection / 180) * Math.PI),
        Math.sin((cloudWindDirection / 180) * Math.PI)
      );
    } else {
      cloud.windSpeed = globalWindSpeed;
      cloud.windDirection = new Vector2(
        Math.cos(globalWindDirection / 180) * Math.PI,
        Math.sin(globalWindDirection / 180) * Math.PI
      );
    }

    cloud.scatteringTint.set(config.scatteringTint);
    cloud.cloudCastShadow = config.castCloudShadow;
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

    this.sky.sunLight.visible = !!config.enableSunLight;

    if (config.enableCloud) {
      if (config.skyType === 'dynamic') {
        // this.sky.type = Sky.SKY_STATIC;
        // this.sky.type = Sky.SKY_DYNAMIC;
        this.sky.cloud.setEnabled(true);
      } else {
        // this.sky.type = Sky.SKY_STATIC;
      }
    } else {
      this.sky.cloud.setEnabled(false);
    }
  }

  updateSky(config = {}) {
    this.sky.dayTime = config.time;
    this.sky.autoSun = false;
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
    } = config;
    const sunRad = ((daytime - 6) / 12) * Math.PI;
    const azimuthRad = (sunAzimuth / 180) * Math.PI;
    const y = Math.sin(sunRad);
    const direction = new Vector3(-Math.cos(sunRad), y, Math.sin(azimuthRad)).normalize();

    const scale = MathUtils.clamp((y / 3) * lensflareIntensity, 0, 1);
    this.updateLensflare({ intensity: scale });

    // this.sky.sunLight.lastDirection.copy(direction);
    // this.sky.sunLight.position.copy(direction).multiplyScalar(3e4);

    this.sky.sunLight.direction = direction;

    this.sky.sunLight.updateShadowConfig(config);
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
    this.sky.sunLight.castShadow = sunShadow;
  }

  updateAtmosphere(config) {
    const { groundTint, aerialPerspectiveEnabled, multiScatteringFactor } = config;
    const { atmosphere } = this.sky;
    atmosphere.groundTint = groundTint;
    atmosphere.aerialPerspectiveEnabled = aerialPerspectiveEnabled;
    atmosphere.multiScatteringFactor = multiScatteringFactor;

    const {
      rayleighExponentialDistribution,
      rayleighScatteringScale,
      mieExponentialDistribution,
      mieScatteringScale,
      mieAbsorptionScale,
      mieAnisotropy
    } = config;
    atmosphere.rayleighExponentialDistribution = rayleighExponentialDistribution;
    atmosphere.rayleighScatteringScale = rayleighScatteringScale;
    atmosphere.mieExponentialDistribution = mieExponentialDistribution;
    atmosphere.mieScatteringScale = mieScatteringScale;
    atmosphere.mieAbsorptionScale = mieAbsorptionScale;
    atmosphere.mieAnisotropy = mieAnisotropy;
  }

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
      // fog.setEnabled(true);
    } else {
      // fog.setEnabled(false);
    }
  }

  updateLightShaft(config) {
    const { lightShaft, bloomScale, bloomMaxBrightness, bloomTint } = config;
    const lightShaftConfig = {
      enable: lightShaft,
      lightShaft,
      bloomScale,
      bloomMaxBrightness,
      bloomTint
    };
    this.app.EffectManager.lightShaft = lightShaftConfig;
  }

  updateLensflare(config) {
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
    if (this.sky.cloud._worleyNoise) {
      this.sky.cloud._worleyNoise.dispose();
      if (this.sky.cloud._worleyNoise.source) {
        this.sky.cloud._worleyNoise.source.data.data = null;
        this.sky.cloud._worleyNoise.source.data = null;
      }
    }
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
}
