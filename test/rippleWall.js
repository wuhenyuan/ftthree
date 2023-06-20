/*
 * @Description:
 * @Autor: xjh
 * @Date: 2022-06-17 10:30:47
 * @LastEditors: wenrongz 2920356983@qq.com
 * @LastEditTime: 2023-05-11 19:52:47
 */
import * as THREE from 'three';
import { Viewer } from '../src/Viewer';
import FogController from '../src/Viewer/fogController';
import RippleWall from '../src/Entity/Line/rippleWall';

const container = document.querySelector('#app');
const viewer = new Viewer(container, {
  center: [0, 0],
  height: 1000
});
window.viewer = viewer;

const fogController = new FogController(viewer);
fogController.setFogs(true, '#4a90e2', 10, 10000);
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
// eslint-disable-next-line no-unused-vars
wall.addEventListener('entity_add', e => {
  wall.position = [0, 200, 10];
});
viewer.addEntityLayer([wall], 'effect');
