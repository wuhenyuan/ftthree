/*
 * @Author: error: error: git config user.name & please set dead value or install git && error: git config user.email & please set dead value or install git & please set dead value or install git
 * @Date: 2024-02-18 10:51:41
 * @LastEditors: janez 2920356983@qq.com
 * @LastEditTime: 2024-02-20 15:49:53
 * @FilePath: \ftthree\test\initScene1.js
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
 */
// eslint-disable-next-line import/no-unresolved
import App from '../src/App/App';
import config from './config';
import { MathUtils } from 'three';

const container = document.querySelector('#app');

const app = new App(container, config);

console.log(app);

window.ftApp = app;

const gui = new dat.GUI({});
gui.width = 380;
const guiConfig = {
  backgroundRotation: 0,
  environmentIntensity: 0,
  environmentRotation: 0,
  backgroundAutoRotationle: false,
  environmentAutoRotationle: false,
  defaultEnviroment: 1
};
gui.add(guiConfig, 'backgroundRotation', 0, 360, 1).onChange(function (value) {
  app.backgroundRotationY = value;
});
gui.add(guiConfig, 'environmentIntensity', 0, 1, 0.01).onChange(function (value) {
  app.environmentIntensity = value;
});
gui.add(guiConfig, 'environmentRotation', 0, 360, 1).onChange(function (value) {
  app.environmentRotationY = value;
});
gui.add(guiConfig, 'backgroundAutoRotationle').onChange(function (value) {
  // app.objectManger.styleTypes.get("Standard").envMapRotation = value;
  app.backgroundAutoRotationle = value;
});
gui.add(guiConfig, 'environmentAutoRotationle').onChange(function (value) {
  app.environmentAutoRotationle = value;
});

gui
  .add(guiConfig, 'defaultEnviroment', { 默认环境映射1: 1, 默认环境映射2: 2 })
  .onChange(function (value) {
    console.log(value);
    if (value === '1') {
      app.environment = {
        type: 'hdr', //  neutral || exr || hdr || png ||jpg || jpeg || none
        path: 'http://10.0.3.243:60034/version-test/scene/13325/baae6855-9fb0-4fc8-b420-ac15d818e6f4.hdr',
        environmentIntensity: guiConfig.environmentIntensity
      };
    } else if (value === '2') {
      console.log('默认环境映射2');
      app.environment = {
        type: 'hdr', //  neutral || exr || hdr || png ||jpg || jpeg || none
        path: 'http://10.0.3.243:60034/version-test/scene/13276/1fa0950f-6317-4620-b272-c70053e5eda3.hdr',
        environmentIntensity: guiConfig.environmentIntensity
      };
    }
    // else if (value === '3') {
    //   console.log('默认环境映射3');
    //   app.environment = {
    //     type: 'hdr', //  neutral || exr || hdr || png ||jpg || jpeg || none
    //     path: 'http://www.mms3d.cn/AES/B034yuanqu/mms3D/textures/evMap/1.hdr',
    //     environmentIntensity: guiConfig.environmentIntensity
    //   };
    // }
  });
