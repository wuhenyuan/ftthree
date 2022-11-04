/*
 * @Description:
 * @Autor: xjh
 * @Date: 2022-06-17 10:30:47
 * @LastEditors: wenrongz 2920356983@qq.com
 * @LastEditTime: 2022-11-04 17:44:49
 */
import { Viewer } from '../src/Viewer';
import SkyUtils from '../src/Viewer/skyUtils';

const container = document.querySelector('#app');
const viewer = new Viewer(container, {
  center: [0, 0],
  height: 1000
});
window.viewer = viewer;
console.log(viewer.animationManager);
const sky = SkyUtils.createDynamicSky(
  0.02,
  2.1,
  0.5,
  '#336699',
  '#66b2ff',
  5000,
  [0, 0, 0],
  viewer.animationManager
);
viewer.scene.add(sky);
