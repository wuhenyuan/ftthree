/*
 * @Author: wenrongz 2920356983@qq.com
 * @Date: 2022-07-27 16:10:34
 * @LastEditors: wenrongz 2920356983@qq.com
 * @LastEditTime: 2022-08-30 11:34:19
 * @FilePath: \ftthree\test\rain.js
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
 *
 *
 */

import * as THREE from 'three';
import { Viewer } from '../src/Viewer';
import { ElectricShield } from '../src/Entity/Other';

const container = document.querySelector('#app');
const viewer = new Viewer(container, {
  center: [2000, 2000],
  height: 2000,
  composer: {
    enabled: true, // 是否开启后处理
    outlineEnabled: false, // 是否开启外轮廓高亮
    bloomRadius: 0, // 泛光半径
    bloomStrength: 0, // 泛光强度
    dofEnabled: false, // 景深
    unrealBloomEnabled: false, // 是否开启泛光
    saoEnabled: false,
    fxaaEnabled: false, // 是否开启抗锯齿
    ssaoEnabled: false, // 环境光遮蔽
    ssrDistance: 0,
    ssrThickness: 0,
    ssrEnabled: false, // 是否开启环境反射
    gammaEnabled: false,
    smaaEnabled: true,
    circleSweepEnabled: true,
    sweepCenter: [5, 5],
    sweepInRadius: 5,
    sweepOutRadius: 25,
    fillType: 0,
    fillColor: '#ffffff'
  }
});

window.viewer = viewer;
const geometry = new THREE.PlaneGeometry(50, 50);
const material = new THREE.MeshBasicMaterial({
  color: new THREE.Color('#0000FF')
});
const mesh = new THREE.Mesh(geometry, material);
mesh.rotateX(-Math.PI / 2);
viewer.scene.add(mesh);

const shield2 = new ElectricShield({
  name: 'electricShield',
  show: !0,
  color: '#9999FF',
  opacity: 1,
  radius: 100,
  rotation: [0, 0, 0],
  position: [0, 0, 0],
  scale: [1, 1, 1],
  speed: 0.02
});
viewer.addEntityLayer([shield2], 'effect');
