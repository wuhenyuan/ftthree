import { mrt } from 'three/src/nodes/TSL.js';
import { ObjectUtils } from '../../utils';
// eslint-disable-next-line import/no-cycle
// import { Maps } from '../style/StandardStyle';
// eslint-disable-next-line import/no-cycle
import { AllMaps } from './BaseNode';
/**
 * 公共属性方法
 *
 * @param Object3DClass
 */
let _IDCounter = 0;
/**
 * @param Object3DClass
 */
export default function NodeMixin(Object3DClass) {
  return class extends Object3DClass {
    static disableTransform = false;

    static ignoreRaycast = false; // 是否不被射线检测

    constructor(...args) {
      super(...args);
      this.isNode = true;
      this._IDCounter = _IDCounter++; // 计数
      this._ignoreRaycast = this.constructor.ignoreRaycast; // 是否被射线过滤
      this._disableTransform = this.constructor.disableTransform; // 是否禁止矩阵变换
      this._visible = true; // 是否可见
      this._enabled = true; // 是否启用
      this.type = this.constructor.type; // 类型

      this._removed = false; // 对象是否已被移除
    }

    /**
     * @description 设置/获取对象可见性
     * @param {boolean} value - 是否可见
     */
    set visible(value) {
      this._visible = value;
    }

    get visible() {
      return this.enabled && this._visible;
    }

    clone(recursive) {
      return new this.constructor().copy(this, recursive);
    }

    onChange() {}

    onRemove() {}

    onSelect() {}

    onDeselect() {}

    /**
     *  序列化方法
     */
    serialize() {} //

    /**
     *  反序列化方法
     */
    deserialize() {}

    /**
     * 设置/获取对象是否不被射线检测
     *
     * @param {boolean} value - 是否被射线检测
     */
    set ignoreRaycast(value) {
      this._ignoreRaycast = !!value;
    }

    get ignoreRaycast() {
      return this._ignoreRaycast;
    }

    /**
     * @description 设置/获取对象启用状态
     * @param {boolean} value - 是否启用
     */
    set enabled(value) {
      this._enabled = !!value;
    }

    get enabled() {
      return this._enabled;
    }

    removeFromParent() {
      const { _skipDisposeGeommetry } = this;
      super.removeFromParent();
      this._listeners = {};

      // 实验性功能
      if (this._signDisposed) return;

      this.disposeMemory(this, _skipDisposeGeommetry);

      // if (this.instance && !_skipDisposedInstance) {
      //   this.disposeMemory(this.instance);
      // }
      
    }

    disposeMemory(target, _skipDisposeGeommetry) {
      target.traverse(el => {
        if (el._signDisposed) return;
        if (el?.geometry?.dispose && !_skipDisposeGeommetry) el.geometry.dispose();
        if (el.material) {
          ObjectUtils.utilsTraverseMaterial(el.material, mtl => {
            if (mtl._pluginManager) {
              mtl._pluginManager.dispose();
            }
            mtl.dispose();

            AllMaps.forEach(el2 => {
              if (mtl[el2] && mtl[el2].isTexture) {
                mtl[el2].dispose();
              }
            }); 

            if (mtl.defaultFlowMap && mtl.defaultFlowMap.isTexture) {
              mtl.defaultFlowMap.dispose();
              // eslint-disable-next-line no-param-reassign
              mtl.defaultFlowMap = null;
            }

            if (mtl.rampTexture && mtl.rampTexture.isTexture) {
              mtl.rampTexture.dispose();
              // eslint-disable-next-line no-param-reassign
              mtl.rampTexture = null;
            }
          });
        }

        if (el.isLight && el.shadow?.map) {
          el.shadow.map.dispose();
          el.shadow.map = null;
        }

        if (el.isLight && el.dispose) {
          el.dispose();
        }

        el._signDisposed = true;
      });
    }

    toJSON() {}
  };
}
