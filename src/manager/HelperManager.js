import { Box3, Object3D } from 'three';
import HalfSphereHelper from '../helpers/HalfSphereHelper';
import CrossCurveHelper from '../helpers/CrossCurveHelper';
import PointHelper from '../helpers/PointHelper';
import AxesHelper from '../helpers/AxesHelper';
import PlaneHelper from '../helpers/PlaneHelper';
import Cross3DHelper from '../helpers/Cross3DHelper';
import { ObjectUtils } from '../utils';
import BoxHelper from '../helpers/BoxHelper';

const _boxLocal = new Box3();

/**
 *
 * @description 辅助工具
 */
export default class HelperManager {
  constructor(app) {
    this.app = app;

    // 跟随鼠标的半球辅助
    Object.defineProperty(this, 'halfSphere', {
      value: new HalfSphereHelper(app)
    });

    // 跟随鼠标的十字线辅助
    Object.defineProperty(this, 'crossCurve', {
      value: new CrossCurveHelper(app)
    });

    Object.defineProperty(this, 'cross3D', {
      value: new Cross3DHelper(app)
    });

    // 跟随鼠标的十字线辅助
    Object.defineProperty(this, 'axes', {
      value: new AxesHelper(app)
    });

    // // 跟随鼠标的包围盒辅助
    // Object.defineProperty(this, 'box', {
    //   value: new BoxHelper(app)
    // });

    Object.defineProperty(this, 'pointGroup', {
      value: new PointHelper(this.app)
    });

    Object.defineProperty(this, 'plane', {
      value: new PlaneHelper(this.app)
    });

    this.app.objects.addObject(this.halfSphere);
    this.app.objects.addObject(this.crossCurve); // 二维
    this.app.objects.addObject(this.cross3D); // 三维
    this.app.objects.addObject(this.axes);
    // this.app.objects.addObject(this.box);
    this.app.objects.addObject(this.pointGroup);
    this.app.objects.addObject(this.plane);

    this.helpers = [
      this.halfSphere,
      this.crossCurve,
      this.cross3D,
      this.axes,
      this.pointGroup,
      this.plane
    ];

    this.mouseHelpers = [];
    this.addMouseHelper(this.halfSphere);
    this.addMouseHelper(this.crossCurve);
    this.addMouseHelper(this.cross3D);
  }

  addMouseHelper(helper) {
    ObjectUtils.utilsArrayAddNode(this.mouseHelpers, helper);
  }

  removeMouseHelper(helper) {
    ObjectUtils.utilsArrayRemoveNode(this.mouseHelpers, helper);
  }

  updateMouseHelper(result) {
    this.mouseHelpers.forEach(el => {
      if (el.visible || el.node.visible) {
        if (el.isHelper) el.position = result.position;
        if (el.isProxy) {
          // el.position = result.position;
          // console.log('el', el);
          // console.log('result', result);
          el.fitToPoint(result.position);
          // const resultPos = new Vector3().fromArray(result.position);
          // const elPos = new Vector3().fromArray(el.position);

          // // 计算偏移量
          // const offset = new Vector3();
          // offset.copy(resultPos).sub(elPos);
          // const threshold = 0.01; // 设置一个阈值
          // if (offset.length() > threshold) {
          //   el.node.position.add(offset);
          // }
        }
      }
    });
  }

  // updateMouseHelper(result) {
  //   debugger;
  //   this.mouseHelpers.forEach(el => {
  //     if (el.visible || el.node.visible) {
  //       if (el === this.crossCurve) {
  //         if (el.followMouse) {
  //           if (el.isHelper) el.position = result.position;
  //           if (el.isProxy) el.fitToPoint(result.position);
  //         }
  //       } else {
  //         // eslint-disable-next-line no-lonely-if
  //         if (el.isHelper) el.position = result.position;
  //         if (el.isProxy) el.fitToPoint(result.position);
  //       }
  //     }
  //   });
  // }

