import { Viewer } from '../src/Viewer';

const sceneConfig = {
  staticSourceUrl: `http://10.0.3.10/xingyebank`,
  themeConfig: [
    {
      name: '状态1',
      environment: {
        skyBox: {
          skyType: 'sphere',
          type: 'skybox',
          imageType: 'default',
          texture: 'http://10.0.3.10/sceneEditor/image/lightsky.jpg',
          position: [0, 0, 0],
          rotateY: 0,
          radius: 6000,
          distance: 10000,
          color: 'rgba(210,210,210,1)',
          envSourceUrl: 'http://10.0.3.10/sceneEditor/envmap'
        },
        lights: [
          {
            index: '4dd07431-99e4-4dd8-9393-073c52705685',
            tabsName: '灯光1',
            type: 'directionalLight',
            intensity: 3.8,
            color: 'rgba(210,210,210,1)',
            distance: 1000,
            rotateY: -180,
            rotateX: -50,
            angle: 60,
            position: [1000, 1000, 1000],
            target: [0, 0, 0],
            isCastShadow: true,
            bias: 0.002,
            mapSize: '512,512',
            radius: 100,
            isHelper: true
          },
          {
            index: '43635eb4-3d1e-4023-8ab3-8a32f6dacdd1',
            tabsName: '灯光2',
            type: 'directionalLight',
            intensity: 3.8,
            color: 'rgba(255,255,255,1)',
            distance: 1000,
            rotateY: -180,
            rotateX: -50,
            angle: 60,
            position: [1000, 1000, 1000],
            target: [0, 0, 0],
            isCastShadow: true,
            bias: 0.002,
            mapSize: '512,512',
            radius: 100,
            isHelper: true
          },
          {
            index: 'c895b298-bbb7-40a1-b7d0-5df166535e3f',
            tabsName: '灯光3',
            type: 'ambientLight',
            intensity: 0,
            color: 'rgba(255,255,255,1)',
            distance: 1000,
            rotateY: -180,
            rotateX: -50,
            angle: 60,
            position: [1000, 1000, 1000],
            target: [0, 0, 0],
            isCastShadow: true,
            bias: 0.002,
            mapSize: '512,512',
            radius: 100,
            isHelper: true
          }
        ],
        fog: {
          isOpen: false,
          color: 'rgba(210,210,210,1)',
          near: 1,
          far: 10000
        },
        renderer: {
          isAmientLight: false,
          intensity: 1.5,
          exposure: 0.7,
          shadowEnabled: true
        },
        postProcessing: {
          enabled: true,
          ssrEnabled: false,
          ssrDistance: 0,
          ssrThickness: 0,
          ssaoEnabled: false,
          ssaoRadius: 5,
          ssaoMinDistance: 0.001,
          ssaoMaxDistance: 10,
          dofEnabled: false,
          dofFocus: 50,
          dofAperture: 0.025,
          dofMaxblur: 0.01,
          unrealBloomEnabled: false,
          bloomStrength: 5,
          bloomRadius: 0,
          bloomThreshold: 0.3,
          lutEnabled: true,
          lutIntensity: 1,
          lutType: 'Lenox 340',
          lutUrl: 'http://10.0.3.10/sceneEditor/lut',
          outlineEnabled: false,
          gammaEnabled: false
        },
        spaceEffect: [],
        camera: {
          autoRotate: false,
          position: [0, 0, 0],
          target: [0, 0, 0],
          fov: 50,
          near: 1,
          far: 1000000,
          minDistance: 1,
          maxDistance: 1000000,
          minRotateX: -90,
          maxRotateX: 90,
          flyTime: 1.5,
          limitedShow: false,
          limitedRadius: 1000,
          cameraRotateY: 0,
          cameraRotateX: -26,
          cameraDistance: 110,
          dollySpeed: 1,
          truckSpeed: 1,
          polarRotateSpeed: 0.1,
          azimuthRotateSpeed: 0.1,
          dampingFactor: 0.8,
          draggingDampingFactor: 0.25
        }
      },
      models: []
    },
    {
      name: '状态2',
      environment: {
        skyBox: {
          skyType: 'sphere',
          type: 'skybox',
          imageType: 'default',
          texture: 'http://10.0.3.10/sceneEditor/image/lightsky.jpg',
          position: [0, 0, 0],
          rotateY: 0,
          radius: 6000,
          distance: 10000,
          color: 'rgba(210,210,210,1)',
          envSourceUrl: 'http://10.0.3.10/sceneEditor/envmap'
        },
        lights: [
          {
            index: '4dd07431-99e4-4dd8-9393-073c52705685',
            tabsName: '灯光1',
            type: 'directionalLight',
            intensity: 3.8,
            color: 'rgba(210,210,210,1)',
            distance: 1000,
            rotateY: -180,
            rotateX: -50,
            angle: 60,
            position: [1000, 1000, 1000],
            target: [0, 0, 0],
            isCastShadow: true,
            bias: 0.002,
            mapSize: '512,512',
            radius: 100,
            isHelper: true
          },
          {
            index: '43635eb4-3d1e-4023-8ab3-8a32f6dacdd1',
            tabsName: '灯光2',
            type: 'directionalLight',
            intensity: 3.8,
            color: 'rgba(255,255,255,1)',
            distance: 1000,
            rotateY: -180,
            rotateX: -50,
            angle: 60,
            position: [1000, 1000, 1000],
            target: [0, 0, 0],
            isCastShadow: true,
            bias: 0.002,
            mapSize: '512,512',
            radius: 100,
            isHelper: true
          },
          {
            index: 'c895b298-bbb7-40a1-b7d0-5df166535e3f',
            tabsName: '灯光3',
            type: 'ambientLight',
            intensity: 0,
            color: 'rgba(255,255,255,1)',
            distance: 1000,
            rotateY: -180,
            rotateX: -50,
            angle: 60,
            position: [1000, 1000, 1000],
            target: [0, 0, 0],
            isCastShadow: true,
            bias: 0.002,
            mapSize: '512,512',
            radius: 100,
            isHelper: true
          }
        ],
        fog: {
          isOpen: false,
          color: 'rgba(210,210,210,1)',
          near: 1,
          far: 10000
        },
        renderer: {
          isAmientLight: false,
          intensity: 1.5,
          exposure: 0.7,
          shadowEnabled: true
        },
        postProcessing: {
          enabled: true,
          ssrEnabled: false,
          ssrDistance: 0,
          ssrThickness: 0,
          ssaoEnabled: false,
          ssaoRadius: 5,
          ssaoMinDistance: 0.001,
          ssaoMaxDistance: 10,
          dofEnabled: false,
          dofFocus: 50,
          dofAperture: 0.025,
          dofMaxblur: 0.01,
          unrealBloomEnabled: false,
          bloomStrength: 5,
          bloomRadius: 0,
          bloomThreshold: 0.3,
          lutEnabled: true,
          lutIntensity: 2.8,
          lutType: 'Lenox 340',
          lutUrl: 'http://10.0.3.10/sceneEditor/lut',
          outlineEnabled: false,
          gammaEnabled: false
        },
        spaceEffect: [],
        camera: {
          autoRotate: false,
          position: [0, 0, 0],
          target: [0, 0, 0],
          fov: 50,
          near: 1,
          far: 1000000,
          minDistance: 1,
          maxDistance: 1000000,
          minRotateX: -90,
          maxRotateX: 90,
          flyTime: 1.5,
          limitedShow: false,
          limitedRadius: 1000,
          cameraRotateY: 0,
          cameraRotateX: -26,
          cameraDistance: 110,
          dollySpeed: 1,
          truckSpeed: 1,
          polarRotateSpeed: 0.1,
          azimuthRotateSpeed: 0.1,
          dampingFactor: 0.8,
          draggingDampingFactor: 0.25
        }
      },
      models: []
    }
  ],
  reloadModel: false
};
let viewer = null;
const callbackFn = model => {
  return model;
};
const indexedDBFn = () => {};
const container = document.querySelector('#app');
viewer = new Viewer(container, {
  config: sceneConfig,
  attribution: false,
  modelCallback: callbackFn,
  indexdDBCallback: indexedDBFn
});
window.viewer = viewer;
