/*
 * @Description:
 * @Autor: xjh
 * @Date: 2022-06-17 10:30:47
 * @LastEditors: wenrongz 2920356983@qq.com
 * @LastEditTime: 2024-01-09 15:27:50
 */
import * as THREE from 'three';
import { Viewer } from '../src/Viewer';
// import RippleWall from '../src/Entity/Line/rippleWall';
import RepeatWall from '../src/Entity/Line/repeatWall';
import gradient01 from './assets/img/gradient01.jpg';
import arrowColorful from './assets/img/arrow_colorful.png';

const container = document.querySelector('#app');
const viewer = new Viewer(container, {
  center: [0, 0],
  height: 1000
});
window.viewer = viewer;

const path = [];
path.push(new THREE.Vector3(-485.72, 0, 36.05));
path.push(new THREE.Vector3(171.82, 0, 228.58));
path.push(new THREE.Vector3(366.84, 0, -31.48));
path.push(new THREE.Vector3(64.31, 0, -244.86));
// path.push(new THREE.Vector3(-485.72, 0, 36.05));
const wall = new RepeatWall({
  name: 'repeatWall',
  color: '#9999FF',
  path,
  map: arrowColorful,
  speed: 0.05,
  height: 500,
  position: [0, 0, 10],
  faceType: 1,
  texture: gradient01,
  repeat: 4
});
// eslint-disable-next-line no-unused-vars
// wall.addEventListener('entity_add', e => {
//   wall.position = [0, 200, 10];
// });
viewer.addEntityLayer([wall], 'effect');
