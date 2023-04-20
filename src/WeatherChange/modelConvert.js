import { TextureLoader, RepeatWrapping, ShaderMaterial, DoubleSide } from 'three';

/**
 * @description  模型风格转换
 * @param {Viewer} viewer - 场景类
 * @param {object} opts - 参数
 */
class ModelConvert {
  constructor(viewer, opts) {
    this.time = {
      value: 0.0
    };
    this.viewer = viewer;
    this.textureLoader = new TextureLoader();
    this.shaderMaterialList = [];
    Object.assign(this, opts);
    this.loadImages(() => {
      // this.loadModel(this.basispath, this.data);
      this.loadModel(this.data);
    });
  }

  loadModel(list) {
    // const glbLayer = new GlbLayer(this.viewer.renderer);
    for (let i = 0; i < list.length; i++) {
      const info = list[i];
      const model = this.viewer.scene.getObjectByName(info.name);
      if (model) {
        if (info.isTraverse) {
          for (let j = 0; j < info.childList.length; j++) {
            const item = info.childList[j];
            const mesh = model.getObjectByName(item.childName);
            if (mesh) {
              const shaderMaterial = this.getShaderMaterial(
                item.dayTexture,
                item.nightTexture,
                item.repeatX || 1,
                item.repeatY || 1,
                item.isFlip
              );
              mesh.material = shaderMaterial.material;
            }
          }
        } else {
          const shaderMaterial1 = this.getShaderMaterial(
            info.dayTexture,
            info.nightTexture,
            info.repeatX,
            info.repeatY,
            info.isFlip
          );
          this.shaderMaterialList.push(shaderMaterial1.shader);
          model.traverse(e => {
            if (e.material) {
              if (Array.isArray(e.material)) {
                const arr = [];
                // eslint-disable-next-line no-unused-vars
                e.material.forEach(m => {
                  arr.push(shaderMaterial1.material);
                });
                e.material = list;
              } else {
                e.material = shaderMaterial1.material;
              }
            }
          });
        }
      } else {
        console.log('没找到模型');
      }
    }
  }

  /**
   * @description 初始化模型的两套日夜材质
   * @param {Array} texture1 -  纹理数组1
   * @param {Array} texture2 -  纹理数组2
   * @param {number} repeatX -  X重复次数
   * @param {number} repeatY - Y重复次数
   * @param {boolean}isFlip - 纹理是否翻转
   */
  getShaderMaterial(texture1, texture2, repeatX, repeatY, isFlip) {
    if (!isFlip) {
      // eslint-disable-next-line no-param-reassign
      texture1.flipY = false;
      // eslint-disable-next-line no-param-reassign
      texture2.flipY = false;
    }
    if (repeatX && repeatY) {
      // eslint-disable-next-line no-param-reassign
      texture1.wrapS = RepeatWrapping;
      // eslint-disable-next-line no-param-reassign
      texture1.wrapT = RepeatWrapping;
      // eslint-disable-next-line no-param-reassign
      texture2.wrapS = RepeatWrapping;
      // eslint-disable-next-line no-param-reassign
      texture2.wrapT = RepeatWrapping;
      texture1.repeat.set(repeatX, repeatY);
      texture2.repeat.set(repeatX, repeatY);
    }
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
    if (this.data[index].isTraverse) {
      for (let i = 0; i < this.data[index].childList.length; i++) {
        const list = this.data[index].childList;
        this.loadPic(callback, list[i].dayTexturesPath, list[i].nightTexturesPath, i, list);
      }
    } else {
      this.loadPic(
        callback,
        this.data[index].dayTexturesPath,
        this.data[index].nightTexturesPath,
        index,
        this.data
      );
    }
  }
}

export default ModelConvert;
