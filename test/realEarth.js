/*
 * @Author: wenrongz 2920356983@qq.com
 * @Date: 2022-07-27 16:10:34
 * @LastEditors: wenrongz 2920356983@qq.com
 * @LastEditTime: 2022-08-30 11:34:10
 * @FilePath: \ftthree\test\rain.js
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
 *
 *
 */

import { Viewer } from '../src/Viewer';
import { RealEarth } from '../src/Entity';

const container = document.querySelector('#app');
const viewer = new Viewer(container, {
  center: [2000, 2000],
  height: 2000
});

window.viewer = viewer;

const realEarth = new RealEarth({
  name: 'realEarth',
  radius: 3000,
  color: '#FFFFFF'
});
viewer.addEntityLayer([realEarth], 'effect');
