/*
 * @Author: wenrongz 2920356983@qq.com
 * @Date: 2022-07-27 16:10:34
 * @LastEditors: wenrongz 2920356983@qq.com
 * @LastEditTime: 2023-04-20 10:23:15
 * @FilePath: \ftthree\test\rain.js
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
 *
 *
 */
import { Viewer } from '../src/Viewer';
import DayNightConvert from '../src/WeatherChange/dayNightConvert';
import { GlbLayer } from '../src/LoadService';

const container = document.querySelector('#app');
const viewer = new Viewer(container, {
  center: [-41.038608673861745, -127.25969155939423],
  height: 1000,
  backColor: '#001326'
});

window.viewer = viewer;

const basisPath = 'http://10.0.3.10/smart_factory';

// 昼夜切换的环境json配置
const effectJson = {
  basisPath,
  data: [
    {
      CHS_NAME: '厂区',
      name: 'changqu',
      switchTimeMode: true,
      modelPath: null,
      dayTexturesPath: ``,
      nightTexturesPath: ``,
      isFlip: false,
      isTraverse: true,
      childList: [
        {
          childName: 'Alou_',
          dayTexturesPath: `${basisPath}/texture/day/Alou_bai.jpg`,
          nightTexturesPath: `${basisPath}/texture/night/Alou_hei.jpg`,
          isFlip: false
        },
        {
          childName: 'Blou',
          dayTexturesPath: `${basisPath}/texture/day/Blou_bai.jpg`,
          nightTexturesPath: `${basisPath}/texture/night/Blou_hei.jpg`,
          isFlip: false
        },
        {
          childName: 'boli',
          dayTexturesPath: `${basisPath}/texture/day/boli_bai.jpg`,
          nightTexturesPath: `${basisPath}/texture/night/boli_hei.jpg`,
          isFlip: false
        },
        {
          childName: 'caodi',
          dayTexturesPath: `${basisPath}/texture/day/caodi_bai.jpg`,
          nightTexturesPath: `${basisPath}/texture/night/caodi_hei.jpg`,
          isFlip: false
        },
        {
          childName: 'Clou',
          dayTexturesPath: `${basisPath}/texture/day/Clou_Base_Color.jpg`,
          nightTexturesPath: `${basisPath}/texture/night/Clou_hei.jpg`,
          isFlip: false
        },
        {
          childName: 'damen',
          dayTexturesPath: `${basisPath}/texture/day/damen_bai.jpg`,
          nightTexturesPath: `${basisPath}/texture/night/damen_hei.jpg`,
          isFlip: false
        },
        {
          childName: 'dengdai_01',
          dayTexturesPath: `${basisPath}/texture/day/dengdai_01_bai.jpg`,
          nightTexturesPath: `${basisPath}/texture/night/dengdai_01_hei.jpg`,
          isFlip: false
        },
        {
          childName: 'dengdai_02',
          dayTexturesPath: `${basisPath}/texture/day/dengdai_02_bai.jpg`,
          nightTexturesPath: `${basisPath}/texture/night/dengdai_02_hei.jpg`,
          isFlip: false
        },
        {
          childName: 'dengdai_03',
          dayTexturesPath: `${basisPath}/texture/day/dengdai_03_bai.jpg`,
          nightTexturesPath: `${basisPath}/texture/night/dengdai_03_hei.jpg`,
          isFlip: false
        },
        {
          childName: 'feixian_01',
          dayTexturesPath: `${basisPath}/texture/day/feixian_01.jpg`,
          nightTexturesPath: `${basisPath}/texture/day/feixian_01.jpg`,
          isFlip: false
        },
        {
          childName: 'feixian_02',
          dayTexturesPath: `${basisPath}/texture/day/feixian_02.jpg`,
          nightTexturesPath: `${basisPath}/texture/day/feixian_02.jpg`,
          isFlip: false
        },
        {
          childName: 'guoqi_01',
          dayTexturesPath: `${basisPath}/texture/day/guoqi_01_bai.jpg`,
          nightTexturesPath: `${basisPath}/texture/day/guoqi_01_bai.jpg`,
          isFlip: false
        },
        {
          childName: 'guoqi_02',
          dayTexturesPath: `${basisPath}/texture/day/guoqi_02_bai.jpg`,
          nightTexturesPath: `${basisPath}/texture/day/guoqi_02_bai.jpg`,
          isFlip: false
        },
        {
          childName: 'PL_01',
          dayTexturesPath: `${basisPath}/texture/day/PL_01_bai.jpg`,
          nightTexturesPath: `${basisPath}/texture/night/PL_01_hei.jpg`,
          isFlip: false
        },
        {
          childName: 'PL_02',
          dayTexturesPath: `${basisPath}/texture/day/PL_02_bai.jpg`,
          nightTexturesPath: `${basisPath}/texture/night/PL_02_hei.jpg`,
          isFlip: false
        },
        {
          childName: 'PL_03',
          dayTexturesPath: `${basisPath}/texture/day/PL_03_bai.jpg`,
          nightTexturesPath: `${basisPath}/texture/night/PL_03_hei.jpg`,
          isFlip: false
        },
        {
          childName: 'qiao',
          dayTexturesPath: `${basisPath}/texture/day/qiao_bai.jpg`,
          nightTexturesPath: `${basisPath}/texture/night/qiao_hei.jpg`,
          isFlip: false
        },
        {
          childName: 'tm_01',
          dayTexturesPath: `${basisPath}/texture/day/tm_01.jpg`,
          nightTexturesPath: `${basisPath}/texture/day/tm_01.jpg`,
          isFlip: false
        },
        {
          childName: 'tm_02',
          dayTexturesPath: `${basisPath}/texture/day/tm_02.jpg`,
          nightTexturesPath: `${basisPath}/texture/day/tm_02.jpg`,
          isFlip: false
        },
        {
          childName: 'wang',
          dayTexturesPath: `${basisPath}/texture/day/wang.jpg`,
          nightTexturesPath: `${basisPath}/texture/day/wang.jpg`,
          isFlip: false
        },
        {
          childName: 'weilan',
          dayTexturesPath: `${basisPath}/texture/day/weilan_bai.jpg`,
          nightTexturesPath: `${basisPath}/texture/night/weilan_hei.jpg`,
          isFlip: false
        },
        {
          childName: 'wufeng_01',
          dayTexturesPath: `${basisPath}/texture/day/wufeng_01_bai.jpg`,
          nightTexturesPath: `${basisPath}/texture/night/wufeng_01_hei.jpg`,
          isFlip: false
        },
        {
          childName: 'wufeng_02',
          dayTexturesPath: `${basisPath}/texture/day/wufeng_02_bai.jpg`,
          nightTexturesPath: `${basisPath}/texture/day/wufeng_02_bai.jpg`,
          isFlip: false
        },
        {
          childName: 'wufeng_03',
          dayTexturesPath: `${basisPath}/texture/day/wufeng_03_bai.jpg`,
          nightTexturesPath: `${basisPath}/texture/day/wufeng_03_bai.jpg`,
          isFlip: false
        },
        {
          childName: 'wufeng_04',
          dayTexturesPath: `${basisPath}/texture/day/wufeng_04.jpg`,
          nightTexturesPath: `${basisPath}/texture/day/wufeng_04.jpg`,
          isFlip: false
        },
        {
          childName: 'wufeng_05',
          dayTexturesPath: `${basisPath}/texture/day/wufeng_05.jpg`,
          nightTexturesPath: `${basisPath}/texture/night/wufeng_05_hei.jpg`,
          isFlip: false
        },
        {
          childName: 'wufeng_06',
          dayTexturesPath: `${basisPath}/texture/day/wufeng_06_bai.jpg`,
          nightTexturesPath: `${basisPath}/texture/night/wufeng_06_hei.jpg`,
          isFlip: false
        },
        {
          childName: 'wufeng_07',
          dayTexturesPath: `${basisPath}/texture/day/wufeng_07_bai.jpg`,
          nightTexturesPath: `${basisPath}/texture/night/wufeng_07_hei.jpg`,
          isFlip: false
        },
        {
          childName: 'wufeng_08',
          dayTexturesPath: `${basisPath}/texture/day/wufeng_08_bai.jpg`,
          nightTexturesPath: `${basisPath}/texture/night/wufeng_08_hei.jpg`,
          isFlip: false
        },
        {
          childName: 'wufeng_09',
          dayTexturesPath: `${basisPath}/texture/day/wufeng_09_bai.jpg`,
          nightTexturesPath: `${basisPath}/texture/night/wufeng_09_hei.jpg`,
          isFlip: false
        },
        {
          childName: 'wufeng_10',
          dayTexturesPath: `${basisPath}/texture/day/wufeng_10_bai.jpg`,
          nightTexturesPath: `${basisPath}/texture/night/wufeng_10_hei.jpg`,
          isFlip: false
        },
        {
          childName: 'xdm',
          dayTexturesPath: `${basisPath}/texture/day/xdm_bai.jpg`,
          nightTexturesPath: `${basisPath}/texture/night/xdm_hei.jpg`,
          isFlip: false
        }
      ]
    }
  ],
  day: {
    directionLight: [],
    ambientLight: {
      color: '#777777'
    },
    skybox: {
      path: `${basisPath}/images/sky/`,
      names: ['posx.png', 'negx.png', 'posy.png', 'negy.png', 'posz.png', 'negz.png'],
      textures: [],
      size: 10000,
      offsetY: 0,
      resolution: 1024,
      name: 'day',
      type: 'box'
    },
    envTexture: {
      intensity: 0.7,
      name: 'day',
      imgPaths: ['px.png', 'nx.png', 'py.png', 'ny.png', 'pz.png', 'nz.png']
    }
  },
  night: {
    directionLight: [],
    ambientLight: {
      color: '#777777'
    },
    skybox: {
      path: `${basisPath}image/skybox/sky`,
      names: ['px.png', 'nx.png', 'py.png', 'ny.png', 'pz.png', 'nz.png'],
      textures: [],
      size: 10000,
      offsetY: 0,
      resolution: 1024,
      name: 'night',
      type: 'box'
    },
    envTexture: {
      intensity: 0.3,
      name: 'night',
      path: `${basisPath}image/env/hdr4/`,
      imgPaths: ['px.png', 'nx.png', 'py.png', 'ny.png', 'pz.png', 'nz.png']
    }
  }
};

viewer.camera.far = 100000;
viewer.ambientLight.intensity = 2;

const glbLayer = new GlbLayer(viewer.renderer);
glbLayer.addGltfModel(
  `http://10.0.3.10/smart_factory/glb/A5.glb`,
  'changqu',
  null,
  model => {
    viewer.scene.add(model);
  },
  false
);

setTimeout(() => {
  const dayNightConvert = new DayNightConvert(viewer, effectJson);
  dayNightConvert.changeDay(false, 3000);
}, 10000);
