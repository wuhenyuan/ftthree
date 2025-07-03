import { Vector3 } from 'three';
import { BaseUtils, MathTool, ObjectUtils } from '../../utils';
import createTween from '../../animation/TweenTool';
import Base from '../Base';

const _v3 = new Vector3();

/**
 * 代理对象基类
 * */
let _IDCounter = 0;
class BaseProxy extends Base {
  static type = 'Base';

  constructor(app, params) {
    super(app);
    this.privateI = new WeakMap(); // 私有化参数
    this.userData = {};

    // 绑定标识
    this.name = BaseUtils.parseValue(params.name, '');
    this.uuid = params.uuid || MathTool.generateUUID();
    this.type = BaseUtils.parseValue(params.type, '');
    this.bindId(params.isProxy ? MathTool.generateUUID() : params.id); // 克隆状态下不覆盖id，使用默认id

    this.isProxy = true;
    this.isAnimationPermit = true;

    this.parent = null; // 父节点
    this.children = []; // 子节点

    this._node = null; // o3d载体
    this._IDCounter = _IDCounter++; // 当前计数
    this._enabled = true; // 默认启用
    this._followMouse = false; // 是否跟随鼠标移动
  }

  /**
   * 对象是否完全准备好
   *
   */
  get isReady() {
    if (!this.node) return false;
    if (!this.node.isReady) return true;
    return this.node.isReady();
  }

  /**
   * 绑定物体唯一标识
   *
   * @param id
   */
  bindId(id) {
    this.save2Tree(this.id);
    this.id = BaseUtils.parseValue(id, MathTool.generateUUID());
    this.save2Tree(this.id, this); // 添加树中，后续方便查询
    this.setupUserData({ id: this.id });
  }

  get objects() {
    return this.app?.objects;
  }

  /**
   * 创建node
   *
   * @param data
   * @param {string} data.type - node类型
   * @param {string} data.id - node id
   */
  createNode(data) {
    const node = this.objects.createNode(data.type);
    node.name = data.name;
    this.node = node;
    // 创建完成先添加pid
    if (data.id) {
      this.setupUserData({ id: data.id });
    }
  }

  set node(value) {
    this._node = value;
  }

  get node() {
    return this._node;
  }

  get save2Tree() {
    return this.app.objects.save2Tree.bind(this.app.objects);
  }

  /**
   * @description 跟随鼠标
   *
   * @param {boolean} value - 是否跟随鼠标移动
   */
  set followMouse(value) {
    if (!BaseUtils.isBoolean(value) || this._followMouse === value) return;
    this._followMouse = value;
    if (this._followMouse) {
      this.app.helpers.addMouseHelper(this);
      this.ignoreRaycast = true;
    } else {
      this.app.helpers.removeMouseHelper(this);
      this.ignoreRaycast = false;
    }
  }

  get followMouse() {
    return this._followMouse;
  }

  /**
   * @description 对象贴合点，默认底部中心贴图
   *
   * @param {Array} point - 要贴和的点
   */
  fitToPoint(point) {
    if (!point || !point.length) return;
    const position = _v3.fromArray(point);
    const newPosition = ObjectUtils.utilsObjectFitToPoint(this.node, position);
    this.position = newPosition.toArray();
    this.node.updateMatrixWorld(true);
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
      super.deserialize(data);
      this.setupUserData({ id: this.id });
      this.resetStyle(data.style);
    }
  }

  /**
   *  序列化方法
   */
  serialize() {} //

  getUserData() {
    const uprivate = this.privateI;
    const { userData } = uprivate;
    if (userData) {
      return userData;
    }
    return uprivate.userData;
  }

  resetStyle(data) {
    if (this.hasStyle) {
      // 新添加的模型，需要重置样式
      if ((this.node && this.node.isMesh && !data) || data) {
        const { style } = this;
        if (data) {
          // 共享材质的情况无需多次更新 
          if (style.objects.length > 1) return; 
          style.reset(data);
        }
      }
    }
  }

  /**
   * 是否存在style设置方式
   */
  get hasStyle() {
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

  set useStyle(value) {
    this._useStyle = !!value;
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
    const focusNode = this.isProjectVideo ? this.node.helper : this.node;

    const data = ObjectUtils.utilsGetFocusDataByObject(
      focusNode,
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
   * @param {object} params - 参数列表
   * @param {Array<Array|number>} params.points - 移动的路径点，格式[x,y,z,x1,y1,z1]或者[[x,y,z], [x1,y1,y1]]
   * @param {string} params.loopMode - 循环模式，none：不循环；round：往返循环；repeat：从头循环；默认none
   * @param {string} params.isRotate - 是否沿路径旋转模型， true同步 false不同步;默认true
   * @param params.change
   * @param {number} params.speed - 移动的速度; 默认1
   * @param {String} params.pathIndex - 路径标识
   */
  moving({ points, loopMode = 'none', isRotate = true, speed = 1, change, pathIndex }) {
    let line;
    if (pathIndex) {
      line = this.app.getObjectById(pathIndex);
    }
    this.app.nodeTransformAnimation.register(this.node, {
      points,
      loopMode,
      isRotate,
      speed,
      change,
      animationType: 'translate',
      line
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
   * @description 物体间的碰撞检测
   * @param {object} obj - 跟自身检测的对象
   */
  intersectObject(obj) {
    if (!obj.isProxy || !obj.node) return false;
    return this.node._intersectObject(obj.node);
  }

  /**
   * @description 根据类型与当前物体做碰撞检测
   * @param {string} type - 类型
   */
  intersectObjectByType(type) {
    const objects = this.app.objects.getObjectByType(type);
    let intersect = false;
    if (objects && objects.length) {
      objects.forEach(el => {
        if (!intersect && el.intersectObject(this)) {
          intersect = true;
        }
      });
    }
    return intersect;
  }

  /**
   * @description 不参与渲染全局的深度和法线
   * @param {Mesh} mesh
   */
  excludeFromDepthNormal(mesh) {
    this.app.depthNormalRenderer.addIgnoreMeshList(mesh ?? this.node ?? this);
    // 避免未创建
    setTimeout(() => {}, 0);
  }

  clone() {
    return new this.constructor(this.app, {}).copy(this);
  }

  copy(source) {
    this.name = source.name;
    this.type = source.type;
  }
}

export default BaseProxy;
