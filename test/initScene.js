/*
 * @Author: error: error: git config user.name & please set dead value or install git && error: git config user.email & please set dead value or install git & please set dead value or install git
 * @Date: 2024-02-18 10:51:41
 * @LastEditors: janez 2920356983@qq.com
 * @LastEditTime: 2024-02-20 15:49:53
 * @FilePath: \ftthree\test\initScene1.js
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
 */
// eslint-disable-next-line import/no-unresolved
import App from '../src/App/App';

const container = document.querySelector('#app');

const config = {
  environment: {
    renderer: {
      exposure: 0.8,
      clearColor: 0x000000,
      toneMapping: 'ACESFilmic',
      shadowEnabled: true
    },
    background: {
      type: 'image',
      value: 'http://10.0.3.243:60034/version-test/assets/scene/skyBox/lightsky.jpg'
    },
    envMap: {
      type: 'none', //  neutral || exr || hdr || png ||jpg || jpeg || none
      path: 'http://10.0.3.243:60034/version-test/scene/11569/fdc75308-9e5a-4f0a-86d4-b64639bff262.hdr'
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
        intensity: 1,
        name: '主光源',
        color: 0xffff00,
        id: 123123123,
        visible: true
      },
      {
        type: 'hemiLight',
        name: '灯光1',
        intensity: 1,
        visible: true,
        isHelper: true,
        skyColor: 0x333333,
        id: 33333333,
        groundColor: 0x888888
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
          strength: 0.5,
          radius: 0.85,
          threshold: 0.4
        }, // Configuration about screen space ambient occulusion
        globalBloom: {
          enable: true,
          strength:0.3,
          radius: 0.85,
          threshold: 0.4
        },
        ssr: {
          enable: false,
          position: [1, 1, 1],
          radius: 10,
          distance: 0,
          thickness: 0
        },
        ssao: {
          enable: false,
          radius: 1,
          minDistance: 1,
          maxDistance: 10
        },
        dof: {
          enable: false,
          focus: 10,
          aperture: 10,
          maxBlur: 10
        },
        lut: {
          enable: true,
          intensity: 1,
          lutIntensity: 0.1,
          type: 'Lenox 340',
          url: 'http://bi.frontop.cn:60034/bi-system/assets/lut',
        },
        gamma: {
          enable: true
        },
        distort: {
          enable: false,
          intensity: 1
        },
        colorCorrect: {
          enable:true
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
          enable: false
        },
        msaa: {
          enable: true,
          samples: 4
        },
        outline:{
           enable:false,
           strength:0.3,
           edgeGlow:0.1,
           edgeThickness:0.2,
           pulsePeriod :0,
           visColor:0xff9600,
           hidColor:0x2b0d00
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
          style: {
            map: null,
            envMapIntensity: 1.234,
            bumpScale: 4.321,
            normalXScale: 0.2,
            normalYScale: 0.25,
            emissive: 'red',
            emissiveIntensity: '1.11',
            side: 'back',
            fog: false,
            mapRepeatX: '1.2',
            mapRepeatY: '1.25',
            mapWrapX: 'mirror'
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
          id: 11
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
      id: 3
    }
  ],
  attribution: false
};

const app = new App(container, config);

console.log(app);

window.ftApp = app;
