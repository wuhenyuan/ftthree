import { ObjectUtils, BaseUtils } from '../../utils';
import BaseProxy from './BaseProxy';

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
    if (object.node) this.node.add(object.node);
  }


  set visible(value) {
    if (!BaseUtils.isBoolean(value) || this._visible === value) return;
    super.visible = !!value;
    this.children.forEach(el => {
      el.visible = !!value;
    });
  }

  get visible() {
    return this._visible;
  }

  /**
   *  序列化方法
   */
  serialize() {} //

  /**
   * 反序列化方法
   *
   * @param data
   */
  async deserialize(data) {
    const node = this.objects.createNode(data.type);
    this.node = node;
    super.deserialize(data);
    this.deserializeChildren(data.children, data.complete);
  }

  /**
   * 反序列化子对象
   *
   * @param children
   * @param complete
   */
  deserializeChildren(children, complete) {
    if (!children || !children.length) return;
    const count = children.length;
    let currentCount = 0;
    const _complete = () => {
      currentCount++;
      if (currentCount === count) {
        if (complete) complete(this);
      }
    };
    children.forEach(el => {
      const obj = this.app.objects.create({
        ...el,
        complete: _complete
      });
      this.add(obj);
    });
  }

  removeFromParent() {
    super.removeFromParent(this);
    ObjectUtils.utilsTraverseData(this, object => {
      if (object !== this) object.removeFromParent(); // remove child
    });
  }
}
