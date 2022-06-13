/*
 * @Description:
 * @Autor: xjh
 * @Date: 2022-06-13 17:53:25
 * @LastEditors: xjh
 * @LastEditTime: 2022-06-13 19:34:10
 */
import * as THREE from 'three';
import { Viewer } from '../src/Viewer';

const container = document.querySelector('#app');
const viewer = new Viewer(container, {
  center: [0, 0],
  height: 100,
  pitch: 0,
  bearing: 45,
  composer: {
    enabled: false, // 是否开启后处理
    outlineEnabled: true, // 是否开启外轮廓高亮
    bloomRadius: 0, // 泛光半径
    bloomStrength: 0, // 泛光强度
    dofEnabled: false, // 景深
    unrealBloomEnabled: false, // 是否开启泛光
    saoEnabled: false,
    smaaEnabled: true, // 是否开启抗锯齿
    ssaoEnabled: false, // 环境光遮蔽
    ssrDistance: 0,
    ssrThickness: 0,
    ssrEnabled: false, // 是否开启环境反射
    gammaEnabled: false
  }
});

const geometry = new THREE.PlaneGeometry(50, 50);
const material = new THREE.MeshBasicMaterial({
  color: new THREE.Color('#0000FF')
});
const mesh = new THREE.Mesh(geometry, material);
mesh.rotateX(-Math.PI / 2);
viewer.scene.add(mesh);
