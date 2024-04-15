import HalfSphereHelper from "../heplers/HalfSphereHelper";
import CrossCurveHelper from "../heplers/CrossCurveHelper";
import AxesHelper from "../heplers/AxesHelper";
import { ObjectUtils } from "../utils";

/**
 *
 * @description 辅助工具
 */
export default class HelperManager {
  constructor(app) {
    this.app = app;

    // 跟随鼠标的半球辅助
    Object.defineProperty(this, 'halfSphere', {
      value: new HalfSphereHelper()
    });

    // 跟随鼠标的十字线辅助
    Object.defineProperty(this, 'crossCurve', {
      value: new CrossCurveHelper()
    });

    // 跟随鼠标的十字线辅助
    Object.defineProperty(this, 'axes', {
      value: new AxesHelper()
    });

    this.app.objects.addObject(this.halfSphere);
    this.app.objects.addObject(this.crossCurve);
    this.app.objects.addObject(this.axes);

    this.helpers = [this.halfSphere, this.crossCurve, this.axes];
    
    this.mouseHelpers = [];
    this.addMouseHelper(this.halfSphere);
    this.addMouseHelper(this.crossCurve);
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
        if (el.isProxy) el.fitToPoint(result.position);
      }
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
    return this.mouseHelpers.filter(el => el.visible || el.node.visible);
  }
}
