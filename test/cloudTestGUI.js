/*
 * @Author: error: error: git config user.name & please set dead value or install git && error: git config user.email & please set dead value or install git & please set dead value or install git
 * @Date: 2024-02-18 10:51:41
 * @LastEditors: janez 2920356983@qq.com
 * @LastEditTime: 2024-02-20 15:49:53
 * @FilePath: \ftthree\test\initScene1.js
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
 */
// eslint-disable-next-line import/no-unresolved
import GUI from 'lil-gui';
import { Vector4 } from 'three';
import App from '../src/app/App';
import config from './config/cloudConfig';

window.viewport = new Vector4();

const container = document.querySelector('#app');

const app = new App(container, config);

// app.camera.position = [-247.3664654076165, -43.39000765715529, 56.913623025007226];
// app.camera.target = [-103.71918718530846, 3.5062233829545683e-15, -66.17670196473314];
app.camera.position = [0, 0, 0];
app.camera.position = [43.26198550712933, -7.598416399602998, 91.5601135775177];
app.camera.target = [1, 0, 0];
// app.camera.target = [100, -200, 0];
window.ftApp = app;
window.app = app;

// 接入相关参数
const { sky } = app.sky;
const gui = new GUI();
console.log(gui);
// 将 GUI 放到屏幕左侧
gui.domElement.style.position = 'fixed';
gui.domElement.style.top = '0';
gui.domElement.style.left = '0';
gui.domElement.style.zIndex = '1000';
const skyFolder = gui.addFolder('天空');

const params = {
  time: 10,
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
  multiScatteringFactor: 1,
  rayleighExponentialDistribution: 8,
  rayleighScatteringScale: 0.0331,
  mieExponentialDistribution: 1.2,
  mieScatteringScale: 0.003996,
  mieAbsorptionScale: 0.00444,
  mieAnisotropy: 0.8,
  enableCloud: false,
  sunShadow: true,
  castCloudShadow: true,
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
    app.sky.update({ time: value });
  })
  .name('时间');
skyFolder
  .addColor(params, 'sunColor')
  .onChange(value => {
    // sky.sunColor = value;
    app.sky.update({ sunColor: value });
  })
  .name('太阳颜色');
skyFolder
  .addColor(params, 'groundTint')
  .onChange(value => {
    // sky.atmosphere.groundTint = value;
    app.sky.update({ groundTint: value });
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
    app.sky.update({ sunIntensity: value });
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
    app.sky.update({ sunAffectSky: value });
  })
  .name('太阳天空');

skyFolder
  .add(params, 'aerialPerspectiveEnabled')
  .onChange(value => {
    sky.atmosphere.aerialPerspectiveEnabled = value;
  })
  .name('空气透视');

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
      castCloudShadow: value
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
  cloudWindDirection: 0 // 风向
};

// const gui2 = new GUI();
const cloudFolder = gui.addFolder('云');

cloudFolder
  .add(params2, 'cloudQuality', [0, 1, 2])
  .onChange(value => {
    // sky.sunIntensity = value;
    app.sky.update({ cloudQuality: value });
  })
  .name('质量');

cloudFolder
  .add(params2, 'cloudAltitude')
  .onChange(value => {
    // sky.sunIntensity = value;
    app.sky.update({ cloudAltitude: value });
  })
  .name('高度');

cloudFolder
  .add(params2, 'cloudThickness')
  .onChange(value => {
    // sky.sunIntensity = value;
    app.sky.update({ cloudThickness: value });
  })
  .name('厚度');

cloudFolder
  .add(params2, 'cloudControl', ['simple', 'advanced'])
  .onChange(value => {
    // sky.sunIntensity = value;
    app.sky.update({ cloudControl: value });
  })
  .name('厚度');

cloudFolder
  .add(params2, 'cloudy', 0, 1)
  .onChange(value => {
    // sky.sunIntensity = value;
    app.sky.update({ cloudy: value });
  })
  .name('占比');

cloudFolder
  .add(params2, 'densityMultiplier')
  .onChange(value => {
    // sky.sunIntensity = value;
    app.sky.update({ densityMultiplier: value });
  })
  .name('密度');

cloudFolder
  .add(params2, 'shapeCoverage')
  .onChange(value => {
    // sky.sunIntensity = value;
    app.sky.update({ shapeCoverage: value });
  })
  .name('云层覆盖');

cloudFolder
  .add(params2, 'shapeScale')
  .onChange(value => {
    // sky.sunIntensity = value;
    app.sky.update({ shapeScale: value });
  })
  .name('云层重复度');

cloudFolder
  .add(params2, 'erosionFactor', 0, 1)
  .onChange(value => {
    // sky.sunIntensity = value;
    app.sky.update({ erosionFactor: value });
  })
  .name('云层侵蚀度');

cloudFolder
  .add(params2, 'erosionScale', 0, 100)
  .onChange(value => {
    // sky.sunIntensity = value;
    app.sky.update({ erosionScale: value });
  })
  .name('侵蚀重复度');

cloudFolder
  .add(params2, 'cirrusCloudy', 0, 1)
  .onChange(value => {
    // sky.sunIntensity = value;
    app.sky.update({ cirrusCloudy: value });
  })
  .name('卷云占比');

cloudFolder
  .add(params2, 'cirrusType', [0, 0.5, 1])
  .onChange(value => {
    // sky.sunIntensity = value;
    app.sky.update({ cirrusType: value });
  })
  .name('卷云类型');

cloudFolder
  .add(params2, 'cirrusRain', 0, 10)
  .onChange(value => {
    app.sky.update({ cirrusRain: value });
  })
  .name('卷云密度');

cloudFolder
  .addColor(params2, 'scatteringTint')
  .onChange(value => {
    app.sky.update({ scatteringTint: value });
  })
  .name('颜色');

cloudFolder
  .add(params2, 'cloudWindSpeed', 0, 300)
  .onChange(value => {
    app.sky.update({ cloudWindSpeed: value });
  })
  .name('风速');

cloudFolder
  .add(params2, 'cloudWindDirection')
  .onChange(value => {
    app.sky.update({ cloudWindDirection: value });
  })
  .name('风向');
