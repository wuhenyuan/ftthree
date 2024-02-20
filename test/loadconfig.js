// // import { Raycaster, Vector2 } from 'three';
// import { Viewer } from '../src111/Viewer';
// // import lightsky from './assets/img/8.jpg';
// import DayNightConvert from '../src111/WeatherChange/dayNightConvert';

// const sceneConfig = {
//   staticSourceUrl: `http://157.148.7.65/public/smart_factory`,
//   themeConfig: [
//     {
//       // 相机配置
//       cameraConfig: {
//         from: {
//           position: [65.75020330760023, 31.47008294566596, -83.98766554550949],
//           target: [37.55592502592154, -0.3296450394260547, 23.46802359971628]
//         },
//         to: {
//           position: [65.75020330760023, 31.47008294566596, -83.98766554550949],
//           target: [37.55592502592154, -0.3296450394260547, 23.46802359971628]
//         },
//         dollySpeed: 0.2, // 滚轮速度
//         truckSpeed: 0.3, // 拖动速度
//         polarRotateSpeed: 0.1, // 极转速度
//         azimuthRotateSpeed: 0.1, // 方位角旋转速度
//         dampingFactor: 0.8, // 阻尼因子
//         draggingDampingFactor: 0.25, // 拖拽阻尼因子
//         fov: 45, // 视场角
//         viewDistanceMin: 1, // 最小可视距离
//         viewDistanceMax: 100000, // 最大可视距离
//         distanceMin: 15, // 裁剪面最小距离
//         distanceMax: 200, // 裁剪面最大距离
//         inclinationAngleMin: -90, // 最小俯仰角
//         inclinationAngleMax: -5, // 最大俯仰角
//         flyTime: 2
//       },
//       // 场景基础环境（渲染器，灯光，天空盒，雾化，后处理配置）
//       environment: {
//         renderer: {
//           exposure: 0.6,
//           shadowEnabled: true, // 是否开启阴影
//           type: 'other',
//           envType: 'none',
//           envUrl: '',

//           pixelRatio: 1
//         },
//         // 灯光
//         lights: [
//           {
//             type: 'ambientLight',
//             intensity: 0.2,
//             color: 0xffffff,
//             visible: true
//           },
//           {
//             name: 'spotLight1',
//             type: 'spotLight',
//             color: 0xffc88a,
//             intensity: 2,
//             position: [800, 1000, -400],
//             target: [35, 0, 30],
//             angle: 1.571,
//             decay: 1,
//             isCastShadow: true,
//             distance: 3000,
//             isHelper: false,
//             normalBias: 0.05,
//             bias: -0.0000001
//           },
//           {
//             name: 'spotLight2',
//             type: 'spotLight',
//             color: 0xffffff,
//             intensity: 3,
//             position: [400, 500, -200],
//             target: [35, 0, 30],
//             angle: 1,
//             decay: 1,
//             isCastShadow: true,
//             distance: 3000,
//             isHelper: false,
//             normalBias: 0.05,
//             bias: -0.0000001
//           },
//           {
//             name: 'spotLight3',
//             type: 'spotLight',
//             color: 0xfde8ba,
//             intensity: 0.5,
//             position: [600, 1000, 800],
//             target: [35, 0, 30],
//             angle: 1.571,
//             decay: 1,
//             isCastShadow: false,
//             distance: 3000,
//             isHelper: false,
//             normalBias: 0.05,
//             bias: -0.0000001
//           }
//         ],
//         // 天空盒子
//         // skyBox: {
//         //   type: 'skyBox',
//         //   skyType: 'sphere',
//         //   texture: skybox2,
//         //   color: '',
//         //   position: [0, 0, 0],
//         //   rotation: [0, -Math.PI / 3, 0],
//         //   radius: 8000
//         // },
//         skyBox: {},
//         // 雾化
//         fog: {
//           isOpen: false,
//           color: '#0b1550',
//           near: 1,
//           far: 10000
//         },
//         // 后处理（泛光，抗锯齿，gamma校正等）
//         postProcessing: {
//           enabled: false, // 是否开启后处理
//           smaaEnabled: true,
//           ssrEnabled: false, // 是否开启环境反射
//           ssrDistance: 0, // 最大距离
//           ssrThickness: 0, // 环境反射厚度

