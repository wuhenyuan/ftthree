import { BaseUtils, MathTool } from '../utils';

class BaseObject {

  constructor(params) {
    const opt = {};
    Object.assign(opt, params);
    this.app = params.app;
    this.privateI = new WeakMap(); // 私有化参数
    this.app = params.app;
    this.userData = {};
    this.type = this.constructor.type; 
    this.tempData = null; // 临时数据
    this.parent = null; // 父节点
    this.children = null; // 子节点
    this.proxyObject = null; // 显示重要的信息，我们不能包装到私人空间，所以绑定到对象
    // 绑定标识
    this.name = BaseUtils.parseValue(params.name, '');
    this.id = BaseUtils.parseValue(params.id, '');
    this.uuid = params.uuid || MathTool.generateUUID();

    this.isBaseObject = true;  // 标识

    this.node = null; // o3d载体
    this._position = null;  // 坐标
    this._scale = null;  // 缩放
    this._rotation = null;  // 旋转
    this._loaderEnd = false;  // 加载完成标识
    this._counter = this.constructor.Counter;  // 当前计数
    this._ignoreRaycast = this.constructor.ignoreRaycast;  // 是否被射线过滤
    this._visible = true; // 默认可见
    this._enabled = true; // 默认启用
  }

  get object() {
    return this.node;
  }

  
  /**
   * @description 设置/获取对象启用状态
   * @param {boolean} value - 是否启用
   */ 
  set enabled(value) {
    this._enabled = !!value; 
  }

  get enabled() {
    return this._enabled;
  }

   /**
    *  序列化方法
    */
  serialize() {} // 

  /**
   *  反序列化方法
   */
  deserialize() {}  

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
    // return this.object.position.toArray();
    return this._position;
  }

  /**
   * @description 设置/获取物体旋转
   * @param {Array<number>} value - 设置物体相对旋转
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
   * 对象克隆
   *
   * @param {boolean} recursive - 是否递归内部
   */ 
  clone(recursive) {
    return new this.constructor().copy( this, recursive );
  }

  // eslint-disable-next-line consistent-return
  addEventListener(type, condition, callback, tag, priority, options, once) {
    const one = once || false;
    const info = BaseUtils.parseEvent(type, condition, callback, tag, priority, options);
    if (this.onParseEvent(info)) {
      return this.app.eventManager.addEventListener(
        info.type.toLowerCase(),
        this,
        info.condition,
        info.callback,
        info.tag,
        {
          once: one,
          priority: info.priority,
          useCapture: info.useCapture,
          enumerable: info.enumerable,
          pausable: info.pausable
        }
      );
    }
  }

  getEventListener(type, condition, tag) {
    return this.app.eventManager.getEventListener(type.toLowerCase(), this, condition, tag);
  }

  removeEventListener(type, condition, tag) {
    this.app.eventManager.removeEventListener(type.toLowerCase(), this, condition, tag);
  }

  getUserData() {
    const uprivate = this.privateI;
    const { userData } = uprivate;
    if (userData) {
      return userData;
    }
    // if (Selector.asyncSelector) {
    //   uprivate.userData = new ObjectProxy({
    //     onChange: ev => {
    //       Selector.updateObjectAttribute(this, 'userData', ev.data);
    //     }
    //   });
    // } else {
    //   uprivate.userData = {};
    // }
    return uprivate.userData;
  }

  getParentObject() {}

  onAddResizableObject() {}

  onSetupUserData() {}

  onUpdate() {}

  onBeforeDestroy() {}

  onDestroy() {}

  getAttribute(key, separator) {
    let sep = separator;
    if (separator === undefined) {
      sep = '/';
    }
    return BaseUtils.getAttribute(this, key, sep);
  }

  hasAttribute(name, separator) {
    let sep = separator;
    if (separator === undefined) {
      sep = '/';
    }
    return BaseUtils.hasAttribute(this, name, sep);
  }

  setAttribute(key, value, separator) {
    let sep = separator;
    if (separator === undefined) {
      sep = '/';
    }
    BaseUtils.setAttribute(this, key, value, sep);
  }

  isExpression(condition) {
    if (condition.startsWith('"') || condition.startsWith("'")) {
      return true;
    } // It's id format
    if (condition.startsWith('#')) {
      return true;
    } // It's type format
    if (condition.startsWith('.')) {
      return true;
    } // It's attribute name
    if (condition.startsWith('[') && condition.endsWith(']')) {
      return true;
    } // Has OR operator
    if (condition.indexOf('||') !== -1 || condition.indexOf('|') !== -1) {
      return true;
    } // Has AND operator
    if (condition.indexOf('&&') !== -1 || condition.indexOf('&') !== -1) {
      return true;
    } // It's tags format
    if (condition.startsWith('tags')) {
      if (condition[4] === ':' || condition[4] === '(') {
        return true;
      }
    }
    return false;
  }

  
  /**
   * 设置/获取对象是否不被射线检测
   *
   * @param {boolean} value - 是否被射线检测
   */ 
  set ignoreRaycast(value) {
    this._ignoreRaycast = !!value;
  }

  get ignoreRaycast() {
    return this._ignoreRaycast;
  }

  setStyle() {}

  getStyle() {}

  set style(value) {
    this.setStyle(value);
  }

  get style() {
    return this.getStyle();
  }
}

BaseObject.Counter = 0;  // 计数
BaseObject.ignoreRaycast = false;
BaseObject.type = 'BaseObject';

export default BaseObject;
