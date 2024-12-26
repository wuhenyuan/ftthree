/*
 * @Author: error: error: git config user.name & please set dead value or install git && error: git config user.email & please set dead value or install git & please set dead value or install git
 * @Date: 2024-02-18 10:51:41
 * @LastEditors: janez 2920356983@qq.com
 * @LastEditTime: 2024-02-20 15:49:53
 * @FilePath: \ftthree\test\initScene1.js
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
 */

import PerspectiveMode from '../src/animation/perspectiveMode';
import * as three from 'three';
// eslint-disable-next-line import/no-unresolved
import App from '../src/app/App';
import config from './config/perspectiveConfig';

const container = document.querySelector('#app');

const app = new App(container, config);

/*= ====================不暴露的方法===================== */

// 透视模式
function perspectiveMode() {
  const json = {
    idGroup: ['1224-2'], // 模型对象 index
    display: false, // true 显示（恢复原有材质） //false 隐藏（进入透视模式）
    color: 0x009dff, // 透视模型的材质颜色
    opacity: 0.1, // 透视模型的透明度
    time1: 300, // 动画压平的时间
    time2: 300 // 模型抬升的时间
  };
  const fn = _jsonData => {
    const { idGroup, display, color, time1, time2, opacity } = _jsonData;

    perspectiveModeInstance.display = display;
    // 材质
    const material = new three.MeshLambertMaterial({
      opacity,
      transparent: true,
      color: new three.Color(color),
      depthWrite: false,
      side: three.DoubleSide
    });
    const arr = [];
    idGroup.forEach(id => {
      const t = app.getObjectById(id)?.node;
      if (t) arr.push(t);
    });
    perspectiveModeInstance.mode.switchMaterial(
      arr,
      material,
      () => {
        console.log('切换成功');
      },
      null,
      perspectiveModeInstance.display,
      time1,
      time2
    );
  };
  app.getObjectById('gshs2').node.traverse(mesh => {
    //   if (mesh.geometry) mesh.geometry.dispose();
    if (mesh.material) {
      // eslint-disable-next-line no-param-reassign
      mesh.material.depthTest = false;
      // eslint-disable-next-line no-param-reassign
      mesh.material.needsUpdate = true;
    }
    //   if (mesh.material?.map) mesh.material.map.dispose();
  });
  fn(json);
}

window.startPer = perspectiveMode;

window.three = three;

app.camera.position = [99.81028171877497, 26.305630422811646, -34.40242539358588];
app.camera.target = [112.58063851401, 2.4770528204850814e-15, -76.36355909205633];

window.ftApp = app;
const perspectiveModeInstance = {
  mode: new PerspectiveMode(app),
  display: true
};
