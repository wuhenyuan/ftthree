/*
 * @Author: wenrongz 2920356983@qq.com
 * @Date: 2022-07-27 16:10:34
 * @LastEditors: wenrongz 2920356983@qq.com
 * @LastEditTime: 2023-01-09 15:29:50
 * @FilePath: \ftthree\test\rain.js
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
 *
 *
 */

import { Viewer } from '../src/Viewer';
import { GlbLayer } from '../src/LoadService';
import { BuildRisingEffect } from '../src/Entity/Other';
import Collision from '../src/Control/collision';
import FirstPersonCameraControl from '../src/Control/firstPersonCameraControl';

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

const grounds = [];

const glbLayer = new GlbLayer(viewer.renderer);
glbLayer.addGltfModel('http://10.0.3.10/ftthree/model/JZ-3.glb', 'zhongzhuanzhan', null, model => {
  const outBoxMaterial = [];
  viewer.scene.add(model);
  model.children.forEach(child => {
    if (child.isMesh && child.name.includes('JZ-4')) {
      // eslint-disable-next-line no-param-reassign
      child.visible = false;
      //  bloom(viewer.scene, child.name);
      outBoxMaterial.push(child);
    }
    grounds.push(child);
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

// 第一人称控制器测试

const parameter = {
  ground: grounds, // 碰撞检测物
  distance: 4, // 前后左右检测的距离
  height: 8, // 碰撞点高度（前后左右的监测点），需小于人的高度，过高很容易跨越障碍
  stature: 7, // 人的高度
  gravity: 0.2, // 重力
  enabled: false // 默认碰撞检测关闭
};

const collision = new Collision(viewer, parameter); // 初始化碰撞检测

// 绑定虚拟化身控制系统
const options = {
  url: 'http://10.0.3.10/ftthree/model/walk/man.gltf', // 虚拟人物模型
  act: [3, 1, 0, 2], // 动画序列下标，顺序分别为[站立、行走、跑步、跳跃]
  rotation: Math.PI, // 人物旋转弧度
  distance: 25, // 视线距离虚拟人物的距离
  speed: 15, // 人物移动速度
  running: 50, // 人物跑步阈值，行走速度达到这个值就调用跑步动画
  collision, // 碰撞检测器
  stature: 6.2, // 人物高度矫正，基本与collision中的stature相同
  light: [-10, 10, 10], // 添加光线跟踪，人物在地面产生阴影，光源相对人物的坐标方向
  lightIntensity: 5, // 跟踪光线的强度，为0则关闭
  position: [60, 0, 0], // 起始位置
  modelScale: 0.3 // 人物模型位置
};
const firstCameraControl = new FirstPersonCameraControl(viewer, options);
console.log(firstCameraControl);
