/* eslint-disable no-unused-vars */
/* eslint-disable import/order */
/* eslint-disable import/extensions */
/* eslint-disable import/no-unresolved */
import App from '../../src/App/App';
import config from './config/base.js';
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
  globalWindSpeed: 25, // 0-50
  globalWindDirection: 0, // 0-360
  weatherType: 'rain', // rain || snow || none
  snowStrength: 0.5, // 0-1 雪量大小
  rainStrength: 1.0, // 0-1
  rainCoverStrength: 0.8, // 0-1
  lightningFrequency: 0.5, // 0-1
  tabsName: '天气',
  index: '天气',
  name: '天气',
  id: '天气',
  visible: true,
  snowCoverStrength: 0.36, // 积雪大小
  snowCoverMeshBounding: 100.0,
  snowCoverNoiseSampler: null,
  snowCoverBumpSampler: null
});
const weatherPorxy = app.getObjectById('天气');
console.log('weather', weatherPorxy);

const gui = new dat.GUI({});
// 配置项
const guiConfig = {
  globalWindSpeed: 0, // 全球风速 0-50
  globalWindDirection: 0, // 全球风向 0-360度
  weatherType: 'snow', // 天气选择 snow/rain/null

  // 下雨相关设置
  rainStrength: 5, // 雨量大小 0-10
  rainCoverStrength: 0.4, // 积雨大小 0-1
  lightningFrequency: 0.5, // 闪电频率 0-1

  // 下雪相关设置
  snowStrength: 0, // 雪量大小 0-10
  snowCoverStrength: 0.36 // 积雪大小 0-1
};

gui.add(guiConfig, 'globalWindSpeed', 0, 50).name('全局风速');
gui.add(guiConfig, 'globalWindDirection', 0, 360).name('全局风向');

const weatherTypeController = gui
  .add(guiConfig, 'weatherType', ['snow', 'rain', null])
  .name('天气类型')
  .onChange(value => {
    weatherPorxy.weatherType = value;
    console.log('天气类型', value);
  });

const rainFolder = gui.addFolder('Rain Settings');
const snowFolder = gui.addFolder('Snow Settings');

// rainFolder.hide();
// snowFolder.hide();

// weatherTypeController.onChange(value => {
//   if (value === 'rain') {
//     rainFolder.show();
//     snowFolder.hide();
//   } else if (value === 'snow') {
//     rainFolder.hide();
//     snowFolder.show();
//   } else {
//     rainFolder.hide();
//     snowFolder.hide();
//   }
// });

rainFolder
  .add(guiConfig, 'rainStrength', 0, 10, 1)
  .name('雨量大小')
  .onChange(value => {
    console.log('雨量大小', value);
    weatherPorxy.rainStrength = value;
  });
rainFolder.add(guiConfig, 'rainCoverStrength', 0, 1).name('积水大小');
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
