/* eslint-disable guard-for-in */
import { Group, Matrix4, Vector3, Quaternion } from 'three';
import ObjectUtils from '../utils/ObjectUtils';
import BaseController from './BaseController';
import Ruler from '../utils/Ruler';
import Box3Mixin from '../object/box/Box3Mixin';

export default class IndustrialModelController extends BaseController {
  constructor(app) {
    super(app);

    // 单目标用的 group（保留原行为）
    this.group = new Group();
    this.group.name = 'HandMadeGroup';
    this.group.ignoreRaycast = true;
    this.app.scene.add(this.group);

    // 原来的单条 line（用于单选）
    const line = ObjectUtils.utilsCreatLine2(0xffb700, 2, app.renderer);
    line.scale.set(1, 1, 1);

    line.material.depthWrite = false;
    line.material.depthTest = false;
    line.material.dashed = true;
    line.material.dashSize = 0.1;
    line.material.gapSize = 0.05;
    line.material.dashScale = 1;
    this.line = line;
    this.group.add(line);
    this.group.renderOrder = 3;

    // 新增：多对象包围框的容器（将每个对象的线放在这里）
    this.multiGroup = new Group();
    this.multiGroup.name = 'HandMadeMultiGroup';
    this.multiGroup.ignoreRaycast = true;
    this.app.scene.add(this.multiGroup);
    this.multiGroup.renderOrder = 3;
    this.multiGroup.visible = false; // 初始隐藏

    this.expand = 0.0; // 拓宽包围盒

    this.proxy = null;
    this.target = null;

    // 多选组（保留）
    this.multipleSelectGroup = new Group(); // 多选组
    this.multipleSelectGroup.isMultipleSelectGroup = true; // 多选组标识
    this.multipleSelectGroup.name = 'multipleSelect';
    this.app.scene.add(this.multipleSelectGroup);

    this.matrix = new Matrix4();
    this.originDirZ = null; // 源朝向

    this.ruler = new Ruler({
      element: this.app.renderer.domElement.parentNode,
      domRect: this.app.inputManager.boundingClientRect,
      camera: this.app.activeCamera
    });

    this.app.camera.bindChangeEvent(() => {
      this.ruler.update();
    });

    // 新增：map 保存每个被 attach 对象对应的 helper{ proxyNode, line, boxLocal }
    // key 我用传入的 proxy 对象（你传进来的那个 object），也可以换成 node。
    this._boxHelpers = new Map();
  }

  // 清理单目标 & 多目标显示
  clear() {
    this.group.visible = false;
    this.multiGroup.visible = false; // 隐藏多选组
    this.target = null;
    this.proxy = null;
    this.originDirZ = null;
    this.ruler.target = null;
    this.ruler.update();
    this.clearHelpers(); // 清掉 helper（如果有的话）
  }

  dispose() {
    this.clear();
    this.ruler.dispose();
  }

  // 释放并移除所有 per-object helpers（用于多选）
  clearHelpers() {
    if (!this._boxHelpers || this._boxHelpers.size === 0) return;
    // eslint-disable-next-line no-restricted-syntax
    for (const [, helper] of this._boxHelpers) {
      if (helper.line) {
        try {
          this.multiGroup.remove(helper.line);
          // 尽量释放几何体和材质（如果你确认材质不会被其他地方共享，可调用 dispose）
          if (helper.line.geometry && helper.line.geometry.dispose) helper.line.geometry.dispose();
          if (helper.line.material && helper.line.material.dispose) {
            try {
              helper.line.material.dispose();
            } catch (e) {
              // 某些情况下材质是共享的，dispose 会报错，忽略
            }
          }
        } catch (e) {
          // ignore
        }
      }
    }
    this._boxHelpers.clear();
  }

  getUnionBox(children, box) {
    children.forEach(el => {
      el.node.updateMatrixWorld(true);
      if (!el.node.isIndustrialUnitNode) {
        box.union(
          ObjectUtils.utilsGetBox(
            el.node,
            o => {
              return o.isBoxHelper; // 排除包围盒线框
            },
            undefined,
            true
          )
        );
      } else {
        this.getUnionBox(el.children, box);
      }
    });
  }

