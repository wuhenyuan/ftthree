import App from '../../src/App/App';
import config from './config/base.js';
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

const gui = new dat.GUI({});
// gui.width = 380;
const guiConfig = {
  //   backgroundRotation: 0,
  //   environmentIntensity: 0,
  //   environmentRotation: 0,
  //   backgroundAutoRotationle: false,
  //   environmentAutoRotationle: false,
  //   defaultEnviroment: 1
};
// gui.add(guiConfig, 'backgroundRotation', 0, 360, 1).onChange(function (value) {
//   app.backgroundRotationY = value;
// });
// gui.add(guiConfig, 'environmentIntensity', 0, 1, 0.01).onChange(function (value) {
//   app.environmentIntensity = value;
// });
// gui.add(guiConfig, 'environmentRotation', 0, 360, 1).onChange(function (value) {
//   app.environmentRotationY = value;
// });
// gui.add(guiConfig, 'backgroundAutoRotationle').onChange(function (value) {
//   // app.objectManger.styleTypes.get("Standard").envMapRotation = value;
//   app.backgroundAutoRotationle = value;
// });
// gui.add(guiConfig, 'environmentAutoRotationle').onChange(function (value) {
//   app.environmentAutoRotationle = value;
// });

// gui
//   .add(guiConfig, 'defaultEnviroment', { 默认环境映射1: 1, 默认环境映射2: 2 })
//   .onChange(function (value) {
//     console.log(value);
//     if (value === '1') {
//       app.environment = {
//         type: 'hdr', //  neutral || exr || hdr || png ||jpg || jpeg || none
//         path: 'http://10.0.3.243:60034/version-test/scene/13325/baae6855-9fb0-4fc8-b420-ac15d818e6f4.hdr',
//         environmentIntensity: guiConfig.environmentIntensity
//       };
//     } else if (value === '2') {
//       console.log('默认环境映射2');
//       app.environment = {
//         type: 'hdr', //  neutral || exr || hdr || png ||jpg || jpeg || none
//         path: 'http://10.0.3.243:60034/version-test/scene/13276/1fa0950f-6317-4620-b272-c70053e5eda3.hdr',
//         environmentIntensity: guiConfig.environmentIntensity
//       };
//     }
//   });
