/*
 * @Description:
 * @Autor: xjh
 * @Date: 2022-06-17 15:32:44
 * @LastEditors: wenrongz 2920356983@qq.com
 * @LastEditTime: 2022-08-30 11:35:35
 */
import * as THREE from 'three';
import { Tile3dLayer } from '../src/LoadService/index';
import { Viewer } from '../src/Viewer';
import skyUtils from '../src/Viewer/skyUtils';
import LineText from '../src/Entity/Point/lineText';
import SpriteLine from '../src/Entity/Line/spriteLine';
import SoildLine from '../src/Entity/Line/soildLine';
import GlbLayer from '../src/LoadService/glbLayer';
import FlowTrailPlaneLine from '../src/Entity/Line/flowTrailPlaneLine';

const container = document.querySelector('#app');
const viewer = new Viewer(container, {
  center: [-172772.5330977489, 349666.7688902972],
  height: 57264.34851664866
});
window.viewer = viewer;
viewer.camera.far = 1000000;
viewer.camera.near = 100;
viewer.cameraControl.maxDistance = 2000000;

const directionalLight = new THREE.DirectionalLight(0xffffff, 2);
// directionalLight.position.set(30000, -200000, 20000);
directionalLight.position.set(200000, -200000, 20000);
directionalLight.castShadow = true;
viewer.scene.add(directionalLight);

const skySphereBox = skyUtils.createSphereSkyBox(
  1000000,
  'http://10.0.3.10/ftthree/skybox/night.jpg',
  0,
  Math.PI,
  '#ffffff'
);
skySphereBox.name = 'skybox';
viewer.scene.add(skySphereBox);

// // 测试平面
// const planeGeometry = new THREE.PlaneGeometry(100000, 100000);
// const material = new THREE.MeshPhongMaterial({
//   color: 0x999999,
//   specular: 0x101010
// });
// const plane = new THREE.Mesh(planeGeometry, material);
// plane.rotateX(-Math.PI / 2);
// viewer.scene.add(plane);

//
const styleParams = {
  name: 'tile1',
  url: 'http://localhost/gisdata/HL/3dtiles5/tileset.json',
  opacity: 1.0,
  position: [0, 0, 0],
  rotation: [3.141, -0.67, 0],
  scale: [1, 1, 1],
  renderOrder: 150
};
const styleParams1 = {
  name: 'tile2',
  url: 'http://10.0.9.134:9000/model/63250160ee1b11ec9751636e8cdf71cb/tileset.json',
  opacity: 1.0,
  position: [0, 0, 0],
  rotation: [3.141, -0.67, 0],
  scale: [1, 1, 1],
  renderOrder: 150
};
const tile3dLayer = new Tile3dLayer(viewer, styleParams);
console.log(tile3dLayer);
const tile3dLayer1 = new Tile3dLayer(viewer, styleParams1);
console.log(tile3dLayer1);
const glbLayer = new GlbLayer();
glbLayer.addGltfModel(
  // 'http://10.0.3.10/smart_city_traffic/mapSources/glb/szzz.glb',
  'http://10.0.3.10/hanlan_construction/glb/SM_nh.glb',
  'museum',
  null,
  model => {
    model.children.map(mesh => {
      mesh.position.set(0, 0, 0);
    });
    viewer.scene.add(model);
  }
);

const pointarr = [
  [-101.744384, 39.32155],
  [-101.552124, 39.330048],
  [-101.403808, 39.330048],
  [-101.332397, 39.364032],
  [-101.041259, 39.368279],
  [-100.975341, 39.304549],
  [-100.914916, 39.245016],
  [-100.843505, 39.164141],
  [-100.805053, 39.104488],
  [-100.491943, 39.100226],
  [-100.437011, 39.095962],
  [-100.338134, 39.095962],
  [-100.195312, 39.027718],
  [-100.008544, 39.010647],
  [-99.865722, 39.00211],
  [-99.684448, 38.972221],
  [-99.51416, 38.929502],
  [-99.382324, 38.920955],
  [-99.321899, 38.895308],
  [-99.113159, 38.869651],
  [-99.0802, 38.85682],
  [-98.822021, 38.85682],
  [-98.448486, 38.848264],
  [-98.206787, 38.848264],
  [-98.020019, 38.878204],
  [-97.635498, 38.873928]
];
const data1 = [];
const data2 = [];
const data3 = [];

