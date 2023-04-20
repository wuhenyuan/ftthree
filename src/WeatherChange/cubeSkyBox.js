/*
 * @Author: wenrongz 2920356983@qq.com
 * @Date: 2022-05-16 19:11:15
 * @LastEditors: wenrongz 2920356983@qq.com
 * @LastEditTime: 2023-04-10 16:29:03
 * @FilePath: \ftthree\src\Viewer\skyUtils.js
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
 */
import { TextureLoader, Mesh, BoxBufferGeometry, ShaderMaterial, DoubleSide } from 'three';

/**
 * @description 立方体天空盒
 * @param {Viewer} viewer -  -场景类
 * @param {object} opts -参数
 */
class CubeSkyBox {
  constructor(viewer, opts) {
    this.time = {
      value: 0.0
    };
    this.viewer = viewer;
    this.sky = null; // 天空盒子
    this.textureLoader = new TextureLoader();
    this.currentTextures = null; // 当前的天空盒纹理
    Object.assign(this, opts);
    const that = this;
    this.loadSkyPics(() => {
      this.initSkyBox(that.day.skybox.size, that.day.skybox.textures, that.night.skybox.textures);
    });
  }

  /**
   * @description 初始化天空盒子
   * @param {number} size - 大小
   * @param textures1
   * @param textures2
   */
  initSkyBox(size, textures1, textures2) {
    const box = new Mesh(new BoxBufferGeometry(1, 1, 1));
    box.scale.set(size, size, size);
    this.sky = box;
    this.sky.name = 'dayNightSkyBox';
    this.sky.material = this.initSkyMaterials(textures1, textures2);
    this.viewer.scene.add(this.sky);
  }

  /**
   * @description 遍历天空盒的图片并加载
   * @param {Function} callback
   */
  loadSkyPics(callback) {
    const index = 0;
    const that = this;
    const list = [...that.day.skybox.names, ...that.night.skybox.names];
    this.loadPic(callback, list[index], index, list);
  }

  /**
   * @description 读取纹理图加载
   * @param {Function} callback -  回调函数
   * @param {string} url - 图片路径
   * @param {number} index - 索引
   * @param {Array} list - 图片数组
   */
  loadPic(callback, url, index, list) {
    // "${this.basisPath}/images/sky/${url}`"
    this.textureLoader.load(this.day.skybox.path + url, texture => {
      if (index <= 5) {
        this.day.skybox.textures.push(texture);
      } else {
        this.night.skybox.textures.push(texture);
      }

      // eslint-disable-next-line no-param-reassign
      index++;
      if (index < list.length) {
        this.loadPic(callback, list[index], index, list);
      } else {
        callback();
      }
    });
  }

  /**
   * @description 初始化天空盒材质
   * @param {Array} textures1 -  纹理数组1
   * @param {Array} textures2 -  纹理数组2
   * @returns {Array}  list
   */
  initSkyMaterials(textures1, textures2) {
    const list = [];
    for (let i = 0; i < 6; i++) {
      list.push(this.getShaderMaterial(textures1[i], textures2[i]).material);
    }
    return list;
  }

  /**
   * @description 初始化天空盒着色器材质
   * @param {Array} texture1 - 纹理数组1
   * @param {Array} texture2 - 纹理数组2
   * @returns  {object}
   */
  getShaderMaterial(texture1, texture2) {
    const shader = {
      uniforms: {
        texture1: {
          value: texture1
        },
        texture2: {
          value: texture2
        },
        time: this.time
      },
      vs: `
    varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
      fs: `
    uniform float time;
    varying vec2 vUv;
    uniform sampler2D texture1;
    uniform sampler2D texture2;
    void main() {
        gl_FragColor = mix(texture2D(texture1, vUv), texture2D(texture2, vUv), time);
    }
    `
    };
    const material = new ShaderMaterial({
      uniforms: shader.uniforms,
      vertexShader: shader.vs,
      fragmentShader: shader.fs,
      side: DoubleSide,
      transparent: true
    });

    return {
      shader,
      material
    };
  }
}

export default CubeSkyBox;
