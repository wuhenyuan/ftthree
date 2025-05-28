/*
 * @Author: error: error: git config user.name & please set dead value or install git && error: git config user.email & please set dead value or install git & please set dead value or install git
 * @Date: 2024-02-18 10:51:41
 * @LastEditors: janez 2920356983@qq.com
 * @LastEditTime: 2024-02-20 15:49:53
 * @FilePath: \ftthree\test\initScene1.js
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
 */
// eslint-disable-next-line import/no-unresolved
import Stats from 'three/addons/libs/stats.module';
// eslint-disable-next-line import/no-unresolved
import App from '../src/App/App';
import config from './config/csmConfig';
// import config from './config';
// import bloomConfig from './bloomConfig';
// import MergeHelper from '../src/simplify/MergeHelper';
// import InstantiateHelper from '../src/simplify/InstantiateHelper';
// import SimplifyUtils from '../src/utils/SimplifyUtils';

const container = document.querySelector('#app');
const stats = new Stats();
stats.domElement.style.position = 'absolute';
stats.domElement.style.top = '0px';
container.appendChild(stats.domElement);

const app = new App(container, config);

const update = () => {
  stats.update();
};
app.animationManager.regist(`111stats`, update);

app.camera.position = [-756.6972129922343, 476.5921116086616, 1.2564983764455482];
app.camera.target = [-42.0532081840795, -1.537961098290139e-14, -6.6835901853671515];
console.log(app);

window.ftApp = app;

const guiConfig = {
  isUseCSM: false, // 全球风速 0-50
  fade: true, // 全球风向 0-360度
  lightMargin: 100, // 天气选择 snow/rain/null

  // 下雨相关设置
  lightNear: 1, // 雨量大小 0-10
  lightFar: 5000, // 积雨大小 0-1
  shadowFar: 1000, // 闪电频率 0-1

  // 下雪相关设置
  lambda: 0.1, // 雪量大小 0-10
  isHelper: false
};

const gui = new dat.GUI({});
gui
  .add(guiConfig, 'isUseCSM')
  .name('csm')
  .onChange(value => {
    light.isUseCSM = value;
  });

gui
  .add(guiConfig, 'fade')
  .name('fade')
  .onChange(value => {
    light.fade = value;
  });

gui
  .add(guiConfig, 'lightMargin', 0, 1000)
  .name('lightMargin')
  .onChange(value => {
    light.lightMargin = value;
  });

gui
  .add(guiConfig, 'lightFar', 0, 5000)
  .name('lightFar')
  .onChange(value => {
    light.lightFar = value;
  });

gui
  .add(guiConfig, 'shadowFar', 0, 2000)
  .name('shadowFar')
  .onChange(value => {
    light.shadowFar = value;
  });

gui
  .add(guiConfig, 'lambda', 0, 1)
  .name('lambda')
  .onChange(value => {
    light.lambda = value;
  });

gui
  .add(guiConfig, 'isHelper')
  .name('isHelper')
  .onChange(value => {
    light.isHelper = value;
  });
