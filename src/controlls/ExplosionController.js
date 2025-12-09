/**
 * ExplosionController.js
 *
 * Dependencies:
 * three (THREE)
 *
 * tweenjs/tween.js (TWEEN)
 *
 * Usage:
 * const ctrl = new ExplosionController({ scene, camera, renderer, options });
 * ctrl.setRoot(rootObject3D);
 * ctrl.computeItems({ rule: 'child' });
 * await ctrl.explodeSequence({ durationPerItem: 1200, cameraFollow: true });
 * // in your render loop: ctrl.update();
 */

import * as THREE from 'three';
// import { TWEEN } from '@tweenjs/tween.js';
import TWEEN from '@tweenjs/tween.js';
import BaseController from './BaseController';
import { _updateTwinPanelIcon } from '../events';
import { MathTool } from '../utils';

/**
 * 控制对象分解/爆炸效果的控制器。
 *
 * 示例：
 * const ctrl = new ExplosionController(app, { baseDistance: 1.2 });
 * ctrl.setRoot(rootObject3D);
 * ctrl.computeItems({ rule: 'child' });
 * await ctrl.explodeSequence({ durationPerItem: 1200, cameraFollow: true });
 * // 在渲染循环中：ctrl.update();
 */
class ExplosionController extends BaseController {
  /**
   * 构造函数。
   *
   * @param {object} app - 应用上下文，需包含 `scene`、`camera` 控制器、`renderer`。
   * @param {object} [options] - 行为配置项。
   * @param {number} [options.baseDistance=1.0] - 每级的基础位移距离系数。
   * @param {number} [options.levelScale=0.6] - 随层级递增的距离缩放系数。
   * @param {number} [options.lift=0.2] - 曲线运动的抬升比例（相对起终点距离）。
   * @param {number} [options.minDistance=0.1] - 最小位移距离。
   * @param {Function} [options.ease=TWEEN.Easing.Quadratic.InOut] - tween 缓动函数。
   * @param {number} [options.defaultDuration=1000] - 默认每次动画时长（毫秒）。
   * @param {number} [options.perItemPause=300] - 每个元素到位后的驻留时间（毫秒）。
   * @param {'default'|'combine'|'golden'|'camera'} [options.axisStrategy='default'] - 方向策略。
   * @param {THREE.Vector3[]} [options.cycleAxes] - 循环方向轴集合。
   * @param {boolean} [options.alternateSign=true] - 是否交替正负方向，避免堆叠。
   * @param {number} [options.goldenEstimatePerLevel=32] - 黄金采样估计数量。
   * @param {boolean} [options.parallel=false] - 序列是否并行执行。
   * @param {number} [options.level0BoxScale=1.0] - level0 包围盒尺寸缩放系数，用于调整一级子模型的槽位大小。
   */
  constructor(app, options = {}) {
    super(app);
    const { scene, renderer } = app;

    // if (!scene || !camera) throw new Error('ExplosionController requires scene and camera');

    this.scene = scene;

    // 使用相机控制器（由 app.camera 代理）
    this.cameraController = app.camera;
    this.renderer = renderer;

    // config
    this.options = {
      baseDistance: 12.0,
      levelScale: 0.6,
      lift: 0.2, // lift fraction relative to distance (for arc)
      minDistance: 0.1,
      ease: TWEEN.Easing.Quadratic.InOut,
      defaultDuration: 1000, // ms
      perItemPause: 300, // ms stay at target before camera returns
      axisStrategy: 'default', // 'default'|'combine'|'golden'|'camera'
      cycleAxes: [
        new THREE.Vector3(1, 0, 0),
        new THREE.Vector3(0, 0, 1),
        new THREE.Vector3(0, 1, 0)
      ],
      alternateSign: true,
      goldenEstimatePerLevel: 32,
      parallel: false, // if true, explodeSequence does in-parallel per level (not default)
      debugUniformSlots: false,
      debugItemBoxes: false,
      // base/lid config (optional)
      baseName: 'SM_0', // 名称匹配为基地（固定不动）
      lidName: 'SM_1', // 名称匹配为盖子（首先移走）
      // level0 box size adjustment
      level0BoxScale: 2.0, // level0 包围盒尺寸缩放系数
      ...options
    };

    // runtime
    this.root = null;
    this.items = []; // computed items
    this.baseObject = null; // Object3D for base (fixed)
    this.lidObject = null; // Object3D for lid (moved first)
    this.state = {
      playing: false,
      paused: false,
      stopped: false,
      currentIndex: -1
    };

    // debug helpers
    this._debugSlots = [];
    this._drawnSlotIds = new Set();
    this._itemBoxHelpers = [];

    // Save camera initial
    this._savedCamState = null;

    // event callbacks
    this._events = new Map();
    this.app.animationManager.regist('ExplosionControllerRender', this.update.bind(this));
  }

  // -------------------------
  // Utility: events
  /**
   * 订阅事件。
   *
   * @param {string} event - 事件名，如 'itemStart'、'itemEnd'、'sequenceStart'、'sequenceEnd'。
   * @param {Function} cb - 回调函数。
   */
  on(event, cb) {
    if (!this._events.has(event)) this._events.set(event, []);
    this._events.get(event).push(cb);
  }

  /**
   * 取消订阅事件。
   *
   * @param {string} event - 事件名。
   * @param {Function} cb - 原回调函数。
   */
  off(event, cb) {
    if (!this._events.has(event)) return;
    this._events.set(
      event,
      this._events.get(event).filter(f => f !== cb)
    );
  }

  /**
   * 触发事件。
   *
   * @param {string} event - 事件名。
   * @param {...any} args - 事件参数。
   */
  emit(event, ...args) {
    (this._events.get(event) || []).forEach(f => {
      try {
        f(...args);
      } catch (e) {
        // eslint-disable-next-line no-console
        console.error(e);
      }
    });
  }

  // -------------------------
  // Set root and compute items
  /**
   * 设置爆炸的根节点。
   *
   * @param {THREE.Object3D} rootObject3D - 作为爆炸计算的根对象。
   */
  setRoot(rootObject3D) {
    this.root = rootObject3D;
    this._collectOriginalTransforms(this.root);
    this._computeGlobalModelMetrics();
    // 先依据名称配置匹配基地与盖子对象（可选）
    if (this.options.baseName)
      this.baseObject = this.root.getObjectByName(this.options.baseName) || null;
    if (this.options.lidName)
      this.lidObject = this.root.getObjectByName(this.options.lidName) || null;
    // 再计算 items，确保 indexInLevel 排除基底/盖子
    this.computeItems({ rule: 'recursive' });
    // 调整 level0 的包围盒尺寸（如果需要）
    this._adjustLevel0BoxSize();
    // 创建每个子模型的包围盒可视化（可选）
    if (this.options.debugItemBoxes) {
      this._createItemBoxes();
    }
  }

  /**
   * 递归收集原始变换矩阵，用于重置。
   *
   * @private
   * @param {THREE.Object3D} root - 根对象。
   */
  _collectOriginalTransforms(root) {
    // Recursively save original world matrix for all children for reset
    root.traverse(obj => {
      obj.userData.__explosion_originalMatrix = obj.matrix.clone();
    });
  }

  /**
   * 计算整模型（root）级别的包围盒与派生度量，并缓存。
   *
   * @private
   */
  _computeGlobalModelMetrics() {
    if (!this.root) return;
    const bbox = new THREE.Box3().setFromObject(this.root);
    const center = new THREE.Vector3();
    const size = new THREE.Vector3();
    bbox.getCenter(center);
    bbox.getSize(size);
    this.globalBBox = bbox;
    this.globalCenter = center;
    this.globalSize = size;
    this.globalMaxSize = Math.max(size.x, size.y, size.z);
    this.globalRadius = 0.5 * size.length();
  }

  /**
   * 调整 level0 的包围盒尺寸，用于控制一级子模型的槽位大小。
   *
   * @private
   */
  _adjustLevel0BoxSize() {
    if (!this.items || this.options.level0BoxScale === 1.0) return;

    const level0Items = this.items.filter(item => item.level === 0);
    if (!level0Items.length) return;

    const scale = this.options.level0BoxScale;

    // 调整每个 level0 item 的包围盒相关属性
    level0Items.forEach(item => {
      // 重新计算缩放后的包围盒尺寸
      const originalSize = item.size.clone();
      const scaledSize = originalSize.multiplyScalar(scale);

      // 更新 item 的尺寸相关属性（通过索引直接修改 this.items 中的对象）
      const itemIndex = this.items.findIndex(it => it.id === item.id);
      if (itemIndex !== -1) {
        this.items[itemIndex].size.copy(scaledSize);
        this.items[itemIndex].maxSize = Math.max(scaledSize.x, scaledSize.y, scaledSize.z, 1e-6);
      }

      // 可选：也可以调整 bbox，但通常只调整用于计算的 size 和 maxSize 就足够了
      // 因为 bbox 主要用于获取真实几何体边界，而 size/maxSize 用于爆炸距离计算
    });

    // 如果需要，也可以重新计算全局最大尺寸
    if (level0Items.length > 0) {
      const allMaxSizes = this.items.map(item => item.maxSize);
      this.globalMaxSize = Math.max(...allMaxSizes, 1e-6);
    }
  }

  /**
   * 创建每个 item 的包围盒辅助线（仅调试）。
   * 会在 this.items 变更后被调用，或在 setRoot 时初始化。
   * 这些 helper 会在 dispose 时清理。
   */
  _createItemBoxes() {
    // 清理旧的
    if (this._itemBoxHelpers && this._itemBoxHelpers.length) {
      this._itemBoxHelpers.forEach(h => h.parent && h.parent.remove(h));
      this._itemBoxHelpers.length = 0;
    }
    // 创建一个固定尺寸的矩形立方体槽位（与 item 区分的颜色），不随时间更新
    try {
      const size = this.globalMaxSize || 1;
      const geometry = new THREE.BoxGeometry(size, size, size);
      const material = new THREE.MeshBasicMaterial({ color: 0xff00ff, wireframe: true });
      const mesh = new THREE.Mesh(geometry, material);
      mesh.position.copy(this.globalCenter || new THREE.Vector3());
      this.scene.add(mesh);
      this._itemBoxHelpers.push(mesh);
    } catch (e) {
      // ignore
    }
  }

  /**
   * 计算爆炸条目集合。
   *
   * @param {object} [params] - 可选参数。
   * @param {'leaf'|'child'|'recursive'|'custom'} [params.rule='child'] - 选择条目的规则。
   * @param {Function} [params.selectorFn] - 自定义筛选函数。
   * @returns {Array<object>} items - 每个条目包含 object、bbox、center、size、level 等信息。
   */
  computeItems({ rule = 'child', selectorFn = null } = {}) {
    if (!this.root) throw new Error('root not set');

    // Build items array: each item represents a node to explode (Object3D)
    const items = [];

    const collect = (node, level = 0, parent = null) => {
      // skip the root itself as item? We'll include children of root by default.
      const children = [];
      if (rule === 'leaf') {
        // leaf nodes only (no children)
        if (node.children.length === 0) {
          children.push(node);
        } else {
          node.children.forEach(c => collect(c, level + 1, node));
          return;
        }
      } else if (rule === 'child') {
        // direct children of root only (but we also want levels)
        if (parent === null) {
          node.children.forEach(c => {
            collect(c, level + 1, node);
          });
          return;
        }
        // Add this child as item
        children.push(node);
      } else if (rule === 'recursive') {
        // add all nodes except root
        if (node !== this.root) children.push(node);
        else {
          children.push(...node.children[0].children);
        }
      } else if (rule === 'custom' && selectorFn) {
        if (selectorFn(node)) children.push(node);
      }

      children.forEach(c => {
        const bbox = new THREE.Box3().setFromObject(c);
        const center = new THREE.Vector3();
        bbox.getCenter(center);
        const size = new THREE.Vector3();
        bbox.getSize(size);
        const maxSize = Math.max(size.x, size.y, size.z, 1e-6);
        items.push({
          id: c.uuid,
          name: c.name,
          object: c,
          bbox,
          center,
          size,
          maxSize,
          originalMatrix: c.matrix.clone(),
          level,
          parent
        });

        // recurse into children as next-level items
        c.children.forEach(ch => collect(ch, level + 1, c));
      });
    };

    collect(this.root, 0, null);

    // 计算整模型的全局度量（用于统一的偏移尺度）
    this._computeGlobalModelMetrics();

    // Sort by level then by index of appearance
    items.sort((a, b) => a.level - b.level);
    // reindex by level position
    const levelMap = new Map();
    items.forEach(item => {
      const arr = levelMap.get(item.level) || [];
      arr.push(item);
      levelMap.set(item.level, arr);
    });
    // 正确计算每个条目在其层级内的索引
    this.items = [];
    const minLevel = Math.min(...items.map(x => x.level));
    const baseObj = this.baseObject;
    const lidObj = this.lidObject;

    Array.from(levelMap.entries()).forEach(([level, levelItems]) => {
      if (level === minLevel) {
        // level0：先剔除基地与盖子再编号，避免占位造成空槽
        const filtered = levelItems.filter(it => it.object !== baseObj && it.object !== lidObj);
        filtered.forEach((item, idx) => {
          this.items.push({
            ...item,
            indexInLevel: idx + 1, // 从 1 开始
            indexGlobal: this.items.length
          });
        });
        // 盖子（如存在）：单独加入，但不影响其它编号；为确保最先移动，可将其 indexInLevel 设为 1
        const lid = levelItems.find(it => it.object === lidObj);
        if (lid) {
          this.items.push({
            ...lid,
            indexInLevel: 1,
            indexGlobal: this.items.length
          });
        }
        // 基地（如存在）：加入但不占槽位（indexInLevel 设为 0，不参与距离/交替号计算）
        const base = levelItems.find(it => it.object === baseObj);
        if (base) {
          this.items.push({
            ...base,
            indexInLevel: 0,
            indexGlobal: this.items.length
          });
        }
      } else {
        // 其它层级：保持原有顺序编号
        levelItems.forEach((item, indexInLevel) => {
          this.items.push({
            ...item,
            indexInLevel: indexInLevel + 1, // 1-based
            indexGlobal: this.items.length
          });
        });
      }
    });

    return this.items;
  }

