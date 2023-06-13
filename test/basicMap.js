/*
 * @Description:
 * @Autor: xjh
 * @Date: 2022-06-17 10:30:47
 * @LastEditors: cy
 * @LastEditTime: 2023-06-13 16:01:05
 */
import * as THREE from 'three';
import { Viewer } from '../src/Viewer';
import ExtrudeMap from '../src/Entity/PolyExtruded/ExtrudeMap';
import jsondata from '../src/assets/map/china.json';

const container = document.querySelector('#app');
const viewer = new Viewer(container, {
  center: [0, 0],
  height: 1000
});
window.viewer = viewer;
const geometry = new THREE.BoxGeometry(1, 1, 1);
const material = new THREE.MeshBasicMaterial({ color: 0x00ff00 });
const cube = new THREE.Mesh(geometry, material);
viewer.scene.add(cube);
const { features } = jsondata;
const odline = new ExtrudeMap({
  features,
  mainMapExtrude: 500,
  mapUrl: 'http://10.0.3.10/ftthree/images/china1.png',
  mainSideOpacity: 0.5,
  mainSideColor: 0xff0000,
  size: 100,
  SelectedHeight: 3,
  selectedColor: 0xff0000,
  featureColors: {
    广东省: 0xffff00,
    湖南省: 0xff00ff
  },
  borderColor: 0xffffff,
  borderWidth: 5,
  hoverColor: 0x00ffff
});
viewer.addEntityLayer([odline], 'effect');
