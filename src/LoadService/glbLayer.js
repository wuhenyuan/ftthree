/*
 * @Author: wenrongz 2920356983@qq.com
 * @Date: 2022-05-09 17:35:19
 * @LastEditors: wenrongz 2920356983@qq.com
 * @LastEditTime: 2022-05-20 11:57:40
 * @FilePath: \ftthree\src\LoadService\glbLayer.js
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
 */
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader';
import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader';
// import * as THREE from 'three';

/**
 * @description glb模型图层
 */
class GlbLayer {
  constructor() {
    this.initLoader();
  }

  initLoader() {
    const workerUrl = `./draco/`;
    this.gltfLoader = new GLTFLoader();
    const dracoLoader = new DRACOLoader();
    dracoLoader.setDecoderPath(workerUrl);
    dracoLoader.setDecoderConfig({ type: 'js' });
    dracoLoader.preload();
    this.gltfLoader.setDRACOLoader(dracoLoader);
  }

  /**
   * @description 加载glb或者是gltf格式的模型
   * @param {string} url - glb地址
   * @param {string} key - glb图层名称
   * @param {object} config - 需要存储在glb的要素信息
   * @param {Function} callback - 回调函数（返回模型以及模型动画）
   */
  addGltfModel(url, key, config, callback) {
    // const that = this;
    this.gltfLoader.load(url, obj => {
      const { scene, animations } = obj;
      scene.name = key;
      scene.userData.config = config;
      // that.modelGroup.add(scene);
      // scene.rotateX(Math.PI / 2);
      callback(scene, animations);
    });
  }
}
export default GlbLayer;
