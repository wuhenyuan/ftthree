/*
 * @Description:
 * @Autor: xjh
 * @Date: 2022-06-13 17:53:25
 * @LastEditors: error: error: git config user.name & please set dead value or install git && error: git config user.email & please set dead value or install git & please set dead value or install git
 * @LastEditTime: 2024-02-18 11:53:14
 */
import * as THREE from 'three';
import { Vector3 } from 'three';
import { Viewer } from '../src111/Viewer';
import logoPng from './assets/img/logo/frontop-01.png';

const container = document.querySelector('#app');
const viewer = new Viewer(container, {
  center: [0, 0],
  height: 100,
  pitch: 0,
  bearing: 45
});
// 设置背景透明
viewer.renderer.setClearColor(0x000000, 0.0);

// viewer.renderer.setClearAlpha(0.1);

const geometry = new THREE.PlaneGeometry(50, 50);
const material = new THREE.MeshBasicMaterial({
  color: new THREE.Color('#0000FF')
});
const mesh = new THREE.Mesh(geometry, material);
mesh.rotateX(-Math.PI / 2);
viewer.scene.add(mesh);

const texture = new THREE.TextureLoader().load(logoPng);
texture.wrapS = THREE.RepeatWrapping;
texture.wrapT = THREE.RepeatWrapping;

const geometry11 = new THREE.PlaneGeometry(20, 20, 1, 1);
// const geometry1 = new THREE.BoxGeometry(200, 200, 200);
const material1 = new THREE.MeshBasicMaterial({ map: texture });
material1.transparent = true;
material1.blending = THREE.NormalBlending;

const mesh1 = new THREE.Mesh(geometry11, material1);
mesh1.name = 'logo';
viewer.scene.add(mesh1);

const render = () => {
  const x = 80;
  const y = 850;
  const x1 = (x / window.innerWidth) * 2 - 1;
  const y1 = -(y / window.innerHeight) * 2 + 1;
  const stdVector = new Vector3(x1, y1, 0.5);
  const worldVector = stdVector.unproject(viewer.camera);
  mesh1.position.set(worldVector.x, worldVector.y, worldVector.z);
};

const animate = () => {
  render();
  requestAnimationFrame(animate);
};

animate();
