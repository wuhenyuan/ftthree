/* eslint-disable no-unused-vars */
/* eslint-disable import/order */
/* eslint-disable import/extensions */
/* eslint-disable import/no-unresolved */
import { Matrix4, Vector3, BoxGeometry, MeshBasicMaterial, Mesh } from 'three';
import App from '../src/App/App.js';
// import config from './config/testBloom2.js';
// import config from './config/testBloom.js';
// import config from './config/kuangshan.js';
import config from './config/explodeConfig.js';
// import { SparkControls, SplatMesh } from '@sparkjsdev/spark';
// import config from './config/samples.js';

// import config from './config/we.js'
import Stats from 'three/addons/libs/stats.module.js';
import {
  _onAfterRenderEvent,
  _sceneLoadingEvent,
  _updateTwinPanelIcon
} from '../src/events/index.js';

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
app.eventsManger.addEventListener(_sceneLoadingEvent.type, e => {
  if (e.progress < 1) return;
  const proxy = app.getObjectById('设备底_-2');
  proxy.setAnimationState({ isAll: true, state: true });
  proxy.setAnimationSpeed(0.2);
});

// 分组存储测试立方体：按 childComponentName 分类
const testCubes = {};

function getCubeList(name) {
  const key = name || 'default';
  if (!testCubes[key]) testCubes[key] = [];
  return testCubes[key];
}

function clearCubeList(name) {
  const list = getCubeList(name);
  list.forEach(cube => {
    app.scene.remove(cube);
    if (cube.geometry) cube.geometry.dispose();
    if (cube.material) cube.material.dispose();
  });
  testCubes[name || 'default'] = [];
}

// 监听 _updateTwinPanelIcon 事件
app.eventsManger.addEventListener(_updateTwinPanelIcon.type, e => {
  // return;
  console.log('收到 _updateTwinPanelIcon 事件:', e);

  // 仅清空对应 childComponentName 的立方体
  const groupName = e.childComponentName || 'default';
  clearCubeList(groupName);

  // 获取数据
  const data = e.data || [];
  const isPanel = groupName !== 'test123';
  console.log('接收到的数据:', data);

  // 创建 0.5x0.5x0.5 的立方体
  let size = 0.5;
  let color = 0xff0000;
  if (isPanel) {
    size = 4;
    color = 0x00ff00;
  }

  // 遍历数据，为每个 isNeedCreate 为 true 的项创建立方体
  const groupList = getCubeList(groupName);
  data.forEach((item, index) => {
    if (item.isNeedCreate === true && item.position) {
      const geometry = new BoxGeometry(size, size, size);
      const material = new MeshBasicMaterial({
        color: 0xff0000, // 红色用于测试
        depthTest: false,
        transparent: true,
        opacity: 0.8
      });
      const cube = new Mesh(geometry, material);

      // 设置位置
      if (Array.isArray(item.position)) {
        cube.position.set(item.position[0], item.position[1], item.position[2]);
      } else if (item.position.x !== undefined) {
        cube.position.copy(item.position);
      }

      // 添加到场景
      app.scene.add(cube);
      groupList.push(cube);

      console.log(`创建测试立方体 ${index}:`, {
        position: cube.position,
        isNeedCreate: item.isNeedCreate
      });
    }
  });

  console.log(`[${groupName}] 本次创建了 ${getCubeList(groupName).length} 个测试立方体`);
});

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

const obj = {
  add() {
    const proxy = app.getObjectById('爆炸设备_');
    const node = proxy.node;
    app.explosionController.setRoot(node);
    // app.explosionController.computeItems({ rule: 'recursive' }); // or 'child' to only explode direct children;
  },
  explodeSeqBtn() {
    app.explosionController.explodeSequence({ durationPerItem: 900, cameraFollow: true });
  },

  explodeLevel1() {
    app.explosionController.explodeLevel(0, {
      durationPerItem: 500,
      cameraFollow: true,
      explodeChildren: true,
      childrenTiming: 'during',
      childrenOptions: {
        mode: 'boundedXYWithinParentBBox',
        boundsScale: 0.9,
        margin: 0.12,
        packingEfficiency: 0.85
      }
    });
  },

  explodeLevel2() {
    app.explosionController.explodeLevel(1, {
      durationPerItem: 900,
      cameraFollow: false,
      parallel: true
    });
  },
  previewExpand() {
    app.explosionController.previewExpand();
  },
  previewCollapse() {
    app.explosionController.previewCollapse();
  },
  previewBtn() {
    app.explosionController.previewExpand({ factor: 1.0 });
  }
};

gui.add(obj, 'add');
// gui.add(obj, 'explodeSeqBtn');
gui.add(obj, 'explodeLevel1');
// gui.add(obj, 'explodeLevel2');
// gui.add(obj, 'previewExpand');
// gui.add(obj, 'previewCollapse');
// gui.add(obj, 'previewBtn');

// gui
//   .addColor(guiConfig, 'selectedBorderColor')
//   .name('选中边颜色')
//   .onChange(value => {
//     node.updateBorderStyle(guiConfig);
//   });

// gui
//   .add(guiConfig, 'selected')
//   .name('选中')
//   .onChange(value => {
//     // node.updateBorderStyle(guiConfig);
//     if (value) {
//       node.select();
//     } else {
//       node.deSelect();
//     }
//   });
