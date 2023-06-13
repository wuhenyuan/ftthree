/*
 * @Description:
 * @Autor: xjh
 * @Date: 2022-06-17 10:30:47
 * @LastEditors: cy
 * @LastEditTime: 2023-05-30 16:32:12
 */
import { Viewer } from '../src/Viewer';
import FlowODLine from '../src/Entity/Line/flowODline';

const container = document.querySelector('#app');
const viewer = new Viewer(container, {
  center: [0, 0],
  height: 1000
});
window.viewer = viewer;

const odline = new FlowODLine({
  name: 'flowGlowParabolaLine',
  canvas: viewer.canvas,
  color: '#0096ff',
  lineWidth: 30,
  duration: 0.01,
  height: 30,
  path: [
    [0, 0],
    [100, 100]
  ]
});
viewer.addEntityLayer([odline], 'effect');