  /**
   * 获取指定条目的直接子级条目集合。
   *
   * @private
   * @param {object} item - 爆炸条目。
   * @returns {Array<object>} 该条目的直接子级条目。
   */
  _getImmediateChildItems(item) {
    if (!item || !item.object) return [];
    return this.items.filter(it => it.parent === item.object);
  }

  // -------------------------
  // Direction strategy helpers
  /**
   * 预设轴集合。
   *
   * @type {{X:THREE.Vector3,Y:THREE.Vector3,Z:THREE.Vector3}}
   */
  static AXES = {
    X: new THREE.Vector3(1, 0, 0),
    Y: new THREE.Vector3(0, 1, 0),
    Z: new THREE.Vector3(0, 0, 1)
  };

  /**
   * 按层级与策略获取该条目的位移方向。
   *
   * @private
   * @param {number} level - 层级。
   * @param {object} item - 条目。
   * @param {object} [opts] - 其他参数。
   * @param {'default'|'combine'|'golden'|'camera'} [opts.strategy] - 策略。
   * @param {number} [opts.total] - 估计数量。
   * @returns {THREE.Vector3} 方向向量。
   */
  _getAxisForLevel(level, item, opts = {}) {
    const strat = opts.strategy || this.options.axisStrategy || 'default';
    // level0（最小层级）规则：盖子沿 Y 轴，其他沿 X 轴
    const lvlMin = Math.min(...(this.items?.map(x => x.level) || [level]));
    if (level === lvlMin) {
      if (this.lidObject && item.object === this.lidObject) {
        return ExplosionController.AXES.Y.clone();
      }
      return ExplosionController.AXES.X.clone();
    }

    if (strat === 'default' || strat === 'cycle') {
      const arr = this.options.cycleAxes;
      return arr[(level - 1) % arr.length].clone();
    }

    if (strat === 'combine') {
      if (level === 1) return ExplosionController.AXES.X.clone();
      if (level === 2) return ExplosionController.AXES.Z.clone();
      const combos = {
        3: new THREE.Vector3().addVectors(ExplosionController.AXES.X, ExplosionController.AXES.Y),
        4: new THREE.Vector3().addVectors(ExplosionController.AXES.X, ExplosionController.AXES.Z),
        5: new THREE.Vector3().addVectors(ExplosionController.AXES.Y, ExplosionController.AXES.Z)
      };
      if (combos[level]) return combos[level].normalize();
      return new THREE.Vector3(1, 1, 1).normalize();
    }

    if (strat === 'golden') {
      // golden-angle sphere placement for indexInLevel
      const N = opts.total || this.options.goldenEstimatePerLevel;
      const k = (item.indexInLevel || 0) % Math.max(1, N);
      const golden = Math.PI * (3 - Math.sqrt(5));
      const z = 1 - (2 * k) / (N - 1);
      const theta = k * golden;
      const r = Math.sqrt(Math.max(0, 1 - z * z));
      return new THREE.Vector3(Math.cos(theta) * r, z, Math.sin(theta) * r).normalize();
    }

    if (strat === 'camera') {
      // 从相机（控制器的 object）到条目中心的方向
      const camPos = this.cameraController?.object?.position || new THREE.Vector3();
      return new THREE.Vector3().subVectors(item.center, camPos).normalize();
    }

    // fallback
    return ExplosionController.AXES.X.clone();
  }

  /**
   * 计算目标点与方向等信息。
   *
   * @private
   * @param {object} item - 条目。
   * @param {object} [opts] - 其他参数。
   * @param {number} [opts.baseDistance] - 基础距离。
   * @param {number} [opts.levelScale] - 层级缩放。
   * @returns {{ target:THREE.Vector3, axis:THREE.Vector3, distance:number }} 结果。
   */
  _computeTargetPoint(item, opts = {}) {
    // 使用 1-based 的 indexInLevel，确保槽位顺序：1,2,3,4,... → +1,+2,-1,-2,...
    const n = Math.max(1, item.indexInLevel || 1);
    const axis = this._getAxisForLevel(item.level, item, opts);

    // 符号分配：根据轴方向设置不同顺序
    let sign = 1;
    if (this.options.alternateSign) {
      // 获取当前层级的总数（排除基地和盖子）
      const levelItems = this.items.filter(
        it =>
          it.level === item.level && it.object !== this.baseObject && it.object !== this.lidObject
      );
      const totalCount = levelItems.length;
      const halfCount = Math.ceil(totalCount / 2);

      // Y轴：前一半为正，后一半为负
      // X轴：前一半为负，后一半为正
      const isYAxis = Math.abs(axis.y) > Math.abs(axis.x) && Math.abs(axis.y) > Math.abs(axis.z);
      if (isYAxis) {
        sign = n <= halfCount ? 1 : -1; // Y轴先正后负
      } else {
        sign = n <= halfCount ? -1 : 1; // X轴先负后正
      }
    }
    // 距离倍数：前一半用 1,2,3...，后一半也用 1,2,3...
    const levelItemsCount = this.items.filter(
      it => it.level === item.level && it.object !== this.baseObject && it.object !== this.lidObject
    ).length;
    const stepMultiplier =
      n <= Math.ceil(levelItemsCount / 2) ? n : n - Math.ceil(levelItemsCount / 2);

    // level 0 使用 globalMaxSize，其它层级使用各自的 item.maxSize
    const referenceSize =
      item.level === 0 ? this.globalMaxSize || item.maxSize : item.maxSize || this.globalMaxSize;
    // const distance = Math.max(
    //   this.options.minDistance,
    //   baseDist * (1 + item.level * levelScale) * referenceSize * stepMultiplier
    // );

    const distance = Math.max(this.options.minDistance, referenceSize * stepMultiplier);

    // 依据公式：dc = ic - gc，目标中心 = ic + d - dc = gc + d
    const dVec = axis.clone().multiplyScalar(distance * sign);
    const target = this.globalCenter.clone().add(dVec);
    const globalCenterTarget = target.clone();

    // 若开启槽位调试，绘制固定尺寸的矩形立方体（不实时更新），用于对齐对比
    if (this.options.debugUniformSlots && item.level === 0) {
      const key = `${item.id}-${item.indexGlobal}`;
      if (!this._drawnSlotIds.has(key)) {
        try {
          const size = this.globalMaxSize || 1;
          const geometry = new THREE.BoxGeometry(size, size, size);
          const material = new THREE.MeshBasicMaterial({ color: 0x00ffff, wireframe: true });
          const mesh = new THREE.Mesh(geometry, material);
          mesh.position.copy(globalCenterTarget);
          this.scene.add(mesh);
          this._debugSlots.push(mesh);
          this._drawnSlotIds.add(key);
        } catch (e) {
          // ignore
        }
      }
    }

    // 可选：绘制均匀槽位的调试包围盒
    // if (this.options.debugUniformSlots) {
    //   try {
    //     const size = this.globalMaxSize || 1;
    //     const box = new THREE.Box3(
    //       new THREE.Vector3(-size * 0.5, -size * 0.5, -size * 0.5),
    //       new THREE.Vector3(size * 0.5, size * 0.5, size * 0.5)
    //     );
    //     const boxHelper = new THREE.Box3Helper(box, 0x00ffff);
    //     // 将 helper 移动到目标中心
    //     const helperRoot = new THREE.Object3D();
    //     helperRoot.position.copy(target);
    //     helperRoot.add(boxHelper);
    //     this.scene.add(helperRoot);
    //     this._debugSlots.push(helperRoot);
    //   } catch (e) {
    //     // ignore
    //   }
    // }

    // 将目标点记录到 item 上，供后续使用
    // eslint-disable-next-line no-param-reassign

    return { target, axis, distance };
  }

  /**
   * 计算针对某个父条目在 XY 平面的爆炸目标（父级）以及并行地将其直接子级
   * 按父级的 XY 尺寸进行距离分配后在 XY 平面上炸开。
   *
   * @private
   * @param {object} parentItem - 父级条目。
   * @param {THREE.Vector3} parentTargetWorld - 父级的新世界目标中心（XY 平面）。
   * @param {object} options - 选项对象。
   * @param {number} [options.baseDistanceFactor=1.0] - 半径系数，基于父级 XY 尺寸计算子级圆形半径。
   * @param {number} [options.duration] - 子级动画时长（毫秒）。
   * @param {Function} [options.ease] - 子级缓动函数。
   * @param {number} [options.lift] - 子级抬升比例。
   * @param {boolean} [options.parallel=true] - 是否并行执行子级动画。
   * @returns {Promise<void>}
   */
  async _explodeImmediateChildrenOnXY(
    parentItem,
    parentTargetWorld,
    { baseDistanceFactor = 1.0, duration = null, ease = null, lift = null, parallel = true } = {}
  ) {
    const children = this._getImmediateChildItems(parentItem);
    if (!children.length) return undefined;

    // 父级的 XY 尺寸（基于当前 bbox）
    const bboxParent = new THREE.Box3().setFromObject(parentItem.object);
    const parentSize = new THREE.Vector3();
    bboxParent.getSize(parentSize);
    const parentXYSize = Math.max(parentSize.x, parentSize.y, 1e-6);

    // 计算每个子项在 XY 平面的目标：采用圆形均分角度布局
    const angleStep = (2 * Math.PI) / children.length;
    const radius = parentXYSize * baseDistanceFactor;
    const tasks = children.map((child, idx) => {
      const angle = idx * angleStep;
      const offset = new THREE.Vector3(Math.cos(angle), Math.sin(angle), 0).multiplyScalar(radius);
      const childTarget = parentTargetWorld.clone().add(offset);
      return this.explodeItem(child, {
        duration: duration ?? this.options.defaultDuration,
        cameraFollow: false,
        ease: ease ?? this.options.ease,
        lift: lift ?? this.options.lift,
        explodeChildren: false,
        targetOverride: childTarget,
        rotate: false
      });
    });

    if (parallel) {
      await Promise.all(tasks);
    } else {
      await tasks.reduce((p, t) => p.then(() => t), Promise.resolve());
    }
    return undefined;
  }

