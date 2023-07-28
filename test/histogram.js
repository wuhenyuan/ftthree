/*
 * @Author: oyzy
 * @Date: 2022-12-22 11:02:55
 * @LastEditTime: 2023-07-28 16:26:22
 * @LastEditors: wenrongz 2920356983@qq.com
 * @Description:
 * @FilePath: \ftthree\test\css3d.js
 */

import { Viewer, SkyUtils } from '../src/Viewer';
import sky1 from './assets/img/8.jpg';
import { Histogram } from '../src/Entity/Other';

const container = document.querySelector('#app');
const viewer = new Viewer(container, {
  center: [145.17910991023237, -14.5785643898229],
  height: 300
});

window.viewer = viewer;
// 天空盒
SkyUtils.createSphereSkyBox(5000, sky1).then(sky => {
  viewer.scene.add(sky);
});

const config1 = [];
for (let i = 0; i < 30; i++) {
  const opts = {
    id: i, // 该柱体的id号
    position: [i * 50, 0, 0], // 该柱体的xyz坐标位置
    radius: 26, // 该柱体的长宽边长（或者半径）
    height: 80, // 该柱体的默认总高度
    minValue: 0, // 最小值
    maxValue: 100, // 最大值
    value: Math.random() * 80 + 20
  };
  config1.push(opts);
}

const boad = new Histogram({
  name: '',
  type: 0,
  levels: [80, 230], // 蓝、绿、红的色阶范围
  config: config1
});

viewer.addEntityLayer([boad], 'boad');
