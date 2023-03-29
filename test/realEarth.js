/*
 * @Author: wenrongz 2920356983@qq.com
 * @Date: 2022-07-27 16:10:34
 * @LastEditors: wenrongz 2920356983@qq.com
 * @LastEditTime: 2023-03-28 14:55:32
 * @FilePath: \ftthree\test\rain.js
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
 *
 *
 */

import { Viewer } from '../src/Viewer';
import { RealEarth, Atmosphere, TechnologyCloud } from '../src/Entity';
import emssiveImg from './assets/earth/emissiveEarth.jpg';
import earthImg from './assets/earth/earth1.jpg';

const container = document.querySelector('#app');
const viewer = new Viewer(container, {
  center: [2000, 2000],
  height: 2000
});

window.viewer = viewer;

const realEarth = new RealEarth({
  name: 'realEarth',
  radius: 1000,
  map: earthImg,
  color: '#D5DDE9',
  opacity: 0.561,
  bumpMapSupport: true,
  metalnessMapSupport: true,
  metalness: 0.071,
  displacementMapSupport: true,
  emissiveSupport: true,
  emissiveMap: emssiveImg,
  emissiveIntensity: 1.5,
  emissive: '#2D63C0'
});

const atmosphere = new Atmosphere({
  height: 100,
  color: '#96D8FC',
  opacity: 1,
  name: 'atmosphere'
});

const atmosphereInner = new Atmosphere({
  height: 170,
  color: '#6CC0FC',
  opacity: 1,
  name: 'atmosphereInner'
});
const technolgyCloud = new TechnologyCloud({
  name: 'technologyCloud',
  radius: 1500,
  opacity: 0.5,
  xSpeed: 0.1,
  ySpeed: 0.12,
  number: 60,
  cloudImg: 'http://10.0.3.10/BI3DmapData/image/Earth_Clouds.jpg',
  color: '#4dbced',
  visible: true
});
viewer.addEntityLayer([realEarth, atmosphere, technolgyCloud, atmosphereInner], 'effect');
