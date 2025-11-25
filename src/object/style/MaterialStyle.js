import BaseStyle from './BaseStyle';
import { BaseUtils, ObjectUtils } from '../../utils';
// eslint-disable-next-line import/no-cycle
import { WrapMapping, SideMapping } from '../../enum';
import { _materialNeedUpdate } from '../../events';

/**
 * @description 基础样式类
 */
export default class MaterialStyle extends BaseStyle {
  constructor(object) {
    super(object);
    this._color = null;
    this._mapIntensity = null;
    this._opacity = null;
    this._map = null;
    this._transparent = null;
    // 双面透明物体是否强制单通道渲染，默认true
    this._forceSinglePass = true;
    this._side = null;
  }

  reset(data) {
    this.resetProperties(
      ['map', 'color', 'mapIntensity', 'opacity', 'transparent', 'forceSinglePass', 'side'],
      data
    );
  }

  /**
   * @description 设置/获取物体颜色
   * @param {string|number|Color} value -物体颜色
   */
  set color(value) {
    if (value === this._color) return;
    if (value.isColor) {
      // eslint-disable-next-line no-param-reassign
      value = `#${value.getHexString()}`;
    }
    const c = BaseUtils.parseColor(value, this.object.app.renderer.outputColorSpace);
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
    if (!BaseUtils.isValid(this._color) && this.object?.node?.material?.color?.getHexString) {
      this._color = `#${this.object.node.material.color.getHexString()}`;
    }

    return this._color;
  }

  applyColor(material, color) {
    if (!material) return;
    const _mapIntensity = BaseUtils.isValid(this._mapIntensity) ? this._mapIntensity : 1.0;
    const _color =
      color || material._getOriginal()?.color || material._getOriginal().uniforms?.color?.value;
    if (!_color) return;
    this.setColor(material, _color, _mapIntensity);
  }

  setColor(material, _color, _mapIntensity) {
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
    return BaseUtils.isValid(this._mapIntensity) ? this._mapIntensity : 1.0;
  }

  applyMapIntensity(material, mapIntensity) {
    if (!material) return;
    const _mapIntensity = BaseUtils.isValid(mapIntensity) ? mapIntensity : 1.0;
    const _color =
      BaseUtils.parseColor(this._color, this.object.app.renderer.outputColorSpace) ||
      material._getOriginal()?.color ||
      material._getOriginal().uniforms?.color?.value;
    this.setColor(material, _color, _mapIntensity);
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
    return this._opacity || this.object.node?.material?.opacity;
  }

  applyOpacity(material, value) {
    const _value = BaseUtils.isValid(value) ? value : material._getOriginal().opacity;
    if (!BaseUtils.isValid(_value)) return;
    if (material.opacity !== undefined) {
      material.opacity = _value;
    } else if (material.uniforms && material.uniforms.opacity !== undefined) {
      material.uniforms.opacity.value = _value;
    }

    // material.transparent = (!!material.alphaMap || material._getOriginal()?.transparent || _value < 1.0) && this.transparent;
    // material.needsUpdate = true;
  }

  set transparent(value) {
    if (!BaseUtils.isValid(value)) return;
    const _value = !!value;
    this._transparent = _value;
    this.traverse(el => {
      if (!el.userData?.skipStyle) {
        this.changeMaterial(el, material => {
          this.applyTransparent(material, _value);
        });
      }
    });
  }

  applyTransparent(material, value) {
    material.transparent = value;
    material.needsUpdate = true;
  }

  get transparent() {
    return this._transparent || this.object.node?.material?.transparent;
  }

  /**
   * @description 设置/获取物体是否强制为单通道渲染
   * @param {number} value- - 是否单通道
   */
  set forceSinglePass(value) {
    if (!BaseUtils.isValid(value)) return;
    const _value = !!value;
    this._forceSinglePass = _value;
    this.traverse(el => {
      if (!el.userData?.skipStyle) {
        this.changeMaterial(el, material => {
          material.forceSinglePass = _value;
        });
      }
    });
  }

  get forceSinglePass() {
    return this._forceSinglePass || this.object.node?.material?.forceSinglePass;
  }

  /**
   * @description 设置/获取贴图资源路径, 取消贴图设置null
   * @param {string|null} value - url
   */
  set map(value) {
    if (value === this._map && value !== null) return;
    let _value = null;
    if (value?.isTexture) {
      _value = ObjectUtils.utilsTexture2DataURL(value);
    } else {
      _value = value;
    }

    if (!!_value !== !!this._map) {
      this.emitMaterialUpdateEvent();
    }

    this._map = _value;
    this.handleMapProperty('map', _value);
  }

  emitMaterialUpdateEvent() {
    const obj = this.objects[0];
    if (!obj) return;
    if (!obj.app || !obj.app.events) return;
    if (!this.node.material) return;
    obj.app.events.emit(_materialNeedUpdate.type, null, { material: this.node.material });
  }

