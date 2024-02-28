import BaseProxy from './BaseProxy';
import { ObjectUtils } from '../../utils';

export default class ModelProxy extends BaseProxy {
  static type = 'Model';

  constructor(app, params) {
    super(app, params);
    this._src = null; // 资源路径
    this._removed = false;
  }

  set node(value) {
    this._node = value;
  }

  get node() {
    return this._node;
  }

  /**
   * 设置/获取模型资源路径
   */
  set url(value) {
    if (!value || !this.node) return;
    setTimeout(() => {
      this.load(value);
    });
  }

  get url() {
    return this._url;
  }

  /**
   * 加载资源
   *
   * @param url
   */
  async load(url) {
    this._url = url;

    const { scene, animations } = await this.app.loader.load(url);

    if (this._removed) {
      // 已被移除
      console.log('_removed');
      return;
    }

    scene.animations = animations;

    if (this.node.model) {
      ObjectUtils.utilsDisposeMesh(this.node.model);
    }

    this.node.model = scene;
    // scene.animations = [];
    // const clonedScene = cloneObject3D(scene, this.editor);
    // clonedScene.animations = animations;
  }

  loadModel() {}

  get objects() {
    return this.app.objects;
  }

  shouldDeserialize() {
    // return !!entityJson.components.find((c) => c.name === this.componentName);
  }

  /**
   * 反序列化方法
   *
   * @param data
   */
  async deserialize(data) {
    if (data.url && (data.url !== this.url || !this.node)) {
      const node = this.objects.createNode(data.type);
      this.node = node;
      if (node) {
        await this.load(data.url);
        if (node.isReady) { 
          let target;
          this.recursionData(data, (e) => {
            if (e === data) {
              target = node;
              super.deserialize(e);
            } else {
              target = this.objects.getObjectByName('name', e.name, node);  // 子节点初始化时通过名称查询
              if (!target.hasProxy()) {
                this.objects.createObject({
                  type: 'base',
                  ...e,
                }, target);
              } 
            }
          });
        }
      }
    }
  }

  /**
   *  序列化方法
   */
  serialize() {} //

  /**
   * 递归数据
   *
   * @param root
   * @param execute
   */
  recursionData(root, execute) {
    let stack = [root];
    let obj;

    while (stack.length) {
      obj = stack.pop();
      if (execute) execute(obj);

      if (obj.children) {
        stack = stack.concat(obj.children);
      }
    }
  }
}
