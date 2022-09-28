/*
 * @Author: wenrongz 2920356983@qq.com
 * @Date: 2022-05-09 17:35:19
 * @LastEditors: wenrongz 2920356983@qq.com
 * @LastEditTime: 2022-09-28 11:27:11
 * @FilePath: \ftthree\src\LoadService\glbLayer.js
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
 */
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader';
import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader';
import { KTX2Loader } from 'three/examples/jsm/loaders/KTX2Loader';
// eslint-disable-next-line import/extensions
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import { LoadingManager } from 'three';
import GLTFInstancingExtension from './EXT_mesh_gpu_instancing';

/**
 * @description glb模型图层
 * @param {ftthree.renderer} renderer - 渲染器
 */
class GlbLayer {
  constructor(renderer) {
    this.renderer = renderer;
    this.initLoader();
  }

  initLoader() {
    const MANAGER = new LoadingManager();
    // MANAGER.onStart = (url, itemsLoaded, itemsTotal) => {
    //   console.log(`Started loading file: ${url}\nLoaded ${itemsLoaded} of ${itemsTotal} files.`);
    // };
    MANAGER.onLoad = () => {
      console.log('Loading complete!');
    };
    // MANAGER.onProgress = (url, itemsLoaded, itemsTotal) => {
    //   console.log(`Loading file: ${url}\nLoaded ${itemsLoaded} of ${itemsTotal} files.`);
    // };
    MANAGER.onError = url => {
      console.log(`There was an error loading ${url}`);
    };
    const DRACO_LOADER = new DRACOLoader(MANAGER).setDecoderPath(`./draco/`);
    DRACO_LOADER.setDecoderConfig({ type: 'js' });
    DRACO_LOADER.preload();
    const KTX2_LOADER = new KTX2Loader(MANAGER).setTranscoderPath(`./basis/`);
    this.gltfLoader = new GLTFLoader(MANAGER)
      .setCrossOrigin('*')
      .setDRACOLoader(DRACO_LOADER)
      .setKTX2Loader(KTX2_LOADER.detectSupport(this.renderer))
      .setMeshoptDecoder(MeshoptDecoder);
    this.gltfLoader.register(parser => new GLTFInstancingExtension(parser));

    // this.gltfLoader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
    // this.gltfLoader.register(parser => new GLTFInstancingExtension(parser));
    // const dracoLoader = new DRACOLoader();
    // dracoLoader.setDecoderPath(workerUrl);
    // dracoLoader.setDecoderConfig({ type: 'js' });
    // dracoLoader.preload();
    // this.gltfLoader.setDRACOLoader(dracoLoader);
  }

  /**
   * @description 加载glb或者是gltf格式的模型
   * @param {string} url - glb地址
   * @param {string} key - glb图层名称
   * @param {object} config - 需要存储在glb的要素信息
   * @param {Function} callback - 回调函数（返回模型以及模型动画）
   */
  addGltfModel(url, key, config, callback) {
    this.gltfLoader.load(
      url,
      obj => {
        const { scene, animations } = obj;
        scene.name = key;
        scene.userData.config = config;
        callback(scene, animations);
      },
      undefined,
      error => {
        console.error(error);
      }
    );
  }
}

export default GlbLayer;