  /**
   * @description 设置控制器目标对象
   * @param {object|Array} object - 当前对象
   */
  attach(object) {
    // 多选（数组）——为每个对象创建单独的包围框 helper
    if (object && Array.isArray(object)) {
      // 清理旧的
      this.clearHelpers();
      this.group.visible = false;
      this.multiGroup.visible = true;

      object.forEach(obj => {
        // 计算每个对象自身的 boxLocal（使用现有的 getUnionBox）
        const box = new Box3Mixin();
        box.makeEmpty();
        this.getUnionBox([obj], box);

        // 确定用于显示的 node（和原 attach 逻辑一致）
        const targetNode = obj.node.proxyGroup ? obj.node.proxyGroup : obj.node;

        // 创建 helper 并保存
        const helper = this._createBoxHelper(targetNode, box);
        this._boxHelpers.set(obj, helper);
      });

      this.target = this.multipleSelectGroup;
      // 立即更新所有 helper（把 box 变换到 world 并设置几何点）
      this.updateAll();
      return this;
    }

    // 单对象 attach：沿用原逻辑（保留兼容）
    if (!object || !object.node || (!object.isIndustrialModel && !object.isIndustrialUnit))
      return null;
    let target = null;
    if (object.node.proxyGroup) {
      target = object.node.proxyGroup;
    } else {
      target = object.node;
    }

    // 清理多选 helper（以防之前处于多选模式）
    this.clearHelpers();
    this.proxy = object;
    this.target = target;
    this.group.visible = target.visible;
    this.multiGroup.visible = false;
    this.update(this.proxy);

    return this;
  }

  /**
   * @description 移除当前对象
   * @param {object} object - 当前对象
   */
  detach() {
    this.clear();
    return this;
  }

  // 新增：为单个目标创建 helper（line + 存储 boxLocal）
  _createBoxHelper(targetNode, boxLocal) {
    const line = ObjectUtils.utilsCreatLine2(0xffb700, 2, this.app.renderer);
    line.scale.set(1, 1, 1);

    line.material.depthWrite = false;
    line.material.depthTest = false;
    line.material.dashed = true;
    line.material.dashSize = 0.1;
    line.material.gapSize = 0.05;
    line.material.dashScale = 1;
    line.renderOrder = 3;

    // 将线段添加到 multiGroup（multiGroup 保持在场景原点）
    this.multiGroup.add(line);

    return {
      proxyNode: targetNode,
      line,
      boxLocal: boxLocal.clone()
    };
  }

  // 新增：更新单个 helper（把 boxLocal 变换到 world，并设置 geometry）
  _updateBoxHelper(helper) {
    if (!helper || !helper.proxyNode || !helper.line) return;

    const target = helper.proxyNode;

    // <-- 必要的修复：确保 world 矩阵是最新的

    // clone 一份原始局部 box（保留 helper.boxLocal 不被修改）
    const boxWorld = helper.boxLocal.clone();

    // 把 box 变换到世界空间
    // boxWorld.applyMatrix4(target.matrixWorld);

    // if (this.expand) {
    // boxWorld.expandByScalar(this.expand);
    // }

    helper.line.geometry.setPositions(this.getPoints(boxWorld));
    if (helper.line.computeLineDistances) helper.line.computeLineDistances();
    helper.line.scale.set(1, 1, 1);

    helper.line.visible = !!target.visible || !!target._visible;
  }

  // 新增：更新所有 helpers（多选时调用）
  updateAll() {
    if (!this._boxHelpers || this._boxHelpers.size === 0) return;
    // eslint-disable-next-line no-restricted-syntax
    for (const [, helper] of this._boxHelpers) {
      this._updateBoxHelper(helper);
    }
  }

