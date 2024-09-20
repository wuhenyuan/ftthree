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
    if (object.node && this.node) {
      this.node.add(object.node);
      if (object.isInstanced) {
        object.node.updateMatrixWorld(true);
        object.node.updateInstance();
      }
    }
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
    this.createNode(data);
    super.deserialize(data);
    const complete = () => {
      if (data.complete) data.complete(this);
    }
    this.deserializeChildren(data.children, complete);
  }

  /**
   * 反序列化子对象
   *
   * @param children - 子节点内容
   * @param complete - 完成触发事件
   */
  deserializeChildren(children, complete) {
    if (!children || !children.length) return;
    // if 假如是instance 就直接调用其根的createInstance
    children.forEach(el => {
      const { position, rotation, scale } = el;
      const obj = this.app.getObjectById(el.displayMode).createInstance();
      obj.position = position;
      obj.scale = scale;
      obj.rotation = rotation;
      this.add(obj);
    });
    if (complete) complete();

    // const count = children.length;
    // let currentCount = 0;
    // const _complete = obj => {
    //   currentCount++;
    //   if (obj) this.add(obj);
    //   if (currentCount === count) {
    //     if (complete) complete();
    //   }
    // };
    // children.forEach(el => {
    //   this.app.objects.create({
    //     ...el,
    //     complete: _complete,
    //     parent: this.isGroup ? null : this
    //   });
    //   // this.add(obj);
    // });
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
