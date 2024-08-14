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

const container = document.querySelector('#app');

const app = new App(container, config);

console.log(app);

window.ftApp = app;

// eslint-disable-next-line no-undef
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

// let node = app.create({
//   name: '流动路径',
//   path:[15.7, 0, -20.29, -15.69, 0, 20.29],
//   title: '流动路径',
//   mapType: 'version-test/assets/scene/spliteLine/arrow01.jpg',
//   faceCamera: false,
//   repeat: 1, // 平铺数量
//   lineType: 'spriteLine',
//   color: 'rgba(21, 240, 245, 1)', // 颜色
//   opacity: 1, //透明度
//   isBloom: false,
//   isClosure: false, //是否闭合
//   radius: [], //弧度数组
//   map: null, //特效贴图
//   width: 10, // 道路宽度
//   speed: 0.2 // 速度
// });
const node = app.create({
  faceCamera: false,
  lineType: 'flowLine',
  // path: [15.7, 0, -20.29, -15.69, 0, 20.29],
  path: [-426.29, 0, 20.75, -140.99, 47.32, -0.34, 146.61, 0, 67.73, 279.68, 0, -88.47],
  // path: [15.7, 0, -20.29],
  // color: 'rgba(42, 245, 59,0.5)',
  textureColor: 0xf4f4ed,
  soildColor: 0xe29709,
  width: 8,
  polygonOffset: 0,
  // mapType: 'version-test/assets/scene/spliteLine/segment01.jpg',
  repeat: 0.05,
  opacity: 0.5,
  isClosure: false,
  radius: [],
  // map: 'http://10.0.3.243:60034/version-test/assets/scene/spliteLine/segment01.jpg',
  // map: lineFlow,
  speed: 10,
  type: 'flowLine',
  key: '流动线',
  id: '流动线',
  // arrowMap: 'http://10.0.3.243:60034/version-test/assets/scene/spliteLine/arrow05.jpg',
  // arrowMap: lineFlowArrow2,
  index: '流动线',
  isLock: false,
  visible: true,
  paintStatus: false,
  position: [0, 0, 0],
  glow: true
});

// const node2 = app.create({
//   name: '流动路径',
//   title: '流动路径',
//   id: '流动路径',
//   mapType: 'http://10.0.3.243:60034/version-test/assets/scene/spliteLine/arrow01.jpg',
//   faceCamera: false,
//   repeat: 1, // 平铺数量
//   lineType: 'spriteLine',
//   type: 'spriteLine',
//   color: 'rgba(21, 240, 245, 1)', // 颜色
//   opacity: 1, //透明度
//   isBloom: false,
//   isClosure: false, //是否闭合
//   path: [-426.29, 0, 20.75, -140.99, 47.32, -0.34, 146.61, 0, 67.73, 279.68, 0, -88.47], //坐标数组
//   radius: [], //弧度数组
//   map: 'http://10.0.3.243:60034/version-test/assets/scene/spliteLine/arrow01.jpg', //特效贴图
//   width: 10, // 道路宽度
//   speed: 2 // 速度
// });

// setTimeout(() => {
//   const node = app.create({
//     faceCamera: false,
//     lineType: 'flowLine',
//     //[-16.8, 0.03, -1.15, 16.8, -0.02, 1.15],
//     path: [15.7, 0, -20.29, -15.69, 0, 20.29],
//     // path: [115.9, 0, -40.46, -115.9, 0, 40.46],
//     color: 'rgba(42, 245, 59,0.5)',
//     textureColor: 0xffffff,
//     soildColor: 0x051df5,
//     width: 3,
//     polygonOffset: 0,
//     // mapType: 'version-test/assets/scene/spliteLine/segment01.jpg',
//     repeat: 0.05,
//     opacity: 0.5,
//     isClosure: false,
//     radius: [],
//     // map: 'http://10.0.3.243:60034/version-test/assets/scene/spliteLine/segment01.jpg',
//     map: lineFlow,
//     speed: 10,
//     type: 'flowLine',
//     key: '流动线',
//     arrowMap: 'http://10.0.3.243:60034/version-test/assets/scene/spliteLine/arrow05.jpg',
//     index: '流动线',
//     // id: '流动线',
//     isLock: false,
//     visible: true,
//     paintStatus: false,
//     position: [0, 0, 0],
//     glow: true
//   });
// }, 500);

