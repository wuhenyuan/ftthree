import { ObjectUtils } from '../../utils';
import BaseProxy from './BaseProxy';

// eslint-disable-next-line no-unused-vars

export default class GroupProxy extends BaseProxy {
  static type = 'Group';

  constructor(app, params) {
    super(app, params);
    this.isGroup = true;
    this.data = null;
  }

  shouldDeserialize() {}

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
    this.createNode(data); // 创建组节点
    this.restore(data);
  }

  restore(data) {
    const _childrens = data.children;
    this.data = data;
    if (_childrens && _childrens.length) {
      const count = _childrens.length;
      let currentCount = 0;
      const nodes = [];
      _childrens.forEach(el => {
        let proxy = this.app.getObjectById(el.id);
        if (proxy) {
          proxy.node.removeFromParent();
        } else {
          proxy = this.app.create({
            ...el,
            type: el.type,
            name: el.name,
            id: el.id,
            visible: el.visible,
            parent: this.node
          });
        }
        this.add(proxy);
        // this.node.add(proxy.node);
        currentCount++;
        nodes.push(proxy.node);
        // this.children.push(proxy);
        if (currentCount === count) {
          // this.children = this.node.children;
          this._position = this.position;
          this._rotation = this.rotation;
          // this.node.reset(nodes, false); // 恢复世界矩阵
          this.bindId(this.id);
        }
      });
    }
  }

  /**
   * @description 创建组节点
   * @param data
   * @param {*} type
   */
  createNode(data) {
    const node = this.objects.createNode(data.type, data);
    this.node = node;
    this.name = data.name;
    this.index = data.index;
  }

  removeFromParent() {
    super.removeFromParent(this);
    ObjectUtils.utilsTraverseData(this, object => {
      if (object !== this) object.removeFromParent(); // remove child
    });
  }

  /**
   * @description 新增组节点
   * @param {proxy} object
   */
  add(object) {
    super.add(object);
    this.node.add(object.node);
  }

  /**
   * @description 移除组节点
   * @param {proxy} object
   * @param {boolean} force -  true：强制移除（移出场景） false: 仅移除组
   */
  remove(object, force = true) {
    if (Array.isArray(object)) {
      const child = object;
      for (let i = child.length - 1; i >= 0; i--) {
        this.removeSingleObject(object[i], force);
      }
    } else {
      this.remove(object, force);
    }
  }

  removeSingleObject(object, force) {
    super.remove(object);
    if (!force) {
      this.addFromLastParent(object.node);
    }
    if (object.node.block_removed_event) delete object.node.block_removed_event;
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
    } else if (object.isIconNode) {
      this.objects.iconLayer.add(object);
    }
  }

  /**
   * @description  更新组数据
   * @param {json} data
   */
  update(data) {
    console.log('更新数据', data);
    const _data = data || this.data;
    const { children } = _data;
    if (children && children.length) {
      this.remove(this.children, false);
      this.restore(_data);
    }
  }

  /**
   * @description  解组
   * @param {json} data
   */
  breakup() {
    if (!this.children.length) return;
    this.remove(this.children, false);
    this.objects.remove(this);
    // eslint-disable-next-line no-unused-expressions
    this.objects.save2Tree(this.id, undefined); // 刷新组
  }

  set visible(val) {
    this._visible = val;
    if (this.node) this.node.visible = val;
  }

  get visible() {
    return this.node.visible;
  }
}
