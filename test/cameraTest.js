import * as THREE from 'three';
import App from '../src/app/App';
import testSvg from './assets/testSvg.svg';
import mp4 from './assets/pano.mp4';
import video from './assets/kinect.mp4'

const container = document.querySelector('#app');
const config = {
  tileSets:[
    {
      id: "tileSet",
      name: 'tileSet',
      url: 'https://pre.frontop.cloud/public/huanong_university/3dtile/final/01/tileset.json',
      size: 1,
      position:[450, 0, 0],
      rotation:[0, 90, 0],
      errorTarget: 10,
      type: 'tileSet',
    }
  ],
  environment: {
    spaceEffect:[],
    renderer: {
      exposure: 0.8,
      clearColor: 0x000000,
      toneMapping: 'Linear',
      shadowEnabled: true,
      outputEncoding: 3000
    },
    background: {
      type: 'video',
      value: video
    },
    envMap: {
      type: 'hdr', //  neutral || exr || hdr || png ||jpg || jpeg || none
      path: 'http://10.0.3.243:60034/version-test/scene/11797/49971791-5ce5-49db-a4b2-78bac853fe60.hdr',
      environmentIntensity: 0.1
    },
    // background:'rgb(255,255,0)',
    fog: {
      enable: false,
      color: 0xadd8e6,
      near: 1,
      far: 2,
      disabledHeight: true,
      fogBottom: 0,
      fogTop: 300,
      isDefault: true
    },
    lights: [
      {
        type: 'ambientLight',
        intensity: 0.4,
        name: '主光源',
        color: 'rgba(255,255,255,1)',
        id: 123123123,
        visible: true
      },
      {
        type: 'directionalLight',
        name: '灯光1',
        intensity: 1.5,
        visible: true,
        isHelper: true,
        id: 33333333,
        color: 'rgba(255,255,255,1)',
        mapSize: [2048, 2048]
      },
      {
        id: 111111,
        type: 'spotLight',
        name: '聚光灯',
        visible: true,
        intensity: 6,
        color: 0xffff00,
        isCastShadow: true,
        distance: 60000000,
        angle: 80,
        position: [10, 10, 10],
        target: [5, 5, 5],
        isFllowCamera: false,
        bias: 0.0001,
        mapSize: [2048, 2048],
        radius: 1,
        focus: 1,
        isHelper: true
      },
      {
        id: 222222,
        type: 'pointLight',
        name: '点光源',
        visible: true,
        intensity: 1,
        color: 0xffb6c1,
        isCastShadow: true,
        distance: 60,
        position: [10, 10, 10],
        isFllowCamera: true,
        bias: 0.0001,
        mapSize: [2048, 2048],
        radius: 1,
        isHelper: true,
        normalBias: 0.001
      }
    ],
    postprocessing: {
      postEffect: {
        // If enable post effects.
        enable: true, // Configuration about bloom post effect
        bloom: {
          // If enable bloom
          enable: false, // Intensity of bloom
          strength: 10,
          radius: 0.5,
          threshold: 0.3
        }, // Configuration about screen space ambient occulusion
        globalBloom: {
          enable: false,
          strength: 0.332,
          radius: 0.3,
          threshold: 0.2
        },
        ssr: {
          enable: true,
          position: [1, 1, 1],
          radius: 10,
          distance: 0,
          thickness: 0
        },
        ssao: {
          enable: true,
          radius: 1,
         intensity: 1
        },
        dof: {
          enable: false,
          focus: 10,
          aperture: 10,
          maxBlur: 10
        },
        lut: {
          enable: false,
          intensity: 1,
          type: 'Arabica 12',
          url: 'http://10.0.3.243:60034/version-test/assets/scene/lut'
        },
        gamma: {
          enable: false
        },
        distort: {
          enable: false,
          intensity: 1
        },
        colorCorrect: {
          enable: false
        },
        edgeBlur: {
          enable: false,
          intensity: 10,
          radius: 10
        },
        smaa: {
          enable: false
        },
        fxaa: {
          enable: false,
          samples: 16,
          minEdgeThreshold: 0.1,
          maxEdgeThreshold: 1,
          subpixelQuality:1
        },
        msaa: {
          enable: true,
          samples: 8
        },
        outline: {
          enable: true,
          strength: 10,
          pulsePeriod: 0,
          visColor: 0xff9600,
          hidColor: 0x2b0d00
        }
      }
    }
  },
  models: [
    {
      url: 'http://10.0.3.243:60034/version-test/assets/publicResource/publicModel/model/7/SM_car_28.glb',
      position: [145.43278673711075, 0, 184.54000544282252],
      rotation: [0, 45, 0],
      scale: [1, 1, 1],
      renderOrder: 1,
      castShadow: false,
      receiveShadow: false,
      visible: true,
      type: 'model',
      name: '公交车1',
      id: 0,
      children: [
        {
          position: [0, 15, 0],
          rotation: [0, 0, 0],
          scale: [0.1, 0.1, 0.1],
          renderOrder: 10,
          castShadow: false,
          receiveShadow: false,
          visible: true,
          name: 'SM_car_28',
          id: 4,
          glow: true,
          disableSSR:true,
          style: {
            map: mp4,
            // envMapIntensity: 1.234,
            // bumpScale: 4.321,
            // normalXScale: 0.2,
            // normalYScale: 0.25,
            // emissive: 'red',
            // emissiveIntensity: '1.11',
            // side: 'front',
            // fog: false,
            // mapRepeatX: '1.2',
            // mapRepeatY: '1.25',
            // mapWrapX: 'mirror'
          }
        }
      ]
    },
    {
      url: 'http://10.0.3.243:60034/version-test/assets/publicResource/publicModel/model/22/SM_JZ_13.glb',
      position: [-96.7950596604753, 1.45519149031062e-13, -306.18875689045785],
      rotation: [0, 60, 0],
      scale: [2, 2, 2],
      renderOrder: 2,
      castShadow: true,
      receiveShadow: true,
      visible: true,
      type: 'model',
      name: '企事业单位05',
      glow: true,
      disableSSR:true,
      id: 1,
      children: [
        {
          position: [0, 0, 0],
          rotation: [0, 0, 0],
          scale: [1, 1, 1],
          renderOrder: 10,
          castShadow: false,
          receiveShadow: false,
          visible: true,
          name: '4x05_1',
          id: 11,
        },
        {
          position: [0, 0, 0],
          rotation: [0, 0, 0],
          scale: [1, 1, 1],
          renderOrder: 10,
          castShadow: false,
          receiveShadow: false,
          visible: true,
          name: '4x05_2',
          id: 12
        }
      ]
    },
    {
      url: 'http://10.0.3.243:60034/version-test/assets/publicResource/publicModel/model/22/SM_JZ_11.glb',
      position: [-288.0218055177693, 1.45519149031062e-13, 232.91858526049094],
      rotation: [0, 90, 0],
      scale: [3, 3, 3],
      renderOrder: 3,
      castShadow: true,
      receiveShadow: false,
      visible: true,
      type: 'model',
      name: '企事业单位03',
      id: 2
    },
    {
      url: 'http://10.0.3.243:60034/version-test/assets/publicResource/publicModel/model/24/ground.glb',
      position: [0, 0, 0],
      rotation: [0, 0, 0],
      scale: [3, 3, 3],
      renderOrder: 3,
      castShadow: true,
      receiveShadow: false,
      visible: true,
      type: 'model',
      name: '网格地面1',
      id: 3,
      children: [
        {
          id: 33,
          name: 'pPlane1',
          renderOrder: 33,
          style: {
            // map: null,
          }
        }
      ]
    }
  ],
  icons: [
    {
      type: 'icon',
      id: 'icon',
      style: {
        background: 'http://10.0.3.243:60034/version-test/assets/publicResource/publicIcon/3/point01.png'
      }
    },
    {
      type: 'icon',
      id: 'icon1',
      position: [110,0,0],
      style: {
        background: 'http://10.0.3.243:60034/version-test/assets/publicResource/publicIcon/3/point01.png'
      }
    }
  ],
  attribution: false,
  loading(res) {
    console.log(11111111111111111111, res);
  }
};
const app = new App(container, config);
console.log(app);

