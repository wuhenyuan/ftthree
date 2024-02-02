/*
 * @Description:
 * @Autor: xjh
 * @Date: 2023-02-27 17:19:25
 * @LastEditors: xjh
 * @LastEditTime: 2023-05-12 11:39:13
 */
import { RepeatWrapping, TextureLoader } from 'three';
import { utilsMaterialMapOffsetAnimation } from '../Util/threeObject';

// const MaterialProperty = {
//   MeshStandardMaterial: [
//     'map',
//     'metalnessMap',
//     'specularMap',
//     'envMap',
//     'bumpMap',
//     'normalMap',
//     'emissiveMap',
//     'aoMap',
//     'mapIntensity',
//     'metalness',
//     'side',
//     'envMapIntensity',
//     'transparent',
//     'opacity',
//     'emissiveIntensity',
//     'aoMapIntensity',
//     'fog',
//     'color',
//     'emissive',
//     'ScreenSpaceReflection',
//     'bumpMapScale',
//     'normalMapScale',
//     'polygonOffsetUnits',
//     'polygonOffsetFactor',
//     'wrapS',
//     'wrapT',
//     'depthType'
//   ],
//   Water: [
//     'waterColor', // 水颜色
//     'sunColor', // 太阳颜色
//     'alpha', // 水面透明度
//     'flowSpeed', // 水流速度
//     'highly', // 水面高度
//     'direction', // 水流方向
//     'distortionScale', // 波浪深度
//     'size' // 波浪密度
//   ]
// };

class ReceiveMaterial {
  constructor(opts) {
    this.opts = { ...opts };
    this.materials = [];
    this.viewer = this.opts.viewer;
    this.renderer = this.viewer.renderer;
    this.textureLoader = new TextureLoader();
    this.materialAttrMap = {
      wrapS: '_offsetS',
      wrapT: '_offsetT'
    };
  }

  loadMaterial(material, jsonData, target) {
    Object.keys(jsonData).map(propObj => {
      const temp = {
        prop: propObj,
        value: jsonData[propObj]
      };
      this.setMaterialProperty(material, temp, target);
    });
  }

  setMaterialProperty(material, jsonData, target) {
    // const sharedStandardMaterialNodes = this.getSharedMaterialNodes(target);
    const mtl = material;
    if (!mtl) return;
    const { value, prop, name } = jsonData;
    const mtlData = target.BIData.material[material.name];
    // const mtlData = material[jsonData.name];
    switch (prop) {
      case 'map':
      case 'metalnessMap':
      case 'specularMap':
      case 'bumpMap':
      case 'normalMap':
      case 'emissiveMap':
      case 'aoMap':
      case 'roughnessMap':
      case 'alphaMap':
        if (value && typeof value === 'string' && value !== 'none') {
          this.textureLoader.load(value, t => {
            t.wrapS = RepeatWrapping;
            t.wrapT = RepeatWrapping;
            t.encoding = this.renderer.outputEncoding;
            if (mtl[prop]) {
              this.copyTextureParams(t, mtl[prop]);
            }
            mtl[prop] = t;
            mtl.needsUpdate = true;
          });
        } else if (value === null) {
          mtl[prop] = null;
          mtl.needsUpdate = true;
        }
        break;
      case 'envMap':
        if (value && value.length) {
          if (value.length === 1) {
            this.viewer.environmentHDR.getEquirectangularMapTexture(
              this.viewer.environmentHDR.pmremGenerator,
              value[0].url,
              envMap => {
                mtl[prop] = envMap;
                mtl.needsUpdate = true;
              },
              true
            );
          } else if (value.length === 6) {
            if (!value[0]) return;
            const cubePaths = [];
            value.map(el => {
              cubePaths.push(el.url);
            });
            const { url } = value[0];
            const paths = cubePaths || [
              `${url}right.jpg`,
              `${url}left.jpg`,
              `${url}top.jpg`,
              `${url}bottom.jpg`,
              `${url}front.jpg`,
              `${url}back.jpg`
            ];
            this.viewer.environmentHDR.getCubeMapTexture(
              this.viewer.environmentHDR.pmremGenerator,
              paths,
              envMap => {
                mtl[prop] = envMap;
                mtl.needsUpdate = true;
              }
            );
          }
        }

        break;
      case 'mapIntensity':
      case 'metalness':
      case 'side':
      case 'envMapIntensity':
      case 'opacity':
      case 'emissiveIntensity':
      case 'aoMapIntensity':
      case 'fog':
      case 'roughness':
        mtl[prop] = value;
        if (prop === 'mapIntensity') {
          mtl.color.set(mtlData.color);
          mtl.color.multiplyScalar(jsonData.value);
        }
        break;
      case 'color':
      case 'emissive': {
        let temp;
        if ((value && value.startsWith('#')) || value.startsWith('rgba')) temp = value;
        else temp = `#${value}`;

        mtl[jsonData.prop].set(temp);

        if (jsonData.prop === 'color') mtl.color.multiplyScalar(mtlData.mapIntensity);
        break;
      }
      case 'ScreenSpaceReflection': // ssr
        // if (sharedStandardMaterialNodes && sharedStandardMaterialNodes[name]) {
        //   if (value) {
        //     sharedStandardMaterialNodes[name].forEach(el => {
        //       this.editor.addSSRObject(el);
        //     });
        //   } else {
        //     sharedStandardMaterialNodes[name].forEach(el => {
        //       this.editor.removeSSRObject(el);
        //     });
        //   }
        // }
        break;
      case 'bumpMapScale': // 凹凸贴图强度
        mtl.bumpScale = value * 0.1;
        break;
      case 'normalMapScale': // 法线贴图强度
        mtl.normalScale.set(value * 0.1, value * 0.1);
        break;
      case 'polygonOffsetUnits': // 多边形偏移
      case 'polygonOffsetFactor':
        mtl.polygonOffset = true;
        mtl[prop] = value;
        break;
      case 'wrapS': // uv offset
      case 'wrapT':
        utilsMaterialMapOffsetAnimation(mtl);
        mtl[this.materialAttrMap[prop]] = value;
        break;
      case 'depthTest':
      case 'depthWrite':
        mtl[prop] = value;
        break;
      case 'transparent': // 透明设置
        mtl[prop] = value;
        if (target.BIData.material && target.BIData.material[name]) {
          if (target.BIData.material[name].alphaMap) {
            if (value) {
              this.textureLoader.load(target.BIData.material[name].alphaMap, t => {
                t.wrapS = RepeatWrapping;
                t.wrapT = RepeatWrapping;
                t.encoding = this.renderer.outputEncoding;
                if (mtl.alphaMap) {
                  this.copyTextureParams(t, mtl.alphaMap);
                }
                mtl.alphaMap = t;
                mtl.needsUpdate = true;
              });
            } else {
              mtl.alphaMap = null;
              mtl.needsUpdate = true;
            }
          }
        }
        break;
      default:
        break;
    }
  }