const data4 = [
  new THREE.Vector3(-101.744384, 50, 39.32155),
  new THREE.Vector3(101, 1550, 89.330048),
  new THREE.Vector3(151, 150, 898.330048)
];
pointarr.forEach((point, index) => {
  data3.push(index * 20, 0, 0);
  data1.push(new THREE.Vector3(index * 20, 0, point[0]));
  data2.push(new THREE.Vector3(index * 200, 0, point[0]));
});

const roadGroup = new THREE.Group();
roadGroup.name = 'nanhaiRoad';
roadGroup.position.set(0, 0, 0);
roadGroup.rotateX(-Math.PI / 2);
roadGroup.rotateZ(0.68);
viewer.scene.add(roadGroup);

const spriteLine = new SpriteLine({
  canvas: container,
  lineWidth: 5,
  map: 'http://10.0.3.10/three_simple_studio/assets/images/road.png',
  // color: '#9999FF',
  path: [-101.744384, 50, 39.32155, 101, 1550, 89.330048, 151, 150, 898.330048],
  speed: 0.2,
  name: 'xxx',
  position: [100, 200, 100]
});
viewer.addEntityLayer(spriteLine);

const spriteLine1 = new SpriteLine({
  canvas: container,
  lineWidth: 5,
  map: 'http://10.0.3.10/three_simple_studio/assets/images/road.png',
  // color: '#9999FF',
  path: [-141.744384, 150, 39.32155, 501, 1550, 89.330048, 251, 50, 898.330048],
  speed: 0.2,
  name: 'xxx1',
  position: [100, 200, 100]
});
viewer.addEntityLayer(spriteLine1);

// const roadFlow = new RoadFlow({
//   with: 10,
//   path: data3,
//   color: '#FF8C00',
//   canvas: container
// });
// roadGroup.add(roadFlow.mesh);

// const roadLine = new SoildLine({
//   width: 40,
//   path: [-101.744384, 0, 39.32155, 101, 50, 89.330048],
//   color: '#FF8C00',
//   canvas: viewer.canvas,
//   name: '道路实线'
// });
// viewer.addEntityLayer(roadLine);

const roadLine2 = new SoildLine({
  width: 40,
  renderOrder: 100,
  path: [-101.744384, 50, 39.32155, 101, 1550, 89.330048, 151, 150, 898.330048],
  color: '#FF8C00',
  canvas: document.getElementById('app'),
  polygonOffset: true,
  polygonOffsetUnits: -100,
  name: '道路实线'
});
viewer.addEntityLayer(roadLine2);

const flow = new FlowTrailPlaneLine({
  name: 'flowGlowPlaneLine',
  lineWidth: 16,
  color: '#FF8C00',
  isClose: false,
  show: true,
  path: data4,
  renderOrder: 100,
  duration: 3000,
  canvas: document.getElementById('app')
});
viewer.addEntityLayer(flow);

const linetext = new LineText({
  paths: [
    {
      path: data1,
      text: '凡拓展馆研发五部'
    }
  ],
  fontcolor: '#fff',
  fonturl: 'http://10.0.3.10/smart_city_traffic/mapSources/font/font.typeface.json',
  fontsize: 20,
  fontscale: 5,
  rotation: [0, 0, 0],
  position: [0, 200, 0]
});
linetext.addEventListener('entity_add', () => {});
viewer.addEntityLayer(linetext);
