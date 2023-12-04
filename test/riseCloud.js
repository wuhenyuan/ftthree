/*
 * @Author: wenrongz 2920356983@qq.com
 * @Date: 2022-07-27 16:10:34
 * @LastEditors: wenrongz 2920356983@qq.com
 * @LastEditTime: 2022-08-30 11:34:10
 * @FilePath: \ftthree\test\rain.js
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
 *
 *
 */

import * as THREE from 'three';
import { Viewer } from '../src/Viewer';
import { RiseCloud } from '../src/Entity/Point';

const container = document.querySelector('#app');
const viewer = new Viewer(container, {
  center: [2000, 2000],
  height: 2000
});

window.viewer = viewer;
const geometry = new THREE.PlaneGeometry(50, 50);
const material = new THREE.MeshBasicMaterial({
  color: new THREE.Color('#0000FF')
});
const mesh = new THREE.Mesh(geometry, material);
mesh.rotateX(-Math.PI / 2);
viewer.scene.add(mesh);

const riseCloud = new RiseCloud({
  name: 'riseCloud',
  position: [1000, 0, 0],
  count: 3000,
  bounds: [-3000, -3000, 3000, 3000],
  maxHeight: 100,
  height: 30,
  scale: 230
});
viewer.addEntityLayer([riseCloud], 'effect');
