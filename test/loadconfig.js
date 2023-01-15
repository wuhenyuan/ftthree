import { Raycaster, Vector2 } from 'three';
import { Viewer } from '../src/Viewer';
// import CSS3dBoard from '../src/Entity/Other/CSS3dBoard';
// import { bloom } from '../src/Postprocessing/bloom';
// import { setOutlineStyle, addOutLineObject } from '../src/Postprocessing/outLine';
import lightsky from '../src/assets/map/lightsky.jpg';
import buildingSplit from '../src/Animation/buildingSplit';

const sceneConfig = {
  staticSourceUrl: `http://10.0.3.10/xingyebank`,
  themeConfig: [
    {
      // 相机配置以及相机控制器配置
      cameraConfig: {
        from: {
          position: [6476.169606033393, 6910.428765446063, 16261.864497144717],
          target: [6335.2071717165845, 4547.9297755095495, -1235.2876861699376]
        },
        to: {
          position: [6476.169606033393, 6910.428765446063, 16261.864497144717],
          target: [6335.2071717165845, 4547.9297755095495, -1235.2876861699376]
        },
        dollySpeed: 0.4,
        truckSpeed: 0.6,
        polarRotateSpeed: 0.4,
        azimuthRotateSpeed: 0.4,
        dampingFactor: 0.4,
        draggingDampingFactor: 0.25,
        fov: 45, // 视场角
        viewDistanceMin: 800, // 最小可视距离
        viewDistanceMax: 60469, // 最大可视距离
        distanceMin: 1, // 裁剪面最小距离
        distanceMax: 3000, // 裁剪面最大距离
        inclinationAngleMin: -90, // 最小俯仰角
        inclinationAngleMax: 90, // 最大俯仰角
        flyTime: 1
      },
      // 场景基础环境（渲染器，灯光，天空盒，雾化，后处理配置）
      environment: {
        renderer: {
          exposure: 0.3,
          shadowEnabled: true // 是否开启阴影
        },
        lights: [
          {
            type: 'amientLight',
            intensity: 0.2,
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
            distance: 3000000,
            isCastShadow: true,
            isHelper: false
            // normalBias: 0.05,
            // bias: 0.05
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
        skyBox: {
          type: 'skyBox',
          skyType: 'sphere',
          texture: lightsky,
          color: '',
          position: [0, 0, 0],
          rotation: [0, 0, 0],
          radius: 30000
        },
        fog: {
          isOpen: false,
          color: '#4a90e2',
          near: 100,
          far: 10000
          // density: 0.00002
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
          bloomRadius: 0.01, // 泛光半径
          bloomStrength: 0.05, // 泛光强度
          bloomThreshold: 0.1,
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
          key: 'L01',
          url: `/model/shinei_01.glb`,
          depthTestState: true,
          depthWrite: true,
          isBloom: false,
          bloomList: [], // 泛光模型列表
          castShadow: false,
          receiveShadow: false,
          transparent: true,
          position: [0, 0, 0],
          opacity: 1.0,
          renderOrder: 13,
          scale: [1, 1, 1],
          rotate: [0, 0, 0],
          envmapUrl: []
        },
        {
          key: 'L02',
          url: `/model/shinei_02.glb`,
          depthTestState: true,
          depthWrite: true,
          isBloom: false,
          bloomList: [], // 泛光模型列表
          castShadow: false,
          receiveShadow: true,
          transparent: true,
          position: [0, 100, 0],
          opacity: 1.0,
          scale: [1, 1, 1],
          rotate: [0, 0, 0],
          envmapUrl: []
        },
        {
          key: 'L03',
          url: `/model/shinei_03.glb`,
          depthTestState: true,
          depthWrite: true,
          isBloom: false,
          bloomList: [], // 泛光模型列表
          castShadow: false,
          receiveShadow: true,
          transparent: true,
          position: [0, 200, 0],
          opacity: 1.0,
          scale: [1, 1, 1],
          rotate: [0, 0, 0],
          envmapUrl: []
        }
      ],
      // 精灵图，镜面等，持续扩展中
      effects: []
    },
    {
      // 相机配置
      cameraConfig: {
        from: {
          position: [99978.92713414661, 102529.57404747904, 102476.0092776379],
          target: [99958.06895014048, 100564.75485150369, 99887.26372381907]
        },
        to: {
          position: [99992.12099853711, 101968.17689218282, 102007.91421956863],
          target: [99992.68057343941, 100510.17240044834, 100053.20580457657]
        },

        dollySpeed: 0.8, // 滚轮速度
        truckSpeed: 0.8, // 拖动速度
        polarRotateSpeed: 0.8, // 极转速度
        azimuthRotateSpeed: 0.8, // 方位角旋转速度
        dampingFactor: 0.4, // 阻力系数
        draggingDampingFactor: 0.25, // 拖动阻尼系数
        fov: 45, // 视场角
        viewDistanceMin: 1, // 最小可视距离
        viewDistanceMax: 50000, // 最大可视距离
        distanceMin: 1, // 裁剪面最小距离
        distanceMax: 3300, // 裁剪面最大距离
        inclinationAngleMin: -90, // 最小俯仰角
        inclinationAngleMax: 90, // 最大俯仰角
        flyTime: 1
      },
      // 场景基础环境（渲染器，灯光，天空盒，雾化，后处理配置）
      environment: {
        renderer: {
          exposure: 0.5,
          shadowEnabled: true // 是否开启阴影
        },
        // 灯光
        lights: [
          {
            type: 'amientLight',
            intensity: 0.68,
            color: 0xffffff,
            visible: true
          },
          {
            name: 'spotLight1',
            type: 'pointLight',
            color: 0xffffff,
            intensity: 4.36,
            position: {
              x: 102000,
              y: 96000,
              z: 104000
            },
            isCastShadow: true,
            distance: 10000,
            isHelper: false
          },
          {
            name: 'spotLight2',
            type: 'pointLight',
            color: 0xd9edff,
            intensity: 3.75,
            position: {
              x: 98000,
              y: 103000,
              z: 105700
            },
            isCastShadow: false,
            distance: 10000,
            isHelper: false
          }
        ],
        // 天空盒子
        skyBox: {
          type: 'skybox',
          skyType: 'sphere',
          texture: lightsky,
          color: '',
          rotation: [0, 2.266, 0],
          position: [100000, 98000, 100000],
          radius: 5000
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
      // 该主题需要加载的模型
      models: (() => {
        const floorList = [];
        for (let index = 1; index < 32; index += 1) {
          let result;
          if (index < 10) {
            result = `0${index}`;
          } else {
            result = index;
          }
          floorList.push({
            key: `mainFloor_${result}`,
            url: `/model/shinei_${index === 21 || index === 11 ? '11_21' : result}.glb`,
            depthTestState: true,
            depthWrite: true,
            isBloom: false,
            bloomList: [], // 泛光模型列表
            castShadow: true,
            receiveShadow: false,
            transparent: true,
            uvMap: [],
            alphaTest: 0.2,
            position: [100000, 100000, 100000],
            opacity: 1.0,
            scale: [1, 1, 1],
            rotate: [0, 0, 0],
            envmapUrl: []
          });
        }
        const eastFloorList = [];
        const westFloorList = [];
        for (let index = 1; index < 8; index += 1) {
          eastFloorList.push({
            key: `eastFloor_0${index}`,
            url: `/model/east/${index}F.glb`,
            depthTestState: true,
            depthWrite: true,
            isBloom: false,
            bloomList: [], // 泛光模型列表
            castShadow: true,
            receiveShadow: false,
            transparent: true,
            uvMap: [],
            alphaTest: 0.2,
            position: [100000, 100000, 100000],
            opacity: 1.0,
            scale: [1, 1, 1],
            rotate: [0, 0, 0],
            envmapUrl: []
          });
        }
        for (let index = 1; index < 6; index += 1) {
          westFloorList.push({
            key: `westFloor_0${index}`,
            url: `/model/west/${index}F.glb`,
            depthTestState: true,
            depthWrite: true,
            isBloom: false,
            bloomList: [], // 泛光模型列表
            castShadow: true,
            receiveShadow: false,
            transparent: true,
            uvMap: [],
            alphaTest: 0.2,
            position: [100000, 100000, 100000],
            opacity: 1.0,
            scale: [1, 1, 1],
            rotate: [0, 0, 0],
            envmapUrl: []
          });
        }
        // const floorIndex = [];
        // for (let index = 2; index < 32; index += 1) {
        //   const del = [7, 11, 12, 16, 21, 27];
        //   if (!del.includes(index)) {
        //     floorIndex.push(index < 10 ? `0${index}` : index);
        //   }
        // }
        // const floorList = floorIndex.map((index) => {
        //   return {
        //     key: `floor_${index}`,
        //     url: `/model/shinei_${index}.glb`,
        //     depthTestState: true,
        //     depthWrite: true,
        //     isBloom: false,
        //     bloomList: [], // 泛光模型列表
        //     castShadow: true,
        //     receiveShadow: false,
        //     transparent: true,
        //     uvMap: [],
        //     alphaTest: 0.2,
        //     position: [100000, 100000, 100000],
        //     opacity: 1.0,
        //     scale: [1, 1, 1],
        //     rotate: [0, 0, 0],
        //     envmapUrl: []
        //   };
        // });
        return [
          {
            key: 'insideFrame',
            url: `/model/waikuang.glb`,
            depthTestState: true,
            depthWrite: true,
            isBloom: false,
            bloomList: [], // 泛光模型列表
            castShadow: true,
            receiveShadow: false,
            transparent: true,
            uvMap: [],
            alphaTest: 0.2,
            position: [100000, 100013, 100000],
            opacity: 1.0,
            scale: [1, 1, 1],
            rotate: [0, 0, 0],
            envmapUrl: []
          },
          ...floorList,
          ...eastFloorList,
          ...westFloorList
        ];
      })(),
      effects: []
    }
  ],
  reloadModel: false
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

const list = ['L01', 'L02', 'L03']; // 楼层数组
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
        for (let i = 0; i < list.length; i++) {
          if (
            intersects[0].object.userData.config &&
            intersects[0].object.userData.config.key.indexOf(list[i]) === 0
          ) {
            buildingSplit(viewer, list[i], [200, 0, 0], 500); // 点击楼层抽出该楼层
          } else {
            buildingSplit(viewer, list[i], [0, 0, 0], 300); // 点击楼层抽出该楼层
          }
        }
      }
    },
    false
  );
};

initClickEvent();
