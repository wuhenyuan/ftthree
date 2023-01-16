// import { Raycaster, Vector2 } from 'three';
import { Viewer } from '../src/Viewer';
// import CSS3dBoard from '../src/Entity/Other/CSS3dBoard';
// import { bloom } from '../src/Postprocessing/bloom';
// import { setOutlineStyle, addOutLineObject } from '../src/Postprocessing/outLine';
import lightsky from './assets/img/8.jpg';
// import buildingSplit from '../src/Animation/buildingSplit';

const sceneConfig = {
  staticSourceUrl: `http://10.0.3.10/lizhenIOC`,
  themeConfig: [
    {
      // 相机配置
      cameraConfig: {
        from: {
          position: [65.75020330760023, 31.47008294566596, -83.98766554550949],
          target: [37.55592502592154, -0.3296450394260547, 23.46802359971628]
        },
        to: {
          position: [65.75020330760023, 31.47008294566596, -83.98766554550949],
          target: [37.55592502592154, -0.3296450394260547, 23.46802359971628]
        },
        dollySpeed: 0.2, // 滚轮速度
        truckSpeed: 0.3, // 拖动速度
        polarRotateSpeed: 0.1, // 极转速度
        azimuthRotateSpeed: 0.1, // 方位角旋转速度
        dampingFactor: 0.8, // 阻尼因子
        draggingDampingFactor: 0.25, // 拖拽阻尼因子
        fov: 45, // 视场角
        viewDistanceMin: 1, // 最小可视距离
        viewDistanceMax: 100000, // 最大可视距离
        distanceMin: 1, // 裁剪面最小距离
        distanceMax: 1000, // 裁剪面最大距离
        inclinationAngleMin: -90, // 最小俯仰角
        inclinationAngleMax: -10, // 最大俯仰角
        flyTime: 2
      },
      // 场景基础环境（渲染器，灯光，天空盒，雾化，后处理配置）
      environment: {
        renderer: {
          exposure: 0.6,
          shadowEnabled: true, // 是否开启阴影
          type: 'aces',
          envType: 'none',
          envUrl: '',
          pixelRatio: 1.5
        },
        // 灯光
        lights: [
          {
            type: 'ambientLight',
            intensity: 0.3,
            color: 0xffffff,
            visible: true
          },
          {
            name: 'directionalLight11',
            type: 'sunLight',
            color: '#ffcc99',
            intensity: 10,
            mapSize: 2048,
            bias: 43.12,
            near: 0,
            far: 1000,
            isCastShadow: true,
            position: [100, 100, -100],
            target: [0, 0, 0],
            focus: 0.2,
            isHelper: false
          },
          {
            name: 'lensFlare1',
            type: 'lensFlare',
            isLensflare: true,
            lensDistance: 1,
            size: 1
          }
        ],
        // 天空盒子
        skyBox: {
          type: 'skyBox',
          skyType: 'sphere',
          texture: lightsky, // '../night6.jpg'  || ''../assets/skybox/day/'   球形天空盒路径规范/box天空路径规范
          color: '',
          position: [0, -120, 0],
          rotation: [0, -7.5, 0],
          radius: 2000
        },
        // 雾化
        fog: {
          isOpen: false,
          color: '#0b1550',
          near: 1,
          far: 10000
        },
        // 后处理（泛光，抗锯齿，gamma校正等）
        postProcessing: {
          enabled: false, // 是否开启后处理
          smaaEnabled: true,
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
          dofMaxblur: 0.01, // 景深最大模糊程度

          unrealBloomEnabled: true, // 是否开启泛光
          bloomRadius: 1, // 泛光半径
          bloomStrength: 0.5, // 泛光强度
          bloomThreshold: 0.01,

          lutEnabled: false, // lut滤镜是否开启
          lutIntensity: 1, // lut强度
          lutType: 'Lenox 340', // lut滤镜类型
          lutUrl: '../assets/lut',

          outlineEnabled: false, // 是否开启外轮廓高亮
          gammaEnabled: false // 是否开启颜色校正
        }
      },
      // 该主题需要加载的模型
      models: [
        {
          key: 'shu',
          url: `/glb/shu.glb`,
          depthTestState: true,
          depthWrite: true,
          isBloom: false,
          bloomList: [], // 泛光模型列表
          castShadow: true,
          receiveShadow: true,
          transparent: true,
          position: [0, 0, 0],
          opacity: 1.0,
          scale: [1, 1, 1],
          rotate: [0, 0, 0],
          envmapUrl: [],
          envMapIntensity: 1,
          renderOrder: 0,
          isChange: false, // 如果设置为false，则不进行材质修改的遍历
          animation: {
            isOpen: false
          },
          visible: true
        },
        {
          key: 'guangmu',
          url: `/glb/gm.glb`,
          depthTestState: true,
          depthWrite: true,
          isBloom: false,
          bloomList: [], // 泛光模型列表
          castShadow: false,
          receiveShadow: false,
          transparent: true,
          position: [0, 0, 0],
          opacity: 1.0,
          scale: [1, 1, 1],
          rotate: [0, 0, 0],
          envmapUrl: [],
          envMapIntensity: 1,
          renderOrder: 0,
          isChange: false,
          visible: true
          // 如果设置为false，则不进行材质修改的遍历
        },
        {
          key: 'peiloushu',
          url: `/glb/shizishu.glb`,
          depthTestState: true,
          depthWrite: true,
          isBloom: false,
          bloomList: [], // 泛光模型列表
          castShadow: true,
          receiveShadow: true,
          transparent: true,
          position: [0, 0, 0],
          opacity: 1.0,
          scale: [1, 1, 1],
          rotate: [0, 0, 0],
          envmapUrl: [],
          envMapIntensity: 1,
          renderOrder: 0,
          isChange: false, // 如果设置为false，则不进行材质修改的遍历
          animation: {
            isOpen: false
          },
          visible: true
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

// setTimeout(() => {
//   viewer.sceneConfig.changeTheme(1, true);
// }, 5000);
