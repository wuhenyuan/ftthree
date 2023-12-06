/*
 * @Author: wenrongz 2920356983@qq.com
 * @Date: 2022-07-27 16:10:34
 * @LastEditors: wenrongz 2920356983@qq.com
 * @LastEditTime: 2023-12-06 18:51:09
 * @FilePath: \ftthree\test\rain.js
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
 *
 *
 */

import { Viewer } from '../src/Viewer';
import { FbxLayer } from '../src/LoadService';
import { SelectHelper } from '../src/DrawHelper';

const container = document.querySelector('#app');
const viewer = new Viewer(container, {
  center: [2000, 2000],
  height: 0
});

window.viewer = viewer;
// 天空盒

// const geometry = new PlaneGeometry(4000, 4000);
// const river = new River(viewer, {
//   geometry,
//   name: 'water11',
//   color: '#e8e8e8', // 颜色
//   scale: 0.98, // 比例
//   direction: 1, // 方向流向
//   speed: 1, //  速度
//   opacity: 1,
//   isReflect: false
// });

// viewer.addEntityLayer([river], 'effect');

const fbxLayer = new FbxLayer(viewer.renderer);
const selectHelper = new SelectHelper(viewer.scene);
fbxLayer.addFBXModel(
  `http://10.0.3.10/ftthree_resource/model/fbx/永洋整体模型.fbx`,
  'changqu',
  null,
  model => {
    viewer.scene.add(model);
    selectHelper.addSelectObject([model]);
  },
  false
);

window.viewer = viewer;
