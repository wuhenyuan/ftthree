import BaseProxy from './BaseProxy';
import { StyleMappingType } from '../../enum';
import { ObjectUtils } from '../../utils';

export default class ModelProxy extends BaseProxy {
  static type = 'Model';

  constructor(app, params) {
    super(app, params);
    this.isModelProxy = true;
    this._src = null; // 资源路径
    this._removed = false;
    this._useStyle = true; // 使用样式标识, 只有设置true, getStyle才有效
    this._styleType = StyleMappingType[this.constructor.type]; // 当前样式类型， 需设置useStyle为true
  }

  get useStyle() {
    return this._useStyle;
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

  shouldDeserialize() {
    // return !!entityJson.components.find((c) => c.name === this.componentName);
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
    if (data.url && (data.url !== this.url || !this.node)) {
      const node = this.objects.createNode(data.type);
      this.node = node;
      if (node) {
        await this.load(data.url);
        if (node.isReady) {
          let target;
          this.recursionData(data, async e => {
            if (e === data) {
              // parent
              target = node;
              super.deserialize(e);
            } else {
              // child
              target = this.objects.getObject3dByName(e.name, node); // 子节点初始化时通过名称查询
              if (!target._hasProxy()) {
                const params = {
                  ...e,
                  type: 'base'
                };
                const childProxy = await this.objects.createObjectFromNode(params, target);
                childProxy._styleType = StyleMappingType[this.constructor.type]; // 同步材质类型
              }
            }
          });
        }
      }
    }
  }

  removeFromParent() {
    super.removeFromParent(this);
    this.recursionData(this, object => {
      if (object !== this) object.removeFromParent(); // remove child
    });
  }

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

  /**
   * 设置/获取样式类型,模型支持多类型设置
   */
  set styleType(value) {
    if (this.hasStyle) {
      this._styleType = value;
      this._setStyle(value);
    }
  }

  get styleType() {
    return this._styleType;
  }

  _setStyle() {
    const style =
      this[`${this._styleType.toLowerCase()}Type`] || this.app.styles.create(this._styleType);
    if (style) {
      this._style = style;
      this[`${this._styleType.toLowerCase()}Type`] = style;
    }
  }
}
