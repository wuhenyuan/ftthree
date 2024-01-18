/*
 * @Author: wenrongz 2920356983@qq.com
 * @Date: 2022-07-27 16:10:34
 * @LastEditors: wenrongz 2920356983@qq.com
 * @LastEditTime: 2023-02-08 15:05:50
 * @FilePath: \ftthree\test\rain.js
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
 *
 *
 */

import { Viewer } from '../src/Viewer';
import FirstPersonCameraControl from '../src/Control/firstPersonCameraControl';
import { GlbLayer } from '../src/LoadService';

const container = document.querySelector('#app');
const viewer = new Viewer(container, {
  center: [0, 0],
  height: 10
});
window.viewer = viewer;
// viewer.ambientLight.intensity = 0.4;

// const ground = ['ck011', 'ck012', 'ck037', 'ck082', 'ck255', 'ck002'];
// 模型再次设置

const list1 = [];

const glbLayer = new GlbLayer(viewer.renderer);
glbLayer.addGltfModel(
  `http://10.0.3.10/ftthree/model/jianyu.gltf`,
  '',
  null,
  model => {
    viewer.scene.add(model);

    list1.push(model);

    // const firstperson = new ftthree.FirstPersonCameraControl({
    //   viewer,
    //   colliders: [model],
    //   personHeight: 1.6,
    //   moveSpeed: 0.5,
    //   lookSpeed: 0.5
    // });
    // firstperson.enabled = true;
  },
  false
);
setTimeout(() => {
  const firstperson = new FirstPersonCameraControl({
    viewer,
    colliders: list1,
    personHeight: 2,
    moveSpeed: 0.05,
    lookSpeed: 0.008,
    isOctree: false,
    speedUp: 10
  });
  firstperson.enabled = true;
}, 5000);
