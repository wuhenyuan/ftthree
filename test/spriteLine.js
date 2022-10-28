/*
 * @Description:
 * @Autor: xjh
 * @Date: 2022-06-22 10:59:08
 * @LastEditors: wenrongz 2920356983@qq.com
 * @LastEditTime: 2022-10-28 15:26:08
 */

import { Viewer } from '../src/Viewer';
import SpriteLine from '../src/Entity/Line/spriteLine';
import road from './assets/road.png';

const container = document.querySelector('#app');
const viewer = new Viewer(container, {
  center: [2000, 2000],
  height: 2000
});

window.viewer = viewer;

const path = [-101.744384, 0, 39.32155, 101, 0, 39.330048];
const spriteLine = new SpriteLine({
  canvas: viewer.canvas,
  lineWidth: 5,
  map: road,
  // color: '#9999FF',
  path,
  speed: 0.2
});
viewer.addEntityLayer([spriteLine], 'effect');
