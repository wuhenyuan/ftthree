/*
 * @Author: wenrongz 2920356983@qq.com
 * @Date: 2022-07-27 16:10:34
 * @LastEditors: wenrongz 2920356983@qq.com
 * @LastEditTime: 2022-08-01 15:29:36
 * @FilePath: \ftthree\test\rain.js
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
 *
 *
 */
import { Viewer } from '../src/Viewer';
import Rain from '../src/Entity/Point/rain';

const container = document.querySelector('#app');
const viewer = new Viewer(container, {
  center: [0, 0],
  height: 400
});

window.viewer = viewer;

const rain = new Rain({
  type: 'rain',
  count: 10000,
  area: 500,
  speed: 1,
  isThunder: true
});
viewer.addEntity(rain);