//           ssaoEnabled: false, //  全局投影
//           ssaoRadius: 12.32, // 全局投影半径
//           ssaoMinDistance: 0.001, // 全局投影最小距离
//           ssaoMaxDistance: 0.3, // 全局投影最大距离

//           dofEnabled: false, // 开启景深模糊
//           dofFocus: 50.0, // 景深焦距
//           dofAperture: 0.025, // 景深孔径
//           dofMaxblur: 0.01, // 景深最大模糊程度

//           unrealBloomEnabled: true, // 是否开启泛光
//           bloomRadius: 1, // 泛光半径
//           bloomStrength: 0.5, // 泛光强度
//           bloomThreshold: 0.01,

//           lutEnabled: false, // lut滤镜是否开启
//           lutIntensity: 1, // lut强度
//           lutType: 'Lenox 340', // lut滤镜类型
//           lutUrl: '../assets/lut',

//           outlineEnabled: false, // 是否开启外轮廓高亮
//           gammaEnabled: false // 是否开启颜色校正
//         }
//       },
//       // 该主题需要加载的模型
//       models: [
//         {
//           key: 'pm',
//           url: `/glb/pm.glb`,
//           depthTestState: true,
//           depthWrite: true,
//           isBloom: false,
//           bloomList: [], // 泛光模型列表
//           castShadow: false,
//           receiveShadow: false,
//           transparent: true,
//           position: [0, 0.1, 0],
//           opacity: 1.0,
//           scale: [0, 1, 0],
//           rotate: [0, 0, 0],
//           envmapUrl: [],
//           envMapIntensity: 1,
//           renderOrder: 0,
//           isChange: false, // 如果设置为false，则不进行材质修改的遍历
//           visible: false, // 如果设置为false，则不进行材质修改的遍历
//           animation: {
//             // isOpen: true
//           }
//         },
//         {
//           key: 'shinei',
//           url: `/glb/CJ.glb`,
//           depthTestState: true,
//           depthWrite: true,
//           isBloom: false,
//           bloomList: [], // 泛光模型列表
//           castShadow: true,
//           receiveShadow: true,
//           transparent: false,
//           position: [0, 0.06, 0],
//           opacity: 1.0,
//           scale: [1, 1, 1],
//           rotate: [0, 0, 0],
//           envmapUrl: [],
//           envMapIntensity: 1,
//           renderOrder: 0,
//           isChange: false,
//           visible: false, // 如果设置为false，则不进行材质修改的遍历
//           animation: {
//             // isOpen: true
//           }
//         },
//         {
//           key: 'changqu',
//           url: `/glb/A5.glb`,
//           depthTestState: true,
//           depthWrite: true,
//           isBloom: false,
//           bloomList: [], // 泛光模型列表
//           castShadow: true,
//           receiveShadow: true,
//           transparent: false,
//           position: [0, 0, 0],
//           opacity: 1.0,
//           scale: [1, 1, 1],
//           rotate: [0, 0, 0],
//           envmapUrl: [],
//           envMapIntensity: 1,
//           renderOrder: 0,
//           isChange: true,
//           visible: true, // 如果设置为false，则不进行材质修改的遍历
//           animation: {
//             // isOpen: true
//           }
//         },
//         {
//           key: 'pengzhuang',
//           url: `/glb/pengzhuang.glb`,
//           depthTestState: true,
//           depthWrite: true,
//           isBloom: false,
//           bloomList: [], // 泛光模型列表
//           castShadow: false,
//           receiveShadow: false,
//           transparent: true,
//           position: [0, 0.1, 0],
//           opacity: 1.0,
//           scale: [1, 1, 1],
//           rotate: [0, 0, 0],
//           envmapUrl: [],
//           envMapIntensity: 1,
//           renderOrder: 0,
//           isChange: false, // 如果设置为false，则不进行材质修改的遍历
//           animation: {
//             // isOpen: true
//           },
//           visible: true
//         },
//         {
//           key: 'shu',
//           url: `/glb/shu.glb`,
//           depthTestState: true,
//           depthWrite: true,
//           isBloom: false,
//           bloomList: [], // 泛光模型列表
//           castShadow: true,
//           receiveShadow: true,
//           transparent: true,
//           position: [0, 0, 0],
//           opacity: 1.0,
//           scale: [1, 1, 1],
//           rotate: [0, 0, 0],
//           envmapUrl: [],
//           envMapIntensity: 1,
//           renderOrder: 1,
//           isChange: false, // 如果设置为false，则不进行材质修改的遍历
//           animation: {
//             isOpen: false
//           },
//           visible: true
//         },
//         {
//           key: 'peiloushu',
//           url: `/glb/shizishu.glb`,
//           depthTestState: true,
//           depthWrite: true,
//           isBloom: false,
//           bloomList: [], // 泛光模型列表
//           castShadow: true,
//           receiveShadow: true,
//           transparent: true,
//           position: [0, 0, 0],
//           opacity: 1.0,
//           scale: [1, 1, 1],
//           rotate: [0, 0, 0],
//           envmapUrl: [],
//           envMapIntensity: 1,
//           renderOrder: 1,
//           isChange: false, // 如果设置为false，则不进行材质修改的遍历
//           animation: {
//             isOpen: false
//           },
//           visible: true
//         },
//         {
//           key: 'sbbox',
//           url: `/glb/XZXG.glb`,
//           depthTestState: true,
//           depthWrite: false,
//           isBloom: false,
//           bloomList: [], // 泛光模型列表
//           castShadow: false,
//           receiveShadow: false,
//           transparent: true,
//           position: [0, 0.1, 0],
//           opacity: 1.0,
//           scale: [1, 1, 1],
//           rotate: [0, 0, 0],
//           envmapUrl: [],
//           envMapIntensity: 1,
//           renderOrder: 2,
//           uvMap: [
//             {
//               name: `SM01_BOX1`,
//               offset: {
//                 x: 0,
//                 y: -0.002
//               }
//             },
//             {
//               name: `SM02_BOX1`,
//               offset: {
//                 x: 0,
//                 y: -0.002
//               }
//             },
//             {
//               name: `SM03_BOX1`,
//               offset: {
//                 x: 0,
//                 y: -0.002
//               }
//             },
//             {
//               name: `SM04_BOX1`,
//               offset: {
//                 x: 0,
//                 y: -0.002
//               }
//             },
//             {
//               name: `SM05_BOX1`,
//               offset: {
//                 x: 0,
//                 y: -0.002
//               }
//             }
//           ],
//           isChange: false, // 如果设置为false，则不进行材质修改的遍历
//           animation: {
//             isOpen: true
//           },
//           visible: true
//         },
//         {
//           key: 'bird',
//           url: `/glb/fndh.glb`,
//           depthTestState: true,
//           depthWrite: true,
//           isBloom: false,
//           bloomList: [], // 泛光模型列表
//           castShadow: false,
//           receiveShadow: false,
//           transparent: true,
//           position: [0, 80, 1100],
//           opacity: 1.0,
//           scale: [0.5, 0.5, 0.5],
//           rotate: [0, Math.PI / 2, 0],
//           envmapUrl: [],
//           envMapIntensity: 1,
//           renderOrder: 0,
//           isChange: true, // 如果设置为false，则不进行材质修改的遍历
//           animation: {
//             isOpen: true,
//             startTime: 0
//           },
//           visible: true
//         }
//       ],
//       // 精灵图，镜面等，持续扩展中
//       effects: []
//     }
//   ],
//   reloadModel: true
// };
// let viewer = null;
// const callbackFn = () => {
//   // return model;
//   console.log('模型加载完成');
// };
// const indexedDBFn = () => {
//   viewer.sceneConfig.addModelByConfig(sceneConfig.themeConfig[0].models, 'aa');
// };
// const container = document.querySelector('#app');
// viewer = new Viewer(container, {
//   config: sceneConfig,
//   attribution: true,
//   modelCallback: callbackFn,
//   indexdDBCallback: indexedDBFn
// });
// window.viewer = viewer;

