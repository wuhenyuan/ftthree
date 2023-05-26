/*
 * @Author: wenrongz 2920356983@qq.com
 * @Date: 2022-07-27 16:10:34
 * @LastEditors: wenrongz 2920356983@qq.com
 * @LastEditTime: 2023-05-26 18:08:18
 * @FilePath: \ftthree\test\rain.js
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
 *
 *
 */
import { Viewer } from '../src/Viewer';
import { BlueMaterial } from '../src/Postprocessing';

const container = document.querySelector('#app');
const viewer = new Viewer(container, {
  config: {
    staticSourceUrl: `http://10.0.3.10/ftthree/model/`,
    themeConfig: [
      {
        // 相机配置
        cameraConfig: {
          from: {
            position: [288.69858433978555, 24.166233812739655, -28.33793483034146],
            target: [10.328215295740744, 0, 4.042643814842877]
          },
          to: {
            position: [288.69858433978555, 24.166233812739655, -28.33793483034146],
            target: [10.328215295740744, 0, 4.042643814842877]
          },
          dollySpeed: 0.05,
          truckSpeed: 1,
          polarRotateSpeed: 1, // 极性旋转速度
          azimuthRotateSpeed: 1, // 水平角旋转速度
          dampingFactor: 0.5, // 阻尼因子
          draggingDampingFactor: 0.25, // 拖拽阻尼因子
          fov: 45, // 视场角
          viewDistanceMin: 1, // 最小可视距离 near
          viewDistanceMax: 50000, // 最大可视距离 far
          distanceMin: 1, // 裁剪面最小距离 mindistance
          distanceMax: 3000, // 裁剪面最大距离  maxdistance
          inclinationAngleMin: -90, // 最小俯仰角
          inclinationAngleMax: 90, // 最大俯仰角
          flyTime: 1
        },
        environment: {
          renderer: {
            exposure: 1,
            shadowEnabled: true // 是否开启阴影
          },
          lights: [
            {
              type: 'ambientLight',
              intensity: 1,
              color: 0xffffff,
              visible: true
            },
            {
              name: 'sunLight1',
              type: 'sunLight',
              isCastShadow: false,
              isHelper: false,
              color: 0xffffff,
              intensity: 20,
              high: 100,
              angle: 180,
              bias: 75,
              definition: 2048,
              scope: 50
            }
          ],
          skyBox: {
            type: 'skyBox',
            skyType: 'sphere',
            texture: 'http://10.0.3.10/ftthree/skybox/4.jpg',
            color: '',
            position: [0, 0, 0],
            rotation: [0, 0, 0],
            radius: 6000
          },
          fog: {
            isOpen: false,
            color: '#4a90e2',
            near: 10,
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
            key: 'cbd0',
            url: `cbd0.glb`,
            depthTestState: true,
            depthWrite: true,
            isBloom: false,
            castShadow: false,
            receiveShadow: false,
            transparent: true,
            position: [0, 0, 0],
            opacity: 1.0,
            scale: [0.5, 0.5, 0.5],
            rotate: [0, 0, 0],
            envmapUrl: [],
            envMapIntensity: 1,
            bloomList: [],
            renderOrder: 0,
            meshs: []
          }
        ],
        effects: []
      }
    ],
    reloadModel: true
  }
});

window.viewer = viewer;

const blueparam = {
  UseBlue: true,
  Height0: 0,
  Height1: 90,
  Height2: 300,
  Height3: 264,
  Alpha: 0,
  Color0: '#64d1eb',
  Color1: '#21364a',
  Color2: '#2b629a',
  Color3: '#3d77c0',
  Alpha0: 0.9,
  Alpha1: 0.7,
  Alpha2: 0.5,
  Alpha3: 0.6
};

setTimeout(() => {
  const list = [];
  viewer.scene.children[4].traverse(children => {
    if (children.isMesh && children.name !== 'Rectangle001') {
      list.push(children);
    }
  });
  const blue = new BlueMaterial();
  blue.switchMaterial(list, true, blueparam);
}, 8000);