  /**
   * 在父级的 XY 包围盒范围内为直接子级分配目标点并爆炸。
   * 采用栅格填充（大致），支持 boundsScale 放大边界与 spacing 控制间距。
   *
   * @private
   * @param {object} parentItem - 父级条目。
   * @param {THREE.Vector3} parentTargetWorld - 父级的世界目标中心（XY 平面）。
   * @param {object} options - 子级布局与动画参数。
   * @param {number} [options.boundsScale=1.0] - 对父级 bbox 的 XY 尺寸整体缩放。
   * @param {number} [options.spacing=1.0] - 手动间距倍率（与 autoDensity 关闭时配合）。
   * @param {boolean} [options.autoDensity=true] - 开启自适应密度，自动计算单元尺寸。
   * @param {number} [options.packingEfficiency=0.75] - 面积利用率估计（0.4-0.95）。
   * @param {number} [options.margin=0.1] - 边界留白比例（0-1）。
   * @param {number} [options.duration] - 动画时长（毫秒）。
   * @param {Function} [options.ease] - 缓动函数。
   * @param {number} [options.lift] - 抬升比例。
   * @param {boolean} [options.parallel=true] - 是否并行执行。
   * @param {boolean} [options.useGlobalBox=true] - 是否使用全局包围盒尺寸作为子级排布的槽位尺寸。
   * @returns {Promise<void>}
   */
  async _explodeImmediateChildrenWithinParentBBoxXY(
    parentItem,
    parentTargetWorld,
    {
      boundsScale = 1.0,
      spacing = 1.0,
      autoDensity = true,
      packingEfficiency = 0.75,
      margin = 0.1,
      duration = null,
      ease = null,
      lift = null,
      parallel = true,
      useGlobalBox = true
    } = {}
  ) {
    const children = this._getImmediateChildItems(parentItem);
    if (!children.length) return undefined;

    // 槽位尺寸：优先使用全局包围盒（全局统一槽位大小），否则使用父级实际 bbox
    let usableW;
    let usableH;
    if (useGlobalBox && this.globalBBox) {
      const gSize = this.globalBBox.getSize(new THREE.Vector3());
      const sideW = gSize.x * Math.max(0.0, Math.min(1.0, 1 - margin)) * boundsScale;
      const sideH = gSize.y * Math.max(0.0, Math.min(1.0, 1 - margin)) * boundsScale;
      usableW = Math.max(1e-6, sideW);
      usableH = Math.max(1e-6, sideH);
    } else {
      const parentBox = new THREE.Box3().setFromObject(parentItem.object);
      const parentSize = new THREE.Vector3();
      parentBox.getSize(parentSize);
      const halfW = parentSize.x * 0.5 * boundsScale;
      const halfH = parentSize.y * 0.5 * boundsScale;
      usableW = Math.max(1e-6, 2 * halfW * Math.max(0.0, Math.min(1.0, 1 - margin)));
      usableH = Math.max(1e-6, 2 * halfH * Math.max(0.0, Math.min(1.0, 1 - margin)));
    }
    // 子项自身 XY 尺寸，使用紧凑的 shelf 排布（逐行），每个 item 以自身尺寸作为单元宽高
    const rects = children.map(ch => {
      const box = new THREE.Box3().setFromObject(ch.object);
      const sz = new THREE.Vector3();
      box.getSize(sz);
      const w = Math.max(1e-6, sz.x) * Math.max(0.1, spacing);
      const h = Math.max(1e-6, sz.y) * Math.max(0.1, spacing);
      return { item: ch, w, h };
    });
    // 高到低，减少行数
    rects.sort((a, b) => b.h - a.h);

    const placements = [];
    let cursorX = 0;
    let cursorY = 0;
    let rowH = 0;
    let usedW = 0;
    for (let i = 0; i < rects.length; i++) {
      const r = rects[i];
      if (cursorX + r.w > usableW && cursorX > 0) {
        cursorY += rowH;
        cursorX = 0;
        rowH = 0;
      }
      placements.push({ item: r.item, x: cursorX, y: cursorY, w: r.w, h: r.h });
      cursorX += r.w;
      rowH = Math.max(rowH, r.h);
      usedW = Math.max(usedW, cursorX);
    }
    // const usedH = cursorY + rowH; // 不再直接使用，改由 totalRowsHeight 重新计算

    // 使用整块可用区域，按行列均匀插入“空隙”填满空间，减少过度紧凑
    const effectiveW = usableW;
    const effectiveH = usableH;

    // 按行分组
    const rows = [];
    let lastY = null;
    const eps = 1e-6;
    for (let i = 0; i < placements.length; i++) {
      const p = placements[i];
      if (lastY === null || Math.abs(p.y - lastY) > eps) {
        rows.push({ items: [], width: 0, height: 0 });
        lastY = p.y;
      }
      const row = rows[rows.length - 1];
      row.items.push(p);
      row.width += p.w;
      row.height = Math.max(row.height, p.h);
    }

    const totalRowsHeight = rows.reduce((s, r) => s + r.height, 0);
    // 将 autoDensity/packingEfficiency 作用于行间距：目标占用高度比例 effY
    const effY = autoDensity ? Math.max(0.1, Math.min(0.98, packingEfficiency)) : 0.8;
    const targetRowsHeight = Math.min(effectiveH * effY, totalRowsHeight);
    const gapY = Math.max(0, (effectiveH - targetRowsHeight) / Math.max(1, rows.length + 1));
    const baseStartY = parentTargetWorld.y - effectiveH * 0.5;
    const baseStartX = parentTargetWorld.x - effectiveW * 0.5;

    const tasks = [];
    let accumRowY = gapY;
    for (let rIdx = 0; rIdx < rows.length; rIdx++) {
      const row = rows[rIdx];
      const gapX = Math.max(0, (effectiveW - row.width) / Math.max(1, row.items.length + 1));
      let accumX = gapX;
      for (let i = 0; i < row.items.length; i++) {
        const p = row.items[i];
        const cx = baseStartX + accumX + p.w * 0.5;
        const cy = baseStartY + accumRowY + row.height * 0.5;
        const childTarget = new THREE.Vector3(cx, cy, parentTargetWorld.z);
        tasks.push(
          this.explodeItem(p.item, {
            duration: duration ?? this.options.defaultDuration,
            cameraFollow: false,
            ease: ease ?? this.options.ease,
            lift: lift ?? this.options.lift,
            explodeChildren: false,
            targetOverride: childTarget,
            rotate: false
          })
        );
        accumX += p.w + gapX;
      }
      accumRowY += row.height + gapY;
    }

    if (parallel) {
      await Promise.all(tasks);
    } else {
      await tasks.reduce((p, t) => p.then(() => t), Promise.resolve());
    }
    return undefined;
  }

  /**
   * 在父级的 XYZ 包围盒范围内为直接子级分配目标点并爆炸（多轴分层紧凑布局）。
   *
   * @private
   * @param {object} parentItem - 父级条目。
   * @param {THREE.Vector3} parentTargetWorld - 父级的世界目标中心。
   * @param {object} options - 布局与动画参数。
   * @param {number} [options.boundsScale=1.0] - 对父级 bbox 的 XYZ 尺寸整体缩放。
   * @param {number} [options.spacing=1.0] - 手动间距倍率（与 autoDensity 关闭时配合）。
   * @param {boolean} [options.autoDensity=true] - 开启自适应密度，自动计算单元尺寸。
   * @param {number} [options.packingEfficiency=0.75] - 体积利用率估计（0.4-0.95）。
   * @param {number} [options.margin=0.1] - 边界留白比例（0-1）。
   * @param {number} [options.duration] - 动画时长（毫秒）。
   * @param {Function} [options.ease] - 缓动函数。
   * @param {number} [options.lift] - 抬升比例。
   * @param {boolean} [options.parallel=true] - 是否并行执行。
   * @returns {Promise<void>}
   */
  async _explodeImmediateChildrenWithinParentBBoxXYZ(
    parentItem,
    parentTargetWorld,
    {
      boundsScale = 1.0,
      spacing = 1.0,
      autoDensity = true,
      packingEfficiency = 0.75,
      margin = 0.1,
      duration = null,
      ease = null,
      lift = null,
      parallel = true
    } = {}
  ) {
    const children = this._getImmediateChildItems(parentItem);
    if (!children.length) return undefined;

    // 父级 bbox XYZ 尺寸
    const parentBox = new THREE.Box3().setFromObject(parentItem.object);
    const parentSize = new THREE.Vector3();
    parentBox.getSize(parentSize);
    const halfX = parentSize.x * 0.5 * boundsScale;
    const halfY = parentSize.y * 0.5 * boundsScale;
    const halfZ = parentSize.z * 0.5 * boundsScale;

    const usableX = Math.max(1e-6, 2 * halfX * Math.max(0.0, Math.min(1.0, 1 - margin)));
    const usableY = Math.max(1e-6, 2 * halfY * Math.max(0.0, Math.min(1.0, 1 - margin)));
    const usableZ = Math.max(1e-6, 2 * halfZ * Math.max(0.0, Math.min(1.0, 1 - margin)));
    const usableVolume = usableX * usableY * usableZ;

    // 估算 cell 尺寸（立方体），以子项中位尺寸约束上下限
    const childSizes = children.map(ch => ch.maxSize || 1);
    const sortedSizes = [...childSizes].sort((a, b) => a - b);
    const mid = Math.floor(sortedSizes.length / 2);
    let medianChild = 1;
    if (sortedSizes.length > 0) {
      medianChild =
        sortedSizes.length % 2 === 1
          ? sortedSizes[mid]
          : 0.5 * (sortedSizes[mid - 1] + sortedSizes[mid]);
    }
    const cellFromVolume = Math.cbrt(
      Math.max(
        1e-6,
        (usableVolume * Math.max(0.4, Math.min(0.95, packingEfficiency))) /
          Math.max(1, children.length)
      )
    );
    let cell = autoDensity
      ? Math.max(medianChild, Math.min(cellFromVolume, medianChild * 1.35))
      : Math.max(1e-6, medianChild) * Math.max(0.1, spacing);

    // 计算各轴单元数量，必要时微调 cell 以适配 Z 方向
    let nx = Math.max(1, Math.floor(usableX / cell));
    let ny = Math.max(1, Math.floor(usableY / cell));
    if (nx * ny === 0) {
      nx = Math.max(1, nx);
      ny = Math.max(1, ny);
    }
    let capacityXY = Math.max(1, nx * ny);
    let nz = Math.max(1, Math.ceil(children.length / capacityXY));
    if (nz * cell > usableZ) {
      cell = usableZ / nz;
      cell = Math.max(cell, 1e-6);
      nx = Math.max(1, Math.floor(usableX / cell));
      ny = Math.max(1, Math.floor(usableY / cell));
      capacityXY = Math.max(1, nx * ny);
      nz = Math.max(1, Math.ceil(children.length / capacityXY));
    }

    const usedX = nx * cell;
    const usedY = ny * cell;
    const usedZ = nz * cell;
    const startX = parentTargetWorld.x - usedX * 0.5 + cell * 0.5;
    const startY = parentTargetWorld.y - usedY * 0.5 + cell * 0.5;
    const startZ = parentTargetWorld.z - usedZ * 0.5 + cell * 0.5;

    const tasks = children.map((child, index) => {
      const indexInLayer = index % capacityXY;
      const layer = Math.floor(index / capacityXY);
      const ix = indexInLayer % nx;
      const iy = Math.floor(indexInLayer / nx);
      const tx = startX + ix * cell;
      const ty = startY + iy * cell;
      const tz = startZ + layer * cell;
      const childTarget = new THREE.Vector3(tx, ty, tz);
      return this.explodeItem(child, {
        duration: duration ?? this.options.defaultDuration,
        cameraFollow: false,
        ease: ease ?? this.options.ease,
        lift: lift ?? this.options.lift,
        explodeChildren: false,
        targetOverride: childTarget,
        rotate: false
      });
    });

    if (parallel) {
      await Promise.all(tasks);
    } else {
      await tasks.reduce((p, t) => p.then(() => t), Promise.resolve());
    }
    return undefined;
  }

  // -------------------------
  // Focus helpers
  /**
   * 计算一组条目的包围球。
   *
   * @private
   * @param {Array<object>} items - 条目集合。
   * @returns {{center:THREE.Vector3,radius:number}} 包围球信息。
   */
  _computeBoundingSphereOfItems(items) {
    const box = new THREE.Box3();
    const center = new THREE.Vector3();
    if (!items || items.length === 0) return { center, radius: 0 };
    items.forEach(it => box.union(it.bbox));
    box.getCenter(center);
    const radius = items.reduce(
      (r, it) => Math.max(r, it.center.distanceTo(center) + it.maxSize * 0.5),
      0
    );
    return { center, radius };
  }

  /**
   * 聚焦到某一层级：将相机飞行到能完整框选该层级条目的位置并看向中心。
   *
   * @param {number} levelIndex - 层级索引。
   * @param {number} [padding=1.2] - 视距放大系数，>1 留白。
   * @param {number} [duration=600] - 飞行动画时长（毫秒）。
   * @param {THREE.Vector3} [lookDir=new THREE.Vector3(0, 0, -1)] - 期望相机观察方向（世界坐标，单位向量），默认世界 -Z，使模型正对相机。
   * @returns {Promise<void>} 完成时的 Promise。
   */
  async focusLevel(
    levelIndex,
    padding = 1.2,
    duration = 600,
    lookDir = new THREE.Vector3(0, 0, -1)
  ) {
    const minLevel = Math.min(...this.items.map(x => x.level));
    const baseObj = this.baseObject;
    const lidObj = this.lidObject;
    const levelItems = this.items
      .filter(it => it.level === levelIndex)
      .filter(it => !(levelIndex === minLevel && (it.object === baseObj || it.object === lidObj)));
    if (levelItems.length === 0) return undefined;
    const { center, radius } = this._computeBoundingSphereOfItems(levelItems);

    // 估算距离：基于相机 FOV 计算使包围球刚好进入视锥的距离
    const fov = (this.cameraController?.object?.fov || 60) * (Math.PI / 180);
    const dist =
      (radius * padding) / Math.tan(Math.max(0.1, Math.min(Math.PI / 2 - 0.01, fov / 2)));

    // 相机朝向与位置：使用期望朝向 lookDir（默认世界 -Z），在该方向的反向退后 dist
    const dir = lookDir.clone().normalize();
    const targetPos = center.clone().add(dir.multiplyScalar(-dist));

    await this._tweenCameraTo(targetPos, center, duration);
    // 记录用于后续相机跟随
    this.state.lastFocusDistance = dist;
    this.state.lastFocusLookDir = lookDir.clone().normalize();
    this.state.lastFocusCenter = center.clone();
    return undefined;
  }

