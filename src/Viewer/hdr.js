/*
 * @Author: wenrongz 2920356983@qq.com
 * @Date: 2021-11-08 15:18:27
 * @LastEditors: wenrongz 2920356983@qq.com
 * @LastEditTime: 2022-09-23 15:43:50
 * @FilePath: \ftthree\src\Viewer\hdr.js
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
 */
import { RGBELoader } from 'three/examples/jsm/loaders/RGBELoader';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment';
import {
  // ShaderChunk,
  PMREMGenerator,
  UnsignedByteType,
  CubeTextureLoader,
  sRGBEncoding
} from 'three';

class EnvironmentHDR {
  /**
   * @description 环境hdr
   * @param {*} opts
   */
  constructor(opts) {
    const { renderer } = opts;
    this.pmremGenerator = new PMREMGenerator(renderer);
    // this.pmremGenerator.compileEquirectangularShader();
  }

  /**
   * @description 创建场景环境hdr图- 圆柱体hdr
   * @param {pmremGenerator} pmremGenerator
   * @param {string} path - hdr路径
   * @param isNeutral
   * @param {Function} callback - 回调函数
   * @param {boolean} isNeutral - 是否开启室内hdr
   * @returns hdr
   */
  getEquirectangularMapTexture(pmremGenerator, path, callback, isNeutral = false) {
    pmremGenerator.compileEquirectangularShader();
    if (!path && !isNeutral) return Promise.resolve({ envMap: null });
    return new Promise((resolve, reject) => {
      if (!isNeutral) {
        new RGBELoader().setDataType(UnsignedByteType).load(
          path,
          rgbmMap => {
            const texture = rgbmMap;
            // texture.flipY = false;

            const envMap = pmremGenerator.fromEquirectangular(texture).texture;
            resolve({ envMap });
            texture.dispose();
            pmremGenerator.dispose();
            //  threescene.environment = envMap;
            callback(envMap);
          },
          undefined,
          reject
        );
      } else {
        const envMap = this.pmremGenerator.fromScene(new RoomEnvironment()).texture;
        resolve({ envMap });
        pmremGenerator.dispose();
        //  threescene.environment = envMap;
        callback(envMap);
      }
    });
  }

  /**
   * @description 创建场景盒子环境hdr图
   * @param {pmremGenerator} pmremGenerator
   * @param {string} paths - hdr路径
   * @param {Function}callback - 回调函数
   * @returns scene.environment
   */
  getCubeMapTexture(pmremGenerator, paths, callback) {
    // no envmap
    pmremGenerator.compileCubemapShader();
    if (!paths) return Promise.resolve({ envMap: null });
    return new Promise((resolve, reject) => {
      new CubeTextureLoader().load(
        paths,
        rgbmCubeMap => {
          const texture = rgbmCubeMap;
          texture.encoding = sRGBEncoding;
          const rgbmCubeRenderMap = pmremGenerator.fromCubemap(rgbmCubeMap).texture;
          resolve({ rgbmCubeRenderMap });
          texture.dispose();
          pmremGenerator.dispose();
          callback(rgbmCubeRenderMap);
        },
        undefined,
        reject
      );
    });
  }
}

export default EnvironmentHDR;