  handleMapProperty(property, value) {
    if (!this.object) return;

    // 避免修改材质目标错误
    let materialProperty;
    if (this.isStandard && !this.isGloss && !this.isWater2 && !this.isMirror) {
      materialProperty = '_default';
    }

    // 如果纹理值是null或undefined
    if (!BaseUtils.isValid(value) || value === 'default') {
      this.traverse(el => {
        if (!el.userData?.skipStyle) {
          this.changeMaterial(
            el,
            material => {
              let _texture = null;
              if (value === 'default') _texture = material._getOriginal()[property];
              this.applyMaps(material, property, _texture);
            },
            materialProperty
          );
        }
      });
      return;
    }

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
            this.changeMaterial(
              el,
              material => {
                this.applyMaps(material, property, texture, el);
              },
              materialProperty
            );
          }
        });
      })
      .catch(res => {
        console.warn(res);
        this.traverse(el => {
          if (!el.userData?.skipStyle) {
            this.changeMaterial(
              el,
              material => {
                this.applyMaps(material, property);
              },
              materialProperty
            );
          }
        });
      });
  }

  get map() {
    return this._map;
  }

  /**
   * @description 设置/获取模型渲染面
   * @param {string} value - front正面 back背面 double双面
   */
  set side(value) {
    const _value = SideMapping[value];
    if (this._side === value) return;
    this._side = value;

    this.handleCommonProperty('side', _value);
  }

  get side() {
    if (!BaseUtils.isValid(this._side) && this.object.node?.material) {
      // eslint-disable-next-line default-case
      switch (this.object.node.material.side) {
        case 0:
          this._side = 'front';
          break;
        case 1:
          this._side = 'back';
          break;
        case 2:
          this._side = 'double';
          break;
      }
    }
    return this._side;
  }

  applyMaps(material, property, texture = null, target) {
    let _texture = texture;
    const original = material._getOriginal(target);
    if (material.isMeshStandardMaterial) {
      if (!this.node?.isMesh && _texture === null) {
        // 非mesh节点 设置null 恢复原始状态，mesh节点设置null就清空贴图内容
        _texture = original[property];
      }

      if (_texture && property !== 'envMap') {
        _texture.flipY = !!this._defaultFlipY;
      }

      if (material[property] && material[property].dispose && material[property] !== _texture) {
        material[property].dispose();
      }

      material[property] = _texture;
      this.linkUvChannel(property, _texture, target);
      // eslint-disable-next-line no-param-reassign
      if (
        target &&
        target._reflector &&
        target._reflector.material !== material &&
        !material.isMeshGlossMaterial &&
        !material.isMeshWaterMaterial
      )
        target._reflector.material[property] = _texture; // 同步镜面材质

      if (_texture) {
        if (original[property]) {
          this.copyTextureParams(_texture, original[property]);
        }
        // 无参照贴图情况下
        if (property === 'map') {
          // 没有参照参数，使用渲染
          // _texture.encoding = this.object.app.renderer.outputEncoding;
          _texture.colorSpace = this.object.app.renderer.outputColorSpace;
          _texture.needsUpdate = true;
        }

        // 同步旧的uv设置
        if (material.isMeshStandardMaterial) {
          let uvs;
          if (this.isWater2) uvs = original.water2Uvs;
          else uvs = original.uvs;
          // 同步设置过的uv变换
          if (original.uvs && property !== 'envMap') {
            Object.keys(uvs).forEach(key => {
              this.applyMapTransformUv(material, key, uvs[key], [property]);
            });
          }
          if (property !== 'envMap') {
            if (!uvs?._mapWrapX) {
              _texture.wrapS = WrapMapping.default;
            }
            if (!uvs?._mapWrapY) {
              _texture.wrapT = WrapMapping.default;
            }
            if (this[`${property}Uvs`]) {
              const mapUvs = this[`${property}Uvs`];
              Object.keys(mapUvs).forEach(key => {
                this.setMapUv(property, key, mapUvs[key]);
              });
            }
          }
        }

        if (this.updateSpriteSheetAnimationTexture) {
          this.updateSpriteSheetAnimationTexture(property, _texture);
        }

        if (property === 'normalMap') {
          _texture.anisotropy = 16;
        }
      }

      material.needsUpdate = true;

      // 检查是否需要根据动画同步贴图（缩放或非缩放动画）
      if (this.syncMapAnimationTexture) {
        this.syncMapAnimationTexture(material, property, _texture);
      }
    } else if (material.isMultiAlphaChannelMaterial) {
      if (_texture) {
        _texture.wrapS = WrapMapping.repeat;
        _texture.wrapT = WrapMapping.repeat;
      }
      material[property] = _texture;

      if (this[`${property}Uvs`]) {
        const mapUvs = this[`${property}Uvs`];
        Object.keys(mapUvs).forEach(key => {
          this.setMapUv(property, key, mapUvs[key]);
        });
      } else {
        // 默认设置为false
        texture.flipY = false;
      }
      material.needsUpdate = true;
    }
    if (material.uniforms && material.uniforms[property]) {
      material.uniforms[property].value = _texture;
    }
  }

  /**
   * @description 链接uv通道
   * @param {string} property - 贴图属性
   * @param {THREE.Texture} texture - 贴图对象
   * @param {THREE.Mesh} mesh - mesh
   */
  linkUvChannel(property, texture, mesh) {
    if (!mesh || !texture) return;
    if (property === 'aoMap' || property === 'lightMap') {
      if (mesh.geometry.getAttribute(`uv1`)) texture.channel = 1;
      else if (mesh.geometry.getAttribute(`uv2`)) texture.channel = 2;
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

  applyCommonProperty(material, property, value) {
    const _value = material._getPropertyValidValue(property, value);
    material[property] = _value;
    material.needsUpdate = true;
  }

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

    target.channel = source.channel;

    target.needsUpdate = true;
  }

  applyMapTransformUv() {}

  traverse(apply) {
    this.objects.forEach(obj => {
      if (obj?.node) {
        obj.node.traverse(el => {
          if (!el.ignoreTraverse) apply(el);
        });
      }
    });
    // this.node.traverse(apply);
  }

  changeMaterial(el, apply, materialProperty = 'material') {
    // target.needsUpdate = true;
    ObjectUtils.utilsTraverseMaterial(el[materialProperty], apply);
  }
}
