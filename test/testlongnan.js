import { Viewer } from '../src/Viewer';
// import { bloom } from '../src/Postprocessing/bloom';

const sceneConfig = {
  staticSourceUrl: `http://10.0.3.10/longnanIOC`,
  themeConfig: [
    {
      // 相机配置
      cameraConfig: {
        from: {
          position: [673.4300525983757, 10049.664808964213, -348.0177804860367],
          target: [182.93003387700006, 70.58326533276123, 73.10129672188636]
        },
        to: {
          position: [1003976.8118570822, 1000233.7250389584, 1006288.1854397948],
          target: [1003865.6759670925, 1000127.8876998314, 1006057.117815757]
        },
        maxDistance: 2000,
        dollySpeed: 0.05,
        truckSpeed: 1,
        polarRotateSpeed: 1,
        azimuthRotateSpeed: 1,
        dampingFactor: 0.5,
        draggingDampingFactor: 0.1,
        near: 1,
        far: 50000
      },
      environment: {
        renderer: {
          exposure: 1,
          shadowEnabled: false // 是否开启阴影
        },
        lights: [
          {
            type: 'amientLight',
            intensity: 0.2,
            color: 0xffffff,
            visible: true
          },
          {
            name: 'huxingtulight',
            type: 'spotLight',
            color: 0xfff4e0,
            intensity: 1.43,
            position: [1005719.92, 1002081, 1007687.17],
            target: [1003719, 1000081, 1005687],
            distance: 8000,
            isCastShadow: false,
            isHelper: false
          },
          {
            name: 'directionalLight1',
            type: 'directionalLight',
            color: 0xfff4e0,
            intensity: 0.3,
            position: [7000, 40000, 10000],
            isCastShadow: false,
            isHelper: false
          }
        ],
        skybox: {
          isVisible: true,
          radius: 20000,
          texture: `http://10.0.3.10/longnanIOC/img/lightsky.jpg`,
          isUpdate: true,
          position: [1000000, 1000000, 1000000],
          rotation: [0, 0, 0]
        },
        fog: {
          isOpen: true,
          color: 0xcadee8,
          near: 10,
          far: 5000
        },
        postProcessing: {
          enabled: false, // 是否开启后处理
          outlineEnabled: false, // 是否开启外轮廓高亮
          bloomRadius: 0.4, // 泛光半径
          bloomStrength: 2, // 泛光强度
          dofEnabled: false, // 景深
          unrealBloomEnabled: true, // 是否开启泛光
          saoEnabled: false,
          fxaaEnabled: false, // 是否开启抗锯齿
          ssaoEnabled: false, // 环境光遮蔽
          ssrDistance: 0,
          ssrThickness: 0,
          ssrEnabled: false, // 是否开启环境反射
          gammaEnabled: false,
          smaaEnabled: true
        }
      },
      models: [
        {
          key: 'longnan_dm',
          url: `/glb/longnan_dm.glb`,
          depthTestState: true,
          depthWrite: true,
          isBloom: false,
          castShadow: true,
          receiveShadow: true,
          transparent: true,
          position: [0, 0, 0],
          opacity: 1.0,
          scale: [1, 1, 1],
          rotate: [0, 0, 0],
          uvMap: [],
          envmapUrl: [],
          envMapIntensity: 1,
          bloomList: [],
          animation: {
            isOpen: false,
            speed: 0.02
          },
          renderOrder: 0
        },
        {
          key: 'longnanJKQ',
          url: `/glb/SM_LN_DM.glb`,
          depthTestState: true,
          depthWrite: true,
          isBloom: false,
          castShadow: true,
          receiveShadow: true,
          transparent: true,
          position: [1000000, 1000000, 1000000],
          opacity: 1.0,
          scale: [1, 1, 1],
          rotate: [0, 0, 0],
          uvMap: [],
          envmapUrl: [
            `http://10.0.3.10/longnanIOC/hdr/right.jpg`,
            `http://10.0.3.10/longnanIOC/hdr/right.jpg`,
            `http://10.0.3.10/longnanIOC/hdr/right.jpg`,
            `http://10.0.3.10/longnanIOC/hdr/right.jpg`,
            `http://10.0.3.10/longnanIOC/hdr/right.jpg`,
            `http://10.0.3.10/longnanIOC/hdr/right.jpg`
          ],
          envMapIntensity: 0.2,
          bloomList: [],
          animation: {
            isOpen: false,
            speed: 0.02
          },
          renderOrder: 2
        },
        {
          key: 'longnanJKQ_JZ',
          url: `/glb/SM_LN_JZ.glb`,
          depthTestState: true,
          depthWrite: true,
          isBloom: false,
          castShadow: true,
          receiveShadow: false,
          transparent: true,
          position: [1000000, 1000000, 1000000],
          opacity: 1.0,
          scale: [1, 1, 1],
          rotate: [0, 0, 0],
          uvMap: [],
          envmapUrl: [
            `http://10.0.3.10/longnanIOC/hdr/right.jpg`,
            `http://10.0.3.10/longnanIOC/hdr/right.jpg`,
            `http://10.0.3.10/longnanIOC/hdr/right.jpg`,
            `http://10.0.3.10/longnanIOC/hdr/right.jpg`,
            `http://10.0.3.10/longnanIOC/hdr/right.jpg`,
            `http://10.0.3.10/longnanIOC/hdr/right.jpg`
          ],
          envMapIntensity: 0.5,
          bloomList: [],
          animation: {
            isOpen: false,
            speed: 0.02
          },
          renderOrder: 2
        },
        {
          key: 'longnanJKQ_BOX',
          url: `/glb/SM_LN_JZ_BOX.glb`,
          depthTestState: true,
          depthWrite: true,
          isBloom: false,
          castShadow: true,
          receiveShadow: true,
          transparent: true,
          position: [1000000, 1000000, 1000000],
          opacity: 1.0,
          scale: [1, 1, 1],
          rotate: [0, 0, 0],
          uvMap: [],
          envmapUrl: [],
          envMapIntensity: 1,
          bloomList: [],
          animation: {
            isOpen: false,
            speed: 0.02
          },
          renderOrder: 2
        },
        {
          key: 'shu2',
          url: `/glb/SM_LN_SHU.glb`,
          depthTestState: false,
          depthWrite: false,
          isBloom: false,
          castShadow: false,
          receiveShadow: false,
          transparent: true,
          position: [1000000, 1000000, 1000000],
          opacity: 1.0,
          scale: [1, 1, 1],
          rotate: [0, 0, 0],
          uvMap: [],
          isChange: false,
          // envmapUrl: [
          //   `${resourceServerUrl}/hdr/write.jpg`,
          //   `${resourceServerUrl}/hdr/write.jpg`,
          //   `${resourceServerUrl}/hdr/write.jpg`,
          //   `${resourceServerUrl}/hdr/write.jpg`,
          //   `${resourceServerUrl}/hdr/write.jpg`,
          //   `${resourceServerUrl}/hdr/write.jpg`
          // ],
          // envMapIntensity: 0,
          envmapUrl: [],
          envMapIntensity: 1,
          bloomList: [],
          animation: {
            isOpen: false,
            speed: 0.02
          },
          renderOrder: 2,
          alphaTest: 0.2
        }
      ],
      effects: []
    }
  ],
  reloadModel: false
};
let viewer = null;
const callbackFn = model => {
  return model;
};
const indexedDBFn = () => {
  viewer.sceneConfig.addModelByConfig(sceneConfig.themeConfig[0].models, 'aa');
};
const container = document.querySelector('#app');
viewer = new Viewer(container, {
  config: sceneConfig,
  modelCallback: callbackFn,
  indexdDBCallback: indexedDBFn
});
window.viewer = viewer;
