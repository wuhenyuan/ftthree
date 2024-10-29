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
import config from './config/gtaoTestConfig';

const container = document.querySelector('#app');

const app = new App(container, config);

window.ftApp = app;

const node1 = app.create({
  name: '曲线路径',
  title: '曲线路径',
  id: '曲线路径',
  type: 'curveLine',
  color: 'rgba(21, 240, 245, 1)', // 颜色
  isClosure: false, // 是否闭合
  path: [
    209.6, 1, -14.8, 135.43, 1, -68.97, 61.25, 1, -17.3, 17.51, 0, 18.67, -18.66, 1, -67.14, -70.28,
    1, 26.89, -68.05, 1, 134.93
  ],
  // path: [],
  radius: [], // 弧度数组
  width: 0.5, // 道路宽度
  curveLineWidth: 0.2,
  subdivide: 200,
  soildLineVisible: false,
  curveLineColor: 'rgba(233,111,45,1)',
  curveLineVisible: true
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
//   map: 'http://10.0.3.243:60034/version-test/assets/scene/spliteLine/arrow01.jpg', //特效贴图
//   width: 10, // 道路宽度
//   speed: 2 // 速度
// });

node1.focus(2);
