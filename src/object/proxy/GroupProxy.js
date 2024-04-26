import { Box3 } from 'three';
// import { ObjectUtils, MathTool } from '../../utils';
import BaseProxy from './BaseProxy';

// const _position = new Vector3();
// const _matrix = new Matrix4();

// eslint-disable-next-line no-unused-vars
const _boxLocal = new Box3();

export default class GroupProxy extends BaseProxy {
  static type = 'Group';

  constructor(app, params) {
    super(app, params);
    this.isGroup = true;
    this._removed = false;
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
        let node;
        const proxy = this.app.getObjectById(el.id);
        if (proxy) {
          proxy.node.removeFromParent();
          this.node.add(proxy.node);
          node = proxy.node;
        } else {
          node = this.app.create({
            ...el,
            type: el.type,
            name: el.name,
            id: el.id,
            visible: el.visible,
            parent: this.node
          });
        }
        currentCount++;
        nodes.push(node);
        if (currentCount === count) {
          this.children = this.node.children;
          this.node.reset(nodes, false); // 恢复世界矩阵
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

  set name(value) {
    if (this.node) this.node.name = value;
  }

  get name() {
    return this.node.name;
  }

  set index(value) {
    if (this.node) this.node.index = value;
  }

  get index() {
    return this.node.index;
  }

  set visible(val) {
    this.node.visible = val;
  }

  get visible() {
    return this.node.visible;
  }

  set node(value) {
    this._node = value;
  }

  get node() {
    return this._node;
  }

  set children(value) {
    if (this.node) this.node.children = value;
  }

  get children() {
    return this.node.children;
  }
}