// app.on('sceneLoading', (res) => {
//   console.log(11111111111111111111, res);
// });

// setTimeout(() => {
//   const car = app.getObjectById(0);
//   const car1 = app.getObjectById(4);
// car.on('click', (obj) => {
//   console.log(111, obj);
// })

// car1.on('click', (obj) => {
//   console.log(222, obj);
// })
// }, 3000);


// app.app

// app.renderer.setClearColor(0xcccccc);
// app.scene.add(new THREE.AxesHelper(10000));
// app.scene.add(
//   new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshBasicMaterial({ color: 0xff0000 }))
// );

// app.camera.position = [385.97713421752456, 165.38775329187808, 605.067697268616];
// const jsonData = {
//   index: '<id>',
//   points: [ // 路径点
//     {
//       position: [-811.8534972727944, 0, -307.13929445324635], // 位置
//       radius: 0 // 弧度
// },
//     {
//       position: [-152.6715648928521, 0, -308.93543079290987],
//       radius: 0
// },
//     {
//       position: [-154.4676549850791, 0, 273.01257061672334],
//       radius: 0
// },
//     {
//       position: [608.8899417656893, 0, 274.8087058874176],
//       radius: 0
// },
//     {
//       position: [608.4471736394912, 0, 798.1531076304767],
//       radius: 0
// },
//     {
//       position: [-173.5115507806425, 0, 807.4070540731177],
//       radius: 0
// }
//   ],
//   color: '#fff', // 路径颜色
//   opacity: 1, // 透明度
//   width: 10, // 路径宽度
//   speed: 0.2, // 流动速度
//   repeat: 1, // 贴图重复次数
//   faceCamera: false, // 是否面向相机
//   map: 'http://10.0.3.243:60034/version-test/assets/scene/spliteLine/arrow01.jpg', // 路径贴图
//   // map: './assets/img/arrow_colorful.png', // 路径贴图
//   position: [0, 0, 0], // 路径位置
// };

