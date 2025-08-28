/* eslint-disable guard-for-in */
import { Group, Matrix4, Vector3, Quaternion } from 'three';
import ObjectUtils from '../utils/ObjectUtils';
import BaseController from './BaseController';
import Ruler from '../utils/Ruler';
import Box3Mixin from '../object/box/Box3Mixin';

export default class IndustrialModelController extends BaseController {
  constructor(app) {
    super(app);

    this.group = new Group();
    this.group.name = 'HandMadeGroup';
    this.group.ignoreRaycast = true;
    this.app.scene.add(this.group);

    // const line = ObjectUtils.utilsCreatLine2(0x00f0ff, 2, app.renderer);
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

    this.expand = 0.0; // 拓宽包围盒

    this.proxy = null;
    this.target = null;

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
  }

  clear() {
    this.group.visible = false;
    this.target = null;
    this.proxy = null;
    this.originDirZ = null;
    this.ruler.target = null;
    this.ruler.update();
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
    if (object && Array.isArray(object)) {
      const box = new Box3Mixin();
      this.getUnionBox(object, box);
      this.multipleSelectGroup.boxLocal = box;
      this.target = this.multipleSelectGroup;
      this.update(this.multipleSelectGroup);
      return this;
    }
    if (!object || !object.node || (!object.isIndustrialModel && !object.isIndustrialUnit)) return null;
    let target = null;
    if (object.node.proxyGroup) {
      target = object.node.proxyGroup;
    } else {
      target = object.node;
    }

    this.proxy = object;
    this.target = target;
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

  update(proxy) {
    if (!proxy) {
      this.detach();
      return;
    }
    const scope = this;
    const { target } = scope;
    scope.group.visible = target.visible;
    scope.group.target = target;
    scope.line.visible = true;
    const boxLocal = target.boxLocal.clone();
    // 兼容缩放
    // const scaleMatrix4 = new Matrix4().scale(target.scale);
    // const x = new Vector3();
    // const y = new Vector3();
    // const z = new Vector3();
    // target.matrixWorld.extractBasis(x, y, z);
    // const scaleMatrix4 = new Matrix4().copy(target.matrixWorld).makeScale(x.length(), y.length(), z.length());
    // boxLocal.applyMatrix4(scaleMatrix4);
    // boxLocal.expandByScalar(scope.expand);


    // const sx = x.dot(new Vector3(1,0,0)) < 0 ? -x.length() : x.length();
    // const sy = y.dot(new Vector3(0,1,0)) < 0 ? -y.length() : y.length();
    // const sz = z.dot(new Vector3(0,0,1)) < 0 ? -z.length() : z.length();
    if (!target.isGroupNode) {
       const scaleMatrix4 = new Matrix4().copy(target.matrixWorld).setPosition(0,0,0);
       boxLocal.applyMatrix4(scaleMatrix4);
    }

    if (scope.expand) {
       boxLocal.expandByScalar(scope.expand);
    }
    
    // sx/sy/sz 保留了原始轴的镜像信息

    // const scale = new Vector3();
    // target.matrixWorld.decompose(
    //   /* position */ new Vector3(),
    //   /* quaternion */ new Quaternion(),
    //   scale
    // );
    // const scaleMatrix = new Matrix4().makeScale(scale.x, scale.y, scale.z);
    // boxLocal.applyMatrix4(scaleMatrix);
    // boxLocal.expandByScalar(scope.expand);

    // const box = target.boxLocal.clone();
    // box.applyMatrix4(new Matrix4().makeScale(target.scale.x, target.scale.y, target.scale.z));

    scope.line.geometry.setPositions(scope.getPoints(boxLocal));
    scope.line.computeLineDistances();
    scope.line.scale.set(1, 1, 1);

    scope.updateMatrix();
  }

  updateMatrix() {
    if (!this.target) return;
    this.group.position.copy(this.target.position);
    // this.group.scale.copy(this.target.scale);
    // this.group.rotation.copy(this.target.rotation);
    this.group.updateMatrixWorld(true);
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
