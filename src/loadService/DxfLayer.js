/*
 * @Author: wenrongz 2920356983@qq.com
 * @Date: 2022-05-09 17:35:19
 * @LastEditors: oyzy
 * @LastEditTime: 2023-11-14 17:07:53
 * @FilePath: \ftthree\src\LoadService\glbLayer.js
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
 */
import { FontLoader } from 'three/examples/jsm/loaders/FontLoader';
import {
  FileLoader,
  LineSegments,
  LineBasicMaterial,
  BufferGeometry,
  Line,
  Float32BufferAttribute
} from 'three';
// eslint-disable-next-line import/no-extraneous-dependencies
// import DxfParser from 'dxf-parser';
import { DXFLoader } from '../three-dxf-loader';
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
    if (!this.font) {
      const fontUrl = `${
        this.app.publicPath ? `${this.app.publicPath}version-test/assets` : 'public'
      }/fonts/helvetiker_regular.typeface.json`;
      this.fontLoader.load(
        fontUrl,
        response => {
          this.font = response;
          this.font.url = fontUrl;
          this.loadDxf(url, key, config, callback, onProgress);
        },
        null,
        function (error) {
          console.error(error);
        }
      );
    } else {
      this.loadDxf(url, key, config, callback, onProgress);
    }
  }

  loadDxf(url, key, config, callback, onProgress) {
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
        this.merge(group);
        callback(group);
      }
    };

    const onError = error => {
      console.log(error);
    };

    loader.load(url, onLoad, onProgress, onError);
  }

  merge(group) {
    this.mergeLine(group);
  }

  mergeLine(group) {
    // return;
    // const lineSegments = new LineSegments();
    group.updateMatrixWorld(true);

    const geometry = new BufferGeometry();
    const material = new LineBasicMaterial({
      vertexColors: true
      // transparent: true,
    });

    const colors = [];
    const positions = [];
    const lines = [];
    group.traverse(el => {
      if (el.isLine && !el.isLineSegments) {
        el.geometry.applyMatrix4(el.matrixWorld);
        lines.push(el);

        const { array, count } = el.geometry.attributes.position;
        const { color } = el.material;
        for (let i = 0; i < count - 1; i++) {
          positions.push(array[i * 3], array[i * 3 + 1], array[i * 3 + 2]);
          positions.push(array[(i + 1) * 3], array[(i + 1) * 3 + 1], array[(i + 1) * 3 + 2]);
          colors.push(color.r, color.g, color.b, el.material.opacity);
          colors.push(color.r, color.g, color.b, el.material.opacity);

          // if (i === array.length -1) {
          //   positions.push(array[i], array[i + 1], array[i + 2]);
          //   colors.push(color.r, color.g, color.b, 0.0);
          //    positions.push(array[i], array[i + 1], array[i + 2]);
          //   colors.push(color.r, color.g, color.b, 0.0);
          // }
        }
      }
    });

    geometry.setAttribute('position', new Float32BufferAttribute(positions, 3));
    geometry.setAttribute('color', new Float32BufferAttribute(colors, 4));

    lines.forEach(el => {
      el.removeFromParent();
      // el.visible = false;
    });

    const line = new LineSegments(geometry, material);
    line.position.y = 10;
    group.attach(line);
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
    this.font = null;
  }
}

export default DxfLayer;
