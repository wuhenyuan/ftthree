/*
 * @Author: wenrongz 2920356983@qq.com
 * @Date: 2022-05-09 17:35:19
 * @LastEditors: wenrongz 2920356983@qq.com
 * @LastEditTime: 2022-05-09 17:58:59
 * @FilePath: \ftthree\src\LoadService\glbLayer.js
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
 */
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader';
import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader';
import * as THREE from 'three';

/**
 * @description glb模型图层
 * @param {*} name - 图层组名称
 */
class GlbLayer {
  constructor(name) {
    this.modelGroup = new THREE.Group();
    this.modelGroup.name = name;
    this.viewer.scene.add(this.modelGroup);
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
   * @param {*} url - glb地址
   * @param {*} key - glb图层名称
   * @param {*} config - 需要存储在glb的要素信息
   * @param {*} callback - 回调函数（返回模型以及模型动画）
   */
  addGltfModel(url, key, config, callback) {
    // const that = this;
    this.gltfLoader.load(url, obj => {
      const { scene, animations } = obj;
      scene.name = key;
      scene.userData.config = config;
      // that.modelGroup.add(scene);
      callback(scene, animations);
    });
  }
}
export default GlbLayer;