  // -------------------------
  // Animation helpers (tween-based)
  // utility to create a tween that moves object along a quadratic Bezier curve for nicer motion
  /**
   * 使用二次贝塞尔曲线移动对象（平滑抬升曲线）。
   *
   * @private
   * @param {THREE.Object3D} object3d - 目标对象。
   * @param {THREE.Vector3} fromWorldPos - 起点（世界）。
   * @param {THREE.Vector3} toWorldPos - 终点（世界）。
   * @param {number} [lift=0.2] - 抬升比例。用于计算抬升距离 liftDist = |p0-p1| * lift，
   *   控制点 control = (p0 与 p1 的中点) 沿世界 Y 轴上移 liftDist，从而形成上拱的二次贝塞尔曲线。
   * @param {number} [duration=1000] - 动画时长（毫秒）。
   * @param {Function} [ease] - 缓动函数。
   * @param {Function} [onUpdate] - 进度回调。
   * 注：内部始终采用“中心 XY 对齐”的逻辑：通过将 origin 的曲线整体平移
   *   一个 (centerNow - p0) 的 XY 偏移，使对象中心最终对齐到 toWorldPos 的 XY。
   * @returns {Promise<void>} 完成时的 Promise。
   */
  _tweenMoveAlongCurve(
    object3d,
    fromWorldPos,
    toWorldPos,
    lift = 0.2,
    duration = 1000,
    ease = this.options.ease,
    onUpdate = null
  ) {
    const p0 = fromWorldPos.clone();
    const p1 = toWorldPos.clone();
    const mid = new THREE.Vector3().addVectors(p0, p1).multiplyScalar(0.5);
    const up = new THREE.Vector3(0, 1, 0);
    // liftDist：抬升距离 = 直线距离 * 抬升比例（决定曲线拱起的高度）
    const liftDist = p0.distanceTo(p1) * lift;
    // control：二次贝塞尔的控制点。取 p0 与 p1 的中点，再沿世界坐标的 Y 轴上移 liftDist，
    // 这样生成的曲线会在中段向上拱起，使运动更具空间感与可读性。
    const control = mid.add(up.multiplyScalar(liftDist));

    const dummy = { t: 0 };
    return new Promise(resolve => {
      new TWEEN.Tween(dummy)
        .to({ t: 1 }, duration)
        .easing(ease)
        .onUpdate(() => {
          const { t } = dummy;
          // 二次贝塞尔插值（p0->p1）。onUpdate 始终使用未偏移的曲线点，以保持对外语义一致
          const pos = new THREE.Vector3()
            .addScaledVector(p0, (1 - t) * (1 - t))
            .addScaledVector(control, 2 * (1 - t) * t)
            .addScaledVector(p1, t * t);

          if (object3d.parent) {
            const parentInv = object3d.parent.matrixWorld.clone().invert();
            const localPos = pos.clone().applyMatrix4(parentInv);
            object3d.position.copy(localPos);
          } else {
            object3d.position.copy(pos);
          }
          object3d.updateMatrix();
          object3d.updateMatrixWorld(true);

          if (onUpdate) onUpdate(t, pos);
        })
        .onComplete(() => resolve())
        .start();
    });
  }

  // tween camera to a target position + lookAt center (quaternion)
  /**
   * 相机飞行到目标位置并注视目标点。
   *
   * @private
   * @param {THREE.Vector3} targetPosition - 目标相机位置（世界）。
   * @param {THREE.Vector3} lookAtTarget - 注视点（世界）。
   * @param {number} [duration=600] - 飞行动画时长（毫秒）。
   * @returns {Promise<void>} 完成时的 Promise。
   */
  _tweenCameraTo(targetPosition, lookAtTarget, duration = 600) {
    // 通过 CameraController 统一飞行
    const timeSec = Math.max(duration / 1000, 0.001);
    return new Promise(resolve => {
      this.cameraController.flyTo({
        position: targetPosition.toArray(),
        target: lookAtTarget.toArray(),
        time: timeSec,
        chainEvent: resolve
      });
    });
  }

  _tweenObjectRotate(item, duration = 1000) {
    return new Promise(resolve => {
      if (!item || !item.object) {
        resolve();
        return;
      }

      const { object } = item;

      // 以当前（爆炸后）的姿态作为基准（使用当前世界矩阵更稳健）
      // object.updateMatrixWorld(true);
      // const parentWorld = object.parent ? object.parent.matrixWorld.clone() : new THREE.Matrix4();
      // if (!object.parent) parentWorld.identity();
      // const parentWorldInv = parentWorld.clone().invert();
      // const baseWorld = object.matrixWorld.clone();

      // 以当前（爆炸后）的姿态作为基准
      const baseLocal = object.matrix.clone();
      const parentWorld = object.parent ? object.parent.matrixWorld.clone() : new THREE.Matrix4();
      if (!object.parent) parentWorld.identity();
      const parentWorldInv = parentWorld.clone().invert();
      const baseWorld = new THREE.Matrix4().multiplyMatrices(parentWorld, baseLocal);

      // 使用当前包围盒中心（世界坐标）作为旋转枢轴
      const bboxNow = new THREE.Box3().setFromObject(object);
      const pivotWorld = new THREE.Vector3();
      bboxNow.getCenter(pivotWorld);

      const start = { rot: 0 };
      const end = { rot: Math.PI * 2 }; // 一圈

      new TWEEN.Tween(start)
        .to(end, duration)
        .easing(TWEEN.Easing.Linear.None)
        .onUpdate(() => {
          // 在世界空间绕 pivot 旋转，再转换回本地矩阵
          const worldRotate = new THREE.Matrix4()
            .makeTranslation(pivotWorld.x, pivotWorld.y, pivotWorld.z)
            .multiply(new THREE.Matrix4().makeRotationY(start.rot))
            .multiply(
              new THREE.Matrix4().makeTranslation(-pivotWorld.x, -pivotWorld.y, -pivotWorld.z)
            );

          const newWorld = new THREE.Matrix4().multiplyMatrices(worldRotate, baseWorld);
          const newLocal = new THREE.Matrix4().multiplyMatrices(parentWorldInv, newWorld);

          object.matrix.copy(newLocal);
          object.matrixAutoUpdate = false;
          object.updateMatrixWorld(true);
        })
        .onComplete(resolve)
        .start();
    });
  }

  /**
   * 轻量补间相机到指定位置与目标（不走 CameraController.flyTo，避免外部干预）。
   *
   * @private
   * @param {THREE.Vector3} toPos - 目标相机位置（世界）。
   * @param {THREE.Vector3} toTarget - 目标注视点（世界）。
   * @param {number} [duration=400] - 动画时长（毫秒）。
   * @returns {Promise<void>} 完成时的 Promise。
   */
  _tweenCameraDirect(toPos, toTarget, duration = 400) {
    const from = {
      px: this.cameraController.object.position.x,
      py: this.cameraController.object.position.y,
      pz: this.cameraController.object.position.z,
      tx: this.cameraController.controls.target.x,
      ty: this.cameraController.controls.target.y,
      tz: this.cameraController.controls.target.z
    };
    const to = {
      px: toPos.x,
      py: toPos.y,
      pz: toPos.z,
      tx: toTarget.x,
      ty: toTarget.y,
      tz: toTarget.z
    };
    return new Promise(resolve => {
      new TWEEN.Tween(from)
        .to(to, duration)
        .easing(this.options.ease || TWEEN.Easing.Quadratic.InOut)
        .onUpdate(() => {
          this.cameraController.object.position.set(from.px, from.py, from.pz);
          this.cameraController.controls.target.set(from.tx, from.ty, from.tz);
          this.cameraController.object.lookAt(this.cameraController.controls.target);
          this.cameraController.object.updateMatrixWorld(true);
        })
        .onComplete(() => resolve())
        .start();
    });
  }

  /**
   * 将相机从当前跟随状态平滑返回到 focusLevel 记录的中心与距离。
   *
   * @private
   * @param {number} [duration=600] - 返回动画时长（毫秒）。
   * @returns {Promise<void>} 完成时的 Promise。
   */
  async _returnCameraToFocus(duration = 600) {
    const center = this.state.lastFocusCenter;
    const dist = this.state.lastFocusDistance;
    const lookDir = this.state.lastFocusLookDir;
    if (!center || !dist || !lookDir) return undefined;
    const pos = center.clone().add(lookDir.clone().normalize().multiplyScalar(-dist));
    await this._tweenCameraDirect(pos, center, duration);
    return undefined;
  }

  // -------------------------
  // Save & restore camera
  /**
   * 保存当前相机状态（通过控制器读取）。
   */
  saveCameraState() {
    // 从控制器读取当前状态
    const state = this.cameraController.getCameraState();
    this._savedCamState = {
      position: new THREE.Vector3(...state.position),
      target: new THREE.Vector3(...state.target),
      fov: state.fov
    };
  }

  /**
   * 恢复保存的相机状态。
   *
   * @param {number} [duration=600] - 恢复动画时长（毫秒）。
   * @returns {Promise<void>} 完成时的 Promise。
   */
  restoreCameraState(duration = 600) {
    if (!this._savedCamState) return Promise.resolve();
    const timeSec = Math.max(duration / 1000, 0.001);
    return new Promise(resolve => {
      this.cameraController.flyTo({
        position: this._savedCamState.position.toArray(),
        target: this._savedCamState.target.toArray(),
        time: timeSec,
        chainEvent: resolve
      });
    });
  }

  /**
   * 相机沿反向路径回到初始位置。
   *
   * @param {THREE.Vector3} offset - 移动偏移量。
   * @param {number} duration - 动画时长（毫秒）。
   * @param {Function} [ease] - 缓动函数。
   * @returns {Promise<void>} 完成时的 Promise。
   */
  _tweenCameraFollowBack(offset, duration, ease = this.options.ease) {
    const dummy = { t: 1 };
    return new Promise(resolve => {
      new TWEEN.Tween(dummy)
        .to({ t: 0 }, duration)
        .easing(ease)
        .onUpdate(() => {
          const { t } = dummy;
          const currentOffset = offset.clone().multiplyScalar(t);
          this.cameraController.object.position.copy(
            this._cameraStartPos.clone().add(currentOffset)
          );
          this.cameraController.controls.target.copy(
            this._cameraStartTarget.clone().add(currentOffset)
          );
          this.cameraController.update(true);
        })
        .onComplete(resolve)
        .start();
    });
  }

  // -------------------------
  // Public: explode single item (returns Promise)
  /**
   * 计算子节点在 XY 平面上的目标位置（圆形布局）
   * 复刻 _explodeImmediateChildrenOnXY 的位置计算逻辑
   *
   * @private
   * @param {object} parentItem - 父级条目。
   * @param {THREE.Vector3} parentTargetWorld - 父级目标位置。
   * @param {object} options - 选项。
   * @returns {Array<THREE.Vector3>} 子节点目标位置数组。
   */
  _computeChildrenPositionsOnXY(parentItem, parentTargetWorld, options = {}) {
    const children = this._getImmediateChildItems(parentItem);
    if (!children.length) return [];

    const { baseDistanceFactor = 1.0 } = options;

    // 父级的 XY 尺寸（基于当前 bbox）
    const bboxParent = new THREE.Box3().setFromObject(parentItem.object);
    const parentSize = new THREE.Vector3();
    bboxParent.getSize(parentSize);
    const parentXYSize = Math.max(parentSize.x, parentSize.y, 1e-6);

    // 计算每个子项在 XY 平面的目标：采用圆形均分角度布局
    const angleStep = (2 * Math.PI) / children.length;
    const radius = parentXYSize * baseDistanceFactor;

    return children.map((child, idx) => {
      const angle = idx * angleStep;
      const offset = new THREE.Vector3(Math.cos(angle), Math.sin(angle), 0).multiplyScalar(radius);
      return parentTargetWorld.clone().add(offset);
    });
  }

