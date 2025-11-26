/* eslint-disable no-undef */
/* eslint-disable no-unused-vars */
/* eslint-disable import/order */
/* eslint-disable import/extensions */
/* eslint-disable import/no-unresolved */
import App from '../../src/App/App';
// import config from './config/testBloom2.js';
// import config from './config/testBloom.js';
// import config from './config/kuangshan.js';
import config from './config/gtaoConfig.js';
import * as THREE from 'three';
// eslint-disable-next-line import/no-named-as-default
// import config from './config/gtaoConfig2.js';
// import config from './config/gtaoConfig3.js';
// import config from './config/gtaoConfig4.js';
// import { SparkControls, SplatMesh } from '@sparkjsdev/spark';
// import config from './config/samples.js';

import GUI from 'lil-gui';
import VegetationPainter from '../../src/utils/vegetationSystem/editor/VegetationPainter';
// import config from './config/we.js'
import Stats from 'three/addons/libs/stats.module.js';

const container = document.querySelector('#app');

const app = new App(container, config);

// ===== Bloom Quantize Debug Switch (A/B old vs new) =====
// Controls UnrealBloomPass quantization path:
//   - mode "read":  use readBuffer (no quantize for highpass, no writeback)
//   - mode "quant": highpass uses quantizeTarget, no writeback
//   - mode "writeback": highpass uses quantizeTarget, and write quantized color back to readBuffer
//   - mode "direct": render glow objects directly into quantizeTarget (skip readBuffer)
// (() => {
//   const getBloomPass = () => {
//     // prefer explicit handle if provided by UnrealBloomPass
//     // fallback to EffectManager registered pass
//     return window.realBloomPass || app?.EffectManager?._passes?.baseBloomPass;
//   };

//   const applyMode = mode => {
//     const pass = getBloomPass();
//     if (!pass) return;
//     if (mode === 'read') {
//       pass.useQuantizeForHighpass = false;
//       pass.quantizeWriteBackEnabled = false;
//       pass.directQuantizeRender = false;
//     } else if (mode === 'quant') {
//       pass.useQuantizeForHighpass = true;
//       pass.quantizeWriteBackEnabled = false;
//       pass.directQuantizeRender = false;
//     } else if (mode === 'writeback') {
//       pass.useQuantizeForHighpass = true;
//       pass.quantizeWriteBackEnabled = true;
//       pass.directQuantizeRender = false;
//     } else if (mode === 'direct') {
//       pass.directQuantizeRender = true;
//       // downstream uses quantized textures
//       pass.useQuantizeForHighpass = true;
//       pass.quantizeWriteBackEnabled = false;
//     }
//     // app.EffectManager.bloomMaterial.uniforms.bloomTexture.value =
//     //   app.EffectManager._passes.baseBloomPass.outputTexture;
//     console.info('[BloomQ] mode =', mode, {
//       useQuantizeForHighpass: pass.useQuantizeForHighpass,
//       quantizeWriteBackEnabled: pass.quantizeWriteBackEnabled,
//       directQuantizeRender: pass.directQuantizeRender
//     });
//   };

//   const params = new URLSearchParams(window.location.search);
//   let currentMode = params.get('bloomQ') || 'writeback';
//   window.setBloomQuantizeMode = mode => {
//     currentMode = mode;
//     applyMode(mode);
//   };

//   // Initial apply after pass is constructed (UnrealBloomPass sets window.realBloomPass)
//   // Delay to ensure passes are created on startup
//   requestAnimationFrame(() => applyMode(currentMode));

//   // Quick toggle with keyboard: Q cycles read -> quant -> direct -> writeback
//   window.addEventListener('keydown', e => {
//     if (e.key === 'q' || e.key === 'Q') {
//       const order = ['read', 'direct'];
//       const i = order.indexOf(currentMode);
//       currentMode = order[(i + 1) % order.length];
//       applyMode(currentMode);
//     }
//   });
// })();

const stats = new Stats();
document.body.appendChild(stats.dom);

console.log(app);

window.ftApp = app;

// const butterfly = new SplatMesh({ url: '/butterfly.spz' });
// butterfly.quaternion.set(1, 0, 0, 0);
// butterfly.position.set(0, 0, -1);
// butterfly.scale.set(10, 10, 10);
// app.scene.add(butterfly);

// app.camera.position = [1262.9679402318725, 550.8018787183393, 800.9456606323963];
// app.camera.target = [6.694035263923657, 0, -2.5520054437296675];
// bug 视角
// app.camera.position = [44.7868549037795, -0.12056010225499206, -54.43687423379345];
// app.camera.target = [0, 0, 0];

// app.camera.position = [1853.2866089809552, 611.9608709772773, 399.35628878970255];
// app.camera.target = [477.14072358746245, -1.2204802071596474e-14, 287.38203815937015];

// 2.
// app.camera.position = [164.2609009127268, 108.65623061828788, 19.44020543402085];
// app.camera.target = [-8.428595397889367, -8.948266212414346e-15, 8.948837901996498];

// // 3
// app.camera.position = [-38.55045726470535, 31.685858486742514, 169.50555786525848];
// app.camera.target = [-8.428595397889367, -8.948266212414346e-15, 8.948837901996498];

// 4
// app.camera.position = [927.71786543023, 285.35461766038173, -36.14176219941584];
// app.camera.target = [-116.0758123652204, -9.945969244965565e-15, 211.90497786838338];

// app.camera.near = 1;
// app.camera.position = [-2485.5253676322386, 831.9076561496456, -184.76353324349623];
// app.camera.position = [-3709.1123835037865, 1907.3532489956594, 5724.479186939015];
// app.camera.near = 1;
// app.camera.far = 100000;
// app.camera.target = [-504.3184741981216, 6.500613621101114e-16, 59.48755272541996];
// app.create({
//   show: true,
//   type: 'weather2',
//   globalWindSpeed: 1, // 0-50
//   globalWindDirection: 0, // 0-360
//   weatherType: 'none', // rain || snow || none
//   snowStrength: 0.5, // 0-1 雪量大小
//   rainStrength: 1.0, // 0-1
//   rainCoverStrength: 0.8, // 0-1
//   lightningFrequency: 0.5, // 0-1
//   tabsName: '天气',
//   index: '天气',
//   name: '天气',
//   id: '天气',
//   visible: true,
//   snowCoverStrength: 0.0, // 积雪大小
//   snowCoverMeshBounding: 100.0,
//   snowCoverNoiseSampler: null,
//   snowCoverBumpSampler: null
// });

