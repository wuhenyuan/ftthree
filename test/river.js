/*
 * @Author: wenrongz 2920356983@qq.com
 * @Date: 2022-07-27 16:10:34
 * @LastEditors: wenrongz 2920356983@qq.com
 * @LastEditTime: 2022-12-02 16:51:45
 * @FilePath: \ftthree\test\rain.js
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
 *
 *
 */

import { PlaneGeometry } from 'three';
import { Viewer, SkyUtils } from '../src/Viewer';
import sky1 from './assets/img/8.jpg';
import { River } from '../src/Entity/Plane';

const container = document.querySelector('#app');
const viewer = new Viewer(container, {
  center: [2000, 2000],
  height: 0
});

window.viewer = viewer;
// 天空盒
SkyUtils.createSphereSkyBox(5000, sky1).then(sky => {
  viewer.scene.add(sky);
});
const geometry1 = new PlaneGeometry(4000, 4000);
const river = new River({
  geometry: geometry1,
  color: '#1D282C', // 颜色
  name: 'river',
  scale: 2, // 比例
  flowXDirection: 1, // X方向流向
  flowYDirection: 1, // Y方向流向
  speed: 0.06 //  速度
});
viewer.addEntityLayer([river], 'effect');