  /**
   * 计算子节点在父级 XY 包围盒内的目标位置（栅格布局）
   * 复刻 _explodeImmediateChildrenWithinParentBBoxXY 的位置计算逻辑
   *
   * @private
   * @param {object} parentItem - 父级条目。
   * @param {THREE.Vector3} parentTargetWorld - 父级目标位置。
   * @param {object} options - 选项。
   * @returns {Array<THREE.Vector3>} 子节点目标位置数组。
   */
  _computeChildrenPositionsWithinParentBBoxXY(parentItem, parentTargetWorld, options = {}) {
    const children = this._getImmediateChildItems(parentItem);
    if (!children.length) return [];

    const {
      boundsScale = 1.0,
      spacing = 1.0,
      autoDensity = true,
      packingEfficiency = 0.75,
      margin = 0.1,
      useGlobalBox = true
    } = options;

    // 槽位尺寸：优先使用全局包围盒（全局统一槽位大小），否则使用父级实际 bbox
    let usableW;
    let usableH;
    if (useGlobalBox && this.globalBBox) {
      const gSize = this.globalBBox.getSize(new THREE.Vector3());
      const sideW = gSize.x * Math.max(0.0, Math.min(1.0, 1 - margin)) * boundsScale;
      const sideH = gSize.y * Math.max(0.0, Math.min(1.0, 1 - margin)) * boundsScale;
      usableW = Math.max(1e-6, sideW);
      usableH = Math.max(1e-6, sideH);
    } else {
      const parentBox = new THREE.Box3().setFromObject(parentItem.object);
      const parentSize = new THREE.Vector3();
      parentBox.getSize(parentSize);
      const halfW = parentSize.x * 0.5 * boundsScale;
      const halfH = parentSize.y * 0.5 * boundsScale;
      usableW = Math.max(1e-6, 2 * halfW * Math.max(0.0, Math.min(1.0, 1 - margin)));
      usableH = Math.max(1e-6, 2 * halfH * Math.max(0.0, Math.min(1.0, 1 - margin)));
    }

    // 子项自身 XY 尺寸，使用紧凑的 shelf 排布（逐行），每个 item 以自身尺寸作为单元宽高
    const rects = children.map(ch => {
      const box = new THREE.Box3().setFromObject(ch.object);
      const sz = new THREE.Vector3();
      box.getSize(sz);
      const w = Math.max(1e-6, sz.x) * Math.max(0.1, spacing);
      const h = Math.max(1e-6, sz.y) * Math.max(0.1, spacing);
      return { item: ch, w, h };
    });
    // 高到低，减少行数
    rects.sort((a, b) => b.h - a.h);

    const placements = [];
    let cursorX = 0;
    let cursorY = 0;
    let rowH = 0;
    for (let i = 0; i < rects.length; i++) {
      const r = rects[i];
      if (cursorX + r.w > usableW && cursorX > 0) {
        cursorY += rowH;
        cursorX = 0;
        rowH = 0;
      }
      placements.push({ item: r.item, x: cursorX, y: cursorY, w: r.w, h: r.h });
      cursorX += r.w;
      rowH = Math.max(rowH, r.h);
    }

    // 按行分组
    const rows = [];
    let lastY = null;
    const eps = 1e-6;
    for (let i = 0; i < placements.length; i++) {
      const p = placements[i];
      if (lastY === null || Math.abs(p.y - lastY) > eps) {
        rows.push({ items: [], width: 0, height: 0 });
        lastY = p.y;
      }
      const row = rows[rows.length - 1];
      row.items.push(p);
      row.width += p.w;
      row.height = Math.max(row.height, p.h);
    }

    const totalRowsHeight = rows.reduce((s, r) => s + r.height, 0);
    const effectiveW = usableW;
    const effectiveH = usableH;
    const effY = autoDensity ? Math.max(0.1, Math.min(0.98, packingEfficiency)) : 0.8;
    const targetRowsHeight = Math.min(effectiveH * effY, totalRowsHeight);
    const gapY = Math.max(0, (effectiveH - targetRowsHeight) / Math.max(1, rows.length + 1));
    const baseStartY = parentTargetWorld.y - effectiveH * 0.5;
    const baseStartX = parentTargetWorld.x - effectiveW * 0.5;

    const positions = [];
    let accumRowY = gapY;
    for (let rIdx = 0; rIdx < rows.length; rIdx++) {
      const row = rows[rIdx];
      const gapX = Math.max(0, (effectiveW - row.width) / Math.max(1, row.items.length + 1));
      let accumX = gapX;
      for (let i = 0; i < row.items.length; i++) {
        const p = row.items[i];
        const cx = baseStartX + accumX + p.w * 0.5;
        const cy = baseStartY + accumRowY + row.height * 0.5;
        positions.push(new THREE.Vector3(cx, cy, parentTargetWorld.z));
        accumX += p.w + gapX;
      }
      accumRowY += row.height + gapY;
    }

    return positions;
  }

  /**
   * 计算子节点在父级 XYZ 包围盒内的目标位置（3D装箱布局）
   * 复刻 _explodeImmediateChildrenWithinParentBBoxXYZ 的位置计算逻辑
   *
   * @private
   * @param {object} parentItem - 父级条目。
   * @param {THREE.Vector3} parentTargetWorld - 父级目标位置。
   * @param {object} options - 选项。
   * @returns {Array<THREE.Vector3>} 子节点目标位置数组。
   */
  _computeChildrenPositionsWithinParentBBoxXYZ(parentItem, parentTargetWorld, options = {}) {
    const children = this._getImmediateChildItems(parentItem);
    if (!children.length) return [];

    const {
      boundsScale = 1.0,
      spacing = 1.0,
      autoDensity = true,
      packingEfficiency = 0.75,
      margin = 0.1
    } = options;

    // 父级 bbox XYZ 尺寸
    const parentBox = new THREE.Box3().setFromObject(parentItem.object);
    const parentSize = new THREE.Vector3();
    parentBox.getSize(parentSize);
    const halfX = parentSize.x * 0.5 * boundsScale;
    const halfY = parentSize.y * 0.5 * boundsScale;
    const halfZ = parentSize.z * 0.5 * boundsScale;

    const usableX = Math.max(1e-6, 2 * halfX * Math.max(0.0, Math.min(1.0, 1 - margin)));
    const usableY = Math.max(1e-6, 2 * halfY * Math.max(0.0, Math.min(1.0, 1 - margin)));
    const usableZ = Math.max(1e-6, 2 * halfZ * Math.max(0.0, Math.min(1.0, 1 - margin)));
    const usableVolume = usableX * usableY * usableZ;

    // 估算 cell 尺寸（立方体），以子项中位尺寸约束上下限
    const childSizes = children.map(ch => ch.maxSize || 1);
    const sortedSizes = [...childSizes].sort((a, b) => a - b);
    const mid = Math.floor(sortedSizes.length / 2);
    let medianChild = 1;
    if (sortedSizes.length > 0) {
      medianChild =
        sortedSizes.length % 2 === 1
          ? sortedSizes[mid]
          : 0.5 * (sortedSizes[mid - 1] + sortedSizes[mid]);
    }
    const cellFromVolume = Math.cbrt(
      Math.max(
        1e-6,
        (usableVolume * Math.max(0.4, Math.min(0.95, packingEfficiency))) /
          Math.max(1, children.length)
      )
    );
    let cell = autoDensity
      ? Math.max(medianChild, Math.min(cellFromVolume, medianChild * 1.35))
      : Math.max(1e-6, medianChild) * Math.max(0.1, spacing);

    // 计算各轴单元数量，必要时微调 cell 以适配 Z 方向
    let nx = Math.max(1, Math.floor(usableX / cell));
    let ny = Math.max(1, Math.floor(usableY / cell));
    if (nx * ny === 0) {
      nx = Math.max(1, nx);
      ny = Math.max(1, ny);
    }
    let capacityXY = Math.max(1, nx * ny);
    let nz = Math.max(1, Math.ceil(children.length / capacityXY));
    if (nz * cell > usableZ) {
      cell = usableZ / nz;
      cell = Math.max(cell, 1e-6);
      nx = Math.max(1, Math.floor(usableX / cell));
      ny = Math.max(1, Math.floor(usableY / cell));
      capacityXY = Math.max(1, nx * ny);
      nz = Math.max(1, Math.ceil(children.length / capacityXY));
    }

    const usedX = nx * cell;
    const usedY = ny * cell;
    const usedZ = nz * cell;
    const startX = parentTargetWorld.x - usedX * 0.5 + cell * 0.5;
    const startY = parentTargetWorld.y - usedY * 0.5 + cell * 0.5;
    const startZ = parentTargetWorld.z - usedZ * 0.5 + cell * 0.5;

    return children.map((child, index) => {
      const indexInLayer = index % capacityXY;
      const layer = Math.floor(index / capacityXY);
      const ix = indexInLayer % nx;
      const iy = Math.floor(indexInLayer / nx);
      const tx = startX + ix * cell;
      const ty = startY + iy * cell;
      const tz = startZ + layer * cell;
      return new THREE.Vector3(tx, ty, tz);
    });
  }

  /**
   * 收集子节点信息及其爆炸目标位置
   *
   * @private
   * @param {object} parentItem - 父级条目。
   * @param {THREE.Vector3} parentTargetWorld - 父级目标位置。
   * @param {object} childrenOptions - 子级爆炸选项。
   * @returns {Array<object>} 子节点信息数组（包含目标位置）。
   */
  _collectChildrenWithTargetPositions(parentItem, parentTargetWorld, childrenOptions = {}) {
    const children = this._getImmediateChildItems(parentItem);
    if (!children.length) return [];

    const { mode } = childrenOptions;
    let positions = [];

    // 根据不同的模式调用对应的位置计算方法，完全复刻爆炸逻辑
    if (mode === 'xyRelativeToParent') {
      positions = this._computeChildrenPositionsOnXY(
        parentItem,
        parentTargetWorld,
        childrenOptions
      );
    } else if (mode === 'boundedXYWithinParentBBox') {
      positions = this._computeChildrenPositionsWithinParentBBoxXY(
        parentItem,
        parentTargetWorld,
        childrenOptions
      );
    } else if (mode === 'boundedXYZWithinParentBBox') {
      positions = this._computeChildrenPositionsWithinParentBBoxXYZ(
        parentItem,
        parentTargetWorld,
        childrenOptions
      );
    } else {
      // 默认模式：使用标准的 _computeTargetPoint
      positions = children.map(child => {
        const { target } = this._computeTargetPoint(child, {
          baseDistance: this.options.baseDistance,
          levelScale: this.options.levelScale
        });
        return target;
      });
    }

    // 将位置与 item 配对
    return children.map((child, idx) => ({
      item: child,
      targetPosition: positions[idx]
    }));
  }

  /**
   * 计算 level 爆炸的标牌位置
   * 每个 item 的标牌位置为 (center.x, center.y - globalRadius, z)
   *
   * @private
   * @param {Array<object>} itemsWithPositions - 包含目标位置的条目数组。
   * @param {object} centerItem - 上一层组（本身节点）。
   * @param {THREE.Vector3} centerPosition - centerItem 的世界位置。
   * @returns {Array<object>} 标牌位置信息数组。
   */
  _computeLevelPanelPositions(itemsWithPositions, centerItem, centerPosition) {
    const alignedZ = centerPosition.z;
    const globalRadius = this.globalRadius || 1;
    const panelData = [];

    // 收集所有子节点信息
    const childrenData = itemsWithPositions
      .map(itemData => {
        const { item = itemData, targetPosition } = itemData.item
          ? itemData
          : { item: itemData, targetPosition: null };

        if (!item || !item.object) return null;

        // 获取 item 的中心位置
        let itemCenter;
        if (targetPosition) {
          itemCenter = targetPosition.clone();
        } else {
          itemCenter = new THREE.Vector3();
          item.object.getWorldPosition(itemCenter);
        }

        return {
          item,
          itemCenter,
          node: item.object,
          nodeId: item.object.name,
          pid: item.object.userData?.__pId
        };
      })
      .filter(d => d !== null);

    // 为每个 item 计算标牌位置：(center.x, center.y - globalRadius * 3/5, z)
    childrenData.forEach(d => {
      const { itemCenter, node, nodeId, pid, item } = d;
      const proxy = pid ? this.app.objects.getObjectById(pid) : null;

      const panelPosition = new THREE.Vector3(
        itemCenter.x,
        itemCenter.y - globalRadius * (3 / 5),
        alignedZ
      );

      panelData.push({
        name: nodeId || '',
        twinId: proxy.equipmentId || pid || '',
        value: item.indexInLevel || 0,
        visible: true,
        isNeedCreate: true,
        position: panelPosition.toArray(),
        originalPosition: itemCenter.toArray(),
        proxy,
        node
      });
    });

    return panelData;
  }