  update(proxy) {
    // 空对象解绑
    if (!proxy) {
      this.detach();
      return;
    }
    // 如果有 per-object helpers（多选模式），优先更新所有 helper
    if (this._boxHelpers && this._boxHelpers.size > 0) {
      this.group.visible = false;
      this.multiGroup.visible = true;
      this.updateAll();
      return;
    }

    const scope = this;
    const { target } = scope;
    scope.group.visible = target.visible;
    scope.group.target = target;
    scope.line.visible = true;
    const boxLocal = target.boxLocal.clone();
    if (!target.isGroupNode) {
      // 这里沿用你原始的处理：只使用旋转/缩放（去掉位置），以兼容以前行为
      const scaleMatrix4 = new Matrix4().copy(target.matrixWorld).setPosition(0, 0, 0);
      boxLocal.applyMatrix4(scaleMatrix4);
    }

    if (scope.expand) {
      boxLocal.expandByScalar(scope.expand);
    }

    scope.line.geometry.setPositions(scope.getPoints(boxLocal));
    if (scope.line.computeLineDistances) scope.line.computeLineDistances();
    scope.line.scale.set(1, 1, 1);

    scope.updateMatrix();
  }

  updateMatrix() {
    if (!this.target) return;

    // 如果处于多选模式，不把 group position 设为单个 target（避免干扰 multiGroup）
    if (this._boxHelpers && this._boxHelpers.size > 0) {
      // 多选：multiGroup 在场景原点，这里不改动 group
      this.group.visible = false;
      this.multiGroup.visible = true;
    } else {
      // 单选：保留旧行为
      this.group.position.copy(this.target.position);
      // this.group.scale.copy(this.target.scale);
      // this.group.rotation.copy(this.target.rotation);
      this.group.updateMatrixWorld(true);
    }

    this.updateRuler();
  }

  // updatePosition() {
  //   if (!this.target) return;
  //   this.group.position.copy(this.target.position);
  //   this.updateRuler();
  // }

  updateRuler() {
    if (!this.target) return;
    // 更新射线
    this.app.industrialModelInputManager.updateRaycast(this.target);
    const scope = this;
    scope.ruler.target = scope.target;
    if (scope.target.isProxyGroup && scope.target.parent.isIndustrialModelNode)
      // 零件级展示不显示
      scope.ruler.update();
    else {
      scope.ruler.target = null;
      scope.ruler.update();
    }
  }

  getPoints(box) {
    if (box.isEmpty()) return [];
    /*
          5____4
        1/___0/|
        | 6__|_7
        2/___3/

        0: max.x, max.y, max.z
        1: min.x, max.y, max.z
        2: min.x, min.y, max.z
        3: max.x, min.y, max.z
        4: max.x, max.y, min.z
        5: min.x, max.y, min.z
        6: min.x, min.y, min.z
        7: max.x, min.y, min.z
    */
    const { max } = box;
    const { min } = box;
    const vertices = [
      max.x,
      max.y,
      max.z, // 0
      min.x,
      max.y,
      max.z, // 1

      min.x,
      max.y,
      max.z, // 1
      min.x,
      min.y,
      max.z, // 2

      min.x,
      min.y,
      max.z, // 2
      max.x,
      min.y,
      max.z, // 3

      max.x,
      min.y,
      max.z, // 3
      max.x,
      max.y,
      max.z, // 0

      max.x,
      max.y,
      max.z, // 0
      max.x,
      max.y,
      min.z, // 4

      max.x,
      max.y,
      min.z, // 4
      min.x,
      max.y,
      min.z, // 5

      min.x,
      max.y,
      min.z, // 5
      min.x,
      min.y,
      min.z, // 6

      min.x,
      min.y,
      min.z, // 6
      max.x,
      min.y,
      min.z, // 7

      max.x,
      min.y,
      min.z, // 7
      max.x,
      max.y,
      min.z, // 4

      min.x,
      max.y,
      min.z, // 5
      min.x,
      max.y,
      max.z, // 1

      max.x,
      max.y,
      min.z, // 4
      max.x,
      max.y,
      max.z, // 0

      max.x,
      min.y,
      min.z, // 7
      max.x,
      min.y,
      max.z, // 3

      min.x,
      min.y,
      min.z, // 6
      min.x,
      min.y,
      max.z // 2
    ];
    return vertices;
  }

  get events() {
    return this.app.events;
  }

  emitTransformEndEvent(target) {
    this.app.events.emitTransformEndEvent(this, target, 'translate');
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
