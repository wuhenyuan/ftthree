/*
 * @Author: wenrongz 2920356983@qq.com
 * @Date: 2022-05-09 17:35:19
 * @LastEditors: oyzy
 * @LastEditTime: 2023-11-14 17:07:53
 * @FilePath: \ftthree\src\LoadService\glbLayer.js
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
 */
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader';
import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader';
import { KTX2Loader } from 'three/examples/jsm/loaders/KTX2Loader';
// eslint-disable-next-line import/extensions
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import { LoadingManager, Mesh, BoxGeometry, MeshStandardMaterial, Vector3 } from 'three';
import GLTFInstancingExtension from './EXT_mesh_gpu_instancing';
import AutomationMerge from '../utils/AutomationMerge';
import Box3Mixin from '../object/box/Box3Mixin';
// import { decryptUrlToBlob } from '../utils/decryptModel';

/**
 * @description glb模型图层
 * @param {ftthree.renderer} renderer - 渲染器
 */
class GlbLayer {
  constructor(renderer, manager, publicPath) {
    this.renderer = renderer;
    this.publicPath = publicPath;
    this.initLoader(manager);
  }

  initLoader(manager) {
    const MANAGER = manager || new LoadingManager();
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
    const DRACO_LOADER = new DRACOLoader(MANAGER).setDecoderPath(
      `${this.publicPath ? `${this.publicPath}version-test/assets/public` : './public'}/draco/`
    );
    DRACO_LOADER.setDecoderConfig({ type: 'js' });
    DRACO_LOADER.preload();
    const KTX2_LOADER = new KTX2Loader(MANAGER).setTranscoderPath(`./basis/`);
    this.gltfLoader = new GLTFLoader(MANAGER)
      .setDRACOLoader(DRACO_LOADER)
      .setKTX2Loader(KTX2_LOADER.detectSupport(this.renderer))
      .setMeshoptDecoder(MeshoptDecoder);
    this.gltfLoader.register(parser => new GLTFInstancingExtension(parser));
  }

  /**
   * @description 加载glb或者是gltf格式的模型
   * @param {string} url - glb地址
   * @param {string} key - glb图层名称
   * @param {object} config - 需要存储在glb的要素信息
   * @param isInstance
   * @param {Function} callback - 回调函数（返回模型以及模型动画）
   * @param {Function} onProgress - 加载进程回调
   * @param {Function} onDecrypted - 解密成功回调，传入解密的blob
   * @param {Function} onError - 加载失败回调
   * @param {boolean} merge - 是否自动化合并几何体
   * @param {object} industrialRules - 是否存在工业规则
   * @param {string} sourceURL - 工业规则的来源地址
   * @param {boolean} db - 是否使用indexdb存储
   */
  addGltfModel(
    url,
    key,
    config,
    callback,
    onProgress,
    onDecrypted,
    onError,
    merge = false,
    industrialRules,
    sourceURL = '',
    db
  ) {
    // const urls = [
    //   // `http://10.0.3.243:60034/version-test/assets/publicResource/publicModel/model/2144/3b53a702-b653-4da0-b50b-31aee318e588.glb`,
    //   // `http://10.0.3.243:60034/version-test/assets/publicResource/publicModel/model/2135/3b53a702-b653-4da0-b50b-31aee318e588.glb`,
    //   // `http://10.0.3.243:60034/version-test/assets/publicResource/publicModel/model/2136/3885ed1e-5658-4218-8c32-7a405972c4e7.glb`,
    //   // `http://10.0.3.243:60034/version-test/assets/publicResource/publicModel/model/2136/8932e0c6-9622-4e27-9ceb-814546539425.glb`,
    //   // `http://10.0.3.243:60034/version-test/assets/publicResource/publicModel/model/2126/0663aafe-c24a-4e5e-a68e-968beaf15f95.glb`,
    //   // `http://10.0.3.243:60034/version-test/assets/publicResource/publicModel/model/2126/ab0dee02-e8c7-482e-a896-42404f31ee6a.glb`
    //   // `http://10.0.3.243:60034/version-test/assets/publicResource/publicModel/model/2126/d34a239d-2c90-4434-a1d4-316656a80afe.glb`,
    //   // `http://10.0.3.243:60034/version-test/assets/publicResource/publicModel/model/2126/402db2f3-b114-4004-b4a8-37a18fed29ce.glb`
    // ]
    this.gltfLoader.load(
      url,
      obj => {
        const { scene, animations } = obj;
        scene.updateMatrixWorld(true);
        if (merge) {
          if (
            !scene.userData?.signAutomationMerge &&
            !scene.children[0]?.userData?.signAutomationMerge
          ) {
            AutomationMerge.init(this.publicPath).then(() => {
              AutomationMerge._execute(scene, industrialRules, sourceURL, db).then(group => {
                // eslint-disable-next-line no-param-reassign
                group.name = key;
                // eslint-disable-next-line no-param-reassign
                group.userData.config = config;
                // eslint-disable-next-line no-param-reassign
                // group.originalScene = scene;
                callback(group);
              });
            });
          } else {
            scene.traverse(el => {
              if (el.geometry && el.userData.mergeProperties) {
                const { aoMap, name } = el.material;
                el.material = AutomationMerge.createMaterial(
                  el.userData.mergeProperties,
                  el.userData.hasAoMap ? aoMap : null,
                  this.renderer
                );
                el.material.name = name;
              }
            });

            scene.name = key;
            scene.userData.config = config;
            callback(scene, animations);
          }
        } else {
          scene.name = key;
          scene.userData.config = config;
          callback(scene, animations);
        }
      },
      onProgress,
      error => {
        console.error(error);
        onError();
      }
    );
  }

  /**
   * @description 加载glb或者是gltf格式的模型
   * @param {string} url - glb地址
   * @param {Function} params.onLoad - 模型加载完成回调
   * @param {Function} params.onProgress - 模型加载进程回调
   * @param params
   * @param {Function} params.onDecrypted - 模型解密成功回调
   * @param {Function} params.onError - 模型加载失败回调
   * @param {boolean} params.merge - 是否自动化合并几何体
   * @param {object} params.industrialRules - 是否存在工业规则
   * @param {string} params.sourceURL - 工业规则的来源地址
   * @param {boolean} params.db - 是否使用indexdb存储
   * @returns {Promise}
   */
  addGltfModelAsync(url, params) {
    return new Promise(resolve => {
      this.addGltfModel(
        url,
        '',
        '',
        (scene, animations) => {
          params.onLoad?.({ scene, animations });
          resolve({ scene, animations });
        },
        params.onProgress,
        params.onDecrypted,
        () => {
          params.onError();
          // 加载失败不阻塞其他模型加载
          // resolve({});
        },
        params.merge,
        params.industrialRules,
        params.sourceURL,
        params.db
      );
    });
  }

  /**
   * @description 是否加载器内存
   */
  dispose() {
    this.__isDisposed = true;
    this.gltfLoader.dracoLoader.dispose();
    this.gltfLoader.ktx2Loader.dispose();
  }
}

export default GlbLayer;
