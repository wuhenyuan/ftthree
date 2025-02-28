/*
 * @Author: error: error: git config user.name & please set dead value or install git && error: git config user.email & please set dead value or install git & please set dead value or install git
 * @Date: 2024-02-18 10:51:41
 * @LastEditors: janez 2920356983@qq.com
 * @LastEditTime: 2024-02-20 15:49:53
 * @FilePath: \ftthree\test\initScene1.js
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
 */
// eslint-disable-next-line import/no-unresolved
import App from '../src/app/App';
import config from './config/cloudConfig';
import GUI from 'lil-gui';

import { Vector4 } from 'three';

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

// 接入相关参数
const { sky } = app.sky;
const gui = new GUI();

const params = {
  time: 7,
  // toneMapping: 'ACESFilmic',
  ACESFilmic: true,
  environmentIntensity: 1,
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
  enableCloud: true,
  lightShaft: false,
  bloomScale: 1,
  bloomTint: '#ffffff',
  bloomMaxBrightness: 1,
  enable: false
};
gui.add(params, 'time', 0, 24, 0.1).onChange(value => {
  sky.dayTime = value;
});
gui.addColor(params, 'sunColor').onChange(value => {
  sky.sunColor = value;
});
gui.addColor(params, 'groundTint').onChange(value => {
  sky.atmosphere.groundTint = value;
});

gui.add(params, 'ACESFilmic').onChange(value => {
  // sky.atmosphere.groundTint = value;
  if (value) {
    app.toneMapping = 'ACESFilmic';
  } else {
    app.toneMapping = 'Linear';
  }
});

gui
  .addFolder('太阳光强度')
  .add(params, 'sunIntensity', 0, 12, 0.1)
  .onChange(value => {
    sky.sunIntensity = value;
  });
gui.add(params, 'environmentIntensity', 0, 12, 0.1).onChange(value => {
  // sky.sunIntensity = value;
  app.environmentIntensity = value;
});
gui.add(params, 'atmosphereAffectsSunColor').onChange(value => {
  sky.atmosphereAffectsSunColor = value;
});
gui.add(params, 'sunAffectSky').onChange(value => {
  sky.sunAffectSky = value;
});
gui.add(params, 'aerialPerspectiveEnabled').onChange(value => {
  sky.atmosphere.aerialPerspectiveEnabled = value;
});
gui.add(params, 'multiScatteringFactor', 0, 1, 0.1).onChange(value => {
  //   debugger;
  sky.atmosphere.multiScatteringFactor = value;
  //   console.log(e);
});
gui.add(params, 'rayleighExponentialDistribution', 0.1, 80, 0.1).onChange(value => {
  sky.atmosphere.rayleighExponentialDistribution = value;
});
gui.add(params, 'rayleighScatteringScale', 0, 2, 0.1).onChange(value => {
  sky.atmosphere.rayleighScatteringScale = value;
});
gui.add(params, 'mieExponentialDistribution', 0.01, 12).onChange(value => {
  sky.atmosphere.mieExponentialDistribution = value;
});
gui.add(params, 'mieScatteringScale', 0, 5, 0.1).onChange(value => {
  sky.atmosphere.mieScatteringScale = value;
});
gui.add(params, 'mieAbsorptionScale', 0, 5, 0.1).onChange(value => {
  sky.atmosphere.mieAbsorptionScale = value;
});
gui.add(params, 'mieAnisotropy', 0, 0.999, 0.1).onChange(value => {
  sky.atmosphere.mieAnisotropy = value;
});

gui.add(params, 'enableCloud').onChange(value => {
  // sky.atmosphere.mieAnisotropy = value;
  app.sky.update({
    enableCloud: value
  });
});

gui.add(params, 'lightShaft').onChange(value => {
  // sky.atmosphere.mieAnisotropy = value;
  params.enable = value;
  app.EffectManager.lightShaft = params;
});
gui.add(params, 'bloomScale', 0, 5, 0.1).onChange(value => {
  app.EffectManager.lightShaft = params;
});
gui.addColor(params, 'bloomTint').onChange(value => {
  app.EffectManager.lightShaft = params;
});
gui.add(params, 'bloomMaxBrightness', 0, 5, 0.1).onChange(value => {
  app.EffectManager.lightShaft = params;
});
