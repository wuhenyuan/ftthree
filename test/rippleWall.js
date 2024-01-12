/*
 * @Description:
 * @Autor: xjh
 * @Date: 2022-06-17 10:30:47
 * @LastEditors: wenrongz 2920356983@qq.com
 * @LastEditTime: 2024-01-12 10:11:42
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
path.push(new THREE.Vector3(-36.51, 0, 34.21));
path.push(new THREE.Vector3(32.01, 0, 57.54));
path.push(new THREE.Vector3(52.95, 0, -13.11));
path.push(new THREE.Vector3(-44.14, 0, -66.03));
path.push(new THREE.Vector3(-36.51, 0, 34.21));
const wall = new RepeatWall({
  name: 'repeatWall',
  color: 0xffffff,
  path,
  map: arrowColorful,
  speed: 0.05,
  height: 500,
  position: [0, 0, 10],
  faceType: 1,
  topOpacity: 0.5,
  texture: gradient01,
  repeat: 4
});
// eslint-disable-next-line no-unused-vars
// wall.addEventListener('entity_add', e => {
//   wall.position = [0, 200, 10];
// });
viewer.addEntityLayer([wall], 'effect');