  /**
   * @description 选中高亮对象
   * @param {Array} objects
   */
  setupBoxHelpers(objects) {
    let curObj = objects;
    if (!Array.isArray(curObj)) curObj = [curObj];
    if (!this.box) {
      this.createBoxHelper();
    } else {
      this.removeBoxHelper();
      if (this.box.node.isGroupChildren) this.box.node.groupParent.remove(this.box.node);
      this.createBoxHelper();
    }
    this.updateBoxHelper(curObj);
  }

  createBoxHelper() {
    this.box = new BoxHelper();
    this.app.objects.addObject(this.box);
  }

  /**
   * @description 移除包围盒
   */
  removeBoxHelper() {
    if (this.box) {
      this.removeMouseHelper(this.box);
      this.box.removeFromParent();
      this.box.dispose();
    }
  }

  /**
   * 更新包围盒线框
   *
   * @param {Object3D} target - 3d对象
   * @param objects
   */
  updateBoxHelper(objects) {
    let curObj = objects;
    if (!Array.isArray(objects)) {
      curObj = [objects];
    }
    let target;
    if (curObj.length === 1) {
      // eslint-disable-next-line prefer-destructuring
      target = curObj[0];
      // if (!target || (target.isModelNode && !target._loadEnd)) return;
      if (!target) return;
      if (target.proxyGroup) target = target.proxyGroup; // 引用物体实际操作的对象
      if (target.isLayerNode) {
        // 实例化内容需额外计算包围盒
        _boxLocal.makeEmpty();
        ObjectUtils.utilsToLocal(target);
        target.traverse(el => {
          if ((el.isModelNode && !el.proxyGroup) || el.isProxyGroup || el.isIconNode) {
            if (el.boxLocal) {
              _boxLocal.union(el.boxLocal.clone().applyMatrix4(el.matrixWorld));
            }
          }
        });
        ObjectUtils.utilsToWorld(target);
      } else if (target.isOverlayLineNode || target.isLineNode || target.isRepeatWallNode) {
        this.setBoxLocal(target, true);
        _boxLocal.copy(target.boxLocal);
      } else {
        target.traverse(el => {
          if (!el.isMesh && !el.isIconNode && !el.isProxyGroup) {
            if (el.boxLocal) el.boxLocal.makeEmpty();
          }
        }); // 兼容内部发生改变后强制更新
        if ((!target.boxLocal || target.boxLocal.isEmpty()) && !target.isProxyGroup) {
          // 引用模型没有实体不需重新计算
          this.setBoxLocal(target);
        }

        _boxLocal.copy(target.boxLocal);

        if (
          (target.isGroupNode && !target.children.find(el => !el.isIconNode)) ||
          target.isIconNode
        ) {
          // 只有图标的组
          this.generateMultipleSelectBoxLocal(
            target.isGroupNode ? target.__children : [target],
            _boxLocal
          );
        }
      }

      this.box.setFromBox3(_boxLocal);
      target.add(this.box.node);
    } else {
      this.generateMultipleSelectBoxLocal(objects, _boxLocal);

      this.box.setFromBox3(_boxLocal);
    }
  }

  setBoxLocal(target, force) {
    ObjectUtils.utilsSetBoxLocal(
      target,
      o => {
        return o.isSprite || o.isBoxHelper; // 排除计算的内容
      },
      undefined,
      force
    );
  }

  // 生成多选集的boxlocal
  generateMultipleSelectBoxLocal(objects, boxlocal) {
    boxlocal.makeEmpty();
    objects.forEach(el => {
      if (!el.boxLocal || el.boxLocal.isEmpty()) {
        this.setBoxLocal(el);
      }
      const elBoxLocal = el.boxLocal.clone();
      boxlocal.union(elBoxLocal.applyMatrix4(el.matrix));
    });
  }

  get enabled() {
    return !!this.activeHelpers.length;
  }

  get enabledMouseHelper() {
    return !!this.activeMouseHelpers.length;
  }

  get activeHelpers() {
    return this.helpers.filter(el => el.visible);
  }

  get activeMouseHelpers() {
    return this.mouseHelpers.filter(el => el.visible || (el.node && el.node.visible));
  }

  dispose() {
    this.helpers.forEach(el => {
      el.dispose();
    });
  }
}