// const basisPath = 'http://157.148.7.65/public/smart_factory';
// const effectJson = {
//   basisPath,
//   data: [
//     {
//       CHS_NAME: '厂区',
//       name: 'changqu',
//       switchTimeMode: true,
//       modelPath: `${basisPath}/glb/A5.glb`,
//       dayTexturesPath: ``,
//       nightTexturesPath: ``,
//       isFlip: false,
//       isTraverse: true, // 是否遍历子节点的mesh
//       childList: [
//         {
//           childName: 'Alou',
//           dayTexturesPath: `${basisPath}/texture/day/Alou_bai.jpg`,
//           nightTexturesPath: `${basisPath}/texture/night/Alou_hei.jpg`,
//           isFlip: false
//         },
//         {
//           childName: 'Blou',
//           dayTexturesPath: `${basisPath}/texture/day/Blou_bai.jpg`,
//           nightTexturesPath: `${basisPath}/texture/night/Blou_hei.jpg`,
//           isFlip: false
//         },
//         {
//           childName: 'boli',
//           dayTexturesPath: `${basisPath}/texture/day/boli_bai.jpg`,
//           nightTexturesPath: `${basisPath}/texture/night/boli_hei.jpg`,
//           isFlip: false
//         },
//         {
//           childName: 'caodi',
//           dayTexturesPath: `${basisPath}/texture/day/caodi_bai.jpg`,
//           nightTexturesPath: `${basisPath}/texture/night/caodi_hei.jpg`,
//           isFlip: false
//         },
//         {
//           childName: 'Clou',
//           dayTexturesPath: `${basisPath}/texture/day/Clou_Base_Color.jpg`,
//           nightTexturesPath: `${basisPath}/texture/night/Clou_hei.jpg`,
//           isFlip: false
//         },
//         {
//           childName: 'damen',
//           dayTexturesPath: `${basisPath}/texture/day/damen_bai.jpg`,
//           nightTexturesPath: `${basisPath}/texture/night/damen_hei.jpg`,
//           isFlip: false
//         },
//         {
//           childName: 'dengdai_01',
//           dayTexturesPath: `${basisPath}/texture/day/dengdai_01_bai.jpg`,
//           nightTexturesPath: `${basisPath}/texture/night/dengdai_01_hei.jpg`,
//           isFlip: false
//         },
//         {
//           childName: 'dengdai_02',
//           dayTexturesPath: `${basisPath}/texture/day/dengdai_02_bai.jpg`,
//           nightTexturesPath: `${basisPath}/texture/night/dengdai_02_hei.jpg`,
//           isFlip: false
//         },
//         {
//           childName: 'dengdai_03',
//           dayTexturesPath: `${basisPath}/texture/day/dengdai_03_bai.jpg`,
//           nightTexturesPath: `${basisPath}/texture/night/dengdai_03_hei.jpg`,
//           isFlip: false
//         },
//         {
//           childName: 'feixian_01',
//           dayTexturesPath: `${basisPath}/texture/day/feixian_01.jpg`,
//           nightTexturesPath: `${basisPath}/texture/day/feixian_01.jpg`,
//           isFlip: false
//         },
//         {
//           childName: 'feixian_02',
//           dayTexturesPath: `${basisPath}/texture/day/feixian_02.jpg`,
//           nightTexturesPath: `${basisPath}/texture/day/feixian_02.jpg`,
//           isFlip: false
//         },
//         {
//           childName: 'guoqi_01',
//           dayTexturesPath: `${basisPath}/texture/day/guoqi_01_bai.jpg`,
//           nightTexturesPath: `${basisPath}/texture/day/guoqi_01_bai.jpg`,
//           isFlip: false
//         },
//         {
//           childName: 'guoqi_02',
//           dayTexturesPath: `${basisPath}/texture/day/guoqi_02_bai.jpg`,
//           nightTexturesPath: `${basisPath}/texture/day/guoqi_02_bai.jpg`,
//           isFlip: false
//         },
//         {
//           childName: 'PL_01',
//           dayTexturesPath: `${basisPath}/texture/day/PL_01_bai.jpg`,
//           nightTexturesPath: `${basisPath}/texture/night/PL_01_hei.jpg`,
//           isFlip: false
//         },
//         {
//           childName: 'PL_02',
//           dayTexturesPath: `${basisPath}/texture/day/PL_02_bai.jpg`,
//           nightTexturesPath: `${basisPath}/texture/night/PL_02_hei.jpg`,
//           isFlip: false
//         },
//         {
//           childName: 'PL_03',
//           dayTexturesPath: `${basisPath}/texture/day/PL_03_bai.jpg`,
//           nightTexturesPath: `${basisPath}/texture/night/PL_03_hei.jpg`,
//           isFlip: false
//         },
//         {
//           childName: 'qiao',
//           dayTexturesPath: `${basisPath}/texture/day/qiao_bai.jpg`,
//           nightTexturesPath: `${basisPath}/texture/night/qiao_hei.jpg`,
//           isFlip: false
//         },
//         {
//           childName: 'tm_01',
//           dayTexturesPath: `${basisPath}/texture/day/tm_01.jpg`,
//           nightTexturesPath: `${basisPath}/texture/day/tm_01.jpg`,
//           isFlip: false
//         },
//         {
//           childName: 'tm_02',
//           dayTexturesPath: `${basisPath}/texture/day/tm_02.jpg`,
//           nightTexturesPath: `${basisPath}/texture/day/tm_02.jpg`,
//           isFlip: false
//         },
//         {
//           childName: 'wang',
//           dayTexturesPath: `${basisPath}/texture/day/wang.jpg`,
//           nightTexturesPath: `${basisPath}/texture/day/wang.jpg`,
//           isFlip: false
//         },
//         {
//           childName: 'weilan',
//           dayTexturesPath: `${basisPath}/texture/day/weilan_bai.jpg`,
//           nightTexturesPath: `${basisPath}/texture/night/weilan_hei.jpg`,
//           isFlip: false
//         },
//         {
//           childName: 'wufeng_01',
//           dayTexturesPath: `${basisPath}/texture/day/wufeng_01_bai.jpg`,
//           nightTexturesPath: `${basisPath}/texture/night/wufeng_01_hei.jpg`,
//           isFlip: false
//         },
//         {
//           childName: 'wufeng_02',
//           dayTexturesPath: `${basisPath}/texture/day/wufeng_02_bai.jpg`,
//           nightTexturesPath: `${basisPath}/texture/day/wufeng_02_bai.jpg`,
//           isFlip: false
//         },
//         {
//           childName: 'wufeng_03',
//           dayTexturesPath: `${basisPath}/texture/day/wufeng_03_bai.jpg`,
//           nightTexturesPath: `${basisPath}/texture/day/wufeng_03_bai.jpg`,
//           isFlip: false
//         },
//         {
//           childName: 'wufeng_04',
//           dayTexturesPath: `${basisPath}/texture/day/wufeng_04.jpg`,
//           nightTexturesPath: `${basisPath}/texture/day/wufeng_04.jpg`,
//           isFlip: false
//         },
//         {
//           childName: 'wufeng_05',
//           dayTexturesPath: `${basisPath}/texture/day/wufeng_05.jpg`,
//           nightTexturesPath: `${basisPath}/texture/night/wufeng_05_hei.jpg`,
//           isFlip: false
//         },
//         {
//           childName: 'wufeng_06',
//           dayTexturesPath: `${basisPath}/texture/day/wufeng_06_bai.jpg`,
//           nightTexturesPath: `${basisPath}/texture/night/wufeng_06_hei.jpg`,
//           isFlip: false
//         },
//         {
//           childName: 'wufeng_07',
//           dayTexturesPath: `${basisPath}/texture/day/wufeng_07_bai.jpg`,
//           nightTexturesPath: `${basisPath}/texture/night/wufeng_07_hei.jpg`,
//           isFlip: false
//         },
//         {
//           childName: 'wufeng_08',
//           dayTexturesPath: `${basisPath}/texture/day/wufeng_08_bai.jpg`,
//           nightTexturesPath: `${basisPath}/texture/night/wufeng_08_hei.jpg`,
//           isFlip: false
//         },
//         {
//           childName: 'wufeng_09',
//           dayTexturesPath: `${basisPath}/texture/day/wufeng_09_bai.jpg`,
//           nightTexturesPath: `${basisPath}/texture/night/wufeng_09_hei.jpg`,
//           isFlip: false
//         },
//         {
//           childName: 'wufeng_10',
//           dayTexturesPath: `${basisPath}/texture/day/wufeng_10_bai.jpg`,
//           nightTexturesPath: `${basisPath}/texture/night/wufeng_10_hei.jpg`,
//           isFlip: false
//         },
//         {
//           childName: 'xdm',
//           dayTexturesPath: `${basisPath}/texture/day/xdm_bai.jpg`,
//           nightTexturesPath: `${basisPath}/texture/night/xdm_hei.jpg`,
//           isFlip: false
//         }
//       ]
//     }
//   ],
//   day: {
//     directionLight: [],
//     ambientLight: {
//       color: '#777777'
//     },
//     skybox: {
//       path: `${basisPath}image/skybox/sky`,
//       names: [
//         'posx.png', // 右(-1,0,0)
//         'negx.png', // 左(1,0,0)
//         'posy.png', // 上(0,1,0)
//         'negy.png', // 下(0,-1,0)
//         'posz.png', // 前(0,0,1)
//         'negz.png' // 后(0,0,-1)
//       ],
//       textures: [],
//       size: 10000,
//       offsetY: 0,
//       resolution: 1024,
//       name: 'day',
//       type: 'box'
//     },
//     envTexture: {
//       intensity: 0.7,
//       name: 'day',
//       imgPaths: ['px.png', 'nx.png', 'py.png', 'ny.png', 'pz.png', 'nz.png']
//     }
//   },
//   night: {
//     directionLight: [],
//     ambientLight: {
//       color: '#777777'
//     },
//     skybox: {
//       path: `${basisPath}image/skybox/sky`,
//       names: [
//         'px.png', // 右(-1,0,0)
//         'nx.png', // 左(1,0,0)
//         'py.png', // 上(0,1,0)
//         'ny.png', // 下(0,-1,0)
//         'pz.png', // 前(0,0,1)
//         'nz.png' // 后(0,0,-1)
//       ],
//       textures: [],
//       size: 10000,
//       offsetY: 0,
//       resolution: 1024,
//       name: 'night',
//       type: 'box'
//     },
//     envTexture: {
//       intensity: 0.3,
//       name: 'night',
//       path: `${basisPath}image/env/hdr4/`,
//       imgPaths: ['px.png', 'nx.png', 'py.png', 'ny.png', 'pz.png', 'nz.png']
//     }
//   }
// };

// const dayNightConvert = new DayNightConvert(viewer, effectJson);

// dayNightConvert.changeDay(false, 2000);
