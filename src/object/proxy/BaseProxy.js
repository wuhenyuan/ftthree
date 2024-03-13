import { BaseUtils, MathTool, ObjectUtils } from '../../utils';

/**
 * 代理对象基类
 * */
let _IDCounter = 0;
class BaseProxy {
  static type = 'Base';

  static ignoreRaycast = false;

  constructor(app, params) {
    this.app = app;
    this.privateI = new WeakMap(); // 私有化参数
    this.userData = {};

    // 绑定标识
    this.name = BaseUtils.parseValue(params.name, '');
    this.id = BaseUtils.parseValue(params.id, '');
    this.uuid = params.uuid || MathTool.generateUUID();
    this.save2Tree(params.id, this); // 添加树中，后续方便查询

    this.isProxy = true;

    this.parent = null; // 父节点
    this.children = []; // 子节点

    this._node = null; // o3d载体
    this._position = null; // 坐标
    this._scale = null; // 缩放
    this._rotation = null; // 旋转
    this._IDCounter = _IDCounter++; // 当前计数
    this._ignoreRaycast = this.constructor.ignoreRaycast; // 是否被射线过滤
    this._visible = true; // 默认可见
    this._enabled = true; // 默认启用
  }

  get objects() {
    return this.app?.objects;
  }

  set node(value) {
    this._node = value;
  }

  get node() {
    return this._node;
  }

  get object() {
    return this.node;
  }

  get save2Tree() {
    return this.app.objects.save2Tree.bind(this.app.objects);
  }

  /**
   * @description 设置/获取对象可见性
   * @param {boolean} value - 是否可见
   */
  set visible(value) {
    this._visible = !!value;
    if (this.node) {
      this.node.visible = this._visible;
    }
  }

  get visible() {
    return this._visible;
  }

  /**
   * @description 设置/获取坐标点
   * @param {Array<number>} value - 设置物体相对位置
   */
  set position(value) {
    if (Array.isArray(value)) {
      this.object.position.set(...value);
      this._position = value;
    }
  }

  get position() {
    return this._position;
  }

  /**
   * @description 设置/获取物体旋转
   * @param {Array<number>} value - 设置物体相对旋转（角度）
   */
  set rotation(value) {
    if (Array.isArray(value)) {
      this.object.rotation.set(...MathTool.anglesToRadians(value));
      this._rotation = value;
    }
  }

  get rotation() {
    return this._rotation;
  }

  /**
   * @description 设置/获取物体缩放
   * @param {Array<number>} value - 设置物体缩放
   */
  set scale(value) {
    if (Array.isArray(value)) {
      this.object.scale.set(...value);
      this._scale = value;
    }
  }

  get scale() {
    return this._scale;
  }

  /**
   * @description 设置/获取物体渲染顺序
   * @param {number} value - 渲染顺序
   */
  set renderOrder(value) {
    if (value === undefined) return;
    this.object.renderOrder = value;
  }

  get renderOrder() {
    return this.object?.renderOrder;
  }

  /**
   * @description 设置/获取物体是否投射阴影
   * @param {boolean} value - 是否投射阴影
   */
  set castShadow(value) {
    if (this.object) this.object.castShadow = value;
  }

  get castShadow() {
    return this.object?.castShadow;
  }

  /**
   * @description 设置/获取物体是否接受阴影
   * @param {boolean} value - 是否接受阴影
   */
  set receiveShadow(value) {
    if (value === undefined || this.object?.isLightNode) return;
    this.object.receiveShadow = value;
  }

  get receiveShadow() {
    return this.object?.receiveShadow;
  }

  /**
   * @description 设置userData信息
   * @param {object} e
   * @param {string|number} e.id - 查询id
   */
  setupUserData(e) {
    if (this.object) {
      if (!this.object.userData) this.object.userData = {};
      this.object.userData.__pId = e.id;
    }
  }

  /**
   * @description 反序列化方法
   * @param {object} data
   * @param {Array<number>} data.position - 坐标
   * @param {Array<number>} data.rotation - 旋转
   * @param {Array<number>} data.scale - 缩放
   * @param {string|number} data.visible - 是否可见
   * @param {boolean} data.renderOrder - 渲染顺序
   * @param {boolean} data.castShadow - 是否投射阴影
   * @param {boolean} data.receiveShadow - 是否接受阴影
   * @param {boolean} data.style - 节点样式
   */
  async deserialize(data) {
    if (this.node) {
      this.position = data.position;
      this.rotation = data.rotation;
      this.scale = data.scale;
      this.renderOrder = data.renderOrder;
      this.visible = data.visible;
      this.castShadow = data.castShadow;
      this.receiveShadow = data.receiveShadow;
      this.setupUserData({ id: this.id });
      this.resetStyle(data.style);
    }
  }

  /**
   *  序列化方法
   */
  serialize() {} //

  /**
   * 添加对象
   *
   * @param object
   */
  add(object) {
    if (!object || !object.isProxy) return;

    ObjectUtils.utilsArrayAddNode(this.children, object);
    object.parent = this;

    // object.dispatchEvent( _addedEvent );
  }

  /**
   * 移除对象
   *
   * @param object
   */
  remove(object) {
    if (!object || !object.isProxy) return;

    ObjectUtils.utilsArrayRemoveNode(this.children, object);
    this.removeNode(object.node);

    object.parent = null;
  }

  removeFromParent() {
    if (this.parent) {
      this.parent.remove(this);
    } else if (this.node) {
      this.removeNode(this.node);
    }
    this.objects.save2Tree(this.id); // 更新对象树
  }

  removeNode(node) {
    if (node && node.isObject3D) {
      node.removeFromParent();
    }
  }

  getUserData() {
    const uprivate = this.privateI;
    const { userData } = uprivate;
    if (userData) {
      return userData;
    }
    return uprivate.userData;
  }

  resetStyle(data) {
    if (this.hasStyle && data) {
      const { style } = this;
      style.reset(data);
    }
  }

  /**
   * 是否存在style设置方式
   */
  get hasStyle() {
    // const _hasStyle = this._hasStyle || ObjectUtils.utilsFindParent(this, obj => obj.useStyle);
    // this._hasStyle = !!_hasStyle;
    return this.useStyle;
  }

  get style() {
    if (this.hasStyle) {
      return this._getStyle();
    }
    return null;
  }

  _getStyle() {
    if (this._style) return this._style;
    this._style = this.app.objects.createStyle(this);
    return this._style;
  }

  get useStyle() {
    return this._useStyle;
  }
}

export default BaseProxy;
