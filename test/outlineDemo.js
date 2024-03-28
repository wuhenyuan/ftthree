/*
 * @Author: error: error: git config user.name & please set dead value or install git && error: git config user.email & please set dead value or install git & please set dead value or install git
 * @Date: 2024-02-18 10:51:41
 * @LastEditors: janez 2920356983@qq.com
 * @LastEditTime: 2024-02-20 15:49:53
 * @FilePath: \ftthree\test\initScene1.js
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
 */
import { Mesh,BoxGeometry,MeshBasicMaterial } from 'three';
// eslint-disable-next-line import/no-unresolved
import App from '../src/App/App';

const container = document.querySelector('#app');

const config = {
  environment: {
    renderer: {
      exposure: 0.8,
      clearColor: 0x000000,
      toneMapping: 'Linear',
      shadowEnabled: true,
      outputColorSpace: 'srgb-linear'
    },
    background: {
      type: 'image',
      value: 'http://10.0.3.243:60034/version-test/assets/scene/skyBox/lightsky.jpg'
    },
    envMap: {
      type: 'hdr', //  neutral || exr || hdr || png ||jpg || jpeg || none
      path: 'http://10.0.3.243:60034/version-test/scene/11797/49971791-5ce5-49db-a4b2-78bac853fe60.hdr'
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
        intensity: 2,
        visible: true,
        isHelper: true,
        id: 33333333,
        color: 'rgba(255,255,255,1)',
        mapSize: [2048, 2048]
      }
      // {
      //   id: 111111,
      //   type: 'spotLight',
      //   name: '聚光灯',
      //   visible: true,
      //   intensity: 6,
      //   color: 0xffff00,
      //   isCastShadow: true,
      //   distance: 60000000,
      //   angle: 80,
      //   position: [10, 10, 10],
      //   target: [5, 5, 5],
      //   isFllowCamera: false,
      //   bias: 0.0001,
      //   mapSize: [2048, 2048],
      //   radius: 1,
      //   focus: 1,
      //   isHelper: true
      // },
      // {
      //   id: 222222,
      //   type: 'pointLight',
      //   name: '点光源',
      //   visible: true,
      //   intensity: 1,
      //   color: 0xffb6c1,
      //   isCastShadow: true,
      //   distance: 60,
      //   position: [10, 10, 10],
      //   isFllowCamera: true,
      //   bias: 0.0001,
      //   mapSize: [2048, 2048],
      //   radius: 1,
      //   isHelper: true,
      //   normalBias: 0.001
      // }
    ],
    postprocessing: {
      postEffect: {
        // If enable post effects.
        enable: true, // Configuration about bloom post effect
        bloom: {
          // If enable bloom
          enable: true, // Intensity of bloom
          strength: 10,
          radius: 0.5,
          threshold: 0.3
        }, // Configuration about screen space ambient occulusion
        globalBloom: {
          enable: true,
          strength: 0.332,
          radius: 0.3,
          threshold: 0.2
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
          enable: false,
          intensity: 1,
          type: 'Arabica 12',
          url: 'http://bi.frontop.cn:60034/bi-system/assets/lut'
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
          enable: true
        },
        fxaa: {
          enable: false,
          samples: 16,
          minEdgeThreshold: 0.1,
          maxEdgeThreshold: 1,
          subpixelQuality: 1
        },
        msaa: {
          enable: false,
          samples: 8
        },
        outline: {
          enable: true,
          strength: 100,
          pulsePeriod: 0,
          visColor: 0xff9600,
          hidColor: 0x2b0d00
        }
      }
    }
  },
  models: [],
  attribution: false
};

const app = new App(container, config);

console.log(app);

window.ftApp = app;



// app.EffectManager.bloomEffect.selection.toggle(app.objectManger.modelLayer);
app.scene.add(
    new Mesh(new BoxGeometry(1, 1, 1), new MeshBasicMaterial({ color: 0xff0000 }))
  );