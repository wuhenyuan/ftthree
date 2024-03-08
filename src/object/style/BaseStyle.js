import { Material } from 'three';
import { BaseUtils, ObjectUtils, MathTool } from '../../utils';

Material.prototype._getOriginal = function () {
  if (!this._original && this.isMeshStandardMaterial) this._original = this.clone();
  return this._original;
};
/**
 * @description 基础样式类
 */
export default class BaseStyle {
  constructor(object) {
    this.objects = [];  // 兼容共享材质问题，单一style可以对应多个object
    this._color = null;
    this._mapIntensity = null;
    this._opacity = null;
    this._wireframe = null;
    this._map = null;
    this.uuid = MathTool.generateUUID();

    this.add(object);

    this.traverse(el => {
      this.changeMaterial(el, material => {
        material._getOriginal();
      });
    });
  }

  get object() {
    return this.objects[0];
  }

  add(obj) {
    ObjectUtils.utilsArrayAddNode(this.objects, obj);
  }

  remove(obj) {
    ObjectUtils.utilsArrayRemoveNode(this.objects, obj);
  }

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
    const _color = color || material._getOriginal()?.color || material._getOriginal().uniforms?.color?.value;
    if (!_color) return;
    if (material.color && material.color.isColor) {
      material.color.copy(_color);
    } else if (material.uniforms && material.uniforms.color && material.uniforms.color.isColor) {
      material.uniforms.color.value.copy(_color);
    }
  }

  /**
   * @description 设置/获取物体贴图强度
   * @param {number} 贴图强度
   */
  set mapIntensity(value) {
    const _value = BaseUtils.parseFloat(value);
    if (!BaseUtils.isValid(_value) || this._mapIntensity === value) return;
    this._mapIntensity = value;
    this.traverse(el => {
      if (!el.userData?.skipStyle) {
        this.changeMaterial(el, this.applyMapIntensity);
      }
    });
  }

  get mapIntensity() {
    return this._mapIntensity;
  }

  applyMapIntensity(material) {
    if (!material) return;
    if (material.color && material.color.isColor) {
      material.color.multiplyScalar(this._mapIntensity);
    } else if (material.uniforms && material.uniforms.color && material.uniforms.color.isColor) {
      material.uniforms.color.value.multiplyScalar(this._mapIntensity);
    }
  }

  /**
   * @description 设置/获取物体不透明度，0 为全透明，1为不透明
   * @param {number} value- - 不透明度
   */
  set opacity(value) {
    const _value = BaseUtils.parseFloat(value);
    if (!BaseUtils.isValid(_value) || this._opacity === value) return;
    this._opacity = value;
    this.traverse(el => {
      if (!el.userData?.skipStyle) {
        this.changeMaterial(el, this.applyOpacity);
      }
    });
  }

  get opacity() {
    return this._opacity;
  }

  applyOpacity(material) {
    if (material.opacity) {
      material.opacity = this._opacity;
    } else if (material.uniforms && material.uniforms.opacity) {
      material.uniforms.opacity.value = this._opacity;
    }

    material.transparent = material._getOriginal()?.transparent || this._opacity < 1.0;
  }

  /**
   * @description 设置/获取物体开启/关闭线框模式
   * @param {boolean} value - true开启/false关闭
   */
  set wireframe(value) {
    if (!BaseUtils.isBoolean(value)) return;
    if (value === this._wireframe) return;
    this._wireframe = value;
    this.traverse(el => {
      if (!el.userData?.skipStyle) {
        this.changeMaterial(el, material => {
          material.wireframe = value;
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
    if (BaseUtils.isArray(value) && value.length === 1) {  // 等距柱状纹理
      [_value] = value;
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
    if (material.isMeshStandardMaterial) {
      if (!this.object?.node?.isMesh && _texture === null) {  // 非mesh节点 设置null 恢复原始状态，mesh节点设置null就清空贴图内容
        _texture = material._getOriginal()[property];
      }

      material[property] = _texture;
      
      if (property === 'map' && _texture && _texture.encoding !== this.object.app.renderer.outputEncoding) {
        _texture.encoding = this.object.app.renderer.outputEncoding;
        _texture.needsUpdate = true;
      }

      material.needsUpdate = true;
    }
    if (material.uniforms && material.uniforms[property]) {
      material.uniforms[property].value = _texture;
    }
  }

  traverse(apply) {
    // this.objects.forEach(obj => {
    //   if (obj?.node) {
    //     obj.node.traverse(apply);
    //   }
    // });
    this.object?.node.traverse(apply);
  }

  changeMaterial(el, apply) {
    if (!el.material) return;
    if (Array.isArray(el.material)) {
      el.material.forEach((mat, i) => {
        apply(mat, i);
      });
    } else {
      apply(el.material);
    }
  }
}
