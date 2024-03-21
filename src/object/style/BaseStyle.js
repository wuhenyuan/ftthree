import { BaseUtils, ObjectUtils, MathTool } from '../../utils';
import { WrapMapping } from '../../enum';

let _IDCounter = 0;
/**
 * @description 基础样式类
 */
export default class BaseStyle {
  constructor(object) {
    this.objects = []; // 兼容共享材质问题，单一style可以对应多个object
    this._color = null;
    this._mapIntensity = null;
    this._opacity = null;
    this._wireframe = null;
    this._map = null;
    this.uuid = MathTool.generateUUID();
    this._IDCounter = _IDCounter++;

    this.add(object);
  }

  get properties() {
    return this.object?.app?.properties;
  }

  reset(data) {
    this.resetProperties(['map', 'color', 'mapIntensity', 'opacity', 'wireframe'], data);
  }

  resetProperty(property, data) {
    if (data[property] !== undefined && data[property] !== this[property])
      this[property] = data[property];
  }

  resetProperties(properties, data) {
    properties.forEach(property => {
      this.resetProperty(property, data);
    });
  }

  saveDefaultMessage() {}

  get object() {
    return this.objects[0];
  }

  get node() {
    return this.object?.node;
  }

  /**
   * @description 设置/删除关联对象，单一style可对应多对象
   * @param obj
   * @param {object} value -proxy
   */
  add(obj) {
    ObjectUtils.utilsArrayAddNode(this.objects, obj);
  }

  remove(obj) {
    ObjectUtils.utilsArrayRemoveNode(this.objects, obj);
  }

  /**
   * @description 设置/获取物体颜色
   * @param {string|number|Color} value -物体颜色
   */
  set color(value) {
    if (value === this._color) return;
    const c = BaseUtils.parseColor(value);
    this._color = value;
    this.traverse(el => {
      if (!el.userData?.skipStyle) {
        this.changeMaterial(el, material => {
          this.applyColor(material, c);
        });
      }
    });
  }

  get color() {
    return this._color;
  }

  applyColor(material, color) {
    if (!material) return;
    const _mapIntensity = BaseUtils.isValid(this._mapIntensity) ? this._mapIntensity : 1.0;
    const _color =
      color || material._getOriginal()?.color || material._getOriginal().uniforms?.color?.value;
    if (!_color) return;
    if (material.color && material.color.isColor) {
      material.color.copy(_color).multiplyScalar(_mapIntensity);
    } else if (
      material.uniforms &&
      material.uniforms.color &&
      material.uniforms.color.value.isColor
    ) {
      material.uniforms.color.value.copy(_color).multiplyScalar(_mapIntensity);
    }
  }

  /**
   * @description 设置/获取物体贴图强度
   * @param {number} 贴图强度
   */
  set mapIntensity(value) {
    if (this._mapIntensity === value) return;
    const _value = BaseUtils.parseFloat(value);
    this._mapIntensity = value;
    this.traverse(el => {
      if (!el.userData?.skipStyle) {
        this.changeMaterial(el, material => {
          this.applyMapIntensity(material, _value);
        });
      }
    });
  }

  get mapIntensity() {
    return this._mapIntensity;
  }

  applyMapIntensity(material, mapIntensity) {
    if (!material) return;
    const _mapIntensity = BaseUtils.isValid(mapIntensity) ? mapIntensity : 1.0;
    const _color =
      BaseUtils.parseColor(this._color) ||
      material._getOriginal()?.color ||
      material._getOriginal().uniforms?.color?.value;
    if (material.color && material.color.isColor) {
      material.color.copy(_color).multiplyScalar(_mapIntensity);
    } else if (material.uniforms && material.uniforms.color && material.uniforms.color.isColor) {
      material.uniforms.color.value.copy(_color).multiplyScalar(_mapIntensity);
    }
  }

  /**
   * @description 设置/获取物体不透明度，0 为全透明，1为不透明
   * @param {number} value- - 不透明度
   */
  set opacity(value) {
    if (this._opacity === value) return;
    const _value = BaseUtils.parseFloat(value);
    this._opacity = value;
    this.traverse(el => {
      if (!el.userData?.skipStyle) {
        this.changeMaterial(el, material => {
          this.applyOpacity(material, _value);
        });
      }
    });
  }

  get opacity() {
    return this._opacity;
  }

  applyOpacity(material, value) {
    const _value = BaseUtils.isValid(value) ? value : material._getOriginal().opacity;
    if (!BaseUtils.isValid(_value)) return;
    if (material.opacity !== undefined) {
      material.opacity = _value;
    } else if (material.uniforms && material.uniforms.opacity !== undefined) {
      material.uniforms.opacity.value = _value;
    }

    material.transparent =
      !!material.alphaMap || material._getOriginal()?.transparent || _value < 1.0;
    material.needsUpdate = true;
  }

