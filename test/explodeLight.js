/*
 * @Author: wenrongz 2920356983@qq.com
 * @Date: 2022-07-27 16:10:34
 * @LastEditors: wenrongz 2920356983@qq.com
 * @LastEditTime: 2023-03-13 18:04:15
 * @FilePath: \ftthree\test\rain.js
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
 *
 *
 */
import { Viewer } from '../src/Viewer';
import { GlbLayer } from '../src/LoadService';
import { ExplodeLight } from '../src/Animation';

const container = document.querySelector('#app');
const viewer = new Viewer(container, {
  center: [0, 0],
  height: 1000
});

window.viewer = viewer;

const glbLayer = new GlbLayer(viewer.renderer);

const list = [];
glbLayer.addGltfModel(
  `http://10.0.3.10/ftthree/model/jianyu.gltf`,
  // `http://10.0.3.10/ftthree/model/peilou.glb`,
  'peilou',
  null,
  model => {
    viewer.scene.add(model);
    model.traverse(child => {
      if (child.isMesh) {
        list.push(child);
      }
    });

    const options = {
      meshs: list, // 数组
      diameter: 1000, // 光环的最大直径
      thickness: 10, // 光环粗细
      speed: 60, // 光环动画速度
      dColor: 0x0041ac, // 默认颜色
      lColor: 0x3caaff, // 光环的颜色
      opacity: 0.1 // 透明度
    };

    setTimeout(() => {
      const explode = new ExplodeLight(viewer, options);
      explode.enabled(true);
    }, 5000);
  },
  false
);
