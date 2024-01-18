/*
 * @Author: wenrongz 2920356983@qq.com
 * @Date: 2022-07-27 16:10:34
 * @LastEditors: wenrongz 2920356983@qq.com
 * @LastEditTime: 2024-01-18 19:56:47
 * @FilePath: \ftthree\test\rain.js
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
 *
 *
 */
import { Viewer } from '../src/Viewer';
import lightsky from './assets/img/8.jpg';

const sceneConfig = {
  staticSourceUrl: `http://10.0.3.10/ftthree/model`,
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
          enabled: true, // 是否开启后处理
          outlineEnabled: false, // 是否开启外轮廓高亮
          bloomRadius: 0.1, // 泛光半径
          bloomStrength: 1, // 泛光强度
          dofEnabled: false, // 景深
          unrealBloomEnabled: false, // 是否开启泛光
          saoEnabled: false,
          ssaoEnabled: false, // 环境光遮蔽
          ssrDistance: 0,
          ssrThickness: 0,
          ssrEnabled: false, // 是否开启环境反射
          gammaEnabled: false,
          smaaEnabled: false,
          distortEnabled: false,
          distortIntensity: 0.9,
          edgeBlurEnabled: false,
          edgeIntensity: 0.57,
          edgeRadius: 0.78,
          circleSweepEnabled: false,
          cirCenter: [5, 0, 5],
          innerRadius: 5,
          outerRadius: 100,
          fillType: 0,
          fillColor: '#E0FFFF',
          fxaaEnabled: true
        }
      },
      // 该主题需要加载的模型
      models: [
        {
          key: 'shu',
          url: `/jianyu.gltf`,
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
// const options = {
//   maxRange: 50,
//   scanRange: 0,
//   scanWidth: 0.1,
//   lineSb: 1,
//   lineWidth: 0.002,
//   scanColor: 0xff,
//   scanLineColor: 0xff0000
// };

// const sweepBuilding = new SweepBuilding(viewer, options);

// // 加载建筑
// sweepBuilding.enabled(true);
// const glbLayer = new GlbLayer(viewer.renderer);
// glbLayer.addGltfModel(
//   'http://10.0.3.10/ftthree/model/jianyu.gltf',
//   'JZ',
//   null,
//   model => {
//     const city = model.children[2];
//     viewer.scene.add(city);
//     const sweepBuilding = new SweepBuilding(viewer, options);

//     // 加载建筑
//     sweepBuilding.enabled(true);
//   },
//   false
// );
