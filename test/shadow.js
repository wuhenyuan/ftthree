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
import Stats from 'three/addons/libs/stats.module';
import config from './config/gtaoTestConfig';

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
  

// const pathPointHeatMap = app.create({
//   id: '路径点热力图',
//   type: 'pathPointHeatMap',
//   index: '路径点热力图',
//   name: '路径点热力图',
//   faceCamera: false,
//   colorMax: '#FF0000', // 最大值上限颜色（HEX 颜色值）
//   colorMin: '#0000ff', // 最小值下限颜色（HEX 颜色值）
//   valueMax: 1000, // 最大值上限
//   valueMin: 200, // 最小值下限
//   width: 40, // 路径宽度
//   path: [
//     { posittion: [-45.85, 0, 58.63], value: Math.floor(Math.random() * 1000) },
//     { posittion: [39.95, 0, 62.23], value: Math.floor(Math.random() * 1000) },
//     { posittion: [56.13, 0, -56.5], value: Math.floor(Math.random() * 1000) },
//     { posittion: [-47.72, 0, -64.33], value: Math.floor(Math.random() * 1000) },
//     { posittion: [-54.56, 0, 37.56], value: Math.floor(Math.random() * 1000) },
//     { posittion: [31.85, 0, 48.03], value: Math.floor(Math.random() * 1000) },
//     { posittion: [41.54, 0, -34.69], value: Math.floor(Math.random() * 1000) },
//     { posittion: [-28.26, 0, -37.55], value: Math.floor(Math.random() * 1000) },
//     { posittion: [-32.55, 0, 15.82], value: Math.floor(Math.random() * 1000) },
//     { posittion: [5.31, 0, 21.75], value: Math.floor(Math.random() * 1000) },
//     { posittion: [11.25, 0, -10.45], value: Math.floor(Math.random() * 1000) },
//     { posittion: [-15.65, 0, -11.24], value: Math.floor(Math.random() * 1000) }
//   ],
//   visible: true,
//   alpha: 1 // 透明度，0：完全透明；1：完全不透明
// });

// pathPointHeatMap.focus();

// path: [-24.36, 0, 27.8, 24.6, 0, 37.32, 32.59, 0, -9.33, 22.83, 0, -30.66, -35.68, 0, -30.21],
// app.create({
//   id: '柱状热力图',
//   type: 'barHeatMap',
//   index: '柱状热力图',
//   name: '柱状热力图',
//   title: '柱状热力图',
//   valueMax: 150, // 数据最大值上限
//   valueMin: 10, // 数据最小值下限
//   columnGap: 10, // 柱体间隙（单位：米）
//   columnWidth: 10, // 柱体宽度（单位：米）
//   colorMax: '#FFFF00', // 最大值颜色（HEX 颜色值）
//   colorMin: '#FF2626', // 最小值颜色（HEX 颜色值）
//   alpha: 1, // 透明度，0：完全透明；1：完全不透明
//   columnType: 'cube', // 柱体外观类别，cube：方柱；cylinder：圆柱
//   columnMinHeight: 10, // 柱体最小高度（单位：米）
//   columnMaxHeight: 100, // 柱体最大高度（单位：米）
//   points: [
//     { id: '1', position: [0, 0], label: '标题', value: 40 },
//     { id: '2', position: [20, 0], label: '标题', value: 50 },
//     { id: '3', position: [40, 0], label: '标题', value: 10 },
//     { id: '4', position: [60, 0], label: '标题', value: 33 },
//     { id: '5', position: [80, 0], label: '标题', value: 14 },
//     { id: '6', position: [100, 0], label: '标题', value: 69 },
//     { id: '7', position: [0, 20], label: '标题', value: 37 },
//     { id: '8', position: [20, 20], label: '标题', value: 64 },
//     { id: '9', position: [40, 20], label: '标题', value: 35 },
//     { id: '9', position: [60, 20], label: '标题', value: 35 },
//     { id: '10', position: [80, 20], label: '标题', value: 112 },
//     { id: '11', position: [100, 20], label: '标题', value: 96 },
//     { id: '12', position: [0, 40], label: '标题', value: 132 },
//     { id: '13', position: [20, 40], label: '标题', value: 97 },
//     { id: '14', position: [40, 40], label: '标题', value: 99 },
//     { id: '15', position: [60, 40], label: '标题', value: 85 },
//     { id: '16', position: [80, 40], label: '标题', value: 127 },
//     { id: '17', position: [100, 40], label: '标题', value: 82 },
//     { id: '18', position: [0, 60], label: '标题', value: 136 },
//     { id: '19', position: [20, 60], label: '标题', value: 106 },
//     { id: '20', position: [40, 60], label: '标题', value: 160 },
//     { id: '21', position: [60, 60], label: '标题', value: 112 },
//     { id: '22', position: [80, 60], label: '标题', value: 133 },
//     { id: '23', position: [100, 60], label: '标题', value: 123 }
//     // { id: '24', position: [4600, 0], label: '标题', value: 170 },
//     // { id: '25', position: [4800, 0], label: '标题', value: 147 },
//     // { id: '26', position: [5000, 0], label: '标题', value: 149 },
//     // { id: '27', position: [5200, 0], label: '标题', value: 122 },
//     // { id: '28', position: [5400, 0], label: '标题', value: 194 },
//     // { id: '29', position: [5600, 0], label: '标题', value: 147 },
//     // { id: '30', position: [5800, 0], label: '标题', value: 174 }
//   ],
//   visible: true
// });

