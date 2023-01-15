/*
 * @Author: wenrongz 2920356983@qq.com
 * @Date: 2022-07-27 16:10:34
 * @LastEditors: wenrongz 2920356983@qq.com
 * @LastEditTime: 2023-01-13 00:32:08
 * @FilePath: \ftthree\test\rain.js
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
 *
 *
 */

import { Viewer } from '../src/Viewer';
import Collision from '../src/Control/collision';
import FirstPersonCameraControl from '../src/Control/firstPersonCameraControl';

const container = document.querySelector('#app');
const viewer = new Viewer(container, {
  config: {
    staticSourceUrl: `http://10.0.3.10/ftthree/model`,
    themeConfig: [
      {
        // 相机配置
        cameraConfig: {
          from: {
            position: [288.69858433978555, 24.166233812739655, -28.33793483034146],
            target: [10.328215295740744, 0, 4.042643814842877]
          },
          to: {
            position: [288.69858433978555, 24.166233812739655, -28.33793483034146],
            target: [10.328215295740744, 0, 4.042643814842877]
          },
          dollySpeed: 0.05,
          truckSpeed: 1,
          polarRotateSpeed: 1, // 极性旋转速度w
          azimuthRotateSpeed: 1, // 水平角旋转速度
          dampingFactor: 0.1, // 阻尼因子
          draggingDampingFactor: 0.25, // 拖拽阻尼因子
          fov: 45, // 视场角
          viewDistanceMin: 1, // 最小可视距离 near
          viewDistanceMax: 50000, // 最大可视距离 far
          distanceMin: 1, // 裁剪面最小距离 mindistance
          distanceMax: 3000, // 裁剪面最大距离  maxdistance
          inclinationAngleMin: -90, // 最小俯仰角
          inclinationAngleMax: 90, // 最大俯仰角
          flyTime: 1
        },
        environment: {
          renderer: {
            exposure: 1,
            shadowEnabled: true // 是否开启阴影
          },
          lights: [
            {
              type: 'ambientLight',
              intensity: 0.2,
              color: 0xffffff,
              visible: true
            },
            {
              name: 'sunLight1',
              type: 'sunLight',
              isCastShadow: false,
              isHelper: false,
              color: 0xffffff,
              intensity: 1,
              high: 30,
              angle: 180,
              bias: 75,
              definition: 2048,
              scope: 50
            },
            {
              name: 'lensFlare',
              type: 'lensFlare',
              isLensflare: false,
              lensDistance: 1
            }
          ],
          skyBox: {
            type: 'skyBox',
            skyType: 'sphere',
            texture: 'http://10.0.3.10/ftthree/skybox/23.jpg',
            color: '',
            position: [0, 0, 0],
            rotation: [0, 0, 0],
            radius: 6000
          },
          fog: {
            isOpen: true,
            color: '#4a90e2',
            near: 10,
            far: 10000
          },
          postProcessing: {
            enabled: false, // 是否开启后处理

            ssrEnabled: false, // 是否开启环境反射
            ssrDistance: 0, // 最大距离
            ssrThickness: 0, // 环境反射厚度

            ssaoEnabled: false, //  全局投影
            ssaoRadius: 12.32, // 全局投影半径
            ssaoMinDistance: 0.001, // 全局投影最小距离
            ssaoMaxDistance: 0.3, // 全局投影最大距离

            dofEnabled: false, // 开启景深模糊
            dofFocus: 50.0, // 景深焦距
            dofAperture: 0.025, // 景深孔径
            dofMaxblur: 0.01, // 景深最大模糊程度我

            unrealBloomEnabled: true, // 是否开启泛光
            bloomStrength: 0.3, // 泛光强度
            bloomRadius: 0.01, // 泛光半径
            bloomThreshold: 0.3, // 泛光线性衰减

            lutEnabled: false, // lut滤镜是否开启
            lutIntensity: 1, // lut强度
            lutType: 'Lenox 340', // lut滤镜类型
            lutUrl: '../assets/lut',

            outlineEnabled: false, // 是否开启外轮廓高亮
            gammaEnabled: false // 是否开启颜色校正
          }
        },
        models: [
          {
            key: 'peilou',
            url: `factory.gltf`,
            depthTestState: true,
            depthWrite: true,
            isBloom: false,
            castShadow: false,
            receiveShadow: false,
            transparent: true,
            position: [0, 0, 0],
            opacity: 1.0,
            scale: [0.01, 0.01, 0.01],
            rotate: [0, 0, 0],
            envmapUrl: [],
            envMapIntensity: 1,
            bloomList: [],
            renderOrder: 0,
            meshs: []
          }
        ],
        effects: []
      }
    ],
    reloadModel: true
  }
});

window.viewer = viewer;
// viewer.ambientLight.intensity = 0.4;

const grounds = [];
const childs = ['ck011', 'ck012', 'ck037', 'ck082', 'ck255', 'ck002']; // 地面、墙

// 模型再次设置

setTimeout(() => {
  viewer.scene.traverse(child => {
    if (child.isMesh) {
      for (let i = 0; i < childs.length; i++) {
        if (child.name === childs[i]) {
          grounds.push(child); // 归集需要碰撞检测的模型
        }
      }
    }
  });
}, 5000);

// 第一人称控制器测试

const parameter = {
  ground: grounds, // 碰撞检测物
  distance: 4, // 前后左右检测的距离
  height: 1, // 碰撞点高度（前后左右的监测点），需小于人的高度，过高很容易跨越障碍
  stature: 7, // 人的高度
  gravity: 0.2, // 重力
  enabled: false // 默认碰撞检测关闭
};

const collision = new Collision(viewer, parameter); // 初始化碰撞检测

// 绑定虚拟化身控制系统
const options = {
  url: 'http://10.0.3.10/ftthree/model/walk/man.gltf', // 虚拟人物模型
  act: [3, 1, 0, 2], // 动画序列下标，顺序分别为[站立、行走、跑步、跳跃]
  rotation: -Math.PI / 2, // 人物旋转弧度
  distance: 20, // 视线距离虚拟人物的距离
  speed: 15, // 人物移动速度
  running: 50, // 人物跑步阈值，行走速度达到这个值就调用跑步动画
  collision, // 碰撞检测器
  stature: 6.2, // 人物高度矫正，基本与collision中的stature相同
  light: [-10, 20, 10], // 添加光线跟踪，人物在地面产生阴影，光源相对人物的坐标方向
  lightIntensity: 5, // 跟踪光线的强度，为0则关闭
  position: [0, 6, 0], // 起始位置
  modelScale: 1 // 人物模型位置
};
const firstCameraControl = new FirstPersonCameraControl(viewer, options);
console.log(firstCameraControl);
