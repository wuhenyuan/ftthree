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
import config from './biconfig';

const container = document.querySelector('#app');

const config1 = config;
 app = new App(container, config1);

console.log(app);

window.ftApp = app;

const gui = new dat.GUI({});
gui.width = 380;
const guiConfig = {
  backgroundRotation: 0,
  environmentIntensity: 0,
  environmentRotation: 0,
  backgroundAutoRotationle: false,
  environmentAutoRotationle: false
};
gui.add(guiConfig, 'backgroundRotation', -4, 4, 0.001).onChange(function (value) {
  app.backgroundRotationY = value;
  console.log('backgroundRotationY 变为：', value);
});
gui.add(guiConfig, 'environmentIntensity', 0, 1, 0.01).onChange(function (value) {
  app.environmentIntensity = value;
});
gui.add(guiConfig, 'environmentRotation', -4, 4, 0.001).onChange(function (value) {
  app.environmentRotationY = value;
});
gui.add(guiConfig, 'backgroundAutoRotationle').onChange(function (value) {
  console.log('================');
  app.objectManger.styleTypes.get('Standard').envMapRotation = value;
});
gui.add(guiConfig, 'environmentAutoRotationle').onChange(function (value) {
  app.environmentAutoRotationle = value;
});