// 草地配置参数（全局）- 固定区域模式
const numGrassBlades = 10000; // 草叶总数
const fixedAreaWidth = 400.0; // 固定区域宽度
const fixedAreaHeight = 400.0; // 固定区域高度
const BASE_DENSITY_PER_SQM = 5.0; // 每平方米草叶数量
const BLADES_PER_CLUSTER = 96; // 每簇草叶数量

const bladesPerCluster = BLADES_PER_CLUSTER; // 每簇草叶数量
const areaBlades = Math.ceil(BASE_DENSITY_PER_SQM * fixedAreaWidth * fixedAreaHeight); // 区域草叶总数
const estimatedBlades = Math.max(1, Math.max(numGrassBlades, areaBlades)); // 估算草叶总数
const targetClusterCount = Math.max(1, Math.ceil(estimatedBlades / bladesPerCluster)); // 目标草簇数量
const SHARED_VEGETATION_KEY = 'demo-shared-veg'; // 共享植被系统Key
const vegetationProxies = []; // 已创建植被代理列表

const baseVegetationSystemConfig = {
  sharedKey: SHARED_VEGETATION_KEY,
  enableMetrics: true,
  useWorker: true, // 开启 Worker
  layers: {
    trees: {
      presets: ['Pine Small', 'Pine Medium', 'Oak Small'],
      scatter: {
        enabled: true, // 启用散布
        count: 5000, // 散布目标数量
        radius: 4000, // 散布半径
        minRadius: 0, // 主要给圆形/刷子模式用；本例使用 polygon 时，radius 只在备用情况下参与（可视为最大散布半径）。
        seed: 1317, // 随机种子，保证不同环境下生成的分布一致，调成固定值后每次刷新都同样分布。
        scale: { min: 0.8, max: 1.1 }, // 随机缩放范围，min/max 控制树高度/宽度的随机化程度。
        rotation: 'randomY', // 随机绕 Y 轴旋转，模拟自然摆放。
        distribution: 'polygon', // 表示散布区域以多边形定义，不再用圆/矩形。
        polygon: [
          { x: -2600, y: 0, z: -2600 },
          { x: 2600, y: 0, z: -2600 },
          { x: 2600, y: 0, z: 2600 },
          { x: -2600, y: 0, z: 2600 }
        ],
        surface: {
          //  表示需要对地形/模型做射线贴合
          enabled: true, // 开启地形采样。
          direction: 'down', // 从点位向下发射射线（可选 up/both/自定义方向），找到真实落点高度。
          offset: 1000, // 射线起点向上抬升多少，以避免从地面内部射线。
          maxDistance: 1000, // 最大射线距离
          alignToNormal: false, // 表示实例会根据命中三角面的法线旋转，树干能垂直于坡面。
          targets: ['地形_'],
          debug: false
        }
      },
      lod: {
        impostorDistance: 1500,
        hysteresis: 0
      },
      impostor: {
        spritesPerSide: 24,
        textureSize: 2048,
        alphaClamp: 0.12,
        useHemiOctahedron: true,
        cameraFactor: 1.0
      }
    },
    grass: {
      presets: ['GrassCluster'],
      scatter: {
        enabled: true,
        count: targetClusterCount,
        radius: 500,
        minRadius: 0,
        seed: 1337,
        rotation: 'randomY',
        scale: { min: 2.5, max: 3.2 },
        distribution: 'curve',
        curve: {
          points: [
            { x: -2200, y: 0, z: -200 },
            { x: -1500, y: 0, z: 400 },
            { x: -400, y: 0, z: 800 },
            { x: 1200, y: 0, z: 400 },
            { x: 2200, y: 0, z: -600 }
          ],
          width: 80,
          closed: false,
          tension: 0.5
        },
        surface: {
          enabled: true,
          direction: 'down',
          offset: 200,
          maxDistance: 2000,
          alignToNormal: false,
          targets: ['地形_']
          // debug: true
        }
      },
      lod: {
        impostorDistance: 0,
        hysteresis: 0
      },
      impostor: {
        spritesPerSide: 24,
        textureSize: 2048,
        alphaClamp: 0.38,
        useHemiOctahedron: false,
        cameraFactor: 1.2
      }
    }
  }
};

const offsetPoints = (points, offset) =>
  points.map(pt => ({
    x: pt.x + offset.x,
    y: pt.y + offset.y,
    z: pt.z + offset.z
  }));

const cloneVegetationConfig = (options = {}) => {
  const config = JSON.parse(JSON.stringify(baseVegetationSystemConfig));
  const offset = options.offset || { x: 0, y: 0, z: 0 };

  if (config.layers.trees.scatter.polygon) {
    config.layers.trees.scatter.polygon = offsetPoints(config.layers.trees.scatter.polygon, offset);
  }
  if (config.layers.grass.scatter.curve?.points) {
    config.layers.grass.scatter.curve.points = offsetPoints(
      config.layers.grass.scatter.curve.points,
      offset
    );
  }

  return config;
};

const handleVegetationReady = proxy => {
  vegetationProxies.push(proxy);
  window.vegetationProxies = vegetationProxies;
  if (!window.vegetationProxy) window.vegetationProxy = proxy;
  window.vegetationSystem = proxy.system;
};

const vegetationParams = {
  id: 'vegetation-demo',
  name: 'Vegetation Demo',
  type: 'vegetation',
  sharedKey: SHARED_VEGETATION_KEY,
  systemConfig: cloneVegetationConfig(),
  complete: handleVegetationReady
};

const vegetationParamsB = {
  id: 'vegetation-demo-b',
  name: 'Vegetation Demo B',
  type: 'vegetation',
  sharedKey: SHARED_VEGETATION_KEY,
  systemConfig: cloneVegetationConfig({ offset: { x: 320, y: 0, z: -120 } }),
  complete: handleVegetationReady
};

setTimeout(() => {
  // app.objects.create(vegetationParams);
  // app.objects.create(vegetationParamsB);
}, 5000);

