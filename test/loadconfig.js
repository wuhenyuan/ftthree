import { Raycaster, Vector2 } from 'three';
import { Viewer } from '../src/Viewer';
import CSS3dBoard from '../src/Entity/Other/CSS3dBoard';
// import { bloom } from '../src/Postprocessing/bloom';
import { setOutlineStyle, addOutLineObject } from '../src/Postprocessing/outLine';
import lightsky from '../src/assets/map/lightsky.jpg';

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
        maxDistance: 60469,
        minDistance: 800,
        dollySpeed: 0.4,
        truckSpeed: 0.6,
        polarRotateSpeed: 0.4,
        azimuthRotateSpeed: 0.4,
        dampingFactor: 0.4,
        draggingDampingFactor: 0.25,
        // dollySpeed: 0.8,
        // truckSpeed: 0.8,
        // polarRotateSpeed: 0.6,
        // azimuthRotateSpeed: 0.6,
        // dampingFactor: 0.3,
        // draggingDampingFactor: 0.1,
        near: 100,
        far: 5000000
      },
      // 场景基础环境（渲染器，灯光，天空盒，雾化，后处理配置）
      environment: {
        renderer: {
          isAmientLight: true,
          intensity: 1.5,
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
        skybox: {
          isVisible: true,
          radius: 600000,
          texture: lightsky,
          type: 'sphere',
          rotation: [0, Math.PI / 2, 0],
          // rotation: [ 0, Math.PI / 2, 0],
          isUpdate: true,
          position: [0, 0, 0]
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
          bloomRadius: 0.01, // 泛光半径
          bloomStrength: 0.05, // 泛光强度
          bloomThreshold: 0.1,
          dofEnabled: false, // 景深
          unrealBloomEnabled: true, // 是否开启泛光
          saoEnabled: false,
          fxaaEnabled: true, // 是否开启抗锯齿
          ssaoEnabled: false, // 环境光遮蔽
          ssrDistance: 0,
          ssrThickness: 0,
          ssrEnabled: false, // 是否开启环境反射
          gammaEnabled: true,
          smaaEnabled: true
        }
      },
      // 该主题需要加载的模型
      models: [
        // {
        //   key: 'zhulou',
        //   url: `/model/SM_PL.glb`,
        //   depthTestState: true,
        //   depthWrite: true,
        //   isBloom: false,
        //   bloomList: [], // 泛光模型列表
        //   castShadow: false,
        //   receiveShadow: false,
        //   transparent: true,
        //   position: [0, 0, 0],
        //   opacity: 1.0,
        //   renderOrder: 10,
        //   scale: [1, 1, 1],
        //   rotate: [0, 0, 0],
        //   envmapUrl: []
        // },
        {
          key: 'peilou',
          url: `/model/SM_PL.glb`,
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
        // {
        //   key: 'dimian_da',
        //   url: `/model/dimian_da.glb`,
        //   depthTestState: true,
        //   depthWrite: true,
        //   isBloom: false,
        //   bloomList: [], // 泛光模型列表
        //   castShadow: false,
        //   receiveShadow: true,
        //   transparent: true,
        //   position: [0, 0, 0],
        //   opacity: 1.0,
        //   scale: [100, 100, 100],
        //   rotate: [0, 0, 0],
        //   envmapUrl: []
        // },
        // {
        //   key: 'di_houdu',
        //   url: `/model/GD_di_houdu.glb`,
        //   depthTestState: true,
        //   depthWrite: true,
        //   isBloom: false,
        //   bloomList: [], // 泛光模型列表
        //   castShadow: false,
        //   receiveShadow: true,
        //   transparent: true,
        //   position: [0, 0, 0],
        //   opacity: 1.0,
        //   scale: [100, 100, 100],
        //   rotate: [0, 0, 0],
        //   envmapUrl: []
        // },
        // {
        //   key: 'di_jt',
        //   url: `/model/GD_di_jt.glb`,
        //   depthTestState: true,
        //   depthWrite: true,
        //   isBloom: false,
        //   bloomList: [], // 泛光模型列表
        //   castShadow: false,
        //   receiveShadow: true,
        //   transparent: true,
        //   position: [0, 0, 0],
        //   opacity: 1.0,
        //   scale: [100, 100, 100],
        //   rotate: [0, 0, 0],
        //   envmapUrl: []
        // },
        // {
        //   key: 'di_tx',
        //   url: `/model/GD_di_tx.glb`,
        //   depthTestState: true,
        //   depthWrite: true,
        //   isBloom: false,
        //   bloomList: [], // 泛光模型列表
        //   castShadow: false,
        //   receiveShadow: true,
        //   transparent: true,
        //   position: [0, 0, 0],
        //   opacity: 1.0,
        //   scale: [100, 100, 100],
        //   rotate: [0, 0, 0],
        //   envmapUrl: []
        // },
        // {
        //   key: 'LVDI',
        //   url: `/model/GD_LVDI.glb`,
        //   depthTestState: true,
        //   depthWrite: true,
        //   isBloom: false,
        //   bloomList: [], // 泛光模型列表
        //   castShadow: false,
        //   receiveShadow: true,
        //   transparent: true,
        //   position: [0, 0, 0],
        //   opacity: 1.0,
        //   scale: [100, 100, 100],
        //   rotate: [0, 0, 0],
        //   envmapUrl: []
        // },
        {
          key: 'GD_FX',
          url: `/model/GD_FX.glb`,
          depthTestState: true,
          depthWrite: true,
          isBloom: false,
          bloomList: [], // 泛光模型列表
          castShadow: false,
          receiveShadow: true,
          transparent: true,
          position: [0, 0, 0],
          opacity: 1.0,
          scale: [100, 100, 100],
          rotate: [0, 0, 0],
          envmapUrl: [],
          uvMap: [
            { name: `GD_FX_H_4`, offset: { x: 0, y: -0.001 } },
            { name: `GD_FX_L_4`, offset: { x: 0, y: -0.001 } }
          ]
        },
        {
          key: 'shu',
          url: `/model/SHU.glb`,
          depthTestState: true,
          depthWrite: true,
          isBloom: false,
          bloomList: [], // 泛光模型列表
          castShadow: true,
          receiveShadow: false,
          transparent: true,
          renderOrder: 12,
          uvMap: [],
          alphaTest: 0.2,
          position: [0, 0, 0],
          opacity: 1.0,
          scale: [1, 1, 1],
          rotate: [0, 0, 0],
          envmapUrl: []
        },
        {
          key: 'highLightBox',
          url: `/model/XINGYE_BOX.glb`,
          depthTestState: true,
          depthWrite: true,
          isBloom: true,
          bloomList: ['Box035'], // 泛光模型列表
          castShadow: false,
          receiveShadow: false,
          transparent: true,
          alphaTest: 0.2,
          position: [0, 0, 0],
          opacity: 1.0,
          uvMap: [],
          scale: [100, 100, 100],
          rotate: [0, 0, 0],
          envmapUrl: []
        },
        {
          key: 'highLightSmallBox',
          url: `/model/BOX_FUJIA.glb`,
          depthTestState: true,
          depthWrite: true,
          isBloom: true,
          bloomList: ['SM_BOX_01', 'SM_BOX_02'], // 泛光模型列表
          castShadow: false,
          receiveShadow: false,
          transparent: true,
          alphaTest: 0.2,
          position: [0, 0, 0],
          opacity: 1.0,
          uvMap: [],
          scale: [1, 1, 1],
          rotate: [0, 0, 0],
          envmapUrl: []
        },
        {
          key: 'SM_jianzhu',
          url: `/model/SM_jianzhu.glb`,
          depthTestState: true,
          depthWrite: true,
          isBloom: false,
          bloomList: [], // 泛光模型列表
          castShadow: true,
          receiveShadow: true,
          transparent: false,
          alphaTest: 0.2,
          position: [0, 0, 0],
          opacity: 1.0,
          uvMap: [],
          scale: [1, 1, 1],
          rotate: [0, 0, 0],
          // envmapUrl: [],
          envmapUrl: [
            `http://10.0.3.10/xingyebank/hdr/right.jpg`,
            `http://10.0.3.10/xingyebank/hdr/left.jpg`,
            `http://10.0.3.10/xingyebank/hdr/back.jpg`,
            `http://10.0.3.10/xingyebank/hdr/front.jpg`,
            `http://10.0.3.10/xingyebank/hdr/top.jpg`,
            `http://10.0.3.10/xingyebank/hdr/bottom.jpg`
          ],
          // envmapUrl: [
          //   `${resourceServerUrl}/hdr2/posx1.png`,
          //   `${resourceServerUrl}/hdr2/negx1.png`,
          //   `${resourceServerUrl}/hdr2/posy1.png`,
          //   `${resourceServerUrl}/hdr2/negy1.png`,
          //   `${resourceServerUrl}/hdr2/posz1.png`,
          //   `${resourceServerUrl}/hdr2/negz1.png`
          // ],
          envMapIntensity: 2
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
        maxDistance: 3300, // 相机最远距离
        dollySpeed: 0.8, // 滚轮速度
        truckSpeed: 0.8, // 拖动速度
        polarRotateSpeed: 0.8, // 极转速度
        azimuthRotateSpeed: 0.8, // 方位角旋转速度
        dampingFactor: 0.4, // 阻力系数
        draggingDampingFactor: 0.25, // 拖动阻尼系数
        near: 1,
        far: 50000
      },
      // 场景基础环境（渲染器，灯光，天空盒，雾化，后处理配置）
      environment: {
        renderer: {
          isAmientLight: true,
          intensity: 1.5,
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
        skybox: {
          isVisible: true,
          radius: 5000,
          texture: lightsky,
          isUpdate: true,
          startPolarAngle: 0,
          polarAngle: Math.PI,
          color: '#ffffff',
          rotation: [0, 2.266, 0],
          position: [100000, 98000, 100000]
        },
        // 雾化
        fog: {
          isOpen: false,
          color: 0x0b1550,
          near: 1,
          far: 10000
        },
        // 后处理（泛光，抗锯齿，gamma校正等）
        postProcessing: {
          enabled: false, // 是否开启后处理
          outlineEnabled: false, // 是否开启外轮廓高亮
          bloomRadius: 0, // 泛光半径
          bloomStrength: 5, // 泛光强度
          bloomThreshold: 0.1,
          dofEnabled: false, // 景深
          unrealBloomEnabled: false, // 是否开启泛光
          saoEnabled: false,
          fxaaEnabled: false, // 是否开启抗锯齿
          ssaoEnabled: false, // 环境光遮蔽
          ssrDistance: 0,
          ssrThickness: 0,
          ssrEnabled: false, // 是否开启环境反射
          gammaEnabled: false,
          smaaEnabled: false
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
    },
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
        maxDistance: 60469,
        minDistance: 800,
        dollySpeed: 0.4,
        truckSpeed: 0.6,
        polarRotateSpeed: 0.4,
        azimuthRotateSpeed: 0.4,
        dampingFactor: 0.4,
        draggingDampingFactor: 0.25,
        near: 100,
        far: 5000000
      },
      // 场景基础环境（渲染器，灯光，天空盒，雾化，后处理配置）
      environment: {
        renderer: {
          isAmientLight: true,
          intensity: 1.5,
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
        skybox: {
          isVisible: true,
          radius: 600000,
          texture: lightsky,
          type: 'sphere',
          rotation: [0, Math.PI / 2, 0],
          isUpdate: true,
          position: [0, 0, 0]
        },
        fog: {
          isOpen: false,
          color: 0x4a90e2,
          near: 100,
          far: 10000
          // density: 0.00002
        },
        postProcessing: {
          enabled: false, // 是否开启后处理
          outlineEnabled: false, // 是否开启外轮廓高亮
          bloomRadius: 0.01, // 泛光半径
          bloomStrength: 0.05, // 泛光强度
          bloomThreshold: 0.1,
          dofEnabled: false, // 景深
          unrealBloomEnabled: true, // 是否开启泛光
          saoEnabled: false,
          fxaaEnabled: true, // 是否开启抗锯齿
          ssaoEnabled: false, // 环境光遮蔽
          ssrDistance: 0,
          ssrThickness: 0,
          ssrEnabled: false, // 是否开启环境反射
          gammaEnabled: true,
          smaaEnabled: true
        }
      },
      // 该主题需要加载的模型
      models: [
        // {
        //   key: 'peilou',
        //   url: `/model/SM_PL.glb`,
        //   depthTestState: true,
        //   depthWrite: true,
        //   isBloom: false,
        //   bloomList: [], // 泛光模型列表
        //   castShadow: false,
        //   receiveShadow: false,
        //   transparent: true,
        //   position: [0, 0, 0],
        //   opacity: 1.0,
        //   renderOrder: 13,
        //   scale: [1, 1, 1],
        //   rotate: [0, 0, 0],
        //   envmapUrl: []
        // },
        // {
        //   key: 'GD_FX',
        //   url: `/model/GD_FX.glb`,
        //   depthTestState: true,
        //   depthWrite: true,
        //   isBloom: false,
        //   bloomList: [], // 泛光模型列表
        //   castShadow: false,
        //   receiveShadow: true,
        //   transparent: true,
        //   position: [0, 0, 0],
        //   opacity: 1.0,
        //   scale: [100, 100, 100],
        //   rotate: [0, 0, 0],
        //   envmapUrl: [],
        //   uvMap: [
        //     { name: `GD_FX_H_4`, offset: [ 0, -0.001 } },
        //     { name: `GD_FX_L_4`, offset: [ 0, -0.001 } }
        //   ]
        // },
        {
          key: 'zhangjiang_shu',
          url: `/model/shanghai/shu.glb`,
          depthTestState: true,
          depthWrite: true,
          isBloom: false,
          bloomList: [], // 泛光模型列表
          castShadow: true,
          receiveShadow: false,
          transparent: true,
          // renderOrder: 12,
          uvMap: [],
          alphaTest: 0.2,
          position: [0, 0, 0],
          opacity: 1.0,
          scale: [100, 100, 100],
          rotate: [0, 0, 0],
          envmapUrl: []
        },
        // {
        //   key: 'highLightBox',
        //   url: `/model/XINGYE_BOX.glb`,
        //   depthTestState: true,
        //   depthWrite: true,
        //   isBloom: true,
        //   bloomList: ['Box035'], // 泛光模型列表
        //   castShadow: false,
        //   receiveShadow: false,
        //   transparent: true,
        //   alphaTest: 0.2,
        //   position: [0, 0, 0],
        //   opacity: 1.0,
        //   uvMap: [],
        //   scale: [100, 100, 100],
        //   rotate: [0, 0, 0],
        //   envmapUrl: []
        // },
        // {
        //   key: 'highLightSmallBox',
        //   url: `/model/BOX_FUJIA.glb`,
        //   depthTestState: true,
        //   depthWrite: true,
        //   isBloom: true,
        //   bloomList: ['SM_BOX_01', 'SM_BOX_02'], // 泛光模型列表
        //   castShadow: false,
        //   receiveShadow: false,
        //   transparent: true,
        //   alphaTest: 0.2,
        //   position: [0, 0, 0],
        //   opacity: 1.0,
        //   uvMap: [],
        //   scale: [1, 1, 1],
        //   rotate: [0, 0, 0],
        //   envmapUrl: []
        // },
        {
          key: 'zhangjiangBuilding',
          url: `/model/shanghai/zhangjiang_jianzhu.glb`,
          depthTestState: true,
          depthWrite: true,
          isBloom: false,
          bloomList: [], // 泛光模型列表
          castShadow: true,
          receiveShadow: true,
          transparent: false,
          alphaTest: 0.2,
          position: [0, 0, 0],
          opacity: 1.0,
          uvMap: [],
          scale: [100, 100, 100],
          rotate: [0, 0, 0],
          envmapUrl: [],
          // envmapUrl: [
          //   `${resourceServerUrl}/hdr/right.jpg`,
          //   `${resourceServerUrl}/hdr/left.jpg`,
          //   `${resourceServerUrl}/hdr/back.jpg`,
          //   `${resourceServerUrl}/hdr/front.jpg`,
          //   `${resourceServerUrl}/hdr/top.jpg`,
          //   `${resourceServerUrl}/hdr/bottom.jpg`
          // ],
          envMapIntensity: 2
        }
      ],
      // 精灵图，镜面等，持续扩展中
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