  /**
   * 计算标牌的均匀放置位置
   * 使用上一层组的包围盒，取左右边界x，按y的size平均放置
   *
   * @private
   * @param {Array<object>} itemsWithPositions - 包含目标位置的条目数组。
   * @param {object} centerItem - 上一层组（本身节点）。
   * @param {boolean} isLevelExplosion - 是否是 level 级别的爆炸。
   * @returns {Array<object>} 标牌位置信息数组。
   */
  _computePanelPositions(itemsWithPositions, centerItem, isLevelExplosion = false) {
    if (!centerItem || !centerItem.object) return [];

    // 获取 centerItem 的中心位置（用于 z 坐标和原始位置信息）
    const centerPosition = new THREE.Vector3();
    centerItem.object.getWorldPosition(centerPosition);

    // level 爆炸：使用简单的位置计算 (center.x, center.y - globalRadius, z)
    if (isLevelExplosion) {
      return this._computeLevelPanelPositions(itemsWithPositions, centerItem, centerPosition);
    }

    // item 爆炸：使用屏幕空间计算
    // 获取相机状态
    const cameraState = this.app.camera.getCameraState();
    const { position: cameraPositionArray, target: cameraTargetArray } = cameraState;

    // 将数组转换为 Vector3
    const cameraPosition = new THREE.Vector3(
      cameraPositionArray[0],
      cameraPositionArray[1],
      cameraPositionArray[2]
    );

    // 相机看向的位置（这是屏幕中心对应的世界坐标）
    const cameraTarget = new THREE.Vector3(
      cameraTargetArray[0],
      cameraTargetArray[1],
      cameraTargetArray[2]
    );
    this._currentCameraTarget = cameraTarget;

    // 计算相机到 target 的距离（这是屏幕中心的深度）
    const distance = cameraPosition.distanceTo(cameraTarget);

    // 获取相机 FOV 和宽高比
    const camera = this.cameraController;
    if (!camera) return [];

    const { fov } = camera;
    const { aspect } = this.app.activeCamera;
    const vFOV = THREE.MathUtils.degToRad(fov);

    // 计算屏幕可见范围对应的实际空间尺寸（只考虑 xy，相机正视 z 轴）
    const visibleHeight = 2 * Math.tan(vFOV / 2) * distance;
    const visibleWidth = visibleHeight * aspect;

    // 使用 2/3 的范围作为标牌分布区域
    const areaRatio = 1 / 2;
    const usableWidth = visibleWidth * areaRatio;
    const usableHeight = visibleHeight * areaRatio;
    const halfWidth = usableWidth / 2;
    const halfHeight = usableHeight / 2;

    // 基于相机 target（屏幕中心）计算标牌分布区域
    const distributionCenter = cameraTarget.clone();

    // 计算左右边界（相对于屏幕中心）
    const leftX = distributionCenter.x - halfWidth;
    const rightX = distributionCenter.x + halfWidth;

    // 计算上下边界（相对于屏幕中心）
    const parentMin = new THREE.Vector3(
      distributionCenter.x - halfWidth,
      distributionCenter.y - halfHeight,
      centerPosition.z // 使用 centerItem 的 z
    );
    const parentMax = new THREE.Vector3(
      distributionCenter.x + halfWidth,
      distributionCenter.y + halfHeight,
      centerPosition.z // 使用 centerItem 的 z
    );

    const parentSize = new THREE.Vector3(usableWidth, usableHeight, 0);

    // 统一的 z 坐标（使用 centerItem 的 z 坐标）
    const alignedZ = centerPosition.z;

    // 收集所有子节点信息
    const childrenData = itemsWithPositions
      .map(itemData => {
        const { item = itemData, targetPosition } = itemData.item
          ? itemData
          : { item: itemData, targetPosition: null };

        if (!item || !item.object) return null;

        let position;
        if (targetPosition) {
          position = targetPosition.clone();
        } else {
          position = new THREE.Vector3();
          item.object.getWorldPosition(position);
        }

        return {
          item,
          originalPosition: position,
          node: item.object,
          nodeId: item.object.name,
          pid: item.object.userData?.__pId
        };
      })
      .filter(d => d !== null);

    const panelData = [];

    // 按 y 方向平均分布子节点标牌，左右均匀分配
    if (childrenData.length > 0) {
      // 左右均匀分配：左边多一点（如果是奇数）
      const leftCount = Math.ceil(childrenData.length / 2);
      const rightCount = childrenData.length - leftCount;

      // 左侧标牌 - 从底部到顶部均匀分布
      if (leftCount > 0) {
        const leftYStep = leftCount > 1 ? parentSize.y / (leftCount - 1) : 0;
        const startY = parentMin.y;

        for (let i = 0; i < leftCount; i++) {
          const d = childrenData[i];
          const { originalPosition, node, nodeId, pid, item } = d;
          const proxy = pid ? this.app.objects.getObjectById(pid) : null;

          const panelPosition = new THREE.Vector3(
            leftX,
            leftCount > 1 ? startY + leftYStep * i : (parentMin.y + parentMax.y) / 2,
            alignedZ
          );

          panelData.push({
            name: nodeId || '',
            twinId: proxy.equipmentId || pid || '',
            value: item.indexInLevel || 0,
            visible: true,
            isNeedCreate: true,
            position: panelPosition.toArray(),
            originalPosition: originalPosition.toArray(),
            isLeftSide: true,
            proxy,
            node
          });
        }
      }

      // 右侧标牌 - 从底部到顶部均匀分布
      if (rightCount > 0) {
        const rightYStep = rightCount > 1 ? parentSize.y / (rightCount - 1) : 0;
        const startY = parentMin.y;

        for (let i = 0; i < rightCount; i++) {
          const d = childrenData[leftCount + i];
          const { originalPosition, node, nodeId, pid, item } = d;
          const proxy = pid ? this.app.objects.getObjectById(pid) : null;

          const panelPosition = new THREE.Vector3(
            rightX,
            rightCount > 1 ? startY + rightYStep * i : (parentMin.y + parentMax.y) / 2,
            alignedZ
          );

          panelData.push({
            name: nodeId || '',
            twinId: proxy.equipmentId || pid || '',
            value: item.indexInLevel || 0,
            visible: true,
            isNeedCreate: true,
            position: panelPosition.toArray(),
            originalPosition: originalPosition.toArray(),
            isLeftSide: false,
            proxy,
            node
          });
        }
      }
    }

    // 组本身（centerItem）放在右下角
    const centerNodeId = centerItem.object.name;
    const centerPid = centerItem.object.userData?.__pId;
    const centerProxy = centerPid ? this.app.objects.getObjectById(centerPid) : null;
    // centerPosition 已经在函数开头获取过了，直接使用

    const centerPanelPosition = new THREE.Vector3(
      // rightX, // 右边
      distributionCenter.x, // 中间
      parentMin.y - halfHeight, // 下边
      alignedZ // z对齐
    );

    // 设备id
    const equipmentId = centerItem.object.userData?.equipmentId;

    // 判断 centerItem 是否已经存在于 panelData 中
    const existsInPanel = panelData.some(
      item => item.twinId === equipmentId || item.node === centerItem.object
    );

    if (!existsInPanel) {
      panelData.unshift({
        name: centerNodeId || '',
        twinId: centerProxy.equipmentId || centerPid || '',
        value: centerItem.indexInLevel || 0,
        visible: true,
        isNeedCreate: true,
        position: centerPanelPosition.toArray(),
        originalPosition: centerPosition.toArray(),
        isLeftSide: false, // 右下角
        proxy: centerProxy,
        node: centerItem.object
      });
    }

    return panelData;
  }

  /**
   * 发送子节点爆炸前的事件通知
   *
   * @private
   * @param {Array<object>} itemsWithPositions - 包含目标位置的条目数组 [{item, targetPosition}] 或普通条目数组。
   * @param {boolean} explodeChildren - 是否爆炸子节点。
   * @param {object} centerItem - 留在中心的节点（本身节点）。
   * @param {boolean} isLevelExplosion - 是否是 level 级别的爆炸。
   */
  _emitUpdateTwinPanelIcon(
    itemsWithPositions,
    explodeChildren = false,
    centerItem = null,
    isLevelExplosion = false
  ) {
    if (!itemsWithPositions || itemsWithPositions.length === 0) return;
    if (!explodeChildren) return; // 只在爆炸子节点时发送事件

    // 使用新的函数计算标牌位置
    const data = this._computePanelPositions(itemsWithPositions, centerItem, isLevelExplosion);

    // 统一发送事件
    if (data.length > 0) {
      const jsonData = {
        childComponentName: 'test123',
        data
      };
      console.log(jsonData);
      this.app.events.emit(_updateTwinPanelIcon.type, this, jsonData);
    }

    const planeData = {
      childComponentName: 'plane',
      data: []
    };
    // 发送 plane 消息，在爆炸子节点时候
    if (!isLevelExplosion) {
      const centerPosition = new THREE.Vector3();
      centerItem.object.getWorldPosition(centerPosition);

      const centerNodeId = centerItem.object.name;
      const centerPid = centerItem.object.userData?.__pId;
      const centerProxy = centerPid ? this.app.objects.getObjectById(centerPid) : null;
      const position = this._currentCameraTarget || centerItem.targetPoint.toArray();
      planeData.data.push({
        name: this.root.name || '',
        twinId: centerProxy.equipmentId || MathTool.generateUUID() || '',
        value: centerItem.indexInLevel || 0,
        visible: true,
        isNeedCreate: true,
        position,
        originalPosition: position,
        proxy: centerProxy,
        node: centerItem.object
      });

      // data.push({
      //   name: centerNodeId || '',
      //   twinId: centerPid || '',
      //   value: centerItem.indexInLevel || 0,
      //   visible: true,
      //   isNeedCreate: true,
      //   // position: centerPosition.toArray(),
      //   position: centerItem.targetPoint.toArray(),
      //   // originalPosition: centerPosition.toArray(),
      //   originalPosition: centerItem.targetPoint.toArray(),
      //   proxy: centerProxy,
      //   node: centerItem.object
      // });
      // console.log('plane data:', planeData);
    }
    this.app.events.emit(_updateTwinPanelIcon.type, this, planeData);
  }

  _emitEmptyTwinPanelIcon() {
    const emptyPanelIconData = { childComponentName: 'test123', data: [] };
    const emptyPlaneIconData = { childComponentName: 'plane', data: [] };
    this.app.events.emit(_updateTwinPanelIcon.type, this, emptyPanelIconData);
    this.app.events.emit(_updateTwinPanelIcon.type, this, emptyPlaneIconData);
  }

