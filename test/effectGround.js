/*
 * @Description:
 * @Autor: xjh
 * @Date: 2022-06-17 10:30:47
 * @LastEditors: wenrongz 2920356983@qq.com
 * @LastEditTime: 2022-08-31 11:58:20
 */
import { Viewer } from '../src/Viewer';
import { EffectGround } from '../src/Entity/Plane';

const container = document.querySelector('#app');
const viewer = new Viewer(container, {
  center: [0, 0],
  height: 1000
});
window.viewer = viewer;
const ground = new EffectGround({
  name: 'effectGround',
  radius: 5000,
  speed: 0.05
});
viewer.addEntityLayer([ground], 'effect1');