const update = () => {
  stats.update();

  const activeProxy = vegetationProxies.find(item => item.system?.initialized);
  if (activeProxy) {
    // if (vegetationFeature.enableMetrics) {
    //   const stats2 = activeProxy.system.getStats();
    //   window.__VEGETATION_STATS__ = stats2;
    //   vegetationStatsView.instanceCount = stats2.instanceCount;
    //   vegetationStatsView.visibleCount = stats2.visibleCount;
    //   vegetationStatsView.drawCalls = stats2.drawCalls;
    //   vegetationStatsView.lod0Count = stats2.lod0Count;
    //   vegetationStatsView.lod2Count = stats2.lod2Count;
    //   vegetationStatsView.lastFrameTimeMs = stats2.lastFrameTime * 1000;
    //   vegetationStatsView.fps = stats2.lastFrameTime > 0 ? 1 / stats2.lastFrameTime : 0;
    //   vegetationStatsView.visibleRatio =
    //     stats2.instanceCount > 0 ? stats2.visibleCount / stats2.instanceCount : 0;
    //   vegetationStatsView.lod0Ratio =
    //     stats2.visibleCount > 0 ? stats2.lod0Count / stats2.visibleCount : 0;
    //   vegetationStatsView.lod2Ratio =
    //     stats2.visibleCount > 0 ? stats2.lod2Count / stats2.visibleCount : 0;
    //   const layerStats = stats2.layers ?? {};
    //   LAYER_KEYS.forEach(key => {
    //     updateLayerStatsView(key, layerStats[key]);
    //   });
    // }
  }
};
app.animationManager.regist(`111stats`, update);

const weatherPorxy = app.getObjectById('天气');
console.log('weather', weatherPorxy);

// @ts-ignore
const lxdgui = new dat.GUI({});
// 配置项
const guiConfig = {
  globalWindSpeed: 1, // 全球风速 0-50
  globalWindDirection: 0, // 全球风向 0-360度
  weatherType: 'snow', // 天气选择 snow/rain/null

  // 下雨相关设置
  rainStrength: 5, // 雨量大小 0-10
  rainCoverStrength: 0.4, // 积雨大小 0-1
  rainScaleOffset: 150,
  rippleEffectEnable: false,
  rippleScale: 0.8,
  rippleDensity: 0.1,
  rippleIntensity: 0.8,
  rippleThreshold: 0.8,
  waterSmoothness: 0.95,
  waterSmoothnessThreshold: 0.8,
  waterSmoothnessBlend: 0.12,

  // 下雪相关设置
  snowStrength: 0.5, // 雪量大小 0-10
  snowCoverStrength: 0.36, // 积雪大小 0-1

  // 闪电相关设置
  enableLightning: true, // 是否启用闪电系统
  lightningFrequency: 1.0, // 闪电频率 0-1
  enableGroundLightning: true, // 是否显示闪电条
  lightningFlashLifetime: 0.3, // 闪电条持续时间（秒）
  lightningPeakDuration: 0.1 // 闪电峰值持续时间（秒）
};

lxdgui
  .add(guiConfig, 'globalWindSpeed', 0, 50)
  .name('全局风速')
  .onChange(value => {
    console.log('全局风速', value);
    weatherPorxy.globalWindSpeed = value;
  });
lxdgui
  .add(guiConfig, 'globalWindDirection', 0, 360)
  .name('全局风向')
  .onChange(value => {
    console.log('全局风向', value);
    weatherPorxy.globalWindDirection = value;
    console.log(app.sky.weatherGlobalConfig.weather.globalWindDirection);
  });

const weatherTypeController = lxdgui
  .add(guiConfig, 'weatherType', ['snow', 'rain', null])
  .name('天气类型')
  .onChange(value => {
    weatherPorxy.weatherType = value;
    console.log('天气类型', value);
  });

const rainFolder = lxdgui.addFolder('Rain Settings');
const snowFolder = lxdgui.addFolder('Snow Settings');
const lightningFolder = lxdgui.addFolder('Lightning Settings');

rainFolder
  .add(guiConfig, 'rainStrength', 0, 10, 1)
  .name('雨量大小')
  .onChange(value => {
    console.log('雨量大小', value);
    weatherPorxy.rainStrength = value;
  });
rainFolder
  .add(guiConfig, 'rainCoverStrength', 0, 1)
  .name('积水大小')
  .onChange(value => {
    weatherPorxy.rainCoverStrength = value;
  });

rainFolder
  .add(guiConfig, 'rainScaleOffset', 1, 500)
  .name('范围缩放')
  .onChange(value => {
    weatherPorxy.rainScaleOffset = value;
  });
rainFolder
  .add(guiConfig, 'rippleEffectEnable')
  .name('涟漪效果')
  .onChange(value => {
    console.log('涟漪效果', value);
    if (value) {
      weatherPorxy.rippleEffectEnable = 1.0;
    } else {
      weatherPorxy.rippleEffectEnable = 0.0;
    }
  });

rainFolder
  .add(guiConfig, 'rippleScale', 0.1, 8.1)
  .name('涟漪缩放')
  .onChange(value => {
    weatherPorxy.rippleScale = value;
  });
rainFolder
  .add(guiConfig, 'rippleDensity', 0.01, 1.0)
  .name('涟漪密度')
  .onChange(value => {
    weatherPorxy.rippleDensity = value;
  });
rainFolder
  .add(guiConfig, 'rippleIntensity', 0.01, 1.0)
  .name('涟漪强度')
  .onChange(value => {
    weatherPorxy.rippleIntensity = value;
  });
rainFolder
  .add(guiConfig, 'rippleThreshold', 0.1, 1.0)
  .name('涟漪阈值')
  .onChange(value => {
    weatherPorxy.rippleThreshold = value;
  });
rainFolder
  .add(guiConfig, 'waterSmoothness', 0.0, 1.0)
  .name('水面光滑度')
  .onChange(value => {
    weatherPorxy.waterSmoothness = value;
  });
rainFolder
  .add(guiConfig, 'waterSmoothnessThreshold', 0.0, 1.0)
  .name('光滑度阈值')
  .onChange(value => {
    weatherPorxy.waterSmoothnessThreshold = value;
  });
