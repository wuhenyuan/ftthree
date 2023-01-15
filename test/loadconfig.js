// import { Raycaster, Vector2 } from 'three';
import { Viewer } from '../src/Viewer';
// import CSS3dBoard from '../src/Entity/Other/CSS3dBoard';
// import { bloom } from '../src/Postprocessing/bloom';
// import { setOutlineStyle, addOutLineObject } from '../src/Postprocessing/outLine';
// import lightsky from '../src/assets/map/lightsky.jpg';
// import buildingSplit from '../src/Animation/buildingSplit';

const sceneConfig = {
  staticSourceUrl: `http://10.0.3.10/ftthree/model/test`,
  themeConfig: [
    {
      // 相机配置
      cameraConfig: {
        from: {
          position: [-1721.2224181328459, 1895.346571165229, 45412.592934952685],
          target: [-514.3766076196107, -1358.8031542044607, 39317.66189111879]
        },
        to: {
          position: [-1342.55364603493, 980.3668148296898, 42926.2581690728],
          target: [-514.260610555416, -984.1802301969516, 39554.24929623448]
        },
        dollySpeed: 0.05,
        truckSpeed: 1,
        polarRotateSpeed: 1, // 极性旋转速度
        azimuthRotateSpeed: 1, // 水平角旋转速度
        dampingFactor: 0.5, // 阻尼因子
        draggingDampingFactor: 0.25, // 拖拽阻尼因子
        fov: 45, // 视场角
        viewDistanceMin: 1, // 最小可视距离
        viewDistanceMax: 50000, // 最大可视距离
        distanceMin: 1, // 裁剪面最小距离
        distanceMax: 3000, // 裁剪面最大距离
        inclinationAngleMin: -90, // 最小俯仰角
        inclinationAngleMax: 90, // 最大俯仰角
        flyTime: 1
      },
      environment: {
        renderer: {
          exposure: 1,
          shadowEnabled: true, // 是否开启阴影
          type: 'aces' // 类型有aces和linear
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
          texture: 'http://10.0.3.10/ftthree/skybox/night6.jpg',
          color: '',
          position: [0, 30, 40000],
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
          enabled: true, // 是否开启后处理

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
          url: `/dachangjing.glb`,
          depthTestState: true,
          depthWrite: true,
          isBloom: false,
          castShadow: false,
          receiveShadow: false,
          transparent: true,
          position: [0, 0, 40000],
          opacity: 1.0,
          scale: [1, 1, 1],
          rotate: [0, 0, 0],
          envmapUrl: [],
          envMapIntensity: 1,
          bloomList: [],
          renderOrder: 0,
          meshs: []
        },
        {
          key: 'daolu_feixian',
          url: `/daolu_feixian.glb`,
          depthTestState: true,
          depthWrite: true,
          isBloom: true,
          castShadow: false,
          receiveShadow: true,
          transparent: true,
          alphaTest: 0.2,
          position: [0, 30, 40000],
          opacity: 1.0,
          uvMap: [
            {
              name: `SM_daolul_feixian_H_4`,
              offset: {
                x: 0,
                y: -0.007
              }
            },
            {
              name: `SM_daolul_feixian_L_4`,
              offset: {
                x: 0,
                y: -0.007
              }
            }
          ],
          scale: [1, 1, 1],
          rotate: [0, 0, 0],
          envmapUrl: [],
          envMapIntensity: 1,
          bloomList: [],
          renderOrder: 0,
          meshs: []
        },
        {
          key: 'daolu_feixian_lu',
          url: `/daolu_feixian_lu.glb`,
          depthTestState: true,
          depthWrite: true,
          isBloom: false,
          castShadow: false,
          receiveShadow: false,
          transparent: true,
          position: [0, 0, 40000],
          opacity: 1.0,
          scale: [1, 1, 1],
          rotate: [0, 0, 0],
          envmapUrl: [],
          envMapIntensity: 1,
          bloomList: [],
          renderOrder: 0,
          meshs: []
        },
        {
          key: '1haogongdi',
          url: `/1haogongdi.glb`,
          depthTestState: true,
          depthWrite: true,
          isBloom: true,
          castShadow: false,
          receiveShadow: false,
          transparent: true,
          position: [0, 0, 40000],
          opacity: 1.0,
          scale: [1, 1, 1],
          rotate: [0, 0, 0],
          envmapUrl: [],
          envMapIntensity: 1,
          bloomList: [],
          renderOrder: 0,
          meshs: []
        },
        {
          key: '2haogongdi',
          url: `/2haogongdi.glb`,
          depthTestState: true,
          depthWrite: true,
          isBloom: true,
          castShadow: false,
          receiveShadow: false,
          transparent: true,
          position: [0, 0, 40000],
          opacity: 1.0,
          alphaTest: 0.2,
          scale: [1, 1, 1],
          rotate: [0, 0, 0],
          envmapUrl: [],
          envMapIntensity: 1,
          bloomList: [],
          renderOrder: 0,
          meshs: []
        },
        {
          key: '3haogongdi',
          url: `/3haogongdi.glb`,
          depthTestState: true,
          depthWrite: true,
          isBloom: true,
          castShadow: false,
          receiveShadow: false,
          transparent: true,
          position: [0, 0, 40000],
          alphaTest: 0.2,
          opacity: 1.0,
          scale: [1, 1, 1],
          rotate: [0, 0, 0],
          envmapUrl: [],
          envMapIntensity: 1,
          bloomList: [],
          renderOrder: 0,
          meshs: []
        },
        {
          key: 'dachangjing_dm',
          url: `/dachangjing_dm.glb`,
          depthTestState: true,
          depthWrite: true,
          isBloom: false,
          castShadow: false,
          receiveShadow: false,
          transparent: false,
          position: [0, 0, 40000],
          opacity: 0,
          scale: [1, 1, 1],
          rotate: [0, 0, 0],
          envmapUrl: [],
          envMapIntensity: 1,
          bloomList: [],
          renderOrder: 0,
          meshs: []
        }
      ],
      effects: [
        {
          type: 'reflector',
          options: {
            position: [0, -0.1, 40000],
            radius: 60,
            width: 4000,
            height: 4000,
            opacity: 1,
            quality: 2048
          }
        },
        {
          type: 'sprites',
          options: {
            name: 'oneSiteLabel',
            path: `http://10.0.3.10/ftthree/sources/1号工地-2.png`,
            position: [-978.8652483189078, 300, 41059.12084409611],
            scale: [200, 100, 100],
            isClick: true,
            isBloom: true
          }
        },
        {
          type: 'sprites',
          options: {
            name: 'twoSiteLabel',
            path: `http://10.0.3.10/ftthree/sources/twoSite.png`,
            position: [-1071.619987805638, 350, 40018.67400782682],
            scale: [200, 100, 100],
            isClick: false,
            isBloom: true
          }
        },
        {
          type: 'sprites',
          options: {
            name: 'threeSiteLabel',
            path: `http://10.0.3.10/ftthree/sources/threeSite.png`,
            position: [183.95970143096554, 300, 40755.94624341792],
            scale: [200, 100, 100],
            isClick: false,
            isBloom: true
          }
        }
      ]
    },
    {
      // 相机配置
      cameraConfig: {
        from: {
          position: [70.7177845460827, 358.4189538540448, 507.27946570796786],
          target: [61.12420692909177, -5.7323381878088995, 5.118838819096918]
        },
        to: {
          position: [64.96275768090192, 239.87799452858323, 309.31305478256184],
          target: [61.124206929091784, -5.7323381878088995, 5.118838819096918]
        },
        dollySpeed: 0.2,
        truckSpeed: 0.3,
        polarRotateSpeed: 1, // 极性旋转速度
        azimuthRotateSpeed: 1, // 水平角旋转速度
        dampingFactor: 0.8, // 阻尼因子
        draggingDampingFactor: 0.255, // 拖拽阻尼因子
        fov: 45, // 视场角
        viewDistanceMin: 1, // 最小可视距离
        viewDistanceMax: 50000, // 最大可视距离
        distanceMin: 1, // 裁剪面最小距离
        distanceMax: 23000, // 裁剪面最大距离
        inclinationAngleMin: -90, // 最小俯仰角
        inclinationAngleMax: 90, // 最大俯仰角
        flyTime: 1
      },
      // 场景基础环境
      environment: {
        renderer: {
          exposure: 0.5,
          shadowEnabled: true // 是否开启阴影
        },
        // 灯光
        lights: [
          {
            type: 'ambientLight',
            intensity: 0.2,
            color: 0xffffff,
            visible: true
          },
          {
            name: 'spotLight1',
            type: 'spotLight',
            color: 0x96a69c,
            intensity: 4,
            position: [-350, 500, 300],
            isCastShadow: true,
            distance: 30000,
            isHelper: false,
            normalBias: 0.05,
            bias: 0.05
          },
          {
            name: 'spotLight2',
            type: 'spotLight',
            color: 0xd9edff,
            intensity: 0.5,
            position: [-350, 400, 200],
            isCastShadow: false,
            distance: 8000,
            isHelper: false,
            normalBias: 0.05,
            bias: 0.05
          }
        ],
        // 天空盒子
        skyBox: {
          type: 'skyBox',
          skyType: 'sphere',
          texture: 'http://10.0.3.10/ftthree/skybox/4.jpg',
          color: '',
          position: [0, 0, 0],
          rotation: [0, 0, 0],
          radius: 5000
        },
        // 雾化
        fog: {
          isOpen: false,
          color: '#0b1550',
          near: 500,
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

          dofEnabled: true, // 开启景深模糊
          dofFocus: 50.0, // 景深焦距
          dofAperture: 0.025, // 景深孔径
          dofMaxblur: 0.01, // 景深最大模糊程度

          unrealBloomEnabled: false, // 是否开启泛光
          bloomStrength: 5, // 泛光强度
          bloomRadius: 0, // 泛光半径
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
          key: 'cS_car',
          url: `/gongdi/che.glb`,
          depthTestState: true,
          depthWrite: true,
          isBloom: false,
          castShadow: true,
          receiveShadow: false,
          transparent: false,
          uvMap: [
            {
              name: `che_UV`,
              offset: {
                x: -0.003,
                y: 0
              }
            }
          ],
          opacity: 0,
          scale: [1, 1, 1],
          rotate: [0, 0, 0],
          envmapUrl: [],
          envMapIntensity: 1,
          bloomList: [],
          renderOrder: 0,
          meshs: []
        },
        {
          key: 'cS_diaota',
          url: `/gongdi/diaota.glb`,
          depthTestState: true,
          depthWrite: true,
          isBloom: true,
          castShadow: true,
          receiveShadow: false,
          transparent: false,
          opacity: 0,
          scale: [1, 1, 1],
          rotate: [0, 0, 0],
          envmapUrl: [],
          envMapIntensity: 1,
          bloomList: [],
          renderOrder: 0,
          meshs: []
        },
        {
          key: 'cS_lvwang',
          url: `/gongdi/lvwang.glb`,
          depthTestState: true,
          depthWrite: true,
          isBloom: false,
          castShadow: true,
          receiveShadow: true,
          transparent: true,
          opacity: 1.0,
          scale: [1, 1, 1],
          rotate: [0, 0, 0],
          envmapUrl: [],
          envMapIntensity: 1,
          bloomList: [],
          renderOrder: 0,
          meshs: []
        },
        {
          key: 'cS_jzbox',
          url: `/gongdi/JZ_box.glb`,
          depthTestState: true,
          depthWrite: true,
          isBloom: false,
          castShadow: true,
          receiveShadow: true,
          transparent: true,
          opacity: 0,
          envmapUrl: [],
          envMapIntensity: 1,
          bloomList: [],
          renderOrder: 0,
          meshs: []
        },
        {
          key: 'cS_peilou',
          url: `/gongdi/peilou.glb`,
          depthTestState: true,
          depthWrite: true,
          isBloom: false,
          castShadow: false,
          receiveShadow: false,
          transparent: true,
          opacity: 1.0,
          envmapUrl: [],
          envMapIntensity: 1,
          bloomList: [],
          renderOrder: 0,
          meshs: []
        },
        {
          key: 'cS_shengjiangji',
          url: `/gongdi/shengjiangji.glb`,
          depthTestState: true,
          depthWrite: true,
          isBloom: true,
          castShadow: true,
          receiveShadow: false,
          transparent: false,
          opacity: 0,
          scale: [1, 1, 1],
          rotate: [0, 0, 0],
          envmapUrl: [
            'http://10.0.3.10/ftthree/images/envmap/right.jpg',
            'http://10.0.3.10/ftthree/images/envmap/left.jpg',
            'http://10.0.3.10/ftthree/images/envmap/back.jpg',
            'http://10.0.3.10/ftthree/images/envmap/front.jpg',
            'http://10.0.3.10/ftthree/images/envmap/top.jpg',
            'http://10.0.3.10/ftthree/images/envmap/bottom.jpg'
          ],
          envMapIntensity: 1,
          bloomList: [],
          renderOrder: 0,
          meshs: []
        },
        {
          key: 'cS_shu',
          url: `/gongdi/shu.glb`,
          depthTestState: true,
          depthWrite: false,
          isBloom: false,
          castShadow: true,
          receiveShadow: false,
          transparent: true,
          opacity: 1.0,
          scale: [1, 1, 1],
          rotate: [0, 0, 0],
          envmapUrl: [],
          envMapIntensity: 1,
          bloomList: [],
          renderOrder: 0,
          meshs: []
        },
        {
          key: 'cS_zhenghe',
          url: `/gongdi/zhenghe.glb`,
          depthTestState: true,
          depthWrite: true,
          isBloom: true,
          castShadow: true,
          receiveShadow: true,
          transparent: false,
          opacity: 0,
          scale: [1, 1, 1],
          rotate: [0, 0, 0],
          envmapUrl: [],
          envMapIntensity: 1,
          bloomList: [],
          renderOrder: 0,
          meshs: []
        },
        {
          key: 'cS_zhuzi',
          url: `/gongdi/zhuzi.glb`,
          depthTestState: true,
          depthWrite: true,
          isBloom: true,
          castShadow: true,
          receiveShadow: true,
          transparent: false,
          opacity: 0,
          scale: [1, 1, 1],
          rotate: [0, 0, 0],
          envmapUrl: [],
          envMapIntensity: 1,
          bloomList: [],
          renderOrder: 0,
          meshs: []
        },
        {
          key: 'cS_dimian',
          url: `/gongdi/dimian.glb`,
          depthTestState: true,
          depthWrite: true,
          isBloom: false,
          castShadow: false,
          receiveShadow: true,
          transparent: false,
          opacity: 0,
          scale: [1, 1, 1],
          rotate: [0, 0, 0],
          envmapUrl: [],
          envMapIntensity: 1,
          bloomList: [],
          renderOrder: 0,
          meshs: []
        },
        {
          key: 'cS_dimian_da',
          url: `/gongdi/dimian_da.glb`,
          depthTestState: true,
          depthWrite: true,
          isBloom: false,
          castShadow: false,
          receiveShadow: true,
          transparent: false,
          opacity: 0,
          scale: [1, 1, 1],
          rotate: [0, 0, 0],
          envmapUrl: [],
          envMapIntensity: 1,
          bloomList: [],
          renderOrder: 0,
          meshs: []
        },
        {
          key: 'cS_di_houdu',
          url: `/gongdi/GD_di_houdu.glb`,
          depthTestState: true,
          depthWrite: true,
          isBloom: false,
          castShadow: true,
          receiveShadow: true,
          transparent: false,
          opacity: 0,
          scale: [1, 1, 1],
          rotate: [0, 0, 0],
          envmapUrl: [],
          envMapIntensity: 1,
          bloomList: [],
          renderOrder: 0,
          meshs: []
        },
        {
          key: 'cS_di_jt',
          url: `/gongdi/GD_di_jt.glb`,
          depthTestState: true,
          depthWrite: true,
          isBloom: false,
          castShadow: true,
          receiveShadow: true,
          transparent: true,
          alphaTest: 0.2,
          uvMap: [
            {
              name: `pPlane33`,
              offset: {
                x: -0.003,
                y: 0
              }
            }
          ],
          opacity: 1.0,
          scale: [1, 1, 1],
          rotate: [0, 0, 0],
          envmapUrl: [],
          envMapIntensity: 1,
          bloomList: [],
          renderOrder: 0,
          meshs: []
        },
        {
          key: 'cS_di_tx',
          url: `/gongdi/GD_di_tx.glb`,
          depthTestState: true,
          depthWrite: true,
          isBloom: false,
          castShadow: true,
          receiveShadow: true,
          transparent: true,
          opacity: 1.0,
          scale: [1, 1, 1],
          rotate: [0, 0, 0],
          envmapUrl: [],
          envMapIntensity: 1,
          bloomList: [],
          renderOrder: 0,
          meshs: []
        },
        {
          key: 'cS_FX',
          url: `/gongdi/GD_FX.glb`,
          depthTestState: true,
          depthWrite: true,
          isBloom: true,
          castShadow: false,
          receiveShadow: true,
          transparent: true,
          alphaTest: 0.1,
          uvMap: [
            {
              name: `GD_FX_H_4`,
              offset: {
                x: 0,
                y: -0.003
              }
            },
            {
              name: `GD_FX_L_4`,
              offset: {
                x: 0,
                y: -0.003
              }
            }
          ],
          opacity: 1.0,
          scale: [1, 1, 1],
          rotate: [0, 0, 0],
          envmapUrl: [],
          envMapIntensity: 1,
          bloomList: [],
          renderOrder: 0,
          meshs: []
        },
        {
          key: 'cS_LVDI',
          url: `/gongdi/GD_LVDI.glb`,
          depthTestState: true,
          depthWrite: true,
          isBloom: false,
          castShadow: false,
          receiveShadow: true,
          transparent: false,
          opacity: 0,
          scale: [1, 1, 1],
          rotate: [0, 0, 0],
          envmapUrl: [],
          envMapIntensity: 1,
          bloomList: [],
          renderOrder: 0,
          meshs: []
        },
        {
          key: 'cS_weilan',
          url: `/gongdi/weilan_01.glb`,
          depthTestState: true,
          depthWrite: true,
          isBloom: false,
          castShadow: true,
          receiveShadow: true,
          transparent: true,
          opacity: 1.0,
          scale: [1, 1, 1],
          rotate: [0, 0, 0],
          envmapUrl: [],
          envMapIntensity: 1,
          bloomList: [],
          renderOrder: 0,
          meshs: []
        }
      ],
      effects: [],
      effectComposers: [],
      animations: []
    }
  ],
  reloadModel: true
};
let viewer = null;
const callbackFn = () => {
  // return model;
  console.log('模型加载完成');
};
const indexedDBFn = () => {
  viewer.sceneConfig.addModelByConfig(sceneConfig.themeConfig[0].models, 'aa');
};
const container = document.querySelector('#app');
viewer = new Viewer(container, {
  config: sceneConfig,
  attribution: true,
  modelCallback: callbackFn,
  indexdDBCallback: indexedDBFn
});
window.viewer = viewer;

setTimeout(() => {
  viewer.sceneConfig.changeTheme(1, true);
}, 5000);
