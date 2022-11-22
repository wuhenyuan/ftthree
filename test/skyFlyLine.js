/*
 * @Author: wenrongz 2920356983@qq.com
 * @Date: 2022-07-27 16:10:34
 * @LastEditors: wenrongz 2920356983@qq.com
 * @LastEditTime: 2022-11-22 17:31:54
 * @FilePath: \ftthree\test\rain.js
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
 *
 *
 */

import { Vector3 } from 'three';
import { Viewer, SkyUtils } from '../src/Viewer';
import SkyFlyLine from '../src/Entity/Line/skyflyline';
import line from './assets/img/fgjb.png';
import sky1 from './assets/img/8.jpg';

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

const skyFlyLine = new SkyFlyLine({
  bounds: [0, 0, 5000, 5000],
  imgurl: line,
  count: 3,
  lineNum: 50,
  scale: 1,
  height: 200,
  center: new Vector3(0, 0, 0)
});
viewer.addEntityLayer([skyFlyLine], 'effect');