rainFolder
  .add(guiConfig, 'waterSmoothnessBlend', 0.0, 1.0)
  .name('光滑过渡宽度')
  .onChange(value => {
    weatherPorxy.waterSmoothnessBlend = value;
  });

// ==================== 闪电控制面板 ====================
lightningFolder
  .add(guiConfig, 'enableLightning')
  .name('启用闪电系统')
  .onChange(value => {
    console.log('启用闪电系统', value);
    if (app.sky) {
      app.sky.enableLightning = value;
    }
  });

lightningFolder
  .add(guiConfig, 'lightningFrequency', 0, 1, 0.01)
  .name('闪电频率')
  .onChange(value => {
    console.log('闪电频率', value);
    if (app.sky) {
      app.sky.lightningFrequency = value;
    }
  });

lightningFolder
  .add(guiConfig, 'enableGroundLightning')
  .name('显示闪电条')
  .onChange(value => {
    console.log('显示闪电条', value);
    if (app.sky) {
      app.sky.enableGroundLightning = value;
    }
  });

lightningFolder
  .add(guiConfig, 'lightningFlashLifetime', 0.1, 2.0, 0.05)
  .name('闪电持续时间(秒)')
  .onChange(value => {
    console.log('闪电持续时间', value);
    if (app.sky) {
      app.sky.lightningFlashLifetime = value;
    }
  });

lightningFolder
  .add(guiConfig, 'lightningPeakDuration', 0.01, 0.5, 0.01)
  .name('峰值亮度时长(秒)')
  .onChange(value => {
    console.log('峰值亮度时长', value);
    if (app.sky) {
      app.sky.lightningPeakDuration = value;
    }
  });

// ==================== 下雪控制面板 ====================

snowFolder
  .add(guiConfig, 'snowStrength', 0, 1, 0.1)
  .name('雪量大小')
  .onChange(value => {
    console.log('雪量大小', value);
    weatherPorxy.snowStrength = value;
  });
snowFolder
  .add(guiConfig, 'snowCoverStrength', 0, 2)
  .name('积雪大小')
  .onChange(value => {
    console.log('积雪大小', value);
    weatherPorxy.snowCoverStrength = value;
  });

const fogsFolder = lxdgui.addFolder('fogs');

const { fogs } = app.sky.weatherGlobalConfig;
// 调试雾参数
const fogParams = {
  fogColor: fogs.fogColor.getHex(),
  ExponentialFogParameters: { x: 0, y: 0, z: 0, w: 0 },
  ExponentialFogColorParameter: { w: 0 },
  ExponentialFogParameters2: { x: 0, y: 0, z: 0 },
  ExponentialFogParameters3: { w: 0 },
  fogMaxViewHeight: { value: 1000 },
  fogColorAffectedByAtmosphere: { value: true },
  fogDensity: { value: 1 },
  volumetricFogEnabled: { value: false },
  volumetricFogColor: fogs.volumetricFogColor.getHex()
};
// 线性雾颜色
fogsFolder
  .addColor(fogParams, 'fogColor')
  .name('颜色')
  .onChange(value => {
    fogs.fogColor.setHex(value);
  });

// 指数雾参数
fogsFolder
  .add(fogs.ExponentialFogParameters, 'x', 0, 10)
  .name('密度')
  .onChange(value => {
    fogs.ExponentialFogParameters.x = value;
  });
fogsFolder.add(fogs.ExponentialFogParameters, 'y', 0, 10).name('高度衰减');
fogsFolder
  .add(fogs.ExponentialFogParameters, 'z', 0, 5000)
  .name('高度偏移')
  .onChange(value => {
    fogs.ExponentialFogParameters.z = value;
  });
fogsFolder
  .add(fogs.ExponentialFogColorParameter, 'w', 0, 1)
  .name('最大不透明度')
  .onChange(value => {
    fogs.ExponentialFogColorParameter.w = value;
  });
fogsFolder
  .add(fogs.ExponentialFogParameters, 'w', 0, 1000)
  .name('开始距离')
  .onChange(value => {
    fogs.ExponentialFogParameters.w = value;
  });
fogsFolder
  .add(fogs.ExponentialFogParameters3, 'w', 0, 10000)
  .name('结束距离')
  .onChange(value => {
    fogs.ExponentialFogParameters3.w = value;
  });
fogsFolder
  .add(fogs, 'fogMaxViewHeight', 1000, 100000)
  .name('最大观测高度')
  .onChange(value => {
    fogs.fogMaxViewHeight = value;
  });
fogsFolder
  .add(fogs, 'fogColorAffectedByAtmosphere')
  .name('颜色受大气影响')
  .onChange(value => {
    fogs.fogColorAffectedByAtmosphere = value;
    if (value) {
      fogs.ExponentialFogParameters3.z = 1.0;
    } else {
      fogs.ExponentialFogParameters3.z = 0.0;
    }
  });
fogsFolder
  .add(fogs, 'fogColorAffectedByAtmosphere')
  .name('颜色受太阳影响')
  .onChange(value => {
    fogs.fogColorAffectedByAtmosphere = value;
  });

// 次要雾
const secondFogFolder = fogsFolder.addFolder('次要雾');
secondFogFolder
  .add(fogs.ExponentialFogParameters2, 'x', 0, 10)
  .name('密度')
  .onChange(value => {
    fogs.ExponentialFogParameters2.x = value;
  });
secondFogFolder.add(fogs.ExponentialFogParameters2, 'y', 0, 10).name('高度衰减');
secondFogFolder
  .add(fogs.ExponentialFogParameters2, 'z', 0, 5000)
  .name('高度偏移')
  .onChange(value => {
    fogs.ExponentialFogParameters2.z = value;
  });

// 体积雾
const volumetricFogFolder = fogsFolder.addFolder('体积雾');
volumetricFogFolder
  .add(fogParams.volumetricFogEnabled, 'value')
  .name('是否开启体积雾')
  .onChange(value => {
    if (value) {
      fogs.volumetricFogEnabled = 1.0;
    } else {
      fogs.volumetricFogEnabled = 0.0;
    }
    console.log('是否开启体积雾', value);
  });
volumetricFogFolder
  .add(fogs.ExponentialFogParameters2, 'z', 0, 10.0)
  .name('消光范围')
  .onChange(value => {
    fogs.ExponentialFogParameters2.z = value;
    console.log('消光范围', fogs.ExponentialFogParameters2.z);
  });

