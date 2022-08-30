/*
 * @Description:
 * @Autor: xjh
 * @Date: 2022-06-17 10:30:47
 * @LastEditors: wenrongz 2920356983@qq.com
 * @LastEditTime: 2022-08-30 11:34:03
 */
import * as THREE from 'three';
import { Viewer } from '../src/Viewer';
import RippleWall from '../src/Entity/Line/rippleWall';

const container = document.querySelector('#app');
const viewer = new Viewer(container, {
  center: [0, 0],
  height: 1000
});
window.viewer = viewer;
const path = [];
path.push(new THREE.Vector3(700, 0, 700));
path.push(new THREE.Vector3(700, 0, -700));
path.push(new THREE.Vector3(-700, 0, -700));
path.push(new THREE.Vector3(-700, 0, 700));
path.push(new THREE.Vector3(700, 0, 700));
const wall = new RippleWall({
  name: 'rippleWall',
  color: '#9999FF',
  path,
  hiz: 0.15,
  num: 5,
  height: 500,
  scale: [0.4, 0.4, 0.4],
  position: [0, 100, 10]
});
wall.addEventListener('entity_add', e => {
  console.log(e, '哈哈哈哈哈');
  wall.position = [0, 200, 10];
});
viewer.addEntityLayer([wall], 'effect');
