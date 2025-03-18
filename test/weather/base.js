/* eslint-disable no-unused-vars */
/* eslint-disable import/order */
/* eslint-disable import/extensions */
/* eslint-disable import/no-unresolved */
import App from '../../src/App/App';
import config from './config/base.js';
import { Color } from 'three';
// import config from './config/we.js'
import Stats from 'three/addons/libs/stats.module.js';

const container = document.querySelector('#app');

const app = new App(container, config);

const stats = new Stats();
document.body.appendChild(stats.dom);

console.log(app);

window.ftApp = app;

const update = () => {
  stats.update();
};
app.animationManager.regist(`111stats`, update);

app.create({
  show: true,
  type: 'weather2',
  globalWindSpeed: 1, // 0-50
  globalWindDirection: 0, // 0-360
  weatherType: 'snow', // rain || snow || none
  snowStrength: 0.5, // 0-1 雪量大小
  rainStrength: 1.0, // 0-1
  rainCoverStrength: 0.8, // 0-1
  lightningFrequency: 0.5, // 0-1
  tabsName: '天气',
  index: '天气',
  name: '天气',
  id: '天气',
  visible: true,
  snowCoverStrength: 0.28, // 积雪大小
  snowCoverMeshBounding: 100.0,
  snowCoverNoiseSampler: null,
  snowCoverBumpSampler: null
});
const weatherPorxy = app.getObjectById('天气');
console.log('weather', weatherPorxy);

const gui = new dat.GUI({});
// 配置项
const guiConfig = {
  globalWindSpeed: 1, // 全球风速 0-50
  globalWindDirection: 0, // 全球风向 0-360度
  weatherType: 'snow', // 天气选择 snow/rain/null

  // 下雨相关设置
  rainStrength: 5, // 雨量大小 0-10
  rainCoverStrength: 0.4, // 积雨大小 0-1
  lightningFrequency: 0.5, // 闪电频率 0-1

  // 下雪相关设置
  snowStrength: 0.5, // 雪量大小 0-10
  snowCoverStrength: 0.36 // 积雪大小 0-1
};

gui
  .add(guiConfig, 'globalWindSpeed', 0, 50)
  .name('全局风速')
  .onChange(value => {
    console.log('全局风速', value);
    weatherPorxy.globalWindSpeed = value;
  });
gui
  .add(guiConfig, 'globalWindDirection', 0, 360)
  .name('全局风向')
  .onChange(value => {
    console.log('全局风向', value);
    weatherPorxy.globalWindDirection = value;
  });

const weatherTypeController = gui
  .add(guiConfig, 'weatherType', ['snow', 'rain', null])
  .name('天气类型')
  .onChange(value => {
    weatherPorxy.weatherType = value;
    console.log('天气类型', value);
  });

const rainFolder = gui.addFolder('Rain Settings');
const snowFolder = gui.addFolder('Snow Settings');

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
// rainFolder.add(guiConfig, 'lightningFrequency', 0, 1).name('闪电频率');

snowFolder
  .add(guiConfig, 'snowStrength', 0, 1, 0.1)
  .name('雪量大小')
  .onChange(value => {
    console.log('雪量大小', value);
    weatherPorxy.snowStrength = value;
  });
snowFolder
  .add(guiConfig, 'snowCoverStrength', 0, 1)
  .name('积雪大小')
  .onChange(value => {
    console.log('积雪大小', value);
    weatherPorxy.snowCoverStrength = value;
  });

const fogsFolder = gui.addFolder('fogs');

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
  fogDensity: { value: 1 }
};
// 线性雾颜色
fogsFolder
  .addColor(fogParams, 'fogColor')
  .name('颜色')
  .onChange(value => {
    console.log('value', value);
    // 如果需要转换为Three.js Color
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
  .add(fogs, 'fogColorAffectedByAtmosphere')
  .name('是否开启体积雾')
  .onChange(value => {
    fogs.fogColorAffectedByAtmosphere = value;
  });
volumetricFogFolder
  .add(fogs, 'fogDensity', 0, 10)
  .name('消光范围')
  .onChange(value => {
    fogs.fogDensity = value;
  });
volumetricFogFolder
  .addColor(fogs, 'fogColor')
  .name('体积雾颜色')
  .onChange(value => {});
