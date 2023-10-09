/*
 * @Author: wenrongz 2920356983@qq.com
 * @Date: 2023-09-25 11:36:13
 * @LastEditors: wenrongz 2920356983@qq.com
 * @LastEditTime: 2023-10-07 16:07:19
 * @FilePath: \ftthree\test\volumeLight.js
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
 */
import { Viewer } from '../src/Viewer';
import { VolumeLightRenderer, VolumeLight } from '../src/light';
import { GlbLayer } from '../src/LoadService';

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

const glbLayer = new GlbLayer(viewer.renderer);
glbLayer.addGltfModel(
  'http://10.0.3.10/ftthree_resource/model/jianyu.gltf',
  'JZ',
  null,
  model => {
    viewer.scene.add(model);
  },
  false
);

const volumeLight = new VolumeLight(0xffffff, 50, 50, 2);
viewer.scene.add(volumeLight);
const vlRender = new VolumeLightRenderer(viewer.renderer, viewer.camera);
viewer.scene.addEventListener('beforeRender', vlRender.render.bind(vlRender));

// eslint-disable-next-line camelcase, consistent-return
const utils_forMaterial = (materials, callback) => {
  if (!callback || !materials) return false;
  if (Array.isArray(materials)) {
    materials.forEach((mat, i) => {
      callback(mat, i);
    });
  } else {
    callback(materials);
  }
};
if (volumeLight.isObject3D) {
  volumeLight.traverse(el => {
    if (el.isMesh) {
      utils_forMaterial(el.material, mtl => {
        vlRender.registerMaterial(mtl);
      });
    }
  });
  vlRender.registerLight(volumeLight);
}
