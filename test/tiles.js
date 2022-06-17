/*
 * @Description:
 * @Autor: xjh
 * @Date: 2022-06-17 15:32:44
 * @LastEditors: xjh
 * @LastEditTime: 2022-06-17 15:58:25
 */
import * as THREE from 'three';
import { Tile3dLayer } from '../src/LoadService/index';
import { Viewer } from '../src/Viewer';
import skyUtils from '../src/Viewer/skyUtils';

const container = document.querySelector('#app');
const viewer = new Viewer(container, {
  center: [-172772.5330977489, 349666.7688902972],
  height: 57264.34851664866
});
window.viewer = viewer;
viewer.camera.far = 1000000;
viewer.camera.near = 100;

const directionalLight = new THREE.DirectionalLight(0xffffff, 2);
// directionalLight.position.set(30000, -200000, 20000);
directionalLight.position.set(200000, -200000, 20000);
directionalLight.castShadow = true;
viewer.scene.add(directionalLight);

const skySphereBox = skyUtils.createSphereSkyBox(
  1000000,
  'http://10.0.3.10/ftthree/image/skybox/night.jpg',
  0,
  Math.PI,
  '#ffffff'
);
skySphereBox.name = 'skybox';
viewer.scene.add(skySphereBox);

// 测试平面
const planeGeometry = new THREE.PlaneGeometry(100000, 100000);
const material = new THREE.MeshPhongMaterial({
  color: 0x999999,
  specular: 0x101010
});
const plane = new THREE.Mesh(planeGeometry, material);
plane.rotateX(-Math.PI / 2);
viewer.scene.add(plane);

//
const styleParams = {
  opacity: 1.0
};
const tile3dLayer = new Tile3dLayer(viewer);
tile3dLayer.add3dtiles(
  'http://10.0.3.10/smart_city_traffic/mapSources/3dtiles/building/tileset.json',
  styleParams
);