volumetricFogFolder
  .addColor(fogParams, 'volumetricFogColor')
  .name('体积雾颜色')
  .onChange(value => {
    fogs.volumetricFogColor.setHex(value);
  });

const treeFolder = lxdgui.addFolder('树');

const treeParams = {
  uBaseSwayStrength_LeavesSway: 0.05, // 基础摆动强度
  uNoiseInfluence_LeavesSway: 0.5, // 噪声影响强度
  uHeightFactor_LeavesSway: 10.0, // 高度因子
  uHeightNoiseScale_LeavesSway: 4.0, // 高度噪声缩放
  uWindInfluence_LeavesSway: 0.5, // 风力影响

  // 树干
  uBendStrength_BranchesSway: 0.1, // 弯曲强度
  uBendSpeed_BranchesSway: 0.5, // 弯曲速度
  uHeightInfluence_BranchesSway: 1.0 // 高度影响
};

treeFolder
  .add(treeParams, 'uBaseSwayStrength_LeavesSway', 0, 1, 0.01)
  .name('基础摆动强度')
  .onChange(value => {
    app.sky.weatherGlobalConfig.tree.uBaseSwayStrength_LeavesSway = value;
  });
treeFolder
  .add(treeParams, 'uNoiseInfluence_LeavesSway', 0, 1, 0.01)
  .name('噪声影响强度')
  .onChange(value => {
    app.sky.weatherGlobalConfig.tree.uNoiseInfluence_LeavesSway = value;
  });
treeFolder
  .add(treeParams, 'uHeightFactor_LeavesSway', 0, 10, 0.1)
  .name('高度因子')
  .onChange(value => {
    app.sky.weatherGlobalConfig.tree.uHeightFactor_LeavesSway = value;
  });
treeFolder
  .add(treeParams, 'uHeightNoiseScale_LeavesSway', 0, 15, 0.1)
  .name('高度噪声缩放')
  .onChange(value => {
    app.sky.weatherGlobalConfig.tree.uHeightNoiseScale_LeavesSway = value;
  });
treeFolder
  .add(treeParams, 'uWindInfluence_LeavesSway', 0, 1, 0.01)
  .name('风力影响')
  .onChange(value => {
    app.sky.weatherGlobalConfig.tree.uWindInfluence_LeavesSway = value;
  });

treeFolder
  .add(treeParams, 'uBendStrength_BranchesSway', 0, 1, 0.01)
  .name('弯曲强度')
  .onChange(value => {
    app.sky.weatherGlobalConfig.tree.uBendStrength_BranchesSway = value;
  });
treeFolder
  .add(treeParams, 'uBendSpeed_BranchesSway', 0, 2, 0.01)
  .name('弯曲速度')
  .onChange(value => {
    app.sky.weatherGlobalConfig.tree.uBendSpeed_BranchesSway = value;
  });
treeFolder
  .add(treeParams, 'uHeightInfluence_BranchesSway', 0, 5, 0.01)
  .name('高度影响')
  .onChange(value => {
    app.sky.weatherGlobalConfig.tree.uHeightInfluence_BranchesSway = value;
  });

const { sky } = app.sky;
const gui = new GUI();
console.log(gui);
// 将 GUI 放到屏幕左侧
gui.domElement.style.position = 'fixed';
gui.domElement.style.top = '0';
gui.domElement.style.left = '10px';
gui.domElement.style.zIndex = '1000';
const skyFolder = gui.addFolder('天空');

const params = {
  time: 7,
  // toneMapping: 'ACESFilmic',
  ACESFilmic: true,
  environmentIntensity: 1,
  lensflareIntensity: 1,
  sunIntensity: 10,
  sunColor: '#ffffff',
  groundTint: '#000',
  atmosphereAffectsSunColor: true,
  sunAffectSky: true,
  aerialPerspectiveEnabled: false,
  modelAerialPerspectiveEnable: false,
  multiScatteringFactor: 1,
  rayleighExponentialDistribution: 8,
  rayleighScatteringScale: 0.0331,
  mieExponentialDistribution: 1.2,
  mieScatteringScale: 0.003996,
  mieAbsorptionScale: 0.00444,
  mieAnisotropy: 0.8,
  enableCloud: false,
  sunShadow: true,
  castCloudShadow: false,
  scope: 1000,
  lightShaft: false,
  bloomScale: 1,
  bloomTint: '#ffffff',
  bloomMaxBrightness: 1,
  enable: false
};
skyFolder
  .add(params, 'time', 0, 24, 0.1)
  .onChange(value => {
    // sky.dayTime = value;
    app.sky.update(params);
  })
  .name('时间');
skyFolder
  .addColor(params, 'sunColor')
  .onChange(value => {
    // sky.sunColor = value;
    app.sky.update(params);
  })
  .name('太阳颜色');
skyFolder
  .addColor(params, 'groundTint')
  .onChange(value => {
    // sky.atmosphere.groundTint = value;
    app.sky.update(params);
  })
  .name('地面颜色');

skyFolder
  .add(params, 'ACESFilmic')
  .onChange(value => {
    // sky.atmosphere.groundTint = value;
    if (value) {
      app.toneMapping = 'ACESFilmic';
    } else {
      app.toneMapping = 'Linear';
    }
  })
  .name('色调映射');

skyFolder
  .add(params, 'sunIntensity', 0, 12, 0.1)
  .onChange(value => {
    // sky.sunIntensity = value;
    app.sky.update(params);
  })
  .name('太阳光强度');

skyFolder
  .add(params, 'lensflareIntensity', 0, 1, 0.01)
  .onChange(value => {
    // sky.sunIntensity = value;
    app.sky.update({ lensflareIntensity: value });
  })
  .name('光晕强度');

skyFolder
  .add(params, 'environmentIntensity', 0, 12, 0.1)
  .onChange(value => {
    // sky.sunIntensity = value;
    app.environmentIntensity = value;
  })
  .name('环境强度');

skyFolder
  .add(params, 'atmosphereAffectsSunColor')
  .onChange(value => {
    sky.atmosphereAffectsSunColor = value;
    // app.sky.update(params);
  })
  .name('大气太阳颜色');

