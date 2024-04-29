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
      toneMapping: 'Linear',
      shadowEnabled: true,
      outputColorSpace: 'srgb-linear'
    },
    background: {
      type: 'image',
      value: 'http://10.0.3.243:60034/version-test/assets/scene/skyBox/lightsky.jpg'
    },
    envMap: {
      type: 'hdr', // neutral || exr || hdr || png ||jpg || jpeg || none
      path: 'http://10.0.3.243:60034/version-test/scene/11797/49971791-5ce5-49db-a4b2-78bac853fe60.hdr'
    },
    background: 'rgb(255,255,0)',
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
        intensity: 5,
        visible: true,
        isHelper: true,
        id: 33333333,
        color: 'rgba(255,255,255,1)',
        mapSize: [2048, 2048]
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
        edgeBlur: {
          enable: false,
          opacity: 1,
          resolution: 1024,
          scale: 0.01
        },
        dof: {
          enable: false,
          quality: 0.5, // 虚化强度
          focalDistance: 0.5, // 景深范围
          focusDistance: 0 // 孔径
        },
        ssr: {
          enable: false,
          opacity: 0.3,
          thickness: 0.1,
          maxDistance: 10
        },
        ssao: {
          enable: false,
          radius: 1,
          intensity: 1,
          samples: 1
        },
        lut: {
          enable: false,
          intensity: 1,
          type: 'Arabica 12',
          url: 'http://10.0.3.243:60034/version-test/assets/scene/lut'
        },
        colorCorrect: {
          enable: false,
          exposure: 0,
          brightness: -0.15,
          contrast: 0.2,
          saturation: 0.09,
          temperature: 0, // 色温
          tint: 0,
          hue: 0
        },
        smaa: {
          enable: false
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
          samples: 4
        },
        outline: {
          enable: false,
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
          style: {
            // map: null,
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
      id: 3,
      children: [
        {
          id: 33,
          name: 'pPlane1',
          renderOrder: 33
        }
      ]
    }
  ],
  attribution: false
};

const app = new App(container, config);

console.log(app);

window.ftApp = app;

const groupData = {
  type: 'group',
  id:99999,
  name: '分组',
  children: [
    {
      name: '企事业单位03',
      id: 0,
      type: 'model',
      visible: true
    },
    {
      name: '公交车1',
      id: 1,
      type: 'model',
      visible: true
    }
  ]
};

app.create({
  ...groupData,
  type: 'group',
  name: groupData.name,
  id: groupData.id,
  visible: true
});

app.transform.attach(app.getObjectById('分组'));

// app.helperManager.setupBoxHelpers(app.getObjectById('分组').node);
