/*
 * @Author: wenrongz 2920356983@qq.com
 * @Date: 2022-07-27 16:10:34
 * @LastEditors: wenrongz 2920356983@qq.com
 * @LastEditTime: 2022-08-30 11:33:56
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

const weather = new Weather({
  type: 'snow',
  name: 'snow1',
  count: 5000,
  area: 500,
  speed: 0.3,
  isThunder: false,
  isCloud: false,
  size: 10,
  position: [0, 0, 0]
});
viewer.addEntityLayer([weather], 'effect');