skyFolder
  .add(params, 'sunAffectSky')
  .onChange(value => {
    // sky.sunAffectSky = value;
    app.sky.update(params);
  })
  .name('太阳天空');

skyFolder
  .add(params, 'aerialPerspectiveEnabled')
  .onChange(value => {
    sky.atmosphere.aerialPerspectiveEnabled = value;
  })
  .name('空气透视');

skyFolder
  .add(params, 'modelAerialPerspectiveEnable')
  .onChange(value => {
    app.sky.modelAerialPerspectiveEnable = value;
  })
  .name('模型透视');

skyFolder
  .add(params, 'multiScatteringFactor', 0, 1, 0.1)
  .onChange(value => {
    sky.atmosphere.multiScatteringFactor = value;
    //   console.log(e);
  })
  .name('多散射');

skyFolder
  .add(params, 'rayleighExponentialDistribution', 0.1, 80, 0.1)
  .onChange(value => {
    sky.atmosphere.rayleighExponentialDistribution = value;
  })
  .name('指数分布');

skyFolder
  .add(params, 'rayleighScatteringScale', 0, 2, 0.1)
  .onChange(value => {
    sky.atmosphere.rayleighScatteringScale = value;
  })
  .name('散射范围');

skyFolder
  .add(params, 'mieExponentialDistribution', 0.01, 12)
  .onChange(value => {
    sky.atmosphere.mieExponentialDistribution = value;
  })
  .name('指数分布');

skyFolder
  .add(params, 'mieScatteringScale', 0, 5, 0.1)
  .onChange(value => {
    sky.atmosphere.mieScatteringScale = value;
  })
  .name('散射范围');

skyFolder
  .add(params, 'mieAbsorptionScale', 0, 5, 0.1)
  .onChange(value => {
    sky.atmosphere.mieAbsorptionScale = value;
  })
  .name('吸收范围');

skyFolder
  .add(params, 'mieAnisotropy', 0, 0.999, 0.1)
  .onChange(value => {
    sky.atmosphere.mieAnisotropy = value;
  })
  .name('各向异性');

skyFolder
  .add(params, 'enableCloud')
  .onChange(value => {
    // sky.atmosphere.mieAnisotropy = value;
    app.sky.update({
      enableCloud: value
    });
  })
  .name('云');

skyFolder
  .add(params, 'sunShadow')
  .onChange(value => {
    // sky.atmosphere.mieAnisotropy = value;
    app.sky.update({
      sunShadow: value
    });
  })
  .name('投影');

skyFolder
  .add(params, 'castCloudShadow')
  .onChange(value => {
    // sky.atmosphere.mieAnisotropy = value;
    app.sky.update({
      castShadow: value
    });
  })
  .name('云影');

skyFolder
  .add(params, 'scope')
  .onChange(value => {
    // sky.atmosphere.mieAnisotropy = value;
    app.sky.update({
      scope: value
    });
  })
  .name('影子范围');

skyFolder
  .add(params, 'lightShaft')
  .onChange(value => {
    // sky.atmosphere.mieAnisotropy = value;
    params.enable = value;
    app.EffectManager.lightShaft = params;
  })
  .name('光束');

skyFolder
  .add(params, 'bloomScale', 0, 5, 0.1)
  .onChange(value => {
    app.EffectManager.lightShaft = params;
  })
  .name('光束强度');
// gui
//   .addColor(params, 'bloomTint')
//   .onChange(value => {
//     app.EffectManager.lightShaft = params;
//   })
//   .name('色调映射');
// gui
//   .add(params, 'bloomMaxBrightness', 0, 5, 0.1)
//   .onChange(value => {
//     app.EffectManager.lightShaft = params;
//   })
//   .name('色调映射');

const params2 = {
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
  erosionScale: 80, // 侵蚀重复度

  cirrusCloudy: 1, // 卷云占比
  cirrusType: 0, // 0, 0.5, 1,卷云类型 条纹状， 絮状，点状
  cirrusRain: 1, // 卷云密度
  scatteringTint: '#000000',
  cloudStandaloneWindControl: 'true', // 独立风场
  cloudWindSpeed: 50, // 风速
  cloudWindDirection: 0, // 风向
  cloudShadow: false // 云影
};

// const gui2 = new GUI();
const cloudFolder = gui.addFolder('云');

cloudFolder
  .add(params2, 'cloudQuality', [0, 1, 2])
  .onChange(value => {
    // sky.sunIntensity = value;
    app.sky.update(params2);
  })
  .name('质量');

cloudFolder
  .add(params2, 'cloudAltitude')
  .onChange(value => {
    // sky.sunIntensity = value;
    app.sky.update(params2);
  })
  .name('高度');

cloudFolder
  .add(params2, 'cloudThickness')
  .onChange(value => {
    // sky.sunIntensity = value;
    app.sky.update(params2);
  })
  .name('厚度');

cloudFolder
  .add(params2, 'cloudControl', ['simple', 'advanced'])
  .onChange(value => {
    // sky.sunIntensity = value;
    app.sky.update(params2);
  })
  .name('厚度');

cloudFolder
  .add(params2, 'cloudy', 0, 1)
  .onChange(value => {
    // sky.sunIntensity = value;
    app.sky.update(params2);
  })
  .name('占比');

cloudFolder
  .add(params2, 'densityMultiplier')
  .onChange(value => {
    // sky.sunIntensity = value;
    app.sky.update(params2);
  })
  .name('密度');

cloudFolder
  .add(params2, 'shapeCoverage')
  .onChange(value => {
    // sky.sunIntensity = value;
    app.sky.update(params2);
  })
  .name('云层覆盖');

cloudFolder
  .add(params2, 'shapeScale')
  .onChange(value => {
    // sky.sunIntensity = value;
    app.sky.update(params2);
  })
  .name('云层重复度');

cloudFolder
  .add(params2, 'erosionFactor', 0, 1)
  .onChange(value => {
    // sky.sunIntensity = value;
    app.sky.update(params2);
  })
  .name('云层侵蚀度');

cloudFolder
  .add(params2, 'erosionScale', 0, 100)
  .onChange(value => {
    // sky.sunIntensity = value;
    app.sky.update(params2);
  })
  .name('侵蚀重复度');

