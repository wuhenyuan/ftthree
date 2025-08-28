/* eslint-disable no-unused-vars */
/* eslint-disable import/order */
/* eslint-disable import/extensions */
/* eslint-disable import/no-unresolved */
import { Matrix4, Vector3 } from 'three';
import App from '../../src/App/App.js';
// import config from './config/testBloom2.js';
// import config from './config/testBloom.js';
// import config from './config/kuangshan.js';
import config from './config/polygonConfig.js';
// import { SparkControls, SplatMesh } from '@sparkjsdev/spark';
// import config from './config/samples.js';

import GUI from 'lil-gui';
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

// const butterfly = new SplatMesh({ url: '/butterfly.spz' });
// butterfly.quaternion.set(1, 0, 0, 0);
// butterfly.position.set(0, 0, -1);
// butterfly.scale.set(10, 10, 10);
// app.scene.add(butterfly);

// app.camera.position = [1262.9679402318725, 550.8018787183393, 800.9456606323963];
// app.camera.target = [6.694035263923657, 0, -2.5520054437296675];
// bug 视角
// app.camera.position = [44.7868549037795, -0.12056010225499206, -54.43687423379345];
// app.camera.target = [0, 0, 0];

// app.camera.position = [-2485.5253676322386, 831.9076561496456, -184.76353324349623];
app.camera.position = [41.90817952530267, 88.1419710529734, 36.46063032274907];
app.camera.target = [-35.90176468279958, -7.10842521096418e-15, 2.7107007218409036];
app.camera.near = 1;

app.create({
  id: '多边形2',
  type: 'PolygonFace',
  index: '多边形2',
  name: '多边形2',
  title: '多边形2',

  loaded: true,
  objId: 169127,

  path: [-30, 20, 30, 30, 20, 30, 30, 20, -30, -30, 20, -30, -30, 20, 30],
  // path: [],

  color: 0x17b6f8,
  faceOpacity: 1,

  speed: 0.5,
  polygonOffset: 0,
  isLock: false,
  visible: true,

  position: [-47.07815151289266, 0, 2.21682507540036],
  glow: true,

  // 边框样式
  borderStyle: 'dashed', // none, dashed, solid
  borderColor: 0xb4dbab,
  borderWidth: 2,
  borderOpacity: 1,
  borderGrow: true,
  dashSize: 2,

  faceMap: '',
  faceAlphaMap: 'default',

  // faceMap: 'http://10.0.3.243:60034/version-test/assets/scene/fillArea/gradient01.jpg',
  // faceAlphaMap: 'http://10.0.3.243:60034/version-test/assets/scene/repeatWall/gradient01.jpg',

  // 选中样式
  useSelectStyle: true,
  selectedBorderStyle: 'dashed', // none, dashed, solid
  selectedColor: 0xf4de3b,
  selectedBorderColor: 0xf4de3b,
  selectedFaceMap: '',
  selectedFaceAlphaMap: 'default'
});

// debugger;
// window.wall = app.create({
//   id: '多边形',
//   type: 'PolygonFace',
//   index: '多边形',
//   name: '多边形',
//   title: '多边形',

//   loaded: true,
//   objId: 169127,

//   // path: [-30, 20, 30, 30, 20, 30, 30, 20, -30, -30, 20, -30, -30, 20, 30],
//   path: [],

//   color: 0x17b6f8,
//   faceOpacity: 1,

//   speed: 0.5,
//   polygonOffset: 0,
//   isLock: false,
//   visible: true,

//   position: [-47.07815151289266, 0, 2.21682507540036],
//   glow: true,

//   // 边框样式
//   borderStyle: 'dashed', // none, dashed, solid
//   borderColor: 0xb4dbab,
//   borderWidth: 2,
//   borderOpacity: 1,
//   borderGrow: true,
//   dashSize: 2,

//   faceMap: '',
//   faceAlphaMap: 'default',

//   // faceMap: 'http://10.0.3.243:60034/version-test/assets/scene/fillArea/gradient01.jpg',
//   // faceAlphaMap: 'http://10.0.3.243:60034/version-test/assets/scene/repeatWall/gradient01.jpg',

//   // 选中样式
//   useSelectStyle: true,
//   selectedColor: 0xf4de3b,
//   selectedBorderColor: 0xf4de3b,
//   selectedFaceMap: '',
//   selectedFaceAlphaMap: 'default'
// });

const gui = new dat.GUI({});
// 配置项
const guiConfig = {
  color: 0x17b6f8,
  borderColor: 0xb4dbab,
  borderWidth: 3,
  // borderGrow: true,
  selectedColor: 0xf4de3b,
  selectedBorderColor: 0xf4de3b,
  dashSize: 2,
  selected: false
};

gui
  .addColor(guiConfig, 'color')
  .name('颜色')
  .onChange(value => {
    node.updateStyle(guiConfig);
  });

gui
  .addColor(guiConfig, 'selectedColor')
  .name('选中颜色')
  .onChange(value => {
    node.updateStyle(guiConfig);
  });

gui
  .addColor(guiConfig, 'borderColor')
  .name('边颜色')
  .onChange(value => {
    node.updateBorderStyle(guiConfig);
  });

gui
  .addColor(guiConfig, 'selectedBorderColor')
  .name('选中边颜色')
  .onChange(value => {
    node.updateBorderStyle(guiConfig);
  });

gui
  .add(guiConfig, 'borderWidth', 0, 10, 1)
  .name('边框宽度')
  .onChange(value => {
    node.updateBorderStyle(guiConfig);
  });

gui
  .add(guiConfig, 'dashSize', 0, 10, 1)
  .name('虚线尺寸')
  .onChange(value => {
    node.updateBorderStyle(guiConfig);
  });

gui
  .add(guiConfig, 'selected')
  .name('选中')
  .onChange(value => {
    // node.updateBorderStyle(guiConfig);
    if (value) {
      node.select();
    } else {
      node.deSelect();
    }
  });
