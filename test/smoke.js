/*
 * @Description:
 * @Autor: xjh
 * @Date: 2022-06-22 10:59:08
 * @LastEditors: wenrongz 2920356983@qq.com
 * @LastEditTime: 2023-06-29 18:36:06
 */

import { Viewer } from '../src/Viewer';
import Smoke from '../src/Entity/Point/smoke';

const container = document.querySelector('#app');
const viewer = new Viewer(container, {
  center: [2000, 2000],
  height: 2000
});

window.viewer = viewer;

const smoke = new Smoke({
  dirUrl: 'http://10.0.3.10/ftthree/images/fire/',
  texture: [
    '1.png',
    '2.png',
    '3.png',
    '4.png',
    '5.png',
    '6.png',
    '7.png',
    '8.png',
    '9.png',
    '10.png'
  ],
  name: 'particle',
  position: [0, 0, 0],
  size: 50,
  appearance: 2,
  height: 25,
  speed: 50
});

viewer.addEntityLayer([smoke], 'effect');
const list = [];
for (let i = 100; i < 130; i++) {
  const name = `${i}.png`;
  list.push(name);
}
const water = new Smoke({
  dirUrl: 'http://10.0.3.10/ftthree/images/smoke/',
  texture: list,
  name: 'water',
  size: 300, // Number（贴图大小）
  appearance: 1, // Integer（样式。 1整个面向镜头，2垂直面向镜头，3水平放置）
  height: 50, // Number（相对坐标点高度）
  speed: 50, // Float（速度0~1）
  bloom: false // Boolean（是否发光，true发辉光，false不发光）
});

viewer.addEntityLayer([water], 'effect');
