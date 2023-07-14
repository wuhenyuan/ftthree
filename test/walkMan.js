/*
 * @Author: wenrongz 2920356983@qq.com
 * @Date: 2022-07-27 16:10:34
 * @LastEditors: wenrongz 2920356983@qq.com
 * @LastEditTime: 2023-07-14 10:25:48
 * @FilePath: \ftthree\test\rain.js
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
 *
 *
 */
import { Mesh, PlaneGeometry, MeshPhongMaterial } from 'three';
import { Viewer } from '../src/Viewer';
import { GlbLayer, WalkMan } from '../src/LoadService';

const container = document.querySelector('#app');
const viewer = new Viewer(container, {
  center: [0, 0],
  height: 1000,
  composer: {
    enabled: true, // 是否开启后处理

    ssrEnabled: true, // 是否开启环境反射
    ssrPosition: [0, -1, 0],
    ssrRadius: 10000,
    ssrDistance: 10, // 最大距离
    ssrThickness: 0.5, // 环境反射厚度

    ssaoEnabled: false, //  全局投影
    ssaoRadius: 12.32, // 全局投影半径
    ssaoMinDistance: 0.001, // 全局投影最小距离
    ssaoMaxDistance: 0.3, // 全局投影最大距离

    dofEnabled: false, // 开启景深模糊
    dofFocus: 50.0, // 景深焦距
    dofAperture: 0.025, // 景深孔径
    dofMaxblur: 0.01, // 景深最大模糊程度我

    unrealBloomEnabled: true, // 是否开启泛光
    bloomStrength: 0.5, // 泛光强度
    bloomRadius: 0.3, // 泛光半径
    bloomThreshold: 0.3, // 泛光线性衰减

    lutEnabled: false, // lut滤镜是否开启
    lutIntensity: 1, // lut强度
    lutType: 'Lenox 340', // lut滤镜类型
    lutUrl: '../assets/lut',

    outlineEnabled: false, // 是否开启外轮廓高亮
    gammaEnabled: false // 是否开启颜色校正
  }
});

window.viewer = viewer;

const glbLayer = new GlbLayer(viewer.renderer);
// 人行走模式的回调函数
const callback = (man, mesh) => {
  console.log(man, mesh);
};
// 人行走路径
const paths = [
  {
    name: '廖华',
    ID: '0828',
    phone: '134****4320',
    department: '商务部',
    job: '商务总监',
    online: '离岗',
    picture: 'json/picture/0828.jpg',
    path: [
      [-354.35844895790547, 5.915823036682923, 356.66982270014705],
      [-356.92788276139635, 5.915671060060959, 721.281699832909]
    ]
  },
  {
    name: '张童川',
    ID: '0834',
    phone: '136****2799',
    department: '安保部',
    job: '前门保安',
    online: '在岗',
    picture: 'json/picture/0828.jpg',
    path: [
      [-330.47937040001733, 4.450217499828447, 284.30350502124634],
      [76.33878987891056, 4.450216685938689, 290.74352311963236]
    ]
  },
  {
    name: '李娟',
    ID: '4522',
    phone: '184****9341',
    department: '策划部',
    job: '运营总监',
    online: '在岗',
    picture: 'json/picture/0828.jpg',
    path: [
      [64.01158023609554, 4.450253632290733, -564.548509945038],
      [-490.6987676150655, 4.450253708021303, -566.2810234554]
    ]
  },
  {
    name: '刘文彬',
    ID: '0011',
    phone: '189****0157',
    department: '策划部',
    job: '副总经理',
    online: '在岗',
    picture: 'json/picture/0828.jpg',
    path: [
      [231.17835255748173, 5.914964591565877, -590.1795524623831],
      [512.7121517407461, 5.91482073104089, -338.34745379623746]
    ]
  },
  {
    name: '刘文彬1',
    ID: '0011',
    phone: '189****0157',
    department: '策划部',
    job: '副总经理',
    online: '在岗',
    picture: 'json/picture/0828.jpg',
    path: [
      [-577.4574451816989, 4.450248790702103, -417.78625389169383],
      [-590.7987978583553, 4.450227152939006, 55.7980839705139]
    ]
  }
];
const list = [];
const walkMan = new WalkMan({
  viewer,
  updateValue: 0.01,
  turnTime: 500,
  interval: 10000
});
glbLayer.addGltfModel(
  'http://10.0.3.10/ftthree_resource/model/cbd0.glb',
  'zhongzhuanzhan',
  null,
  model => {
    viewer.scene.add(model);
    model.scale.set(10, 10, 10);
    model.traverse(child => {
      if (child.isMesh) {
        list.push(child);
      }
    });
    console.log(list);
    const geometry = new PlaneGeometry(10000, 10000);
    const mesh = new Mesh(
      geometry,
      new MeshPhongMaterial({ color: '0x888888', specular: 0x101010 })
    );
    mesh.rotateX(-Math.PI / 2);
    mesh.position.set(0, -1, 0);
    viewer.scene.add(mesh);
    walkMan.addWalkMan({
      url: 'http://10.0.3.10/ftthree/model/walk/walk.gltf',
      scale: [0.1, 0.1, 0.1],
      paths,
      callback
    });
  }
);
