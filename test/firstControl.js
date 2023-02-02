/*
 * @Author: wenrongz 2920356983@qq.com
 * @Date: 2022-07-27 16:10:34
 * @LastEditors: wenrongz 2920356983@qq.com
 * @LastEditTime: 2023-02-02 14:27:39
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
  center: [10, 1.5],
  height: 3,
  pitch: 0,
  bearing: 45
});
window.viewer = viewer;
viewer.camera.near = 0.001;
viewer.camera.far = 100;
viewer.camera.updateProjectionMatrix(); // 刷新相机状态
// viewer.ambientLight.intensity = 0.4;

// const ground = ['ck011', 'ck012', 'ck037', 'ck082', 'ck255', 'ck002'];
// 模型再次设置

const firstperson = new FirstPersonCameraControl({
  viewer,
  colliders: null,
  personHeight: 1.6,
  moveSpeed: 0.02
});
firstperson.enabled = false;

const glbLayer = new GlbLayer(viewer.renderer);
glbLayer.addGltfModel(
  'http://10.0.3.10/ftthree/model/scene.gltf',
  'scene',
  null,
  model => {
    viewer.scene.add(model);
    firstperson.colliders = [model];
    console.log(firstperson.colliders);
    firstperson.enabled = true;
  },
  false
);