  /**
   * @description 设置/获取物体开启/关闭线框模式
   * @param {boolean|number} value - true开启/false关闭、0关闭/1开启
   */
  set wireframe(value) {
    // if (!BaseUtils.isBoolean(value)) return;
    if (value === this._wireframe) return;
    this._wireframe = value;
    this.traverse(el => {
      if (!el.userData?.skipStyle) {
        this.changeMaterial(el, material => {
          material.wireframe = BaseUtils.parseBoolean(value);
        });
      }
    });
  }

  get wireframe() {
    return this._wireframe;
  }

  /**
   * @description 设置/获取贴图资源路径, 取消贴图设置null
   * @param {string|null} value - url
   */
  set map(value) {
    if (value === this._map && value !== null) return;
    this._map = value;
    this.handleMapProperty('map', value);
  }

  handleMapProperty(property, value) {
    if (!this.object) return;
    let _value = value;

    if (!BaseUtils.isArray(value) && property === 'envMap') {
      // 等距柱状纹理 使用数组路径区分
      _value = [value];
    }

    if (!BaseUtils.isValid(_value)) {
      _value = '';
    }

    this.object.app.loader
      .load(_value)
      .then(texture => {
        this.traverse(el => {
          if (!el.userData?.skipStyle) {
            this.changeMaterial(el, material => {
              this.applyMaps(material, property, texture);
            });
          }
        });
      })
      .catch(() => {
        this.traverse(el => {
          if (!el.userData?.skipStyle) {
            this.changeMaterial(el, material => {
              this.applyMaps(material, property);
            });
          }
        });
      });
  }

  get map() {
    return this._map;
  }

  applyMaps(material, property, texture = null) {
    let _texture = texture;
    const original = material._getOriginal();
    if (material.isMeshStandardMaterial) {
      if (!this.node?.isMesh && _texture === null) {
        // 非mesh节点 设置null 恢复原始状态，mesh节点设置null就清空贴图内容
        _texture = original[property];
      }

      material[property] = _texture;

      if (_texture) {
        if (original[property]) {
          this.copyTextureParams(_texture, original[property]);
        } else {
          // 无参照贴图情况下
          if (property === 'map') {
            // 没有参照参数，使用渲染
            _texture.encoding = this.object.app.renderer.outputEncoding;
            _texture.needsUpdate = true;
          }

          // 同步旧的uv设置
          if (material.isMeshStandardMaterial) {
            // 同步设置过的uv变换
            if (original.uvs) {
              Object.keys(original.uvs).forEach(key => {
                this.applyMapTransformUv(material, key, original.uvs[key], [property]);
              });
            }
            if (property !== 'envMap') {
              if (!original.uvs?._mapWrapX) {
                _texture.wrapS = WrapMapping.default;
              }
              if (!original.uvs?._mapWrapY) {
                _texture.wrapT = WrapMapping.default;
              }
            }
          }
        }

        if (property === 'alphaMap') {
          material.transparent = true;
        }
      }

      material.needsUpdate = true;
    } else if (material.isMultiAlphaChannelMaterial) {
      if (_texture) {
        _texture.wrapS = WrapMapping.repeat;
        _texture.wrapT = WrapMapping.repeat;
        material[property] = _texture;
        material.needsUpdate = true;
      }
    }
    if (material.uniforms && material.uniforms[property]) {
      material.uniforms[property].value = _texture;
    }
  }

  handleCommonProperty(property, value = null) {
    this.traverse(el => {
      if (!el.userData?.skipStyle) {
        this.changeMaterial(el, material => {
          this.applyCommonProperty(material, property, value);
        });
      }
    });
  }

  applyCommonProperty() {}

  copyTextureParams(target, source) {
    if (!target || !source) return;
    target.name = source.name;

    target.mipmaps = source.mipmaps.slice(0);

    target.mapping = source.mapping;

    target.magFilter = source.magFilter;
    target.minFilter = source.minFilter;

    target.anisotropy = source.anisotropy;

    target.format = source.format;
    target.internalFormat = source.internalFormat;
    target.type = source.type;

    target.wrapS = source.wrapS;
    target.wrapT = source.wrapT;
    target.offset.copy(source.offset);
    target.repeat.copy(source.repeat);
    target.center.copy(source.center);
    target.rotation = source.rotation;
    target.flipY = source.flipY;

    target.matrixAutoUpdate = source.matrixAutoUpdate;
    target.matrix.copy(source.matrix);

    target.generateMipmaps = source.generateMipmaps;
    target.premultiplyAlpha = source.premultiplyAlpha;
    target.unpackAlignment = source.unpackAlignment;
    target.encoding = source.encoding;

    target.userData = JSON.parse(JSON.stringify(source.userData));

    target.needsUpdate = true;
  }

  applyMapTransformUv() {}

  traverse(apply) {
    this.objects.forEach(obj => {
      if (obj?.node) {
        obj.node.traverse(apply);
      }
    });
    // this.node.traverse(apply);
  }

  changeMaterial(el, apply) {
    ObjectUtils.utilsTraverseMaterial(el.material, apply);
  }

  exit() {}

  enter() {}
}
