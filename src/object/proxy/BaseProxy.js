import { BaseUtils, MathTool, ObjectUtils } from '../../utils';
import createTween from '../../animation/TweenTool';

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
    this.uuid = params.uuid || MathTool.generateUUID();
    this.type = BaseUtils.parseValue(params.type, '');
    this.bindId(params.isProxy ? MathTool.generateUUID() : params.id); // 克隆状态下不覆盖id，使用默认id

    this.isProxy = true;

    this.parent = null; // 父节点
    this.children = []; // 子节点

    this._node = null; // o3d载体
    this._position = null; // 坐标
    this._scale = null; // 缩放
    this._rotation = null; // 旋转
    this._IDCounter = _IDCounter++; // 当前计数
    this._ignoreRaycast = this.constructor.ignoreRaycast; // 是否被射线过滤
    this._visible = null; // 默认可见
    this._enabled = true; // 默认启用
  }

  /**
   * 绑定物体唯一标识
   *
   * @param id
   */
  bindId(id) {
    this.id = BaseUtils.parseValue(id, MathTool.generateUUID());
    this.save2Tree(this.id, this); // 添加树中，后续方便查询
    this.setupUserData({ id: this.id });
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

  // get object() {
  //   return this.node;
  // }

  get save2Tree() {
    return this.app.objects.save2Tree.bind(this.app.objects);
  }

  /**
   * @description 设置/获取对象可见性
   * @param {boolean} value - 是否可见
   */
  set visible(value) {
    if (!BaseUtils.isBoolean(value) || this._visible === value) return;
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
      this.node.position.set(...value);
      // console.log(this.node.position);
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
      this.node.rotation.set(...MathTool.anglesToRadians(value));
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
      this.node.scale.set(...value);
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
    this.node.renderOrder = value;
  }

  get renderOrder() {
    return this.node?.renderOrder;
  }

  /**
   * @description 设置/获取物体是否投射阴影
   * @param {boolean} value - 是否投射阴影
   */
  set castShadow(value) {
    if (this.node) this.node.castShadow = value;
  }

  get castShadow() {
    return this.node?.castShadow;
  }

  /**
   * @description 设置/获取物体是否接受阴影
   * @param {boolean} value - 是否接受阴影
   */
  set receiveShadow(value) {
    if (value === undefined || this.node?.isLightNode) return;
    this.node.receiveShadow = value;
  }

  get receiveShadow() {
    return this.node?.receiveShadow;
  }

  /**
   * @description 设置userData信息
   * @param {object} e
   * @param {string|number} e.id - 查询id
   */
  setupUserData(e) {
    if (this.node) {
      if (!this.node.userData) this.node.userData = {};
      this.node.userData.__pId = e.id;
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
      const curStyle = this._getStyle();
      if (curStyle) curStyle.enter();
      return curStyle;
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

  /**
   * @description 一段时间内移动到某个位置
   * @param {object} params
   * @param {Array<number>} params.position - 目标位置,与px、py、pz互斥，优先级 position > (px、py、pz)
   * @param {number} params.px - 目标X位置, 不做变换可以不传
   * @param {number} params.py - 目标Y位置，不做变换可以不传
   * @param {number} params.pz - 目标Z位置，不做变换可以不传
   * @param {number} params.time - 完成移动的时间(单位秒)
   * @param {number} params.delayTime - 延迟启动时间, 可以不传，默认0
   * @param {Function} params.complete - 完成时回调
   */
  async moveTo(params) {
    const original = this.position || this.node.position.toArray();
    let finish = params.position;
    if (!BaseUtils.isArray(params.position)) {
      finish = original.slice(0);
      if (BaseUtils.isValid(params.px)) finish[0] = params.px;
      if (BaseUtils.isValid(params.py)) finish[1] = params.py;
      if (BaseUtils.isValid(params.pz)) finish[2] = params.pz;
    }
    this.transformTo('position', original, finish, params.time, params.delayTime, params.complete);
  }

  /**
   * @description 一段时间内缩放到某比例
   * @param {object} params
   * @param {Array<number>} params.scale - 目标缩放比例，与sx、sy、sz互斥，优先级 scale > (sx、sy、sz)
   * @param {number} params.sx - 目标x轴的缩放比例, 不做变换可以不传
   * @param {number} params.sy - 目标y轴的缩放比例，不做变换可以不传
   * @param {number} params.sz - 目标z轴的缩放比例，不做变换可以不传
   * @param {number} params.time - 完成缩放的时间(单位秒)
   * @param {number} params.delayTime - 延迟启动时间, 可以不传，默认0
   * @param {Function} params.complete - 完成时回调
   */
  async scaleTo(params) {
    const original = this.scale || this.node.scale.toArray();
    let finish = params.scale;
    if (!BaseUtils.isArray(params.scale)) {
      finish = original.slice(0);
      if (BaseUtils.isValid(params.sx)) finish[0] = params.sx;
      if (BaseUtils.isValid(params.sy)) finish[1] = params.sy;
      if (BaseUtils.isValid(params.sz)) finish[2] = params.sz;
    }
    this.transformTo('scale', original, finish, params.time, params.delayTime, params.complete);
  }

  /**
   * @description 一段时间内旋转到某个角度
   * @param {object} params
   * @param {Array<number>} params.rotation - 目标旋转角度，与rx、ry、rz互斥，优先级 rotation > (rx、ry、rz)
   * @param {number} params.rx - 目标x轴的旋转角度, 不做变换可以不传
   * @param {number} params.ry - 目标y轴的旋转角度，不做变换可以不传
   * @param {number} params.rz - 目标z轴的旋转角度，不做变换可以不传
   * @param {number} params.time - 完成旋转的时间(单位秒)
   * @param {number} params.delayTime - 延迟启动时间, 可以不传，默认0
   * @param {Function} params.complete - 完成时回调
   */
  async rotateTo(params) {
    const original = this.rotation || MathTool.radiansToAngles(this.node.rotation.toArray());
    let finish = params.rotation;
    if (!BaseUtils.isArray(params.rotation)) {
      finish = original.slice(0);
      if (BaseUtils.isValid(params.rx)) finish[0] = params.rx;
      if (BaseUtils.isValid(params.ry)) finish[1] = params.ry;
      if (BaseUtils.isValid(params.rz)) finish[2] = params.rz;
    }
    this.transformTo('rotation', original, finish, params.time, params.delayTime, params.complete);
  }

  /**
   * @description 矩阵变换
   *
   * @param {string} property - 变换的属性
   * @param {Array<number>} start - 开始状态
   * @param {Array<number>} end - 结束状态
   * @param {number} params.time - 完成移动的时间(单位秒)， 默认0
   * @param {number} params.delayTime - 延迟启动时间
   * @param {Function} params.complete - 完成时回调
   * @param time
   * @param delayTime
   * @param complete
   */
  transformTo(property, start, end, time, delayTime, complete) {
    if (!BaseUtils.isArray(start) || !BaseUtils.isArray(end)) return;
    createTween({ value: 0 }, { value: 1 }, time * 1000, delayTime || 0)
      .onUpdate(obj => {
        const curValue = [
          start[0] + (end[0] - start[0]) * obj.value,
          start[1] + (end[1] - start[1]) * obj.value,
          start[2] + (end[2] - start[2]) * obj.value
        ];

        this[property] = curValue;
      })
      .onComplete(() => {
        if (complete) complete();
      })
      .start();
  }

  /**
   * @description 聚焦对象
   *
   * @param {number} time - 时间（秒）
   * @param {Array} direction - 聚焦对象朝向方向
   * @param {number} expand - 拓宽聚焦的大小
   */
  focus(time = 1.5, direction = [1, 1, 1], expand = 1) {
    if (!this.node) return;
    const data = ObjectUtils.utilsGetFocusDataByObject(
      this.node,
      this.app.activeCamera,
      direction,
      expand
    );

    this.app.camera.flyTo({
      position: data.position.toArray(),
      target: data.center.toArray(),
      time
    });
  }

  /**
   * @description 持续移动动画
   *
   * @param {object} params - 参数列表
   * @param {Array<Array|number>} params.points - 移动的路径点，格式[x,y,z,x1,y1,z1]或者[[x,y,z], [x1,y1,y1]]
   * @param {string} params.loopMode - 循环模式，none：不循环；round：往返循环；repeat：从头循环；默认none
   * @param {string} params.isRotate - 是否沿路径旋转模型， true同步 false不同步;默认true
   * @param {number} params.speed - 移动的速度; 默认1
   */
  moving({ points, loopMode = 'none', isRotate = true, speed = 1 }) {
    this.app.nodeTransformAnimation.register(this.node, {
      points,
      loopMode,
      isRotate,
      speed,
      animationType: 'translate'
    });
  }

  /**
   * @description 暂停移动动画
   */
  pauseMoving() {
    this.app.nodeTransformAnimation.setActionState(this.node, 'translate', 'pause');
  }

  /**
   * @description 恢复移动动画
   */
  resumeMoving() {
    this.app.nodeTransformAnimation.setActionState(this.node, 'translate', 'resume');
  }

  /**
   * @description 停止移动动画
   */
  stopMoving() {
    this.app.nodeTransformAnimation.setActionState(this.node, 'translate', 'stop');
  }

  /**
   * @description 持续旋转动画
   *
   * @param {object} params - 参数列表
   * @param {number} params.durationX - X 轴旋转周期（单位：秒）,默认 0
   * @param {number} params.durationY - Y 轴旋转周期（单位：秒）,默认 0
   * @param {number} params.durationZ - Z 轴旋转周期（单位：秒）,默认 0
   * @param {number} params.directionX - X 轴旋转方向，clockwise：顺时针方向；counterclockwise：逆时针方向, 默认顺时针clockwise
   * @param {number} params.directionY - Y 轴旋转方向，clockwise：顺时针方向；counterclockwise：逆时针方向, 默认顺时针clockwise
   * @param {number} params.directionZ - Z 轴旋转方向，clockwise：顺时针方向；counterclockwise：逆时针方向, 默认顺时针clockwise
   */
  rotating({
    durationX = 0,
    durationY = 0,
    durationZ = 0,
    directionX = 'clockwise',
    directionY = 'clockwise',
    directionZ = 'clockwise'
  }) {
    this.app.nodeTransformAnimation.register(this.node, {
      durationX,
      durationY,
      durationZ,
      directionX,
      directionY,
      directionZ,
      animationType: 'rotate'
    });
  }

  /**
   * @description 暂停移动动画
   */
  pauseRotating() {
    this.app.nodeTransformAnimation.setActionState(this.node, 'rotate', 'pause');
  }

  /**
   * @description 恢复移动动画
   */
  resumeRotating() {
    this.app.nodeTransformAnimation.setActionState(this.node, 'rotate', 'resume');
  }

  /**
   * @description 停止移动动画
   */
  stopRotating() {
    this.app.nodeTransformAnimation.setActionState(this.node, 'rotate', 'stop');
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
   * 遍历对象
   *
   * @param {Function} callback-回调函数
   * @param callback
   */
  traverse(callback) {
    callback(this);

    const { children } = this;

    for (let i = 0, l = children.length; i < l; i++) {
      children[i].traverse(callback);
    }
  }

  clone() {
    return new this.constructor(this.app, {}).copy(this);
  }

  copy(source) {
    this.name = source.name;
  }

  get events() {
    return this.app.events;
  }

  /**
   * 绑定事件
   *
   * @param {string} eventType - 事件类型名称
   * @param {Function} callback - 事件触发的回调事件
   * @param {string} tag - 事件标签，可用于移除事件绑定
   * @returns
   */
  on(eventType, callback, tag) {
    this.events.addEventListener(eventType, callback, this, false, tag);
  }

  /**
   * 绑定一次性事件（只触发一次）
   *
   * @param {string} eventType - 事件类型名称
   * @param {Function} callback - 事件触发的回调事件
   * @param {string} tag - 事件标签，可用于移除事件绑定
   * @returns
   */
  one(eventType, callback, tag) {
    this.events.addEventListener(eventType, callback, this, true, tag);
  }

  /**
   * 移除事件绑定
   *
   * @param {string} eventType - 事件类型名称
   * @param {Function|string} callback - 事件触发的回调事件或者事件标签
   * @returns
   */
  off(eventType, callback) {
    this.events.removeEventListener(eventType, callback, this);
  }
}

export default BaseProxy;
