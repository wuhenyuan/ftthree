import { BaseUtils } from '../../utils';
import LayerProxy from './LayerProxy';

// eslint-disable-next-line no-unused-vars

export default class GroupProxy extends LayerProxy {
  static type = 'Group';

  constructor(app, params) {
    super(app, params);
    this.isGroup = true;
    this.data = null;

    this._children = [];

    this.boundUpdateTransFormHandler = this.updateTransForm.bind(this);
  }

  createNode(data) {
    super.createNode(data);
    this.node.addEventListener(`change`, this.boundUpdateTransFormHandler);
  }

  updateTransForm(obj) {
    if (BaseUtils.isObject(obj)) {
      const { target } = obj;
      if (!target || !target.parent) return;
      super.updateTransForm('translate');
      super.updateTransForm('rotate');
      super.updateTransForm('scale');

      this.children.forEach(el => {
        el.updateTransForm('translate');
        el.updateTransForm('rotate');
        el.updateTransForm('scale');
      });
    } else {
      super.updateTransForm(obj);
    }
  }

  shouldDeserialize() {}

  /**
   *  序列化方法
   */
  serialize() {} //

  /**
   * 反序列化子对象
   *
   * @param children - 子节点内容
   * @param complete - 完成触发事件
   * @param error -流程错误触发事件
   */
  deserializeChildren(children, complete, error) {
    if (!children || !children.length) {
      error(this);
      return;
    }
    const _complete = obj => {
      if (complete) complete(obj);
    };
    const _child0 = []; // 需重建子节点
    const _child1 = []; // 已建子节点
    children.forEach(el => {
      if (!this.app.getObjectById(el.id))
        _child0.push({ ...el, visible: this.visible && el.visible });
      else _child1.push(el);
    });
    if (_child0.length) super.deserializeChildren(_child0, _complete);

    // 已建子节点
    _child1.forEach(el => {
      const obj = this.app.getObjectById(el.id);
      this.add(obj);
    });
  }

  /**
   * @description 移除组节点
   * @param {proxy} object
   * @param {boolean} force -  true：强制移除（移出场景） false: 仅移除组
   */
  remove(object, force = false) {
    if (!object) return;
    if (Array.isArray(object)) {
      const child = object;
      for (let i = child.length - 1; i >= 0; i--) {
        this.removeSingleObject(object[i], force);
      }
    } else {
      this.removeSingleObject(object, force);
    }
  }

  removeNode(node) {
    if (node === this.node) {
      super.removeNode(node);
      // this.node.removeEventListener(`change`, this.boundUpdateTransFormHandler);
    } else if (node && node.isObject3D) {
      this.node.remove(node);
    }
  }

  removeSingleObject(object, force) {
    super.remove(object);
    if (!force) {
      this.addFromLastParent(object.node);
    }
    if (object?.node.block_removed_event) {
      // delete object.node.block_removed_event;
      object.node.block_removed_event = undefined;
    }
  }

  /**
   * @description 对象移除组，加入其它对象中
   * @param {object} object
   */
  addFromLastParent(object) {
    if (object.isModelNode) {
      this.objects.modelLayer.add(object);
    } else if (object.isEntityNode) {
      this.objects.entityLayer.add(object);
    } else if (object.isTwinIconNode) {
      this.objects.twinIconLayer.add(object);
    } else if (object.isTwinPanelIconNode) {
      this.objects.twinPanelIconLayer.add(object);
    } else if (object.isIconNode) {
      this.objects.iconLayer.add(object);
    }
  }

  /**
   * @description  更新组数据
   * @param {json} data
   */
  update(data) {
    const _data = data || this.data;
    const { children } = _data;
    if (children && children.length) {
      this.remove(this.children, false);
      this.deserializeChildren(data.children);
    } else {
      this.remove(this.children, false);
    }
  }

  /**
   * @description  解组
   * @param {json} data
   */
  breakup() {
    if (!this.children.length) return;
    // 添加解组标识
    this._isBreakup = true;
    this.remove(this.children, false);
    this.objects.remove(this);
  }
}
