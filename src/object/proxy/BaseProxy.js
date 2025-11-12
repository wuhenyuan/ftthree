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
    // 夜间可见控制字段，默认保持与旧逻辑一致的“始终可见”
    this._visiblePeriod = 'always'; // 可见期
    this._timeWindow = null; // 自定义可见时间窗口（起止小时）
    this._lastTimeVisibleState = undefined; // 缓存上一次的 visible 状态，避免重复写入
    this._hasOwnVisiblePeriod = false;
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
      if (data.visiblePeriod) this.visiblePeriod = data.visiblePeriod;
      else if (BaseUtils.isBoolean(data.nightOnly)) this.nightOnly = data.nightOnly;
      if (Array.isArray(data.timeWindow)) this.timeWindow = data.timeWindow;
      this.resetStyle(data.style);
    }
  }

  /**
   *  序列化方法
   */
  serialize() {
    const base = super.serialize?.() || {};
    return {
      ...base,
      visiblePeriod: this._visiblePeriod,
      nightOnly: this._visiblePeriod === 'night',
      timeWindow: this._timeWindow ? [...this._timeWindow] : null
    };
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

  // 标识该代理是否需要跳过 CSS3D 渲染；通过直接挂在 node 上的布尔值实现
  get ignoreCss3d() {
    return this.node?.ignoreCss3d === true;
  }

  set ignoreCss3d(value) {
    if (!this.node) return;
    this.node.ignoreCss3d = !!value;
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

  set visiblePeriod(value) {
    // 兼容外部传入空值或非法值，默认退回到 always
    const period = value || 'always';
    const previous = this._visiblePeriod;
    this._visiblePeriod = period;

    if (period === 'always') {
      this._timeWindow = null;
      this._hasOwnVisiblePeriod = false;
    } else {
      this._hasOwnVisiblePeriod = true;
    }
    this._setInheritedAutoVisible(true);

    if (previous !== period || period === 'always') {
      this._registerVisiblePeriod();
    }
  }

  /**
   * @description 可见期
   */
  get visiblePeriod() {
    return this._visiblePeriod;
  }

  /**
   * @description 夜间可见 控制字段
   */
  set nightOnly(value) {
    this.visiblePeriod = value ? 'night' : 'always';
  }

  /**
   * @description 夜间可见 控制字段
   * @returns {boolean}
   */
  get nightOnly() {
    return this._visiblePeriod === 'night';
  }

  /**
   * @description 自定义可见时间窗口（起止小时）
   */
  set timeWindow(range) {
    // 仅接受 [startHour, endHour] 形式，非法输入直接清空
    if (!Array.isArray(range) || range.length !== 2) {
      this._timeWindow = null;
      if (this._visiblePeriod === 'custom') {
        this._hasOwnVisiblePeriod = false;
        this._setInheritedAutoVisible(true);
      }
      return;
    }
    const [start, end] = range;
    if (this._timeWindow && this._timeWindow[0] === start && this._timeWindow[1] === end) return;
    // 记录时间窗口，允许跨零点（start > end）
    this._timeWindow = [start, end];
    this._hasOwnVisiblePeriod = true;
    this._setInheritedAutoVisible(true);
    // 如果可见期为自定义，则注册可见期
    if (this._visiblePeriod === 'custom') this._registerVisiblePeriod();
  }

  /**
   * @description 自定义可见时间窗口（起止小时）
   */
  get timeWindow() {
    return this._timeWindow ? [...this._timeWindow] : null;
  }

  /**
   * @description 注册可见期
   */
  _registerVisiblePeriod() {
    if (!this.app?.objects?._visibilityRegistry) return;
    const { day, night, custom } = this.app.objects._visibilityRegistry;
    day.delete(this);
    night.delete(this);
    custom.delete(this);
    this._lastTimeVisibleState = undefined;
    // “始终可见”不需要注册进管理器集合，同时立即恢复可见
    if (this._visiblePeriod === 'always') {
      if (this.node) {
        this._setAutoVisible(true);
        this._lastTimeVisibleState = true;
      }
      return;
    }

    switch (this._visiblePeriod) {
      case 'day':
        day.add(this);
        break;
      case 'night':
        night.add(this);
        break;
      case 'custom':
        custom.add(this);
        break;
      default:
        break;
    }
    this._applyCurrentSkyVisibility();
  }

  /**
   * 更新可见性 by 天空
   * @param {number} time - 时间
   * @param {string} phase - 阶段
   */
  updateVisibilityBySky(time, phase) {
    if (!this.node) return;

    // 在“始终可见”模式下，只要进入该逻辑就确保 visible=true
    if (this._visiblePeriod === 'always') {
      if (this._lastTimeVisibleState !== true) {
        this._lastTimeVisibleState = true;
      }
      return;
    }

    let currentPhase = phase;
    if (!currentPhase && BaseUtils.isNumber(time)) {
      const normalized = ((time % 24) + 24) % 24;
      currentPhase = normalized >= 6.25 && normalized < 17.5 ? 'day' : 'night';
    }
    let shouldVisible;
    switch (this._visiblePeriod) {
      case 'day':
        shouldVisible = currentPhase === 'day';
        break;
      case 'night':
        shouldVisible = currentPhase === 'night';
        break;
      case 'custom':
        // 自定义时间窗口必须明确传入当前时间
        if (!BaseUtils.isNumber(time)) return;
        shouldVisible = this._isTimeWithinWindow(time);
        break;
      default:
        return;
    }
    if (shouldVisible === this._lastTimeVisibleState) return;
    this._lastTimeVisibleState = shouldVisible;
    this._setAutoVisible(shouldVisible);
  }

  _isTimeWithinWindow(time) {
    if (!this._timeWindow) return false;
    const [start, end] = this._timeWindow;
    if (start === end) return false;
    if (start < end) return time >= start && time < end;
    return time >= start || time < end;
  }

  clone() {
    return new this.constructor(this.app, {}).copy(this);
  }

  copy(source) {
    this.name = source.name;
    this.type = source.type;
    this.visiblePeriod = source._visiblePeriod;
    if (source._timeWindow) this.timeWindow = source._timeWindow;
    this._hasOwnVisiblePeriod = source._hasOwnVisiblePeriod;
  }

  /**
   * @description 应用当前天空可见性
   */
  _applyCurrentSkyVisibility() {
    if (!this.app?.skyManager) return;
    if (this._visiblePeriod === 'always') {
      this.visible = true;
      this._lastTimeVisibleState = true;
      return;
    }
    const { time } = this.app.skyManager;
    const phase = this.app.skyManager._resolveDayPhase
      ? this.app.skyManager._resolveDayPhase(time)
      : undefined;
    if (time !== undefined) this.updateVisibilityBySky(time, phase);
  }
}

export default BaseProxy;
