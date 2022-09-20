import { Raycaster, Vector2 } from 'three';
import { Viewer } from '../src/Viewer';
import CSS3dBoard from '../src/Entity/Other/CSS3dBoard';
// import { bloom } from '../src/Postprocessing/bloom';
import { setOutlineStyle, addOutLineObject } from '../src/Postprocessing/outLine';
import lightsky from '../src/assets/map/lightsky.jpg';

const sceneConfig = {
  staticSourceUrl: `http://10.0.3.10/danling_ioc`,
  themeConfig: [
    {
      // 相机配置以及相机控制器配置
      cameraConfig: {
        from: {
          position: [1218.9087194196297, 875.733220081881, -849.3033162218836],
          target: [0, 0, 0]
        },
        to: {
          position: [1445.6271421037197, 825.8624990346727, 1653.7061110986303],
          target: [1300.524673371595, -149.70496618554142, 379.30941854207435]
        },
        maxDistance: 7500,
        dollySpeed: 0.05,
        truckSpeed: 1,
        polarRotateSpeed: 1,
        azimuthRotateSpeed: 1,
        dampingFactor: 0.5,
        draggingDampingFactor: 0.25,
        near: 1,
        far: 200000
      },
      // 场景基础环境（渲染器，灯光，天空盒，雾化，后处理配置）
      environment: {
        renderer: {
          isAmientLight: true,
          intensity: 1.5,
          exposure: 0.8,
          isInitBloom: false, // 初始化是否开启泛光,
          shadowEnabled: true // 是否开启阴影
        },
        lights: [
          {
            type: 'ambientLight',
            intensity: 4,
            color: 0xffffff,
            visible: false
          },
          {
            name: 'spotLight-main',
            type: 'spotLight',
            color: 0xffffff,
            intensity: 6,
            position: [40000, 64000, 40000],
            rotate: [0, 1.711, 0],
            distance: 200000.0,
            isCastShadow: true,
            isHelper: false,
            // normalBias: 0.0000005,
            bias: -0.00000028 // 0.00000000000000001
          },
          {
            name: 'spotLight-reflect',
            type: 'spotLight',
            color: 0xffffff,
            // angle: 1.191,
            intensity: 2,
            position: [7000, 10200, 5000],
            rotate: [0, 0, 0],
            distance: 12000,
            isCastShadow: false,
            isHelper: false
          },
          {
            name: 'spotLight-back',
            type: 'spotLight',
            color: 0xffffff,
            intensity: 0.5,
            position: [-40000, 64000, -40000],
            rotate: [0, -1.711, 0],
            distance: 3000000,
            isCastShadow: false,
            isHelper: false
          },
          {
            name: 'spotLight-auxiliary',
            type: 'spotLight',
            color: 0xffffff,
            intensity: 0.5,
            position: [-40000, 64000, 40000],
            rotate: [0, 1.711 / 2, 0],
            distance: 3000000,
            isCastShadow: false,
            isHelper: false
          }
        ],
        skybox: {
          isVisible: true,
          radius: 50000,
          texture: lightsky,
          isUpdate: true,
          position: [0, 0, 0],
          rotation: [0, 0, 0]
        },
        fog: {
          isOpen: false,
          color: 0x4a90e2,
          near: 100,
          far: 10000
          // density: 0.00002
        },
        postProcessing: {
          enabled: true, // 是否开启后处理
          outlineEnabled: false, // 是否开启外轮廓高亮
          bloomRadius: 1, // 泛光半径
          bloomStrength: 1, // 泛光强度
          bloomThreshold: 0.1,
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
      // 该主题需要加载的模型
      models: [
        {
          key: 'baimo',
          url: `/glb/baimo.glb`,
          depthTestState: true,
          depthWrite: true,
          isBloom: false,
          bloomList: [], // 泛光模型列表
          castShadow: true,
          receiveShadow: true,
          transparent: true,
          position: [0, 0, 0],
          opacity: 0,
          scale: [1, 1, 1],
          rotate: [0, -1.571, 0],
          envmapUrl: []
        },
        {
          key: 'cunzhuang',
          url: `/glb/cunzhuang.glb`,
          depthTestState: true,
          depthWrite: true,
          isBloom: false,
          bloomList: [], // 泛光模型列表
          castShadow: true,
          receiveShadow: true,
          transparent: true,
          position: [0, -10, 0],
          opacity: 0,
          scale: [1, 1, 1],
          rotate: [0, -1.571, 0],
          envmapUrl: []
        },
        {
          key: 'shu',
          url: `/glb/shu.glb`,
          depthTestState: true,
          depthWrite: true,
          isBloom: false,
          bloomList: [], // 泛光模型列表
          castShadow: false,
          receiveShadow: false,
          transparent: true,
          position: [0, -15, 0],
          opacity: 0,
          scale: [1, 1, 1],
          rotate: [0, -1.571, 0],
          envmapUrl: []
        }
      ],
      // 精灵图，镜面等，持续扩展中
      effects: []
    }
  ],
  reloadModel: false
};
const callbackFn = model => {
  return model;
};
const container = document.querySelector('#app');
const viewer = new Viewer(container, { config: sceneConfig, modelCallback: callbackFn });
window.viewer = viewer;

const initClickEvent = () => {
  const { canvas, camera, scene } = viewer;
  const raycaster = new Raycaster();
  const mouse = new Vector2();
  canvas.addEventListener(
    'click',
    event => {
      mouse.x = (event.offsetX / canvas.clientWidth) * 2 - 1;
      mouse.y = -(event.offsetY / canvas.clientHeight) * 2 + 1;
      raycaster.setFromCamera(mouse, camera);
      const intersects = raycaster.intersectObjects(scene.children, true);
      if (intersects[0]) {
        console.log(intersects[0]);
        setOutlineStyle(viewer.composer, {
          edgeStrength: 8, // 沟边深浅
          edgeGlow: 0.5, // 光晕
          edgeThickness: 1.5, // 粗细
          pulsePeriod: 2, // 闪烁 （1、2、3、4、5...闪烁，数字越大频率越慢）
          visibleEdgeColor: 0x0042ff, // 沟边颜色
          hiddenEdgeColor: 0x000000 // 被挡住的颜色
        });
        addOutLineObject(viewer.composer, intersects[0].object.parent);
      }
    },
    false
  );
};

initClickEvent();
const labelData = [
  { label: '16栋', position: [1274.4865481958357, 150.06235812968399, 407.1462515322023] },
  { label: '5栋', position: [1390.007669240627, 210.07112879592364, 402.8269832315833] }
];

labelData.map(item => {
  // 创建css3d
  const css3d = new CSS3dBoard({
    name: 'roadlabelboard',
    faceCamera: true,
    innerHTML: `<div class="xiaoqu-label" userData="${item.label}">
     <div class="board-content board-text">${item.label}</div>
   </div><div class="xiaoqu-label-bottom"></div>
   `,
    className: 'roadlabelboard',
    scale: [0.1, 0.1, 0.1],
    show: true,
    pointerEvents: 'none',
    renderOrder: 20,
    position: item.position,
    height: item.position[1],
    isZoom: true,
    click: evt => {
      let outLineObj = null;
      if (evt.currentTarget.textContent.includes('5栋')) {
        outLineObj = viewer.scene.getChildByName('fangzi_01');
        viewer.cameraControl.setLookAt(
          1601.5687420108725,
          235.65182082243751,
          675.3825438500323,
          1274.0007187457186,
          -73.73428342014796,
          307.182238655953,
          3
        );
      } else if (evt.currentTarget.textContent.includes('16栋')) {
        outLineObj = viewer.scene.getChildByName('fangzi_02');
        viewer.cameraControl.setLookAt(
          1123.5128371085473,
          341.8080331214903,
          647.2705653355898,
          1331.9203780389284,
          -76.7149113186047,
          352.33980320801925,
          3
        );
      }
      setOutlineStyle(viewer.composer, {
        edgeStrength: 8, // 沟边深浅
        edgeGlow: 0.5, // 光晕
        edgeThickness: 1.5, // 粗细
        pulsePeriod: 2, // 闪烁 （1、2、3、4、5...闪烁，数字越大频率越慢）
        visibleEdgeColor: 0x0042ff, // 沟边颜色
        hiddenEdgeColor: 0x000000 // 被挡住的颜色
      });
      addOutLineObject(viewer.composer, outLineObj);
    },
    zoomOptions: {
      ascale: 3,
      visibleZoom: 0
    }
  });
  viewer.addEntityLayer([css3d], 'css3d');
});
