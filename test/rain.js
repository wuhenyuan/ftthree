/*
 * @Author: wenrongz 2920356983@qq.com
 * @Date: 2022-07-27 16:10:34
 * @LastEditors: wenrongz 2920356983@qq.com
 * @LastEditTime: 2022-08-05 18:21:37
 * @FilePath: \ftthree\test\rain.js
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
 *
 *
 */
import { Viewer } from '../src/Viewer';
import Weather from '../src/Entity/Point/weather';

const container = document.querySelector('#app');
const viewer = new Viewer(container, {
  center: [2000, 2000],
  height: 2000
});

window.viewer = viewer;

const rain = new Weather({
  type: 'rain',
  count: 500000,
  area: 1000,
  speed: 1,
  size: 30,
  isThunder: true,
  isCloud: true,
  position: [2000, 2000, 2000]
});
viewer.addEntity(rain);

const rain1 = new Weather({
  type: 'rain',
  count: 500000,
  area: 1000,
  speed: 1,
  size: 30,
  isThunder: true,
  isCloud: true,
  position: [0, 100, 0]
});
viewer.addEntity(rain1);
