/*
 * @Author: wenrongz 2920356983@qq.com
 * @Date: 2022-07-27 16:10:34
 * @LastEditors: wenrongz 2920356983@qq.com
 * @LastEditTime: 2023-03-15 17:58:41
 * @FilePath: \ftthree\test\rain.js
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
 *
 *
 */

import { PlaneGeometry, Mesh } from 'three';
import { Viewer } from '../src/Viewer';
import { River } from '../src/Entity/Plane';

const container = document.querySelector('#app');
const viewer = new Viewer(container, {
  center: [2000, 2000],
  height: 0
});

window.viewer = viewer;
// 天空盒

const geometry = new PlaneGeometry(4000, 4000);
const river = new River(viewer, {
  color: '#e8e8e8', // 颜色
  scale: 0.98, // 比例
  direction: 1, // 方向流向
  speed: 1, //  速度
  opacity: 1,
  isSky: false
});
const mesh = new Mesh(geometry, river.material);
mesh.rotation.x = -Math.PI / 2;
viewer.scene.add(mesh);
const mesh1 = new Mesh(geometry, river.material);
mesh1.rotation.x = -Math.PI / 2;
mesh1.position.set(4000, 200, 0);
viewer.scene.add(mesh1);
River.color('#ffffff');
River.density(1);
River.opacity(1);
River.speed(0.1);
River.direction(0);