// const basicHeatMap = app.create({
//   index: '基础热力图',
//   name: '基础热力图',
//   radius: 125,
//   height: 10,
//   blur: 0.7,
//   visible: true,
//   dimension: '2d',
//   colorMax: '#FF3333', // // 最大值颜色（HEX 颜色值）
//   colorMin: '#00008B', // 最小值颜色（HEX 颜色值）
//   valueMax: 80, // 数据最大值上限
//   valueMin: 10, // 数据最小值下限
//   points: [ // 定义图层可视化数据
//     { x: 0, y: 0, value: 40 },
//     { x: 200, y: 0, value: 50 },
//     { x: 400, y: 0, value: 60 },
//     { x: 600, y: 0, value: 70 },
//     { x: 800, y: 0, value: 80 },
//     { x: 1000, y: 0, value: 90 },
//     { x: 0, y: 200, value: 60 },
//     { x: 200, y: 200, value: 70 },
//     { x: 400, y: 200, value: 80 },
//     { x: 600, y: 200, value: 90 },
//     { x: 800, y: 200, value: 100 },
//     { x: 1000, y: 200, value: 110 },
//     { x: 0, y: 400, value: 70 },
//     { x: 200, y: 400, value: 80 },
//     { x: 400, y: 400, value: 90 },
//     { x: 600, y: 400, value: 100 },
//     { x: 800, y: 400, value: 110 },
//     { x: 1000, y: 400, value: 120 },
//     { x: 0, y: 600, value: 80 },
//     { x: 200, y: 600, value: 90 },
//     { x: 400, y: 600, value: 100 },
//     { x: 600, y: 600, value: 110 },
//     { x: 800, y: 600, value: 120 },
//     { x: 1000, y: 600, value: 130 },
//   ],
//   type: 'ftHeatMap',
//   id: '基础热力图',
//   heatmapOption: {
//     radius: 125,
//     blur: 0.7
//   }
// });


// basicHeatMap.focus();

// const basicHeatMap = app.create({
//   id: '基础热力图-1',
//   type: 'ftHeatMap',
//   index: '基础热力图-1',
//   name: '基础热力图-1',
//   title: '基础热力图',
//   img: 'version-test/assets/scene/cover/ftHeatMap.png',
//   loaded: true,
//   objId: 174354,
//   showSubComponent: false,
//   surfaceType: 'ftHeatMap',
//   path: [-146.51, 0, -165.21, 146.51, 0, 165.21],
//   dimension: '2d',
//   height: 100,
//   isLock: false,
//   visible: true,
//   paintStatus: true,
//   position: [-68.48956359804545, 0.01, 178.07872915477077]
// });
// basicHeatMap.focus();
// app.create({
//   index: '倾斜摄影',
//   title: '倾斜摄影',
//   id: '倾斜摄影',
//   name: '倾斜摄影',
//   img: 'version-test/assets/scene/3Dtiles/3DtilesCover.png',
//   type: 'tileSet',
//   loaded: true,
//   objId: 198009,
//   showSubComponent: false,
//   url: 'http://10.7.11.182:9003/model/TFZnVjDi/tileset.json',
//   size: 1,
//   position: [0, 48.317503358143206, 0],
//   errorTarget: 5,
//   isLock: false,
//   visible: true,
//   paintStatus: true,
//   rotation: [0, 0, 0],
//   scale: [1, 1, 1],
//   displayMode: '倾斜摄影'
// });

setTimeout(() => {
  // eslint-disable-next-line no-undef
//   const proxy = app.getObjectById('倾斜摄影');
//   const gui = new dat.GUI({});
//   gui.width = 380;
//   const guiConfig = {
//     errorTarget: 0,
//     errorThreshold: 500,
//     maxDepth: 30
//   };
//   gui.add(guiConfig, 'errorTarget', 0, 100, 1).onChange(function (value) {
//     proxy.tilesRenderer.errorTarget = value;
//   });
//   gui.add(guiConfig, 'errorThreshold', 0, 1000, 1).onChange(function (value) {
//     proxy.tilesRenderer.errorThreshold = value;
//   });
//   gui.add(guiConfig, 'maxDepth', 0, 360, 1).onChange(function (value) {
//     proxy.tilesRenderer.maxDepth = value;
//   });
  //   gui.add(guiConfig, 'backgroundAutoRotationle').onChange(function (value) {
  //     // app.objectManger.styleTypes.get("Standard").envMapRotation = value;
  //     app.backgroundAutoRotationle = value;
  //   });
  //   gui.add(guiConfig, 'environmentAutoRotationle').onChange(function (value) {
  //     app.environmentAutoRotationle = value;
  //   });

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
  //       app.environment = {
  //         type: 'hdr', //  neutral || exr || hdr || png ||jpg || jpeg || none
  //         path: 'http://10.0.3.243:60034/version-test/scene/13276/1fa0950f-6317-4620-b272-c70053e5eda3.hdr',
  //         environmentIntensity: guiConfig.environmentIntensity
  //       };
  //     }
  //     // else if (value === '3') {
  //     //   console.log('默认环境映射3');
  //     //   app.environment = {
  //     //     type: 'hdr', //  neutral || exr || hdr || png ||jpg || jpeg || none
  //     //     path: 'http://www.mms3d.cn/AES/B034yuanqu/mms3D/textures/evMap/1.hdr',
  //     //     environmentIntensity: guiConfig.environmentIntensity
  //     //   };
  //     // }
  //   });
}, 3000);


window.ftApp = app;