  /**
   * 爆炸单个条目。
   *
   * @param {object|number} itemOrIndex - 条目或其索引。
   * @param {object} [options] - 选项。
   * @param {number} [options.duration] - 动画时长（毫秒）。
   * @param {boolean} [options.cameraFollow=true] - 是否相机跟随。
   * @param {Function} [options.ease] - 缓动函数。
   * @param {number} [options.lift] - 抬升比例。
   * @param {Function} [options.onProgress] - 进度回调。
   * @param {boolean} [options.explodeChildren=false] - 是否爆炸该条目的下一级子项。
   * @param {'during'|'after'} [options.childrenTiming='after'] - 子级爆炸触发时机。
   * @param {object} [options.childrenOptions] - 传递给子级爆炸的选项。
   * @param {THREE.Vector3} [options.targetOverride] - 覆盖父级目标中心（世界坐标）。
   * @param options.rotate
   * @returns {Promise<void>} 完成时的 Promise。
   */
  async explodeItem(
    itemOrIndex,
    {
      duration = null,
      cameraFollow = true,
      ease = null,
      lift = null,
      onProgress = null,
      explodeChildren = false,
      childrenTiming = 'after', // 'during' | 'after'
      childrenOptions = {},
      targetOverride = null,
      rotate = true
    } = {}
  ) {
    const item = typeof itemOrIndex === 'number' ? this.items[itemOrIndex] : itemOrIndex;
    if (!item) return Promise.resolve();

    const durationMs = duration ?? this.options.defaultDuration;
    const easeFn = ease ?? this.options.ease;
    const liftAmount = lift ?? this.options.lift;

    this.emit('itemStart', item);
    this.state.currentIndex = item.indexGlobal;

    // compute world start pos of item center
    const startWorldPos = new THREE.Vector3();
    item.object.getWorldPosition(startWorldPos);

    // 确认item的爆炸目标点
    let targetWorldPos = targetOverride;
    if (!targetOverride) {
      const { target: computedTarget } = this._computeTargetPoint(item, {
        baseDistance: this.options.baseDistance,
        levelScale: this.options.levelScale
      });
      targetWorldPos = computedTarget.clone();
    }

    // 保存相机初始状态
    this._cameraStartPos = this.cameraController.object.position.clone();
    this._cameraStartTarget = this.cameraController.controls.target.clone();

    // debug: log item target once
    try {
      // eslint-disable-next-line no-console
      console.log('[Explosion] target', {
        name: item.object?.name,
        id: item.id,
        targetWorldPos: targetWorldPos.toArray()
      });
    } catch (e) {
      // ignore
    }

    // move the object along curve
    const originalOnProgress = onProgress;
    const combinedOnUpdate = (t, pos) => {
      if (cameraFollow) {
        // 相机目标从起始目标插值到物体中心目标；相机位置保持与目标的初始相对偏移
        const desiredTarget = this._cameraStartTarget.clone().lerp(targetWorldPos, t);
        const camOffsetFromTargetStart = this._cameraStartPos.clone().sub(this._cameraStartTarget);
        const desiredPos = desiredTarget.clone().add(camOffsetFromTargetStart);
        this.cameraController.object.position.copy(desiredPos);
        this.cameraController.controls.target.copy(desiredTarget);
        this.cameraController.update(true);
      }
      if (typeof originalOnProgress === 'function') originalOnProgress(t);
    };

    // 目标点 targetWorldPos 是“期望的中心点”。但补间设置的是 object 的 origin。
    // 需要将中心目标转换为 origin 目标：targetOrigin = targetCenter - (currentCenter - currentOrigin)
    // 动态计算当前中心，提升 -Y 方向的对齐精度
    const bboxNow2 = new THREE.Box3().setFromObject(item.object);
    const currentCenterNow = new THREE.Vector3();
    bboxNow2.getCenter(currentCenterNow);
    const originToCenter = new THREE.Vector3().subVectors(currentCenterNow, startWorldPos);
    const targetOriginWorldPos = targetWorldPos.clone().sub(originToCenter);

    await this._tweenMoveAlongCurve(
      item.object,
      startWorldPos,
      targetOriginWorldPos, // 使用 origin 目标，确保“中心”对齐到 targetWorldPos
      liftAmount,
      durationMs,
      easeFn,
      combinedOnUpdate
    );

    // Debug: 计算屏幕中心的世界坐标和 item 中心
    // const _debugScreenCenterAndItemCenter = () => {
    //   // 获取相机状态
    //   const cameraState = this.cameraController.getCameraState();
    //   const cameraPosition = new THREE.Vector3(
    //     cameraState.position[0],
    //     cameraState.position[1],
    //     cameraState.position[2]
    //   );
    //   const cameraTarget = new THREE.Vector3(
    //     cameraState.target[0],
    //     cameraState.target[1],
    //     cameraState.target[2]
    //   );

    //   // 计算屏幕中心的世界坐标（即相机注视的目标点）
    //   const screenCenterWorld = cameraTarget.clone();

    //   // 计算相机到目标的距离
    //   const distance = cameraPosition.distanceTo(cameraTarget);

    //   // 获取相机 FOV 和宽高比，计算屏幕可见范围
    //   const { fov } = this.cameraController;
    //   const { aspect } = this.app.activeCamera;
    //   const vFOV = THREE.MathUtils.degToRad(fov);
    //   const visibleHeight = 2 * Math.tan(vFOV / 2) * distance;
    //   const visibleWidth = visibleHeight * aspect;

    //   // 计算 item 的中心（世界坐标）
    //   const itemCenter = new THREE.Vector3();
    //   item.object.getWorldPosition(itemCenter);

    //   // 计算 item 当前包围盒的中心
    //   const bboxNow = new THREE.Box3().setFromObject(item.object);
    //   const itemBBoxCenter = new THREE.Vector3();
    //   bboxNow.getCenter(itemBBoxCenter);

    //   // 计算 item 到屏幕中心的偏移
    //   const offsetToScreenCenter = new THREE.Vector3().subVectors(
    //     itemBBoxCenter,
    //     screenCenterWorld
    //   );

    //   // 输出调试信息
    //   console.log('=== Debug: Screen Center & Item Center ===');
    //   console.log('Item Name:', item.object?.name || 'unnamed');
    //   console.log('Item ID:', item.id);
    //   console.log('Screen Center (World XY):', {
    //     x: screenCenterWorld.x.toFixed(3),
    //     y: screenCenterWorld.y.toFixed(3),
    //     z: screenCenterWorld.z.toFixed(3)
    //   });
    //   console.log('Screen Visible Size:', {
    //     width: visibleWidth.toFixed(3),
    //     height: visibleHeight.toFixed(3)
    //   });
    //   console.log('Item Object Center (World):', {
    //     x: itemCenter.x.toFixed(3),
    //     y: itemCenter.y.toFixed(3),
    //     z: itemCenter.z.toFixed(3)
    //   });
    //   console.log('Item BBox Center (World):', {
    //     x: itemBBoxCenter.x.toFixed(3),
    //     y: itemBBoxCenter.y.toFixed(3),
    //     z: itemBBoxCenter.z.toFixed(3)
    //   });
    //   console.log('Item Target Position:', {
    //     // x: targetOriginWorldPos.x.toFixed(3),
    //     // y: targetOriginWorldPos.y.toFixed(3),
    //     // z: targetOriginWorldPos.z.toFixed(3)
    //   });
    //   console.log('Offset to Screen Center:', {
    //     x: offsetToScreenCenter.x.toFixed(3),
    //     y: offsetToScreenCenter.y.toFixed(3),
    //     z: offsetToScreenCenter.z.toFixed(3)
    //   });
    //   console.log('Global Center:', {
    //     x: this.globalCenter.x.toFixed(3),
    //     y: this.globalCenter.y.toFixed(3),
    //     z: this.globalCenter.z.toFixed(3)
    //   });
    //   console.log('Camera Position:', {
    //     x: cameraPosition.x.toFixed(3),
    //     y: cameraPosition.y.toFixed(3),
    //     z: cameraPosition.z.toFixed(3)
    //   });
    //   console.log('Camera Distance to Target:', distance.toFixed(3));
    //   console.log('==========================================');
    // };
    // _debugScreenCenterAndItemCenter();
    let childrenPromise = Promise.resolve();
    const childrenDurations = 400;
    if (explodeChildren && childrenTiming === 'during' && item.object !== this.lidObject) {
      // 先收集子节点信息及其目标位置，然后发送事件
      const childrenWithTargets = this._collectChildrenWithTargetPositions(
        item,
        targetWorldPos,
        childrenOptions
      );
      this._emitUpdateTwinPanelIcon(childrenWithTargets, true, item);

      if (childrenOptions && childrenOptions.mode === 'xyRelativeToParent') {
        const opts = {
          duration: childrenDurations,
          ease: easeFn,
          lift: liftAmount,
          parallel: true,
          baseDistanceFactor: childrenOptions.baseDistanceFactor || 1.0
        };
        childrenPromise = this._explodeImmediateChildrenOnXY(item, targetWorldPos, opts);
      } else if (childrenOptions && childrenOptions.mode === 'boundedXYWithinParentBBox') {
        const opts = {
          duration: childrenDurations,
          ease: easeFn,
          lift: liftAmount,
          parallel: true,
          boundsScale: childrenOptions.boundsScale || 1.0,
          spacing: childrenOptions.spacing || 1.1
        };

        childrenPromise = this._explodeImmediateChildrenWithinParentBBoxXY(
          item,
          targetWorldPos,
          opts
        );
      } else if (childrenOptions && childrenOptions.mode === 'boundedXYZWithinParentBBox') {
        const opts = {
          duration: childrenDurations,
          ease: easeFn,
          lift: liftAmount,
          parallel: true,
          boundsScale: childrenOptions.boundsScale || 1.0,
          spacing: childrenOptions.spacing || 1.0,
          autoDensity: childrenOptions.autoDensity !== false,
          packingEfficiency: childrenOptions.packingEfficiency || 0.75,
          margin: childrenOptions.margin || 0.1
        };
        childrenPromise = this._explodeImmediateChildrenWithinParentBBoxXYZ(
          item,
          targetWorldPos,
          opts
        );
      } else {
        childrenPromise = this.explodeChildrenOfItem(item, childrenOptions);
      }
    }

    if (explodeChildren && childrenTiming === 'after') {
      // 先收集子节点信息及其目标位置，然后发送事件
      const childrenWithTargets = this._collectChildrenWithTargetPositions(
        item,
        targetWorldPos,
        childrenOptions
      );
      this._emitUpdateTwinPanelIcon(childrenWithTargets, true, item);

      if (childrenOptions && childrenOptions.mode === 'xyRelativeToParent') {
        const opts = {
          duration: durationMs,
          ease: easeFn,
          lift: liftAmount,
          parallel: true,
          baseDistanceFactor: childrenOptions.baseDistanceFactor || 1.0
        };
        await this._explodeImmediateChildrenOnXY(item, targetWorldPos, opts);
      } else if (childrenOptions && childrenOptions.mode === 'boundedXYWithinParentBBox') {
        const opts = {
          duration: durationMs,
          ease: easeFn,
          lift: liftAmount,
          parallel: true,
          boundsScale: childrenOptions.boundsScale || 1.0,
          spacing: childrenOptions.spacing || 1.1
        };
        await this._explodeImmediateChildrenWithinParentBBoxXY(item, targetWorldPos, opts);
      } else if (childrenOptions && childrenOptions.mode === 'boundedXYZWithinParentBBox') {
        const opts = {
          duration: durationMs,
          ease: easeFn,
          lift: liftAmount,
          parallel: true,
          boundsScale: childrenOptions.boundsScale || 1.0,
          spacing: childrenOptions.spacing || 1.0,
          autoDensity: childrenOptions.autoDensity !== false,
          packingEfficiency: childrenOptions.packingEfficiency || 0.75,
          margin: childrenOptions.margin || 0.1
        };
        await this._explodeImmediateChildrenWithinParentBBoxXYZ(item, targetWorldPos, opts);
      } else {
        await this.explodeChildrenOfItem(item, childrenOptions);
      }
    } else {
      await childrenPromise;
    }

    if (rotate && item.object !== this.lidObject) {
      // 子模型爆炸完成后再进行自身旋转，避免运动叠加难以控制
      await this._tweenObjectRotate(item, Math.min(1600, durationMs));
      // 在模型旋转之后、相机回到原路之前，发送空的面板图标消息
      this._emitEmptyTwinPanelIcon();
    }

    // small pause so viewer can observe
    await new Promise(r => setTimeout(r, this.options.perItemPause));

    // 相机回到原路或焦点
    if (cameraFollow) {
      if (explodeChildren) {
        // 对于包含二级爆炸的场景，优先回到 focusLevel 记录的中心与距离
        await this._returnCameraToFocus(Math.min(durationMs * 0.5, 700));
      } else {
        const endOffset = targetOriginWorldPos.clone().sub(startWorldPos);
        await this._tweenCameraFollowBack(endOffset, Math.min(durationMs * 0.5, 700), easeFn);
      }
    } else {
      await this.restoreCameraState(Math.min(durationMs * 0.5, 700));
    }

    this.emit('itemEnd', item);
    return undefined;
  }

  /**
   * 爆炸指定条目的直接子级。
   *
   * @param {object} item - 爆炸条目。
   * @param {object} [options] - 子级爆炸选项，透传给 explodeItem。
   * @param {number} [options.duration] - 子级时长。
   * @param {boolean} [options.cameraFollow=false] - 子级不跟随相机，避免冲突。
   * @param {boolean} [options.parallel=true] - 是否并行爆炸子级。
   * @param {Function} [options.ease] - 子级缓动函数。
   * @param {number} [options.lift] - 子级抬升比例。
   * @returns {Promise<void>} 完成时的 Promise。
   */
  async explodeChildrenOfItem(
    item,
    { duration = null, cameraFollow = false, parallel = true, ease = null, lift = null } = {}
  ) {
    const children = this._getImmediateChildItems(item);
    if (!children.length) return undefined;
    const durationPerItemMs = duration ?? this.options.defaultDuration;
    if (parallel) {
      await Promise.all(
        children.map(ch =>
          this.explodeItem(ch, { duration: durationPerItemMs, cameraFollow, ease, lift })
        )
      );
    } else {
      await children.reduce(
        (p, ch) =>
          p.then(() =>
            this.explodeItem(ch, {
              duration: durationPerItemMs,
              cameraFollow,
              ease,
              lift
            })
          ),
        Promise.resolve()
      );
    }
    return undefined;
  }

  // -------------------------
  // Public: explodeSequence - sequentially explode all items (returns Promise)
  /**
   * 顺序（或并行）爆炸全部条目。
   *
   * @param {object} [options] - 选项。
   * @param {number} [options.durationPerItem] - 每个条目时长（毫秒）。
   * @param {boolean} [options.cameraFollow=true] - 是否相机跟随。
   * @param {boolean} [options.parallel=false] - 是否并行。
   * @returns {Promise<void>} 完成时的 Promise。
   */
  async explodeSequence({ durationPerItem = null, cameraFollow = true, parallel = false } = {}) {
    if (!this.items || this.items.length === 0) return;
    this.state.playing = true;
    this.state.stopped = false;
    this.emit('sequenceStart', this.items);

    const durationPerItemMs = durationPerItem ?? this.options.defaultDuration;
    const parallelFlag = parallel ?? this.options.parallel;

    // 聚焦到最高层级（level 最小）
    const minLevel = Math.min(...this.items.map(it => it.level));
    await this.focusLevel(minLevel, 1.2, Math.min(durationPerItemMs * 0.5, 700));

    // 第一个子节点（最后一个子节点）留在中心（可选，后续重新排序会覆盖这一行为）

    // 基地/盖子处理：盖子先移走；第0层排除基地与盖子
    const baseObj = this.baseObject;
    const lidObj = this.lidObject;
    const level0 = this.items.filter(it => it.level === Math.min(...this.items.map(x => x.level)));
    const level0Filtered = level0.filter(it => it.object !== baseObj && it.object !== lidObj);
    const others = this.items.filter(it => it.level !== Math.min(...this.items.map(x => x.level)));

    const ordered = [];
    if (lidObj) {
      const lidItem = this.items.find(it => it.object === lidObj);
      if (lidItem) ordered.push(lidItem);
    }
    ordered.push(...level0Filtered);
    ordered.push(...others.filter(it => it.object !== baseObj && it.object !== lidObj));

    if (parallelFlag) {
      await Promise.all(
        ordered.map(it =>
          this.explodeItem(it, { duration: durationPerItemMs, cameraFollow: false })
        )
      );
    } else {
      for (let i = 0; i < ordered.length; i++) {
        if (this.state.stopped) break;
        const item = ordered[i];
        this.emit('itemStart', item);
        // eslint-disable-next-line no-await-in-loop
        await this.explodeItem(item, { duration: durationPerItemMs, cameraFollow });
        this.emit('itemEnd', item);
      }
    }

    this.state.playing = false;
    this.emit('sequenceEnd', this.items);
  }

