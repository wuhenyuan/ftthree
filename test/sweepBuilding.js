/*
 * @Author: wenrongz 2920356983@qq.com
 * @Date: 2022-07-27 16:10:34
 * @LastEditors: wenrongz 2920356983@qq.com
 * @LastEditTime: 2024-01-18 17:01:17
 * @FilePath: \ftthree\test\rain.js
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
 *
 *
 */
// import { Group } from 'three';
// import * as geolib from 'geolib';
import { Viewer } from '../src/Viewer';
import { GlbLayer } from '../src/LoadService';
import { SweepBuilding } from '../src/Animation';

const container = document.querySelector('#app');
const viewer = new Viewer(container, {
  center: [0, 0],
  height: 1000
});

window.viewer = viewer;

const options = {
  maxRange: 500,
  scanRange: 0,
  scanWidth: 0.1,
  // lineSb: 10,
  // lineWidth: 0.002,
  scanColor: 0xff,
  // scanLineColor: 0xcdcd21,
  scanSpeed: 10
};

const sweepBuilding = new SweepBuilding(viewer, options);

// 加载建筑
sweepBuilding.enabled(true);

const glbLayer = new GlbLayer(viewer.renderer);
glbLayer.addGltfModel(
  `http://10.0.3.10/ftthree/model/jianyu.gltf`,
  // `http://10.0.3.10/ftthree/model/peilou.glb`,
  'peilou',
  null,
  model => {
    viewer.scene.add(model);
    window.model = model;
    // model.traverse(child => {
    //   if (child.isMesh) {
    //     //   // 线框
    //     // const edges = new EdgesGeometry(child.geometry);
    //     // const line = new LineSegments(edges, new LineBasicMaterial({ color: 0xffffff }));
    //     // viewer.scene.add(line);
    //     // eslint-disable-next-line no-param-reassign
    //     child.material = material;
    //   }
    // });
  }
);
