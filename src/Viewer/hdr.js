/*
 * @Author: wenrongz 2920356983@qq.com
 * @Date: 2021-11-08 15:18:27
 * @LastEditors: wenrongz 2920356983@qq.com
 * @LastEditTime: 2023-01-15 10:49:45
 * @FilePath: \ftthree\src\Viewer\hdr.js
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
 */
import {
  DefaultLoadingManager,
  PMREMGenerator,
  HalfFloatType,
  LinearFilter,
  CubeReflectionMapping,
  CubeTextureLoader,
  sRGBEncoding,
  RGBAFormat,
  EquirectangularReflectionMapping
} from 'three';
import { EXRLoader } from 'three/examples/jsm/loaders/EXRLoader';
import { RGBELoader } from 'three/examples/jsm/loaders/RGBELoader';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment';
// import { HDRCubeTextureLoader } from 'three/examples/jsm/loaders/HDRCubeTextureLoader';

class EnvironmentHDR {
  /**
   * @description 环境hdr
   * @param {*} opts
   */
  constructor(opts) {
    const { renderer } = opts;
    this.pmremGenerator = new PMREMGenerator(renderer);
    DefaultLoadingManager.onLoad = () => {
      // 释放资源
      console.log('释放pmremGenerator资源');
      this.pmremGenerator.dispose();
    };
    // this.pmremGenerator.compileEquirectangularShader();
  }

  /**
   * @description 创建场景环境hdr图- 圆柱体hdr
   * @param {pmremGenerator} pmremGenerator
   * @param {string} path - hdr路径
   * @param {Function} callback - 回调函数
   * @param {string} type - Hdr类型(hdr,exr,none,neutral)
   * @returns hdr
   */
  getEquirectangularMapTexture(pmremGenerator, path, callback, type = 'hdr') {
    pmremGenerator.compileEquirectangularShader();
    // if (!path) return Promise.resolve({ envMap: null });
    // eslint-disable-next-line consistent-return
    return new Promise((resolve, reject) => {
      if (type === 'hdr') {
        new RGBELoader().setDataType(HalfFloatType).load(
          path,
          rgbmMap => {
            const texture = rgbmMap;
            // texture.flipY = false;
            texture.mapping = EquirectangularReflectionMapping;
            texture.magFilter = LinearFilter;
            const envMap = pmremGenerator.fromEquirectangular(texture).texture;
            resolve({ envMap });
            texture.dispose();
            // pmremGenerator.dispose();
            //  threescene.environment = envMap;
            callback(envMap);
          },
          undefined,
          reject
        );
      } else if (type === 'neutral') {
        const envMap = this.pmremGenerator.fromScene(new RoomEnvironment()).texture;
        resolve({ envMap });
        // pmremGenerator.dispose();
        //  threescene.environment = envMap;
        callback(envMap);
      } else if (type === 'exr') {
        new EXRLoader().setDataType(HalfFloatType).load(
          path,
          rgbmMap => {
            const texture = rgbmMap;
            // texture.flipY = false;
            texture.mapping = EquirectangularReflectionMapping;
            texture.magFilter = LinearFilter;
            const envMap = pmremGenerator.fromEquirectangular(texture).texture;
            resolve({ envMap });
            texture.dispose();
            // pmremGenerator.dispose();
            //  threescene.environment = envMap;
            callback(envMap);
          },
          undefined,
          reject
        );
      } else if (type === 'none') {
        return Promise.resolve({ envMap: null });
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
          // texture.generateMipmaps = true;
          texture.format = RGBAFormat;
          // texture.magFilter = LinearFilter;
          texture.mapping = CubeReflectionMapping;
          texture.encoding = sRGBEncoding;
          const rgbmCubeRenderMap = pmremGenerator.fromCubemap(rgbmCubeMap).texture;
          resolve({ rgbmCubeRenderMap });
          texture.dispose();
          // pmremGenerator.dispose();
          callback(rgbmCubeRenderMap);
        },
        undefined,
        reject
      );
    });
  }
}

export default EnvironmentHDR;
