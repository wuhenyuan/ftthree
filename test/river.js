/*
 * @Author: wenrongz 2920356983@qq.com
 * @Date: 2022-07-27 16:10:34
 * @LastEditors: wenrongz 2920356983@qq.com
 * @LastEditTime: 2023-05-06 15:53:02
 * @FilePath: \ftthree\test\rain.js
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
 *
 *
 */

import { Viewer } from '../src/Viewer';
import { River } from '../src/Entity/Plane';
import { GlbLayer } from '../src/LoadService';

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

const glbLayer = new GlbLayer(viewer.renderer);
glbLayer.addGltfModel(
  `http://10.0.3.10/jiaxingIOC/glb/SM_jxjw.glb`,
  'changqu',
  null,
  model => {
    viewer.scene.add(model);
    model.traverse(child => {
      if (child.isMesh && child.name === 'SM_jxjw_shuixi') {
        console.log('没进来');
        // eslint-disable-next-line no-param-reassign
        child.visible = true;
        const river = new River(viewer, {
          geometrye: child.geometry,
          name: 'water11',
          color: '#e8e8e8', // 颜色
          scale: 1, // 比例
          direction: 1, // 方向流向
          speed: 1, //  速度
          opacity: 1,
          isReflect: false
        });
        // const river1 = new River(viewer, {
        //   geometry,
        //   name: 'water11',
        //   color: '#e8e8e8', // 颜色
        //   scale: 0.98, // 比例
        //   direction: 1, // 方向流向
        //   speed: 1, //  速度
        //   opacity: 1,
        //   isReflect: false
        // });
        viewer.addEntityLayer([river], 'effect');
      }
    });
  },
  false
);

window.viewer = viewer;
