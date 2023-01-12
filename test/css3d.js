/*
 * @Author: oyzy
 * @Date: 2022-12-22 11:02:55
 * @LastEditTime: 2023-01-09 21:56:58
 * @LastEditors: oyzy
 * @Description:
 * @FilePath: \ftthree\test\css3d.js
 */

import { Viewer, SkyUtils } from '../src/Viewer';
import sky1 from './assets/img/8.jpg';
import { GlbLayer } from '../src/LoadService';
import { CSS3dBoard } from '../src/Entity/Other';

const container = document.querySelector('#app');
const viewer = new Viewer(container, {
  center: [145.17910991023237, -14.5785643898229],
  height: 300,
});

window.viewer = viewer;
// 天空盒
SkyUtils.createSphereSkyBox(5000, sky1).then(sky => {
  viewer.scene.add(sky);
});
const glbLayer = new GlbLayer(viewer.renderer);

glbLayer.addGltfModel('http://10.0.3.10/public/lizhenIOC/glb/zaiju.glb', 'zhongzhuanzhan', null, model => {
  viewer.scene.add(model);
});

const boad = new CSS3dBoard({
  faceCamera: true,
  style: {
    className: 'css3d',
    html: `
            <div class="dcjboard-big zhongzhuanzhan-smart flex flex-center">
              <div class="active-zone"></div>
            </div>
          `
  },
  position: [0, 0, 3000]
});

viewer.addEntityLayer([boad], 'boad');