// app.create({
//   ...jsonData,
//   type: 'spriteLine',
//   name: jsonData.index,
//   id: jsonData.index,
//   visible: true,
//   path: jsonData.points.map((item) => [...item.position]).flat(1),
//   radius: jsonData.points.map((item) => item.radius),
//   // map: setMinioUrl(jsonData.map, this.baseUrl)
//   map: jsonData.map
// });
// 粒子
// 1png - 15png
// http://10.0.3.243:60034/version-test/assets/scene/spaceEffect/fountain/1.png



// const pointData =
// {
//   "name": "fountain",
//   "dirUrl": "http://10.0.3.243:60034/version-test/assets/scene/spaceEffect/fountain/",
//   "texture": [
//       "1.png",
//       "2.png",
//       "3.png",
//       "4.png",
//       "5.png",
//       "6.png",
//       "7.png",
//       "8.png",
//       "9.png",
//       "10.png",
//       "11.png",
//       "12.png",
//       "13.png",
//       "14.png",
//       "15.png"
//   ],
//   "position": [
//       0,
//       10,
//       0
//   ],
//   "size": 50,
//   "appearance": 2,
//   "height": 25,
//   "speed": 50,
//   "bloom": true,
//   "id": 624
// }
// app.create({
//   ...pointData,
//   type: 'smoke',
//   name: pointData.name,
//   id: pointData.id,
//   visible: true,
//   // path: jsonData.points.map((item) => [...item.position]).flat(1),
//   // radius: jsonData.points.map((item) => item.radius),
//   // // map: setMinioUrl(jsonData.map, this.baseUrl)
//   // map: jsonData.map
// });

// // 处理上升粒子
// const riseCloudData =
// {
//   "index": "riseCloud",
//   "position": [
//       0,
//       0,
//       0
//   ],
//   "count": 400,
//   "bounds": [
//       -200,
//       -200,
//       200,
//       200
//   ],
//   "maxHeight": 100,
//   "minHeight": 0,
//   "scale": 10,
//   "speed": 10,
//   "color": {// 颜色
//     colors:[
//       {color: "rgba(200, 0, 255, 1)", per: 70},
//       {color: "rgba(0, 200, 255, 1)", per: 30},
//     ]
//   },
// }
// app.create({
//   ...riseCloudData,
//   type: 'riseCloud',
//   name: riseCloudData.index,
//   id: riseCloudData.index,
//   visible: true,
// });

