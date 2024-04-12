import BaseProxy from './BaseProxy';
import { BaseUtils, ObjectUtils } from '../../utils';

/**
 * 样式类型集
 *
 * @enum {string}
 * @readonly
 */
const StyleTypes = [
  'Standard', // 默认样式
  'Water', // 水样式
  'Mirror', // 镜面样式
  'MultiAlphaChannel' // 多透明通道样式
];

/**
 * 基于节点的效果控制
 *
 */
export default class EffectProxy extends BaseProxy {
  constructor(app, params) {
    super(app, params);
    this._glow = null;
  }

  /**
   * @description 设置/获取对象是否泛光
   * @param {boolean} value - 是否泛光
   */
  set glow(value) {
    const _value = BaseUtils.parseBoolean(value);
    if (_value === this._glow || !this.node) return;
    this._glow = value;
    if (this.app.EffectManager.bloomEffect) {
      if (_value) {
        this.node.traverse(el => {
          this.app.EffectManager.bloomEffect.selection.add(el);
        });
      } else {
        this.node.traverse(el => {
          this.app.EffectManager.bloomEffect.selection.delete(el);
        });
      }
    }
  }

  get glow() {
    return this._glow;
  }

  async deserialize(data) {
    if (data.styleType) {
      if (data.styleType === 'Mirror' && data.style) {
        // 场景恢复时切换了镜面材质， 需先恢复标准材质状态
        this._styleType = 'Standard';
        this.resetStyle(data.style);
        this._style = null;
      }
      this._styleType = data.styleType;
      // eslint-disable-next-line no-param-reassign
      if (this._styleType !== 'Standard' && !data.style) data.style = {}; // 初始化切换了样式又不带样式数据主动生成样式
    }
    // if (data.)
    super.deserialize(data);
    if (this.node) {
      this.glow = data.glow;
    }
  }

  /**
   * @description 设置/获取样式类型
   * @param {string} value - 样式类型 默认类型'Standard', 水'Water'，镜面：'Mirror'
   */
  set styleType(value) {
    if (this.hasStyle && StyleTypes.includes(value)) {
      return this._setStyle(value);
    }
    return this._style;
  }

  get styleType() {
    return this._styleType;
  }

  _setStyle(type) {
    const { style } = this;
    const { objects } = style;
    if (!objects.length) return;
    const [object] = objects;
    objects.forEach(obj => {
      ObjectUtils.utilsTraverseData(obj, el => {
        if (el._styleType !== type) {
          el._styleType = type;
          if (el._style) {
            el._style.exit();
            el._style = null;
          }
        }
      });
    });
    // eslint-disable-next-line consistent-return
    return object.style;
  }
}
