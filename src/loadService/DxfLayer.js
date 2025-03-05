/*
 * @Author: wenrongz 2920356983@qq.com
 * @Date: 2022-05-09 17:35:19
 * @LastEditors: oyzy
 * @LastEditTime: 2023-11-14 17:07:53
 * @FilePath: \ftthree\src\LoadService\glbLayer.js
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
 */
import { FontLoader } from 'three/examples/jsm/loaders/FontLoader';
import { FileLoader } from 'three';
// eslint-disable-next-line import/no-extraneous-dependencies
// import DxfParser from 'dxf-parser';
import { DXFLoader } from 'three-dxf-loader';
/**
 * @description glb模型图层
 * @param {ftthree.renderer} renderer - 渲染器
 */
class DxfLayer {
  constructor(app) {
    this.app = app;
    this.fileLoader = new FileLoader();
    this.fontLoader = new FontLoader();
    this.font = null;

    // this.fileLoader.setResponseType('blob');

    this.fontLoader.load(
      `./public/fonts/helvetiker_regular.typeface.json`,
      response => {
        this.font = response;
        this.font.url = `./public/fonts/helvetiker_regular.typeface.json`;
      },
      null,
      function (error) {
        console.error(error);
      }
    );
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
   */
  addDxfModel(url, key, config, callback, onProgress) {
    // this.fileLoader.load(url, response => {
    //   console.log(response);

    //   const parser = new DxfParser();
    //   const dxf = parser.parseSync(response);
    //   console.log(dxf);
    // });

    const loader = new DXFLoader();
    loader.setFont(this.font); // set fonts
    loader.setEnableLayer(true); // set EnableLayer
    loader.setDefaultColor(0x000000); // 当实体没有找到颜色时，将应用默认颜色
    loader.setConsumeUnits(true); // 消耗来自DXF的单位并将模型缩放为“米”
    const onLoad = data => {
      if (data?.entity) {
        console.log(data.entity);
        const group = data.entity;

        group.name = key;
        group.userData.config = config;
        callback(group);
      }
    };

    const onError = error => {
      console.log(error);
    };

    loader.load(url, onLoad, onProgress, onError);
  }

  /**
   * @description 加载dxf格式的模型
   * @param {string} url - dxf地址
   * @param {Function} params.onLoad - 模型加载完成回调
   * @param {Function} params.onProgress - 模型加载进程回调
   * @param params
   * @param {Function} params.onDecrypted - 模型解密成功回调
   * @returns {Promise}
   */
  addDxfModelAsync(url, params = {}) {
    return new Promise(resolve => {
      this.addDxfModel(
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
        }
      );
    });
  }

  /**
   * @description 释放加载器内存
   */
  dispose() {
    this.__isDisposed = true;
  }
}

export default DxfLayer;