// // 处理信息雨
// const skyFlyLineData = {
//   "bounds": [
//       0,
//       0,
//       2000,
//       2000
//   ],
//   "count": 2,
//   "lineNum": 100,
//   "scale": 2,
//   "height": 0,
//   "center": [
//       -800,
//       0,
//       -800
//   ],
//   "index": "jtp4elQX-oi95-4KNP-8Oj5-dJXlKf94IOn4"
// }
// app.create({
//   ...skyFlyLineData,
//   type: 'skyFlyLine',
//   name: skyFlyLineData.index,
//   id: skyFlyLineData.index,
//   visible: true,
// });

// const iconData = {
//   index: '点1', // 新建时调用者自己传入的唯一标识，用于各种操作的对象识别
//   iconSize: 'fix', // 固定大小 fix固定大小(不被相机深度衰减) real真实大小(会被相机深度衰减)
//   coordType: 0, // XY 轴坐标类别，0：X 米，Y米; 1: X 经度，Y 纬度
//   position: [80, 10, 0], // 定位点
//   scale: [1, 1, 1],
//   url: 'http://10.0.3.243:60034/bi-system/assets/7e7ab49c-341c-4c67-a97c-725b2092b99d.png', // 地标图路径
//   originPoint: 'bottom', // 地标原点 center: 中点 bottom: 底部中点
//   // iconContentType: 'icon', // 内容类型 text文本 icon矢量图
//   iconContentType: 'text', // 内容类型 text文本 icon矢量图
//   offsetX: 0, // 文本或者矢量图X方向偏移值
//   offsetY: 0.5, // 文本或者矢量图Y方向偏移值
//   fontFamily: 'Source Han Sans CN-Normal, Source Han Sans CN', // 文本字体
//   fontSize: 5, // 字体大小
//   color: '#ffffff', // 字体颜色
//   content: '标牌01', // 文本内容
//   fontStyle: "normal", // 斜体样式 normal / italic
//   fontWeight: "normal", // 加粗样式 normal/ bolder
//   textBackground: 'rgba(255,255,255,0)',
//   followCamera: "all", // all：完全朝向相机 horizontal: 水平朝向 none: 完全不朝向，默认all
//   iconImg: testSvg, // 内嵌图标路径
//   innerIconSize: 4.3, // 内嵌图标大小
//   // tocheck: 下面的属性貌似没有作用
//   isOriginalSize: false, // tocheck: 是否保持图片原始大小
//   basePattern: 'none', // tocheck: 图标背景类型 none 无 circle圆 square方 diamond菱形 hexagon六边
//   iconBackground: 'rgba(255, 141, 38, 1)', // tocheck: 背景颜色，只在basePattern不为none的时候有效
//   innerIconColor: "rgba(255,255,255,1.00)", // tocheck
// };
// app.create({
//   ...iconData,
//   center: iconData.originPoint,
//   followCamera: iconData.followCamera,
//   sizeAttenuation: iconData.iconSize === 'real',
//   contentType: iconData.iconContentType, // 内容类型 text文本 icon矢量图
//   type: 'icon',
//   name: iconData.index,
//   id: iconData.index,
//   visible: true,
// });

const tileSetData = {
  index: 'tileset1',
  url: 'http://10.0.3.10/gisdata/3dtiles/dayanta_3dtiles/tileset.json', // 3dtiles服务地址，必须以json结尾
  size: 1, // 比例大小
  position: [0, 30, 0], // 定位点
  errorTarget: 10 // 屏幕误差 影响清晰度 值越小越清晰 值越大越模糊
}

app.create({
  ...tileSetData,
  type: 'tileSet',
  id: tileSetData.index,
  name: tileSetData.index,
  visible: true
})

// 修改视频纹理
// setTimeout(() => {
//   const test = app.getObjectById(33);
//   test.style.map = mp4;
// }, 3000);
