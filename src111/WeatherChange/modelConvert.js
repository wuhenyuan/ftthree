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

  // /**
  //  * @description 初始化模型的两套日夜材质新增Lightmap
  //  * @param {Array} texture1 -  纹理数组1
  //  * @param {Array} texture2 -  纹理数组2
  //  * @param {string} lightMapTexture -  -灯光材质
  //  * @param {string} windowColor - 窗户颜色
  //  * @param {string} lampColor -路灯颜色
  //  * @param {string} otherColor - 其他颜色
  //  * @param {boolean} isFlip - 纹理是否翻转
  //  */
  // getShaderMaterial(
  //   texture1,
  //   texture2,
  //   lightMapTexture,
  //   windowColor = '#ffffff',
  //   lampColor = '#ffffff',
  //   otherColor = '#ffffff',
  //   isFlip
  // ) {
  //   const bakedDayTexture = texture1;
  //   const bakedNightTexture = texture2;
  //   const lightMap = lightMapTexture;
  //   if (!isFlip) {
  //     bakedDayTexture.flipY = false;
  //     bakedNightTexture.flipY = false;
  //     lightMap.flipY = false;
  //   }

  //   bakedDayTexture.wrapS = RepeatWrapping;
  //   bakedDayTexture.wrapT = RepeatWrapping;
  //   bakedNightTexture.wrapS = RepeatWrapping;
  //   bakedNightTexture.wrapT = RepeatWrapping;

  //   const shader = {
  //     uniforms: {
  //       ys_day_tex: {
  //         value: bakedDayTexture
  //       },
  //       ys_night_tex: {
  //         value: bakedNightTexture
  //       },
  //       ys_light_tex: {
  //         value: lightMap
  //       },
  //       mix_number: this.time,
  //       ys_window_color: {
  //         value: new Color(windowColor)
  //       },
  //       ys_window_strength: {
  //         value: 0
  //       },
  //       ys_lamp_color: {
  //         value: new Color(lampColor)
  //       },
  //       ys_lamp_strength: {
  //         value: 0
  //       },
  //       ys_other_color: {
  //         value: new Color(otherColor)
  //       },
  //       ys_other_strength: {
  //         value: 0
  //       }
  //     },
  //     vs: 'varying vec2 vUv;\n\nvoid main()\n{\n    vec4 modelPosition = modelMatrix * vec4(position, 1.0);\n    vec4 viewPosition = viewMatrix * modelPosition;\n    vec4 projectionPosition = projectionMatrix * viewPosition;\n    gl_Position = projectionPosition;\n\n    vUv = uv;\n}',
  //     fs: 'uniform sampler2D ys_day_tex; \nuniform sampler2D ys_night_tex;\nuniform sampler2D ys_light_tex;\n\nuniform float mix_number;\n\nuniform vec3 ys_window_color;\nuniform float ys_window_strength; // 窗户\n\nuniform vec3 ys_lamp_color;\nuniform float ys_lamp_strength; // 路灯\n\nuniform vec3 ys_other_color;\nuniform float ys_other_strength; // 其他\n\n// 纹理中 红 黄 蓝 (颜色是可以随意的 )分别 代表 窗户 路灯 其他， 这样 和 strength 相乘 代表 每个片元的 颜色强度\n\nvarying vec2 vUv;\n\n// #pragma glslify: blend = require(glsl-blend/add)\n// #pragma glslify: blend = require(glsl-blend/lighten) \n// #pragma glslify: blend = require(glsl-blend/screen)\n#pragma glslify: blend = require(glsl-blend/normal) // 混合 可以直接用mix\n\nvoid main()\n{\n    vec3 day_color = texture2D(ys_day_tex, vUv).rgb;\n    vec3 night_color = texture2D(ys_night_tex, vUv).rgb;\n    vec3 frag_color = mix(day_color, night_color, mix_number);\n    vec3 light_color = texture2D(ys_light_tex, vUv).rgb;\n\n    frag_color = mix(frag_color, ys_window_color, light_color.r * ys_window_strength);\n    frag_color = mix(frag_color, ys_lamp_color, light_color.g * ys_lamp_strength);\n    frag_color = mix(frag_color, ys_other_color, light_color.b * ys_other_strength);\n\n\n    gl_FragColor = vec4(frag_color, 1.0);\n}'
  //   };

  //   const material = new ShaderMaterial({
  //     uniforms: shader.uniforms,
  //     vertexShader: shader.vs,
  //     fragmentShader: shader.fs,
  //     side: DoubleSide,
  //     transparent: true
  //   });

  //   return {
  //     shader,
  //     material
  //   };
  // }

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
