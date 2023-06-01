/*
 * @Description:
 * @Autor: xjh
 * @Date: 2022-06-17 10:30:47
 * @LastEditors: wenrongz 2920356983@qq.com
 * @LastEditTime: 2023-06-01 20:47:14
 */
import { Viewer } from '../src/Viewer';
import { EffectGround } from '../src/Entity/Plane';

const container = document.querySelector('#app');
const viewer = new Viewer(container, {
  config: {
    staticSourceUrl: `http://10.0.3.10/ftthree/model/`,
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
          polarRotateSpeed: 1, // 极性旋转速度
          azimuthRotateSpeed: 1, // 水平角旋转速度
          dampingFactor: 0.5, // 阻尼因子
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
              intensity: 1,
              color: 0xffffff,
              visible: true
            },
            {
              name: 'sunLight1',
              type: 'sunLight',
              isCastShadow: false,
              isHelper: false,
              color: 0xffffff,
              intensity: 20,
              high: 100,
              angle: 180,
              bias: 75,
              definition: 2048,
              scope: 50
            }
          ],
          skyBox: {
            type: 'skyBox',
            skyType: 'sphere',
            texture: 'http://10.0.3.10/ftthree/skybox/4.jpg',
            color: '',
            position: [0, 0, 0],
            rotation: [0, 0, 0],
            radius: 6000
          },
          fog: {
            isOpen: false,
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
            key: 'cbd0',
            url: `cbd0.glb`,
            depthTestState: true,
            depthWrite: true,
            isBloom: false,
            castShadow: false,
            receiveShadow: false,
            transparent: true,
            position: [0, 0, 0],
            opacity: 1.0,
            scale: [0.5, 0.5, 0.5],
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

viewer.camera.near = 0.01;
viewer.camera.far = 50000;

// viewer.scene.fog = true;

// // 场景灯光
// const hemiLight = new HemisphereLight(0xffffff, 0xffffff);
// viewer.scene.add(hemiLight);

// const lightBlue = [
//   {
//     code: 'g1648710934744',
//     name: '特效地面1620697703762',
//     url: 'http://10.0.3.10/ftthree/ground/lightBlue/icon_20210625174703331_294105.png',
//     color: 'rgba(50,138,207,1)',
//     opacity: 1,
//     maskUrl: 'http://10.0.3.10/ftthree/ground/lightBlue/systemIcons/光1.png',
//     flowColor: 'rgba(121,255,217,1)',
//     glowFactor: 8.7,
//     animationSpeed: 1,
//     groundClearance: -1,
//     repeatFactorX: 10,
//     repeatFactorY: 10
//   },
//   {
//     code: 'g1648710934744',
//     name: '特效地面1624614663498',
//     url: 'http://10.0.3.10/ftthree/ground/lightBlue/icon_20210625175116741_958937.png',
//     color: 'rgba(43,76,145,1)',
//     opacity: 0,
//     maskUrl: 'http://10.0.3.10/ftthree/ground/lightBlue/systemIcons/光1.png',
//     flowColor: 'rgba(134,255,236,1)',
//     glowFactor: 7.9,
//     animationSpeed: 0.5,
//     groundClearance: -1,
//     repeatFactorX: 20,
//     repeatFactorY: 20
//   },
//   {
//     code: 'g1648710934744',
//     name: '特效地面1624614711238',
//     url: 'http://10.0.3.10/ftthree/ground/lightBlue/icon_20210418125256801_956034.png',
//     color: 'rgba(139,255,255,1)',
//     opacity: 0.54,
//     maskUrl: 'http://10.0.3.10/ftthree/ground/lightBlue/systemIcons/光1.png',
//     flowColor: 'rgba(110,255,255,1)',
//     glowFactor: 7.6,
//     animationSpeed: 1,
//     groundClearance: -1,
//     repeatFactorX: 3,
//     repeatFactorY: 3
//   },
//   {
//     code: 'g1648782522384',
//     name: '特效地面1648782522384',
//     url: 'http://10.0.3.10/ftthree/ground/lightBlue/systemIcons/地板面02.png',
//     color: '#ffffff',
//     opacity: 0.04,
//     repeatFactor: 30,
//     repeatFactorX: 20,
//     repeatFactorY: 20,
//     maskUrl: 'http://10.0.3.10/ftthree/ground/lightBlue/systemIcons/光1.png',
//     flowColor: '#ffffff',
//     glowFactor: 0,
//     animationSpeed: 1,
//     groundClearance: -1
//   }
// ];

// const blackGold = [
//   {
//     code: 'g1648710934744',
//     name: '特效地面1620697703762',
//     url: 'http://10.0.3.10/ftthree/ground/blackGold/icon_20210625174703331_294105.png',
//     color: 'rgba(50,138,207,1)',
//     opacity: 1,
//     maskUrl: 'http://10.0.3.10/ftthree/ground/blackGold/systemIcons/光1.png',
//     flowColor: 'rgba(121,255,217,1)',
//     glowFactor: 8.7,
//     animationSpeed: 1,
//     groundClearance: -1,
//     repeatFactorX: 10,
//     repeatFactorY: 10
//   },
//   {
//     code: 'g1648710934744',
//     name: '特效地面1624614479485',
//     url: 'http://10.0.3.10/ftthree/ground/blackGold/icon_20210625174822322_937383.png',
//     color: 'rgba(50,138,207,1)',
//     opacity: 0,
//     maskUrl: 'http://10.0.3.10/ftthree/ground/blackGold/systemIcons/光1.png',
//     flowColor: 'rgba(133,255,255,1)',
//     glowFactor: 3.9,
//     animationSpeed: 0.5,
//     groundClearance: 0,
//     repeatFactorX: 10,
//     repeatFactorY: 10
//   },
//   {
//     code: 'g1648710934744',
//     name: '特效地面1624614663498',
//     url: 'http://10.0.3.10/ftthree/ground/blackGold/icon_20210625175116741_958937.png',
//     color: 'rgba(43,76,145,1)',
//     opacity: 0,
//     maskUrl: 'http://10.0.3.10/ftthree/ground/blackGold/systemIcons/光1.png',
//     flowColor: 'rgba(134,255,236,1)',
//     glowFactor: 7.9,
//     animationSpeed: 0.5,
//     groundClearance: -1,
//     repeatFactorX: 20,
//     repeatFactorY: 20
//   },
//   {
//     code: 'g1648710934744',
//     name: '特效地面1624614711238',
//     url: 'http://10.0.3.10/ftthree/ground/blackGold/icon_20210625175205515_73731.png',
//     color: 'rgba(51,120,183,1)',
//     opacity: 1,
//     maskUrl: 'http://10.0.3.10/ftthree/ground/blackGold/systemIcons/光1.png',
//     flowColor: '#ffffff',
//     glowFactor: 0,
//     animationSpeed: 1,
//     groundClearance: -1,
//     repeatFactorX: 20,
//     repeatFactorY: 20
//   },
//   {
//     code: 'g1648710934744',
//     name: '特效地面1642833955417',
//     url: 'http://10.0.3.10/ftthree/ground/blackGold/icon_20210407163008223_378401.png',
//     color: 'rgba(24,24,24,1)',
//     opacity: 0.97,
//     repeatFactorX: 10,
//     repeatFactorY: 10,
//     maskUrl: 'http://10.0.3.10/ftthree/ground/blackGold/systemIcons/光1.png',
//     flowColor: '#ffffff',
//     glowFactor: 0,
//     animationSpeed: 1,
//     groundClearance: -3
//   },
//   {
//     code: 'g1648710934744',
//     name: '特效地面1642834096513',
//     url: 'http://10.0.3.10/ftthree/ground/blackGold/systemIcons/地板面02.png',
//     color: 'rgba(8,13,22,1)',
//     opacity: 0.6,
//     repeatFactorX: 10,
//     repeatFactorY: 10,
//     maskUrl: 'http://10.0.3.10/ftthree/ground/blackGold/systemIcons/光1.png',
//     flowColor: '#ffffff',
//     glowFactor: 0,
//     animationSpeed: 1,
//     groundClearance: -3
//   }
// ];

const blue = [
  {
    code: 'g1648710052168',
    name: '小框框',
    url: 'http://10.0.3.10/ftthree/ground/blue/icon_20220311102510983_318887.png',
    color: 'rgba(54,215,255,1)',
    opacity: 0.26,
    maskUrl: 'http://10.0.3.10/ftthree/ground/blue/systemIcons/光1.png',
    flowColor: 'rgba(18,208,255,1)',
    glowFactor: 6.4,
    animationSpeed: 0.5,
    groundClearance: -1,
    repeatFactorX: 5,
    repeatFactorY: 5
  },
  {
    code: 'g1648710052168',
    name: '格子',
    url: 'http://10.0.3.10/ftthree/ground/blue/icon_20211208112842284_782756.png',
    color: '#ffffff',
    opacity: 0.2,
    maskUrl: 'http://10.0.3.10/ftthree/ground/blue/systemIcons/光1.png',
    flowColor: 'rgba(196,149,255,1)',
    glowFactor: 5.2,
    animationSpeed: 0.5,
    groundClearance: 1,
    repeatFactorX: 10,
    repeatFactorY: 10
  },
  {
    code: 'g1648710052168',
    name: '条纹',
    url: 'http://10.0.3.10/ftthree/ground/blue/icon_20211208113649396_976985.png',
    color: '#ffffff',
    opacity: 0.5,
    maskUrl: 'http://10.0.3.10/ftthree/ground/blue/systemIcons/光1.png',
    flowColor: 'rgba(117,255,249,1)',
    glowFactor: 0,
    animationSpeed: 1,
    groundClearance: 1,
    repeatFactorX: 5,
    repeatFactorY: 5
  },
  {
    code: 'g1648710052168',
    name: '格子2',
    url: 'http://10.0.3.10/ftthree/ground/blue/icon_20211208112842284_782756.png',
    color: 'rgba(66,113,211,1)',
    opacity: 0.2,
    maskUrl: 'http://10.0.3.10/ftthree/ground/blue/systemIcons/光1.png',
    flowColor: '#ffffff',
    glowFactor: 0,
    animationSpeed: 0.6,
    groundClearance: -2,
    repeatFactorX: 10,
    repeatFactorY: 10
  },
  {
    code: 'g1648710052168',
    name: '小点点',
    url: 'http://10.0.3.10/ftthree/ground/blue/icon_20220311102341689_994426.png',
    color: '#ffffff',
    opacity: 0,
    maskUrl: 'http://10.0.3.10/ftthree/ground/blue/systemIcons/光1.png',
    flowColor: 'rgba(208,253,255,1)',
    glowFactor: 10,
    animationSpeed: 0.5,
    groundClearance: -2,
    repeatFactorX: 5,
    repeatFactorY: 5
  }
];
// const honeyCumb = [
//   {
//     code: 'g1648710052168',
//     name: '小框框',
//     url: 'http://10.0.3.10/ftthree/ground/blue/icon_20220311102510983_318887.png',
//     color: 'rgba(54,215,255,1)',
//     opacity: 0.26,
//     maskUrl: 'http://10.0.3.10/ftthree/ground/blue/systemIcons/光1.png',
//     flowColor: 'rgba(18,208,255,1)',
//     glowFactor: 6.4,
//     animationSpeed: 0.5,
//     groundClearance: -1,
//     repeatFactorX: 5,
//     repeatFactorY: 5
//   },
//   {
//     code: 'g1648710052168',
//     name: '格子',
//     url: 'http://10.0.3.10/ftthree/ground/honeycomb/111.png',
//     color: '#ffffff',
//     opacity: 0.2,
//     maskUrl: 'http://10.0.3.10/ftthree/ground/blue/systemIcons/光1.png',
//     flowColor: '#8effff',
//     glowFactor: 5.2,
//     animationSpeed: 0.5,
//     groundClearance: 1,
//     repeatFactorX: 10,
//     repeatFactorY: 10
//   },
//   {
//     code: 'g1648710052168',
//     name: '条纹',
//     url: 'http://10.0.3.10/ftthree/ground/blue/icon_20211208113649396_976985.png',
//     color: '#ffffff',
//     opacity: 0.5,
//     maskUrl: 'http://10.0.3.10/ftthree/ground/blue/systemIcons/光1.png',
//     flowColor: 'rgba(117,255,249,1)',
//     glowFactor: 0,
//     animationSpeed: 1,
//     groundClearance: 1,
//     repeatFactorX: 5,
//     repeatFactorY: 5
//   },
//   {
//     code: 'g1648710052168',
//     name: '格子2',
//     url: 'http://10.0.3.10/ftthree/ground/blue/icon_20211208112842284_782756.png',
//     color: 'rgba(66,113,211,1)',
//     opacity: 0.2,
//     maskUrl: 'http://10.0.3.10/ftthree/ground/blue/systemIcons/光1.png',
//     flowColor: '#ffffff',
//     glowFactor: 0,
//     animationSpeed: 0.6,
//     groundClearance: -2,
//     repeatFactorX: 10,
//     repeatFactorY: 10
//   },
//   {
//     code: 'g1648710052168',
//     name: '小点点',
//     url: 'http://10.0.3.10/ftthree/ground/blue/icon_20220311102341689_994426.png',
//     color: '#ffffff',
//     opacity: 0,
//     maskUrl: 'http://10.0.3.10/ftthree/ground/blue/systemIcons/光1.png',
//     flowColor: 'rgba(208,253,255,1)',
//     glowFactor: 10,
//     animationSpeed: 0.5,
//     groundClearance: -2,
//     repeatFactorX: 5,
//     repeatFactorY: 5
//   }
// ];

const ground = new EffectGround({
  name: 'effectGround',
  radius: 500,
  speed: 0.05,
  baseImageOpts: blue
});
viewer.addEntityLayer([ground], 'effect1');

// const gui = new dat.GUI();
// const params = {
//   type: 'blue'
// };
// const paramsKey = {
//   'blackGold': blackGold,
//   'lightBlue': lightBlue,
//   'blue': blue,
//   '蜂窝扫光': honeyCumb
// };
// gui.add(params, 'type', ['blackGold', 'lightBlue', 'blue', '蜂窝扫光']).onChange(value => {
//   viewer.removeEntityLayer('effect1');
//   const ground = new ftthree.EffectGround({
//     name: 'effectGround',
//     radius: 500,
//     speed: 0.05,
//     baseImageOpts: paramsKey[value]
//   });
//   viewer.addEntityLayer([ground], 'effect1');
// });
