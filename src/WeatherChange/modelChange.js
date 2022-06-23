import * as THREE from 'three';

class ModelConvert {
  constructor(viewer, opts) {
    this.viewer = viewer;
    this.textureLoader = new THREE.TextureLoader();
    Object.assign(this, opts);
  }

  loadModel() {
    
  }

  /**
   * @description 初始化模型的两套日夜材质
   * @param {Array} texture1 -  纹理数组1
   * @param {Array} texture2 -  纹理数组2
   * @returns
   */
  getShaderMaterial(texture1, texture2) {
    const dayTexture = texture1;
    const nightTexture = texture1;
    dayTexture.flipY = false;
    nightTexture.flipY = false;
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

    const material = new THREE.ShaderMaterial({
      uniforms: shader.uniforms,
      vertexShader: shader.vs,
      fragmentShader: shader.fs,
      side: THREE.DoubleSide,
      transparent: true
    });

    return {
      shader,
      material
    };
  }

  /**
   * @description 读取纹理图加载
   * @param {Function} callback -  回调函数
   * @param {string} url - 路径1
   * @param {string} url2 - 路径2
   * @param {number} index -
   * @param {Array} list
   */
  loadPic(callback, url, url2, index, list) {
    const arr = list;
    if (url && url2) {
      this.textureLoader.load(url, texture1 => {
        // eslint-disable-next-line no-param-reassign
        arr[index].dayTexture = texture1;
        this.textureLoader.load(url2, texture2 => {
          arr[index].nightTexture = texture2;
          // eslint-disable-next-line no-param-reassign
          index++;
          if (index < arr.length) {
            this.loadPic(
              callback,
              arr[index].dayTexturesPath,
              arr[index].nightTexturesPath,
              index,
              arr
            );
          } else {
            callback();
          }
        });
      });
    }
  }

  /**
   * @description 加载模型纹理材质
   * @param {*} callback
   */
  loadImages(callback) {
    const index = 0;
    this.loadPic(
      callback,
      this.data[index].dayTexturesPath,
      this.data[index].nightTexturesPath,
      index,
      this.data
    );
  }
}

export default ModelConvert;
