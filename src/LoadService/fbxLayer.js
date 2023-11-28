/*
 * @Author: wenrongz 2920356983@qq.com
 * @Date: 2022-05-09 17:35:19
 * @LastEditors: wenrongz 2920356983@qq.com
 * @LastEditTime: 2023-11-23 15:12:01
 * @FilePath: \ftthree\src\LoadService\glbLayer.js
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
 */
import { FBXLoader } from 'three/examples/jsm/loaders/FBXLoader';
// import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader';
// import { KTX2Loader } from 'three/examples/jsm/loaders/KTX2Loader';
// // eslint-disable-next-line import/extensions
// import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import { LoadingManager } from 'three';
// import GLTFInstancingExtension from './EXT_mesh_gpu_instancing';
import decryptUrl from '../Util/decryptModel';

/**
 * @description fbx模型图层
 * @param {ftthree.renderer} renderer - 渲染器
 */
class FbxLayer {
  constructor() {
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

    this.fbxLoader = new FBXLoader(MANAGER);
    // .setDRACOLoader(DRACO_LOADER)
    // .setKTX2Loader(KTX2_LOADER.detectSupport(this.renderer))
    // .setMeshoptDecoder(MeshoptDecoder);
    // this.fbxLoader.register(parser => new GLTFInstancingExtension(parser));
  }

  /**
   * @description 加载FBX格式的模型
   * @param {string} url - fbx地址
   * @param {string} key - fbx图层名称
   * @param {object} config - 需要存储在fbx的要素信息
   * @param isInstance
   * @param {Function} callback - 回调函数（返回模型以及模型动画）
   * @param {Function} progress - 加载进程回调
   */
  addFBXModel(url, key, config, callback, progress) {
    decryptUrl(url).then(newUrl => {
      this.fbxLoader.load(
        newUrl,
        obj => {
          const curModel = obj;
          const { animations } = obj;
          curModel.name = key;
          curModel.userData.config = config;
          callback(curModel, animations);
        },
        progress,
        error => {
          console.error(error);
        }
      );
    });
  }
  
  /**
   * @description 异步版加载FBX格式的模型
   * @param {string} url - fbx地址
   */
  addFBXModelAsync(url) {
    return new Promise((resolve) => {
      this.addFBXModel(url, '', '', (scene, animations) => {
        resolve({scene, animations});
      });
    });
  }
}

export default FbxLayer;
