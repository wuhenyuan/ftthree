/*
 * @Author: wenrongz 2920356983@qq.com
 * @Date: 2022-07-27 16:10:34
 * @LastEditors: wenrongz 2920356983@qq.com
 * @LastEditTime: 2023-06-09 18:05:33
 * @FilePath: \ftthree\test\rain.js
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
 *
 *
 */
import { Viewer } from '../src/Viewer';
import { GlbLayer } from '../src/LoadService';
import { EffectGround } from '../src/Entity/Plane';

const container = document.querySelector('#app');
const viewer = new Viewer(container, {
  center: [2730.1555598713994, 5758.534270168915],
  height: 1135.3844851921494,
  composer: {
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
    smaaEnabled: true,
    distortEnabled: false,
    distortIntensity: 0.9,
    edgeBlurEnabled: false,
    edgeIntensity: 0.57,
    edgeRadius: 0.78
  }
});

window.viewer = viewer;
// viewer.renderer.near = 0.01;
// viewer.renderer.far = 1000;
// viewer.ambientLight.intensity = 0.4;

const ground = new EffectGround({
  name: 'effectGround',
  radius: 5000,
  speed: 0.05
});
viewer.addEntityLayer([ground], 'effect1');

const glbLayer = new GlbLayer(viewer.renderer);
glbLayer.addGltfModel(
  'http://10.0.3.10/ftthree/model/JZ-1.glb',
  'JZ',
  null,
  model => {
    viewer.scene.add(model);
  },
  false
);
