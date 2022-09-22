/*
 * @Author: wenrongz 2920356983@qq.com
 * @Date: 2022-07-27 16:10:34
 * @LastEditors: wenrongz 2920356983@qq.com
 * @LastEditTime: 2022-09-22 16:55:26
 * @FilePath: \ftthree\test\rain.js
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
 *
 *
 */
import { Viewer } from '../src/Viewer';
import { GlbLayer } from '../src/LoadService';

const container = document.querySelector('#app');
const viewer = new Viewer(container, {
  center: [145.17910991023237, -14.5785643898229],
  height: 300
  //   composer: {
  //     enabled: false, // 是否开启后处理
  //     outlineEnabled: false, // 是否开启外轮廓高亮
  //     bloomRadius: 0.1, // 泛光半径
  //     bloomStrength: 1, // 泛光强度
  //     dofEnabled: false, // 景深
  //     unrealBloomEnabled: true, // 是否开启泛光
  //     saoEnabled: false,
  //     fxaaEnabled: false, // 是否开启抗锯齿
  //     ssaoEnabled: false, // 环境光遮蔽
  //     ssrDistance: 0,
  //     ssrThickness: 0,
  //     ssrEnabled: false, // 是否开启环境反射
  //     gammaEnabled: false,
  //     smaaEnabled: true
  //   }
});

window.viewer = viewer;
// viewer.ambientLight.intensity = 0.4;

const glbLayer = new GlbLayer(viewer.renderer);
glbLayer.addGltfModel(
  'http://10.0.3.10/ftthree/model/instancing/SM_LN_SHU_cs.glb',
  'SM_LN_SHU',
  null,
  model => {
    viewer.scene.add(model);
    model.traverse(node => {
      if (node.isMesh) {
        // eslint-disable-next-line no-param-reassign
        node.material.depthWrite = !node.material.transparent;
      }
    });
    console.log(model);
  }
);
