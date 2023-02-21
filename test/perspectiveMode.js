/*
 * @Author: wenrongz 2920356983@qq.com
 * @Date: 2022-07-27 16:10:34
 * @LastEditors: wenrongz 2920356983@qq.com
 * @LastEditTime: 2023-02-13 17:46:42
 * @FilePath: \ftthree\test\rain.js
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
 *
 *
 */
import { MeshLambertMaterial, DoubleSide } from 'three';
import { Viewer } from '../src/Viewer';
import { GlbLayer } from '../src/LoadService';
import PerspectiveMode from '../src/Animation/perspectiveMode';

const container = document.querySelector('#app');
const viewer = new Viewer(container, {
  center: [0, 0],
  height: 50
});

window.viewer = viewer;
const perGroup = [];

const glbLayer = new GlbLayer(viewer.renderer);
const list = ['jigui', 'pm', 'CSD', 'shinei', 'zaiju', 'XZXG'];
for (let i = 0; i < list.length; i++) {
  glbLayer.addGltfModel(
    `http://10.0.3.10/lizhenIOC/glb/${list[i]}.glb`,
    list[i],
    null,
    model => {
      viewer.scene.add(model);
      if (list[i].indexOf('shinei') !== -1 || list[i].indexOf('jigui') !== -1) {
        perGroup.push(model);
      }
    },
    false
  );
}
const perspectiveMode = new PerspectiveMode(viewer);

const perspMaterial = new MeshLambertMaterial({
  opacity: 0.1,
  transparent: true,
  color: 0xc1c1c1,
  depthWrite: false,
  side: DoubleSide
});

setTimeout(() => {
  const start = performance.now();
  perspectiveMode.switchMaterial(
    [...perGroup],
    [],
    {
      default: perspMaterial
    },
    () => {
      console.log('切换成功');
      const end = performance.now();
      console.log('设备监测切换制造态势', `${(end - start) / 1000}s`);
    },
    null,
    false,
    10,
    0
  );
}, 8000);
