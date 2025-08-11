import {
  PMREMGenerator,
  TextureLoader,
  HalfFloatType,
  EquirectangularReflectionMapping,
  LinearFilter,
  CubeTextureLoader,
  RGBAFormat,
  CubeReflectionMapping,
  sRGBEncoding
} from 'three';
import { EXRLoader } from 'three/examples/jsm/loaders/EXRLoader';
import { RGBELoader } from 'three/examples/jsm/loaders/RGBELoader';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment';

class ExtendPMREM {
  constructor(renderer) {
    this.pmremGenerator = new PMREMGenerator(renderer);
    this.equirectangularMapCache = new Map();
  }

  /**
   * @description 获取环境贴图
   * @param {string} path - 纹理路径
   * @param {string} type - 类型
   * @param {Function} callback - 回调函数
   * @returns
   */
  getEnvironmentMap(path, type, callback, flleType, renderer) {
    this.pmremGenerator.compileEquirectangularShader();

    if (this.equirectangularMapCache.has(path)) {
      return new Promise(resolve => {
        const rt = this.equirectangularMapCache.get(path);
        resolve({ envMap: rt.texture, renderTarget: rt });
        if (callback) callback(rt.texture, rt);
      });
    }
    // eslint-disable-next-line consistent-return
    return new Promise((resolve, reject) => {
      if (type === 'hdr') {
        new RGBELoader().setDataType(HalfFloatType).load(
          path,
          rgbmMap => {
            const texture = rgbmMap;
            // console.log(rgbmMap);
            // texture.flipY = false;
            texture.mapping = EquirectangularReflectionMapping;
            texture.magFilter = LinearFilter;

            const rt = this.pmremGenerator.fromEquirectangular(texture);
            const envMap = rt.texture;
            resolve({ envMap, renderTarget: rt });
            texture.dispose();
            texture.source.data = null;

            if (callback) callback(envMap, rt);
            this.equirectangularMapCache.set(path, rt);
          },
          undefined,
          reject
        );
      } else if (type === 'neutral') {
        const envMap = this.pmremGenerator.fromScene(new RoomEnvironment(renderer)).texture;
        resolve({ envMap });
        if (callback) callback(envMap);
      } else if (type === 'exr') {
        new EXRLoader().setDataType(HalfFloatType).load(
          path,
          rgbmMap => {
            const texture = rgbmMap;
            // texture.flipY = false;
            texture.mapping = EquirectangularReflectionMapping;
            texture.magFilter = LinearFilter;
            const envMap = this.pmremGenerator.fromEquirectangular(texture).texture;
            resolve({ envMap });
            texture.dispose();
            texture.source.data = null;
            if (callback) callback(envMap);
          },
          undefined,
          reject
        );
      } else if (type === 'png' || type === 'jpg' || type === 'jpeg') {
        new TextureLoader().load(path, rgbmMap => {
          // texture.encoding = THREE.sRGBEncoding;
          const texture = rgbmMap;
          const rt = this.pmremGenerator.fromEquirectangular(texture);
          const envMap = rt.texture;
          resolve({ envMap, renderTarget: rt });
          texture.dispose();
          texture.source.data = null;
          if (callback) callback(envMap, rt);

          this.equirectangularMapCache.set(path, rt);
        });
      } else if (type === 'none') {
        resolve({ envMap: null });
        if (callback) callback(null);
      }
    });
  }

  /**
   * @description 设置hdr背景
   * @param {*} path
   * @param {*} callback
   * @returns
   */
  getHdrBackground(path, callback) {
    return new Promise((resolve, reject) => {
      new RGBELoader().setDataType(HalfFloatType).load(
        path,
        rgbmMap => {
          const texture = rgbmMap;
          // texture.flipY = false;
          texture.mapping = EquirectangularReflectionMapping;
          texture.magFilter = LinearFilter;
          const rt = this.pmremGenerator.fromEquirectangular(texture);
          const envMap = rt.texture;
          resolve({ envMap });
          texture.dispose();
          texture.source.data = null;
          callback(envMap);
          this.equirectangularMapCache.set(path, rt);
        },
        undefined,
        reject
      );
    });
  }

  /**
   * @description 设置背景
   * @param {*} path
   * @param {*} callback
   */
  getBackground(path, callback) {
    return new Promise((resolve, reject) => {
      new TextureLoader().load(
        path,
        rgbmMap => {
          const texture = rgbmMap;
          const rt = this.pmremGenerator.fromEquirectangular(texture);
          const envMap = rt.texture;
          resolve({ envMap, renderTarget: rt });
          texture.dispose();
          callback(envMap, rt);
          this.equirectangularMapCache.set(path, rt);
        },
        undefined,
        reject
      );
    });
  }

  /**
   * @description 创建场景盒子环境hdr图
   * @param {string} path - hdr路径
   * @returns pmrem cubeTexture
   */
  getCubeMapTexture(path) {
    this.pmremGenerator.compileCubemapShader();
    if (!path) return Promise.resolve({ envMap: null });
    return new Promise((resolve, reject) => {
      new CubeTextureLoader().load(
        path,
        rgbmCubeMap => {
          const texture = rgbmCubeMap;
          texture.format = RGBAFormat;
          texture.mapping = CubeReflectionMapping;
          texture.encoding = sRGBEncoding;
          const rgbmCubeRenderMap = this.pmremGenerator.fromCubemap(rgbmCubeMap).texture;
          resolve(rgbmCubeRenderMap);
          texture.dispose();
        },
        undefined,
        reject
      );
    });
  }

  dispose() {
    // eslint-disable-next-line no-restricted-syntax
    for (const rt of this.equirectangularMapCache.values()) {
      rt.dispose();
    }
    this.equirectangularMapCache.clear();
    this.pmremGenerator.dispose();
  }
}

export default ExtendPMREM;
