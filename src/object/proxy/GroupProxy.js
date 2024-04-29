
import { ObjectUtils } from '../../utils';
import BaseProxy from './BaseProxy';

// eslint-disable-next-line no-unused-vars


export default class GroupProxy extends BaseProxy {
  static type = 'Group';

  constructor(app, params) {
    super(app, params);
    this.isGroup = true;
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
    const _childrens = data.children;
    if (_childrens && _childrens.length) {
      const count = _childrens.length;
      this.createNode(data); // 创建组节点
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
        this.node.add(proxy.node);
        currentCount++;
        nodes.push(proxy.node);
        // this.children.push(proxy);
        if (currentCount === count) {
          // this.children = this.node.children;
          this._position = this.position;
          this._rotation = this.rotation;
          this.node.reset(nodes, false); // 恢复世界矩阵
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

  set visible(val) {
    this._visible = val;
    if (this.node) this.node.visible = val;
  }

  get visible() {
    return this.node.visible;
  }

}
