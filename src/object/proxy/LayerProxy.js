import { ObjectUtils, BaseUtils } from '../../utils';
import BaseProxy from './BaseProxy';
import { Layers as LayerEnum } from '../../enum';

export default class LayerProxy extends BaseProxy {
  static type = 'Layer';

  constructor(app, params) {
    super(app, params);
    this.isLayer = true;
    this._removed = false;
    this._visible = null;
  }

  add(object) {
    super.add(object);
    if (object.node && this.node) {
      this.node.add(object.node);
      if (this.app?.objects?.layerCss3dRegistry) {
        this.app.objects.layerCss3dRegistry.trackTree(object.node);
      }
      if (object.isInstanced) {
        object.node.updateMatrixWorld(true);
        object.node.updateInstance();
      }
    }
    if (object && typeof object._setInheritedAutoVisible === 'function' && !object._hasOwnVisiblePeriod) {
      const inheritedValue = this._autoVisible && this._inheritedAutoVisible;
      object._setInheritedAutoVisible(inheritedValue);
    }
  }

  /**
   * @description 设置对象及其所有子元素的可见性。
   * @param {boolean} value - 是否可见。
   */
  set visible(value) {
    if (!BaseUtils.isBoolean(value) || this._visible === value) return;
    super.visible = !!value;
    this.children.forEach(el => {
      el.visible = !!value;
    });
  }

  get visible() {
    return !!super.visible;
  }

  _propagateAutoVisibilityToChildren() {
    const inheritedValue = this._autoVisible && this._inheritedAutoVisible;
    this.children.forEach(child => {
      if (!child || typeof child._setInheritedAutoVisible !== 'function') return;
      if (child._hasOwnVisiblePeriod) return;
      child._setInheritedAutoVisible(inheritedValue);
    });
  }

  _setAutoVisible(value) {
    const changed = super._setAutoVisible(value);
    if (changed) this._propagateAutoVisibilityToChildren();
    return changed;
  }

  _setInheritedAutoVisible(value) {
    const changed = super._setInheritedAutoVisible(value);
    if (changed) this._propagateAutoVisibilityToChildren();
    return changed;
  }

  /**
   * @description 设置是否启用环境光遮蔽（AO），并同步更新子元素 AO 状态。
   * @param {boolean|string|number} value - 是否启用 AO，接受布尔值或可被转换为布尔值的值。
   */
  set isAO(value) {
    const _value = BaseUtils.parseBoolean(value);
    if (_value === this._isAO || !this.node) return;
    this._isAO = value;
    if (!this.app.EffectManager._passes.gtaoPass) return;
    if (_value) {
      this.node.layers.enable(LayerEnum.ao);
    } else {
      this.node.layers.disable(LayerEnum.ao);
    }
    this.children.forEach(el => {
      el.isAO = value;
    });
  }

  get isAO() {
    return this._isAO;
  }

  /**
   * @description 设置/获取对象是否不遮挡泛光
   * @param {boolean} value - 是否不遮挡泛光， 默认值为false，即遮挡辉光
   */
  set disableBloomOcclusion(value) {
    const _value = BaseUtils.parseBoolean(value);
    if (_value === this._disableBloomOcclusion || !this.node) return;
    this._disableBloomOcclusion = value;
    if (!this.app.EffectManager._passes.bloomPass) return;
    if (_value) {
      this.node.layers.enable(LayerEnum.disableBloomOcclusion);
    } else {
      this.node.layers.disable(LayerEnum.disableBloomOcclusion);
    }
    this.children.forEach(el => {
      el.disableBloomOcclusion = value;
    });
  }

  get disableBloomOcclusion() {
    return this._disableBloomOcclusion;
  }

  /**
   *  序列化方法
   */
  serialize() {}

  /**
   * 反序列化方法
   *
   * @param data
   */
  async deserialize(data) {
    this.createNode(data);
    super.deserialize(data);
    const complete = () => {
      if (data.complete) data.complete(this);
      if (this.node) {
        this.resetProperty('isAO', data);
        // 强制不遮挡
        this.resetProperty('disableBloomOcclusion', { disableBloomOcclusion: false });
      }
    };
    const error = () => {
      if (data.error) data.error(this);
    };
    this.deserializeChildren(data.children, complete, error);
  }

  /**
   * 反序列化子对象
   *
   * @param children - 子节点内容
   * @param complete - 完成触发事件
   */
  async deserializeChildren(children, complete, error) {
    if (!children || !children.length) {
      if (error) {
        error();
      }
      return;
    }

    const count = children.length;
    let currentCount = 0;
    const _complete = obj => {
      currentCount++;
      if (obj) this.add(obj);
      if (currentCount === count) {
        if (complete) complete();
      }
    };

    // eslint-disable-next-line no-restricted-syntax
    for (const el of children) {
      if (el.isRefMaterial) {
        const { position, rotation, scale, visible } = el;
        if (!el.refId) {
          // eslint-disable-next-line no-await-in-loop
          await new Promise(resolve => resolve(el));
          _complete(el);
          continue;
        }
        const root = this.app.getObjectById(el.refId);

        // 如果 root 未定义，跳过该元素并完成异步，继续处理下一个
        if (!root) {
          console.warn(`LayerProxy: Reference object not found for refId: ${el.refId}, skipping...`);
          _complete(null);
          continue;
        }

        // eslint-disable-next-line no-await-in-loop
        await new Promise(resolve => {
          const checkReady = () => {
            if (root.isReady) {
              resolve();
            } else {
              setTimeout(checkReady, 50);
            }
          };
          checkReady();
        });
        root.node.refMaterialRoot = true;
        const obj = root.createInstance(undefined, el.id);
        obj.position = position;
        obj.scale = scale;
        obj.rotation = rotation;
        obj.visible = visible;
        // obj.node.proxyGroup.isRefMaterial = true;
        // obj.node.proxyGroup.refMaterial = el.refId;
        // this.add(obj);
        _complete(obj);
      } else {
        this.app.objects.create({
          ...el,
          complete: _complete,
          parent: this.isGroup ? null : this
        });
      }
    }
  }

  removeFromParent() {
    super.removeFromParent(this);
    ObjectUtils.utilsTraverseData(this, object => {
      if (object !== this) {
        // remove child proxy
        object.removeFromParent();
        // proxy的node的层级关系不一定和proxy对应额外处理
        object.node?.removeFromParent();
      }
    });
  }
}
