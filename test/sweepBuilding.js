/*
 * @Author: wenrongz 2920356983@qq.com
 * @Date: 2022-07-27 16:10:34
 * @LastEditors: wenrongz 2920356983@qq.com
 * @LastEditTime: 2023-06-20 16:08:36
 * @FilePath: \ftthree\test\rain.js
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
 *
 *
 */
// import { Group } from 'three';
// import * as geolib from 'geolib';
import { Viewer } from '../src/Viewer';
import SweepLight from '../src/Animation/sweepLight';
import { GlbLayer } from '../src/LoadService';

const container = document.querySelector('#app');
const viewer = new Viewer(container, {
  center: [0, 0],
  height: 1000
});

window.viewer = viewer;

// const list = [];

// const buildingGroup = new Group();
// viewer.scene.add(buildingGroup);

// const center = [106.5500757, 29.5602997];

// const GPSRelativePosition = (objPosi, centerPosi) => {
//   const dis = geolib.getDistance(objPosi, centerPosi);
//   const bearing = geolib.getRhumbLineBearing(objPosi, centerPosi);
//   const x = centerPosi[0] + dis * Math.cos((bearing * Math.PI) / 180);
//   const y = centerPosi[1] + dis * Math.sin((bearing * Math.PI) / 180);
//   return [-x / 10, y / 10];
// };

// const genGeometry = (shape, config) => {
//   const geometry = new ExtrudeBufferGeometry(shape, config);
//   geometry.computeBoundingBox();
//   return geometry;
// };

// const genShape = points => {
//   const shape = new Shape();
//   points.forEach((item, i) => {
//     let elp = item;
//     elp = GPSRelativePosition(elp, center);
//     if (i === 0) {
//       shape.moveTo(elp[0], elp[1]);
//     } else {
//       shape.lineTo(elp[0], elp[1]);
//     }
//   });
//   return shape;
// };

const options = {
  diameter: 1000, // 光环的最大直径
  thickness: 100, // 光环粗细
  height: 100,
  speed: 100, // 光环动画速度
  uColor: 0x0041ac, // 默认颜色
  tColor: 0x3caaff // 光环的颜色
};

const sweepLight = new SweepLight(viewer, options);

const material = sweepLight.setCityMaterial();
// 加载建筑
sweepLight.enabled(true);

// const addBuilding = (data, info, height = 30) => {
//   let shape;
//   const holes = [];
//   for (let i = 0; i < data.length; i++) {
//     const el = data[i];
//     if (i === 0) {
//       // 整体
//       shape = genShape(el, center);
//     } else {
//       // 挖洞
//       holes.push(genShape(el, center));
//     }
//   }

//   for (let i = 0; i < holes.length; i++) {
//     shape.holes.push(holes[i]);
//   }

//   const geometry = genGeometry(shape, {
//     curveSegment: 1,
//     depth: 0.05 * (height === 30 ? height : height * 10),
//     bevelEnabled: false
//   });

//   geometry.rotateX(Math.PI / 2);
//   geometry.rotateZ(Math.PI);
//   const mesh = new Mesh(geometry, material);
//   mesh.name = info.name ? info.name : 'Building';
//   mesh.info = info;
//   // editor.scene.scene.add(mesh)
//   buildingGroup.add(mesh);
//   // 线框
//   const edges = new EdgesGeometry(geometry);
//   const line = new LineSegments(edges, new LineBasicMaterial({ color: 0xffffff }));
//   viewer.scene.add(line);
// };

// const loadBuilding = data => {
//   const { features } = data;

//   features.forEach(item => {
//     const fel = item;
//     if (!fel.properties) return;

//     if (fel.properties.building) {
//       addBuilding(fel.geometry.coordinates, fel.properties, fel.properties['building:levels']);
//     }
//   });
// };

// fetch('http://10.0.3.10/ftthree/json/building.geojson').then(res => {
//   res.json().then(data => {
//     loadBuilding(data);
//   });
// });

const glbLayer = new GlbLayer(viewer.renderer);
glbLayer.addGltfModel(
  `http://10.0.3.10/ftthree/model/jianyu.gltf`,
  // `http://10.0.3.10/ftthree/model/peilou.glb`,
  'peilou',
  null,
  model => {
    viewer.scene.add(model);
    window.model = model;
    model.traverse(child => {
      if (child.isMesh) {
        //   // 线框
        // const edges = new EdgesGeometry(child.geometry);
        // const line = new LineSegments(edges, new LineBasicMaterial({ color: 0xffffff }));
        // viewer.scene.add(line);
        // eslint-disable-next-line no-param-reassign
        child.material = material;
      }
    });
  }
);