  // -------------------------
  // Preview expand & collapse (all at once)
  /**
   * 预览整体扩张（非永久）。
   *
   * @param {object} [options] - 选项。
   * @param {number} [options.factor=1.0] - 距离放大因子。
   * @param {number} [options.duration=800] - 动画时长（毫秒）。
   * @param {Function} [options.ease] - 缓动函数。
   * @returns {Promise<void[]>} 所有 tween 完成的 Promise。
   */
  previewExpand({ factor = 1.0, duration = 800, ease = null } = {}) {
    const easeFn = ease ?? this.options.ease;
    const promises = [];
    this.items.forEach(item => {
      const { target: targetWorldPos } = this._computeTargetPoint(item, {
        baseDistance: this.options.baseDistance * factor
      });
      // simple linear tween world pos
      const start = new THREE.Vector3();
      item.object.getWorldPosition(start);
      promises.push(
        this._tweenMoveAlongCurve(item.object, start, targetWorldPos, 0.1, duration, easeFn)
      );
    });
    return Promise.all(promises);
  }

  /**
   * 预览整体收缩（返回原位）。
   *
   * @param {object} [options] - 选项。
   * @param {number} [options.duration=800] - 动画时长（毫秒）。
   * @param {Function} [options.ease] - 缓动函数。
   * @returns {Promise<void[]>} 所有 tween 完成的 Promise。
   */
  previewCollapse({ duration = 800, ease = null } = {}) {
    const easeFn = ease ?? this.options.ease;
    const promises = [];
    this.items.forEach(item => {
      // move back to originalMatrix position (we reconstruct by originalMatrix)
      const { parent } = item.object;
      const origWorld = new THREE.Vector3();
      // compute original world position from originalMatrix
      const origMatrixWorld = parent
        ? new THREE.Matrix4().multiplyMatrices(parent.matrixWorld, item.originalMatrix)
        : item.originalMatrix;
      origWorld.setFromMatrixPosition(origMatrixWorld);
      const start = new THREE.Vector3();
      item.object.getWorldPosition(start);
      promises.push(
        this._tweenMoveAlongCurve(item.object, start, origWorld, 0.1, duration, easeFn)
      );
    });
    return Promise.all(promises);
  }

  // -------------------------
  // Control: pause/resume/stop/reset
  /**
   * 暂停（停止 update 推进 tween）。
   */
  pause() {
    this.state.paused = true;
    // tween.js doesn't support global pause natively; we can stop updating TWEEN in update() while paused
  }

  /**
   * 恢复（继续 update 推进 tween）。
   */
  resume() {
    this.state.paused = false;
  }

  /**
   * 停止所有动画。
   *
   * @param {object} [options] - 选项。
   * @param {boolean} [options.reset=false] - 是否重置回初始状态。
   */
  stop({ reset = false } = {}) {
    this.state.stopped = true;
    TWEEN.removeAll();
    if (reset) this.resetToInitial();
  }

  /**
   * 重置所有条目到采集的初始变换。
   */
  resetToInitial() {
    this.items.forEach(item => {
      const { parent } = item.object;
      if (parent) {
        // set matrix from original local matrix
        item.object.matrix.copy(item.originalMatrix);
        item.object.matrix.decompose(
          item.object.position,
          item.object.quaternion,
          item.object.scale
        );
        item.object.updateMatrixWorld(true);
      } else {
        // if no parent, set world position
        item.object.matrix.copy(item.originalMatrix);
        item.object.matrix.decompose(
          item.object.position,
          item.object.quaternion,
          item.object.scale
        );
        item.object.updateMatrixWorld(true);
      }
    });
  }

  // -------------------------
  // explode by level
  /**
   * 爆炸指定层级的所有条目。
   *
   * @param {number} levelIndex - 层级索引。
   * @param {object} [options] - 选项。
   * @param {number} [options.durationPerItem] - 单条目时长。
   * @param {boolean} [options.cameraFollow=true] - 相机跟随。
   * @param {boolean} [options.parallel=false] - 并行执行。
   * @param {boolean} [options.explodeChildren=false] - 是否执行展开子级动画
   * @param {string} [options.childrenTiming=false] - 执行时机。
   * @param {object} [options.childrenOptions] - 子级爆炸选项（xyRelativeToParent/boundedXYWithinParentBBox）。
   * @returns {Promise<void>} 完成时的 Promise。
   */
  async explodeLevel(
    levelIndex,
    {
      durationPerItem = null,
      cameraFollow = true,
      parallel = false,
      explodeChildren = false,
      childrenTiming = 'during',
      childrenOptions = null
    } = {}
  ) {
    const levelItems = this.items.filter(it => it.level === levelIndex);
    const durationPerItemMs = durationPerItem ?? this.options.defaultDuration;
    // 聚焦到指定层级
    // await this.focusLevel(levelIndex, 1.2, Math.min(durationPerItemMs * 0.5, 700));
    await this.focusLevel(levelIndex, 1.2, 1500);

    // 第一个子节点留在中心，其他nodes爆炸出去
    let itemsToExplode;
    let centerItem; // 留在中心的节点

    if (levelIndex === 0) {
      // 如果有标记基底
      if (this.baseObject) {
        itemsToExplode = levelItems.filter(
          it => it.object !== this.baseObject && it.object !== this.lidObject
        );
        // 基底作为中心节点
        centerItem = levelItems.find(it => it.object === this.baseObject);
      } else {
        itemsToExplode = levelItems.slice(1).filter(it => it.object !== this.lidObject); // 跳过第一个item
        // 第一个节点留在中心
        [centerItem] = levelItems;
      }
    }

    if (parallel) {
      await Promise.all(
        itemsToExplode.map(it => {
          // 使用 XYZ 有界栅格：以"父项爆炸后的目标点"为父目标，将子级装箱在父 bbox 内
          if (explodeChildren) {
            // 计算目标位置，但将 item 的中心对齐到全局中心
            const { target: targetXY } = this._computeTargetPoint(it, {});
            // 将目标位置的 Y 坐标对齐到全局中心的 Y 坐标，使所有 item 在同一水平面上
            const alignedTarget = new THREE.Vector3(targetXY.x, this.globalCenter.y, targetXY.z);
            // eslint-disable-next-line no-param-reassign
            it.targetPoint = alignedTarget;
            return this.explodeItem(it, {
              duration: durationPerItemMs,
              cameraFollow,
              explodeChildren: true,
              childrenTiming,
              childrenOptions:
                childrenOptions && childrenOptions.mode
                  ? childrenOptions
                  : {
                      mode: 'boundedXYZWithinParentBBox',
                      boundsScale: 0.9,
                      margin: 0.12,
                      packingEfficiency: 0.85,
                      autoDensity: true,
                      ...(childrenOptions || {})
                    },
              targetOverride: alignedTarget
            });
          }
          // 不展开子节点时，也将目标位置对齐到全局中心
          const { target: targetXY } = this._computeTargetPoint(it, {});
          const alignedTarget = new THREE.Vector3(targetXY.x, this.globalCenter.y, targetXY.z);
          return this.explodeItem(it, {
            duration: durationPerItemMs,
            cameraFollow,
            targetOverride: alignedTarget
          });
        })
      );
    } else {
      const lvlMin = Math.min(...this.items.map(x => x.level));
      if (levelIndex === lvlMin && this.lidObject) {
        const lidItem = this.items.find(it => it.object === this.lidObject);
        if (lidItem) {
          if (explodeChildren) {
            const { target: targetXY } = this._computeTargetPoint(lidItem, {});
            // 盖子不需要对齐到全局中心，保持原有的 Y 轴偏移
            await this.explodeItem(lidItem, {
              explodeChildren,
              childrenTiming,
              duration: durationPerItemMs,
              cameraFollow: false, // 盖子起飞时不进行相机跟随
              childrenOptions:
                childrenOptions && childrenOptions.mode
                  ? childrenOptions
                  : {
                      mode: 'boundedXYZWithinParentBBox',
                      boundsScale: 0.9,
                      margin: 0.12,
                      packingEfficiency: 0.85,
                      autoDensity: true,
                      ...(childrenOptions || {})
                    },
              targetOverride: targetXY
            });
          } else {
            await this.explodeItem(lidItem, {
              explodeChildren,
              childrenTiming,
              duration: durationPerItemMs,
              cameraFollow: false // 盖子起飞时不进行相机跟随
            });
          }
        }
      }
      await itemsToExplode.reduce((p, it) => {
        return p.then(async () => {
          if (this.state.stopped) return undefined;
          if (explodeChildren) {
            const { target: targetXY } = this._computeTargetPoint(it, {});
            // 将目标位置的 Y 坐标对齐到全局中心的 Y 坐标，使所有 item 在同一水平面上
            const alignedTarget = new THREE.Vector3(targetXY.x, this.globalCenter.y, targetXY.z);
            await this.explodeItem(it, {
              explodeChildren,
              childrenTiming,
              duration: durationPerItemMs,
              cameraFollow,
              childrenOptions:
                childrenOptions && childrenOptions.mode
                  ? childrenOptions
                  : {
                      mode: 'boundedXYZWithinParentBBox',
                      boundsScale: 0.9,
                      margin: 0.12,
                      packingEfficiency: 0.85,
                      autoDensity: true,
                      ...(childrenOptions || {})
                    },
              targetOverride: alignedTarget
            });
          } else {
            const { target: targetXY } = this._computeTargetPoint(it, {});
            // 不展开子节点时，也将目标位置对齐到全局中心
            const alignedTarget = new THREE.Vector3(targetXY.x, this.globalCenter.y, targetXY.z);
            await this.explodeItem(it, {
              explodeChildren,
              childrenTiming,
              duration: durationPerItemMs,
              cameraFollow,
              targetOverride: alignedTarget
            });
          }
          return undefined;
        });
      }, Promise.resolve());
    }

    // 爆炸完成后，发送更新双子面板图标事件
    this._emitUpdateTwinPanelIcon(levelItems, explodeChildren, centerItem, true);

    // 爆炸完成后，相机后退到能看到所有模型的位置
    await this._cameraBackToShowAll();
  }

  /**
   * 相机后退到能看到所有爆炸后模型的位置
   *
   * @private
   */
  async _cameraBackToShowAll() {
    if (!this.items || this.items.length === 0) return;

    // 计算所有爆炸后物体的包围球
    const allObjects = this.items
      .filter(item => item.object && item.object !== this.baseObject)
      .map(item => item.object);

    if (allObjects.length === 0) return;

    const bbox = new THREE.Box3();
    allObjects.forEach(obj => {
      obj.updateMatrixWorld(true);
      bbox.expandByObject(obj);
    });

    const center = new THREE.Vector3();
    bbox.getCenter(center);

    const size = bbox.getSize(new THREE.Vector3());
    const radius = Math.max(size.x, size.y, size.z) * 0.5;

    // 计算相机目标位置（后退到能看到整个场景的距离）
    const distance = radius * 2.5; // 2.5倍半径确保能看到全部
    const cameraDirection = this.cameraController.controls.target
      .clone()
      .sub(this.cameraController.object.position)
      .normalize();

    const targetPosition = center.clone().add(cameraDirection.multiplyScalar(-distance));

    // 平滑移动到目标位置
    await this._tweenCameraTo(targetPosition, center, 1500);
  }

  // -------------------------
  // Update: should be called in your render loop (or setInterval)
  /**
   * 更新内部 tween（应在渲染循环调用）。
   *
   * @param {number|null} [time] - 外部时间戳（毫秒）。
   */
  update(time = null) {
    if (this.state.paused) return;
    // time in ms
    const now = time ?? (typeof performance !== 'undefined' ? performance.now() : Date.now());
    TWEEN.update(now);
    // 更新调试包围盒
    if (this.options.debugItemBoxes && this._itemBoxHelpers && this._itemBoxHelpers.length) {
      this._itemBoxHelpers.forEach(helper => helper.update && helper.update());
    }
  }

  // -------------------------
  // Dispose
  /**
   * 释放资源与事件。
   *
   */
  dispose() {
    TWEEN.removeAll();
    this._events.clear();
    if (this._debugSlots && this._debugSlots.length) {
      this._debugSlots.forEach(h => {
        if (h.parent) h.parent.remove(h);
      });
      this._debugSlots.length = 0;
    }
    if (this._itemBoxHelpers && this._itemBoxHelpers.length) {
      this._itemBoxHelpers.forEach(h => h.parent && h.parent.remove(h));
      this._itemBoxHelpers.length = 0;
    }
    if (this._drawnSlotIds) this._drawnSlotIds.clear();
  }
}

export default ExplosionController;
