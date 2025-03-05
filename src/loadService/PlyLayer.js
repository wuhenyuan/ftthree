import * as THREE from 'three';
import { PLYLoader } from 'three/examples/jsm/loaders/PLYLoader';
import { LoadingManager } from 'three';

/**
 * @description ply 点云图层
 * @param {THREE.WebGLRenderer} renderer - 渲染器
 */
class PlyLayer {
  constructor(manager) {
    this.initLoader(manager);
  }

  initLoader(manager) {
    const MANAGER = manager || new LoadingManager();
    MANAGER.onLoad = () => console.log('PLY Loading complete!');
    MANAGER.onError = url => console.error(`Error loading PLY file: ${url}`);
    this.plyLoader = new PLYLoader(MANAGER);
  }

  /**
   * @description 加载 PLY 格式的点云
   * @param {string} url - ply 文件地址
   * @param {string} key - 点云图层名称
   * @param {object} config - 需要存储在点云对象的要素信息
   * @param {Function} callback - 回调函数（返回点云对象）
   * @param {Function} onProgress - 加载进程回调
   * @param {Function} onError - 加载失败回调
   */
  addPlyModel(url, key, config, callback, onProgress, onError) {
    this.plyLoader.load(
      url,
      geometry => {
        geometry.computeVertexNormals();
        const material = new THREE.PointsMaterial({
          size: 0.05,
          vertexColors: geometry.hasAttribute('color')
        });
        const points = new THREE.Points(geometry, material);
        points.name = key;
        // points.userData.config = config;

        // ✅ 交换 Y 和 Z 坐标
        points.geometry.applyMatrix4(new THREE.Matrix4().makeRotationX(-Math.PI / 2));
        // points.scale.set(5, 5, 5);

        callback(points);
      },
      onProgress,
      error => {
        console.error(error);
        onError?.(error);
      }
    );
  }

  /**
   * @description 异步加载 PLY 格式的点云
   * @param {string} url - ply 文件地址
   * @param {Function} params.onLoad - 点云加载完成回调
   * @param {Function} params.onProgress - 点云加载进程回调
   * @returns {Promise}
   */
  addPlyModelAsync(url, params = {}) {
    return new Promise(resolve => {
      this.addPlyModel(
        url,
        '',
        '',
        points => {
          params.onLoad?.(points);
          resolve(points);
        },
        params.onProgress,
        params.onError
      );
    });
  }

  /**
   * @description 释放加载器
   */
  dispose() {
    this.__isDisposed = true;
  }
}

export default PlyLayer;