cloudFolder
  .add(params2, 'cirrusCloudy', 0, 1)
  .onChange(value => {
    // sky.sunIntensity = value;
    app.sky.update(params2);
  })
  .name('卷云占比');

cloudFolder
  .add(params2, 'cirrusType', [0, 0.5, 1])
  .onChange(value => {
    // sky.sunIntensity = value;
    app.sky.update(params2);
  })
  .name('卷云类型');

cloudFolder
  .add(params2, 'cirrusRain', 0, 10)
  .onChange(value => {
    // sky.sunIntensity = value;
    app.sky.update(params2);
  })
  .name('卷云密度');

cloudFolder
  .addColor(params2, 'scatteringTint')
  .onChange(value => {
    // sky.sunIntensity = value;
    app.sky.update(params2);
  })
  .name('颜色');

cloudFolder
  .add(params2, 'cloudWindSpeed', 0, 300)
  .onChange(value => {
    // sky.sunIntensity = value;
    app.sky.update(params2);
  })
  .name('风速');

cloudFolder
  .add(params2, 'cloudWindDirection')
  .onChange(value => {
    // sky.sunIntensity = value;
    app.sky.update(params2);
  })
  .name('风向');

cloudFolder
  .add(params2, 'cloudShadow')
  .onChange(value => {
    // sky.sunIntensity = value;
    app.sky.update(params2);
  })
  .name('云影');

// ------------------ Vegetation Debug (阶段1 UI) ------------------
const vegetationUI = {
  activeLayer: '',
  mode: 'paint',
  radius: 2,
  density: 0.5,
  strokeSpacing: 0.5,
  randomScaleMin: 1,
  randomScaleMax: 1,
  randomRotationY: true,
  jitter: 0.2,
  alignToNormal: false,
  scatterCount: 5000,
  surfaceOffset: 0,
  surfaceMaxDistance: 1000,
  impostorDistance: 0,
  spawnBatchSize: 256,
  useWorker: true,
  regionAsset: ''
};
let vegetationPainter = null;
let regionAssets = [];

const applyVegetationBrush = () => {
  if (!vegetationPainter) return;
  vegetationPainter.setBrush({
    radius: vegetationUI.radius,
    density: vegetationUI.density,
    strokeSpacing: vegetationUI.strokeSpacing,
    randomScale: [vegetationUI.randomScaleMin, vegetationUI.randomScaleMax],
    randomRotationY: vegetationUI.randomRotationY,
    jitter: vegetationUI.jitter,
    alignToNormal: vegetationUI.alignToNormal
  });
};

