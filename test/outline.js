/*
 * @Author: wenrongz 2920356983@qq.com
 * @Date: 2022-07-27 16:10:34
 * @LastEditors: wenrongz 2920356983@qq.com
 * @LastEditTime: 2023-11-14 15:18:06
 * @FilePath: \ftthree\test\rain.js
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
 *
 *
 */
import { Viewer } from '../src/Viewer';
import { GlbLayer } from '../src/LoadService';

const container = document.querySelector('#app');
const viewer = new Viewer(container, {
  center: [0, 0],
  height: 1000,
  composer: {
    enabled: false, // 是否开启后处理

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

    unrealBloomEnabled: false, // 是否开启泛光
    bloomStrength: 0.5, // 泛光强度
    bloomRadius: 0.3, // 泛光半径
    bloomThreshold: 0.3, // 泛光线性衰减

    lutEnabled: false, // lut滤镜是否开启
    lutIntensity: 1, // lut强度
    lutType: 'Lenox 340', // lut滤镜类型
    lutUrl: '../assets/lut',

    outlineEnabled: true, // 是否开启外轮廓高亮
    gammaEnabled: false // 是否开启颜色校正
  }
});

window.viewer = viewer;

const glbLayer = new GlbLayer(viewer.renderer);

glbLayer.addGltfModel(
  'http://10.0.3.10/ftthree_resource/model/yyztmx.glb',
  'zhongzhuanzhan',
  null,
  model => {
    viewer.scene.add(model);
    model.scale.set(10, 10, 10);
  }
);
