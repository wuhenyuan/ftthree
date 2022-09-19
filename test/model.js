/*
 * @Author: wenrongz 2920356983@qq.com
 * @Date: 2022-07-27 16:10:34
 * @LastEditors: wenrongz 2920356983@qq.com
 * @LastEditTime: 2022-09-16 17:47:21
 * @FilePath: \ftthree\test\rain.js
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
 *
 *
 */
import * as THREE from 'three';
import { Viewer } from '../src/Viewer';
import { GlbLayer } from '../src/LoadService';
import { BuildRisingEffect } from '../src/Entity/Other';

const container = document.querySelector('#app');
const viewer = new Viewer(container, {
  center: [145.17910991023237, -14.5785643898229],
  height: 300,
  composer: {
    enabled: true, // 是否开启后处理
    outlineEnabled: false, // 是否开启外轮廓高亮
    bloomRadius: 0.1, // 泛光半径
    bloomStrength: 1, // 泛光强度
    dofEnabled: false, // 景深
    unrealBloomEnabled: true, // 是否开启泛光
    saoEnabled: false,
    fxaaEnabled: false, // 是否开启抗锯齿
    ssaoEnabled: false, // 环境光遮蔽
    ssrDistance: 0,
    ssrThickness: 0,
    ssrEnabled: false, // 是否开启环境反射
    gammaEnabled: false,
    smaaEnabled: true
  }
});

window.viewer = viewer;
// viewer.ambientLight.intensity = 0.4;

const glbLayer = new GlbLayer();
glbLayer.addGltfModel('http://10.0.3.10/ftthree/model/JZ-3.glb', 'zhongzhuanzhan', null, model => {
  const outBoxMaterial = [];
  viewer.scene.add(model);
  model.children.forEach(child => {
    if (child instanceof THREE.Mesh && child.name.includes('JZ-4')) {
      // eslint-disable-next-line no-param-reassign
      child.visible = false;
      //  bloom(viewer.scene, child.name);
      outBoxMaterial.push(child);
    }
  });
  // console.log(outBoxMaterial);

  const buildEffect = new BuildRisingEffect(viewer, {
    name: 'buildRisingEffect',
    outBoxMaterial
  });

  console.log(buildEffect);
});
const list = ['http://10.0.3.10/ftthree/model/JZ-1.glb', 'http://10.0.3.10/ftthree/model/JZ-2.glb'];
list.forEach(url => {
  glbLayer.addGltfModel(url, 'zhongzhuanzhan', null, model => {
    viewer.scene.add(model);
  });
});