const initVegetationUI = async () => {
  const vegConfigs = config.vegetation || [];
  const layerIds = vegConfigs.map(item => item.id || item.name || 'default');
  vegetationUI.activeLayer = layerIds[0] || 'default';
  regionAssets = [];
  Object.entries(baseVegetationSystemConfig.layers || {}).forEach(([name, cfg]) => {
    if (cfg.scatter?.polygon) {
      regionAssets.push({
        name: `${name}-polygon`,
        type: 'polygon',
        value: cfg.scatter.polygon
      });
    }
    if (cfg.scatter?.curve) {
      regionAssets.push({
        name: `${name}-curve`,
        type: 'curve',
        value: cfg.scatter.curve
      });
    }
  });
  if (!regionAssets.length) {
    regionAssets.push({ name: 'default-rect', type: 'rect', value: null });
  }
  vegetationUI.regionAsset = regionAssets[0]?.name ?? '';

  // 等待 VegetationSystem 就绪
  const waitReady = () =>
    new Promise(resolve => {
      let attempts = 40;
      const tick = () => {
        const proxies = layerIds
          .map(id => app.getObjectById(id))
          .filter(p => p && p.system && p.system.initialized);
        if (proxies.length) {
          resolve({ system: proxies[0].system, ids: layerIds });
          return;
        }
        attempts -= 1;
        if (attempts <= 0) {
          resolve(null);
          return;
        }
        setTimeout(tick, 250);
      };
      tick();
    });

  const ready = await waitReady();
  if (!ready) {
    console.warn('[VegetationDebug] Vegetation system not ready.');
    return;
  }

  vegetationPainter = new VegetationPainter({
    system: ready.system,
    activeLayer: vegetationUI.activeLayer
  });
  applyVegetationBrush();

  const vegGui = new GUI({ title: 'Vegetation' });
  vegGui.domElement.style.zIndex = '1000';
  const folder = vegGui.addFolder('Vegetation');
  folder
    .add(vegetationUI, 'activeLayer', layerIds)
    .name('Active Layer')
    .onChange(value => {
      vegetationPainter.setActiveLayer(value);
    });
  folder
    .add(vegetationUI, 'mode', ['paint', 'single', 'erase', 'replace'])
    .name('Mode')
    .onChange(value => {
      vegetationPainter.setMode(value);
    });
  folder.add(vegetationUI, 'radius', 0.1, 20, 0.1).name('Radius').onChange(applyVegetationBrush);
  folder.add(vegetationUI, 'density', 0.01, 5, 0.01).name('Density').onChange(applyVegetationBrush);
  folder
    .add(vegetationUI, 'strokeSpacing', 0.05, 2, 0.01)
    .name('Stroke Spacing')
    .onChange(applyVegetationBrush);
  folder
    .add(vegetationUI, 'randomScaleMin', 0.1, 5, 0.01)
    .name('Scale Min')
    .onChange(applyVegetationBrush);
  folder
    .add(vegetationUI, 'randomScaleMax', 0.1, 5, 0.01)
    .name('Scale Max')
    .onChange(applyVegetationBrush);
  folder.add(vegetationUI, 'randomRotationY').name('Random RotY').onChange(applyVegetationBrush);
  folder.add(vegetationUI, 'jitter', 0, 1, 0.01).name('Jitter').onChange(applyVegetationBrush);
  folder.add(vegetationUI, 'alignToNormal').name('Align Normal').onChange(applyVegetationBrush);
  folder
    .add(vegetationUI, 'impostorDistance', 0, 5000, 10)
    .name('ImpostorDist')
    .onChange(value => {
      ready.system.updateLayerConfig(vegetationUI.activeLayer, {
        lod: { impostorDistance: value }
      });
    });
  folder
    .add(vegetationUI, 'spawnBatchSize', 1, 1024, 1)
    .name('SpawnBatch')
    .onChange(value => {
      ready.system.updateConfig({ spawnBatchSize: value });
    });
  folder
    .add(vegetationUI, 'useWorker')
    .name('UseWorker')
    .onChange(value => {
      ready.system.updateConfig({ useWorker: value });
    });

  // 区域资产选择与应用
  const regionFolder = vegGui.addFolder('Region Assets');
  regionFolder
    .add(vegetationUI, 'regionAsset', regionAssets.map(r => r.name))
    .name('Select')
    .onChange(() => {});
  regionFolder
    .add(
      {
        applyRegion: () => {
          const asset = regionAssets.find(r => r.name === vegetationUI.regionAsset);
          if (!asset) {
            console.warn('[VegetationDebug] region asset not found', vegetationUI.regionAsset);
            return;
          }
          const scatterUpdate = { distribution: asset.type };
          if (asset.type === 'polygon') {
            scatterUpdate.polygon = asset.value;
          } else if (asset.type === 'curve') {
            scatterUpdate.curve = asset.value;
          } else if (asset.type === 'rect' && asset.value) {
            scatterUpdate.areaSize = asset.value;
            scatterUpdate.distribution = 'rect';
          }
          ready.system.updateLayerConfig(vegetationUI.activeLayer, {
            scatter: scatterUpdate
          });
          console.info('[VegetationDebug] applied region asset', asset);
        }
      },
      'applyRegion'
    )
    .name('Apply Region');

  // 简单调试按钮：打印当前 Layer stats
  folder
    .add(
      {
        logStats: () => {
          if (!vegetationPainter) return;
          // eslint-disable-next-line no-shadow
          const stats = ready.system.getStats();
          console.log('[VegetationDebug] stats', stats);
        }
      },
      'logStats'
    )
    .name('Log Stats');

  // Layer 统计与可见性
  const layerStats = {};
  const layersFolder = vegGui.addFolder('Layers');
  layerIds.forEach(id => {
    layerStats[id] = {
      visible: true,
      instanceCount: 0,
      visibleCount: 0,
      drawCalls: 0,
      lod0: 0,
      lod2: 0,
      scatterCount: 0,
      impostorDistance: 0,
      surfaceEnabled: false,
      surfaceOffset: 0,
      surfaceMaxDistance: 1000,
      surfaceAlign: false
    };
    const lf = layersFolder.addFolder(id);
    lf.add(layerStats[id], 'visible')
      .name('Visible')
      .onChange(val => {
        const layer = ready.system.layerStates.get(id);
        const group = layer?.instancedAdapter?.getGroup?.();
        if (group) group.visible = val;
      });
    lf.add(layerStats[id], 'instanceCount').name('Instances').listen();
    lf.add(layerStats[id], 'visibleCount').name('Visible').listen();
    lf.add(layerStats[id], 'drawCalls').name('DrawCalls').listen();
    lf.add(layerStats[id], 'lod0').name('LOD0').listen();
    lf.add(layerStats[id], 'lod2').name('LOD2').listen();
    lf
      .add(layerStats[id], 'surfaceEnabled')
      .name('Surface')
      .onChange(val => {
        ready.system.updateLayerConfig(id, {
          scatter: {
            surface: {
              enabled: val
            }
          }
        });
      });
    lf
      .add(layerStats[id], 'surfaceAlign')
      .name('AlignNormal')
      .onChange(val => {
        ready.system.updateLayerConfig(id, {
          scatter: {
            surface: {
              alignToNormal: val
            }
          }
        });
      });
    lf
      .add(layerStats[id], 'surfaceOffset', -5000, 5000, 10)
      .name('SurfaceOffset')
      .onChange(val => {
        ready.system.updateLayerConfig(id, {
          scatter: {
            surface: {
              offset: val
            }
          }
        });
      });
    lf
      .add(layerStats[id], 'surfaceMaxDistance', 0, 10000, 10)
      .name('SurfaceMaxDist')
      .onChange(val => {
        ready.system.updateLayerConfig(id, {
          scatter: {
            surface: {
              maxDistance: val
            }
          }
        });
      });
    lf
      .add(layerStats[id], 'scatterCount', 0, 20000, 100)
      .name('ScatterCount')
      .onChange(val => {
        ready.system.updateLayerConfig(id, {
          scatter: {
            count: Math.max(0, Math.floor(val))
          }
        });
      });
    lf
      .add(layerStats[id], 'impostorDistance', 0, 5000, 10)
      .name('ImpostorDist')
      .onChange(val => {
        ready.system.updateLayerConfig(id, {
          lod: {
            impostorDistance: val
          }
        });
      });
  });

  const updateLayerStats = () => {
    // eslint-disable-next-line no-shadow
    const stats = ready.system.getStats();
    if (!stats?.layers) return;
    layerIds.forEach(id => {
      const s = stats.layers[id];
      if (!s) return;
      layerStats[id].instanceCount = s.instanceCount ?? 0;
      layerStats[id].visibleCount = s.visibleCount ?? 0;
      layerStats[id].drawCalls = s.drawCalls ?? 0;
      layerStats[id].lod0 = s.lod0Count ?? 0;
      layerStats[id].lod2 = s.lod2Count ?? 0;
      const cfg = ready.system.config.layers?.[id] || {};
      const surf = cfg.scatter?.surface || {};
      layerStats[id].scatterCount = cfg.scatter?.count ?? layerStats[id].scatterCount;
      layerStats[id].impostorDistance = cfg.lod?.impostorDistance ?? layerStats[id].impostorDistance;
      layerStats[id].surfaceEnabled = surf.enabled ?? layerStats[id].surfaceEnabled;
      layerStats[id].surfaceOffset = surf.offset ?? layerStats[id].surfaceOffset;
      layerStats[id].surfaceMaxDistance = surf.maxDistance ?? layerStats[id].surfaceMaxDistance;
      layerStats[id].surfaceAlign = surf.alignToNormal ?? layerStats[id].surfaceAlign;
    });
  };

  // 挂到动画更新，方便实时观察
  app.animationManager.regist('VegetationLayerStatsUpdate', () => {
    updateLayerStats();
  });
};

initVegetationUI();