  copyTextureParams(target, source) {
    target.name = source.name;
    target.mipmaps = source.mipmaps.slice(0);
    target.mapping = source.mapping;
    target.wrapS = source.wrapS;
    target.wrapT = source.wrapT;
    target.magFilter = source.magFilter;
    target.minFilter = source.minFilter;
    target.anisotropy = source.anisotropy;
    target.format = source.format;
    target.internalFormat = source.internalFormat;
    target.type = source.type;
    target.offset.copy(source.offset);
    target.repeat.copy(source.repeat);
    target.center.copy(source.center);
    target.rotation = source.rotation;
    target.matrixAutoUpdate = source.matrixAutoUpdate;
    target.matrix.copy(source.matrix);
    target.generateMipmaps = source.generateMipmaps;
    target.premultiplyAlpha = source.premultiplyAlpha;
    target.flipY = source.flipY;
    target.unpackAlignment = source.unpackAlignment;
    target.encoding = source.encoding;
    target.userData = JSON.parse(JSON.stringify(source.userData));
    target.needsUpdate = true;
  }

  getSharedMaterialNodes(target) {
    if (target.isModelNode) return target.model.sharedStandardMaterialNodes;
    return undefined;
  }

  /* eslint no-param-reassign: "error" */
  setWaterMaterialProperty(target, jsonData) {
    const sharedStandardMaterialNodes = this.getSharedMaterialNodes(target);
    /**
     * @param cb
     */
    function forEachNode(cb) {
      sharedStandardMaterialNodes[jsonData.name].forEach(el => {
        if (el.ocean) cb(el);
      });
    }
    if (sharedStandardMaterialNodes && sharedStandardMaterialNodes[jsonData.name]) {
      switch (jsonData.prop) {
        case 'waterColor':
        case 'sunColor':
          if (jsonData.value.startsWith && jsonData.value.startsWith('0x')) {
            jsonData.value = jsonData.value.replace('0x', '#');
          }
          forEachNode(el => {
            el.ocean.material.uniforms[jsonData.prop].value.set(jsonData.value);
          });
          break;
        case 'alpha':
        case 'distortionScale':
        case 'size':
          forEachNode(el => {
            el.ocean.material.uniforms[jsonData.prop].value = jsonData.value;
          });
          break;
        case 'flowSpeed':
          forEachNode(el => {
            el.ocean.flowSpeed = jsonData.value;
          });
          break;
        case 'direction':
          forEachNode(el => {
            el.ocean.returnDir(jsonData.value);
          });
          break;
        case 'highly': // 待补充
        default:
          break;
      }
    }
  }
}

export default ReceiveMaterial;
