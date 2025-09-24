import { TransformControls } from 'three/examples/jsm/controls/TransformControls';
import BaseController from './BaseController';
import { ObjectUtils, MathTool } from '../utils';
import { Layers } from '../enum';
import IconNode from '../object/node/icon/IconNode';
import ModelNode from '../object/node/ModelNode';

export default class TransformController extends BaseController {
  constructor(app) {
    super(app);

    this.uuid = MathTool.generateUUID();

    this.mainControls = this.createControls();
    this.app.scene.add(this.mainControls);

    this.isDragging = {
      enabled: false,
      target: null
    };

    this.lesserControls = this.createControls();
    this.lesserControls.isLesserControls = true;
    this.lesserControls._gizmo.helper.translate.traverse(el => {
      ObjectUtils.utilsSetLayers(el, Layers.hidden);
    });

    this.setLesserControlsChildVisibility({
      // 隐藏XY,YZ,XZ
      state: {
        XY: 0,
        YZ: 0,
        XZ: 0
      }
    });

    this.app.scene.add(this.lesserControls);
  }

  bindMainControlsObjectChaneEvent(callback) {
    this.mainControls.addEventListener('objectChange', callback);
  }

  createControls() {
    const controls = new TransformControls(this.app.activeCamera, this.app.domElement);
    controls._plane.geometry.scale(10000, 10000, 1);

    controls.traverse(el => {
      el._updateMatrixSkipVisibleCheck = true;
    });

    ObjectUtils.utilsSetLayers(controls, Layers.ignoreRaycast);
    controls.getRaycaster().layers.enable(Layers.ignoreRaycast);

    controls.addEventListener('dragging-changed', event => {
      const isDragging = event.value;
      this.app.camera.controls.enabled = !isDragging;
      this.isDragging.enabled = isDragging;
      this.isDragging.target = isDragging ? event.target.object : null;
    });

    // objectChange change mouseUp
    controls.addEventListener('objectChange', event => {
      // console.log('change');
      const { object } = event.target;
      if (object) {
        const target = this.app.getObjectByNode(object);
        if (target) {
          target.updateTransForm(event.target.mode);
          if (target.helper) {
            target.updateHelper();
          }
          this.app.events.emitTransformEvent(this, target, event.target.mode);
        }
      }
      this.app.input.signControlState(true); // 控制器操作过程中停用input的输入
    });

    controls.addEventListener('mouseDown', event => {
      this.app.input.signControlState(true);
      const { object } = event.target;
      if (object) {
        const target = this.app.getObjectByNode(object);
        if (target) {
          this.app.events.emitTransformStartEvent(this, target, event.target.mode);
        }

        if (
          this.mainControls.axis?.length &&
          this.mainControls.axis.length === 3 &&
          this.mainControls.mode === 'translate' &&
          (object instanceof IconNode || object instanceof ModelNode)
        ) {
          this.app.input.signTransformState(true);
          // this.app.helpers.addMouseHelper(target);
          // this.app.helpers.crossCurve.visible = true;
          target.followMouse = true;
          this.mainControls.enabled = false;
        }
      }
    });

    controls.addEventListener('mouseUp', event => {
      const { object } = event.target;
      if (object) {
        object._tempWorldBox = null; // 清除临时包围盒
        const target = this.app.getObjectByNode(object);
        if (target) {
          target.updateTransForm(event.target.mode);
          this.app.events.emitTransformEndEvent(this, target, event.target.mode);
        }

        // if (!(this.mainControls.axis.length && this.mainControls.axis.length === 3)) {
        //   this.app.helpers.crossCurve.visible = false;
        //   this.app.helpers.removeMouseHelper(target);

        // this.mainControls.enabled = true;
        // this.app.input.signControlState(false);
        // }
      }
      setTimeout(() => {
        this.app.input.signControlState(false);
      }, 50);
    });

    return controls;
  }

  setLesserControlsChildVisibility(event) {
    const { state } = event;
    const mode = event.mode || 'translate';
    const childNames = Object.keys(state);
    if (mode === 'translate') {
      // translate
      this.lesserControls._gizmo.gizmo.translate.traverse(el => {
        if (childNames.includes(el.name)) {
          ObjectUtils.utilsSetLayers(el, state[el.name] ? Layers.default : Layers.hidden);
        }
      });
      this.lesserControls._gizmo.picker.translate.traverse(el => {
        if (childNames.includes(el.name)) {
          ObjectUtils.utilsSetLayers(el, state[el.name] ? Layers.default : Layers.hidden);
        }
      });
    }

    if (mode === 'rotate') {
      // rotate
      this.lesserControls._gizmo.gizmo.rotate.traverse(el => {
        if (childNames.includes(el.name)) {
          ObjectUtils.utilsSetLayers(el, state[el.name] ? Layers.default : Layers.hidden);
        }
      });
      this.lesserControls._gizmo.picker.rotate.traverse(el => {
        if (childNames.includes(el.name)) {
          ObjectUtils.utilsSetLayers(el, state[el.name] ? Layers.default : Layers.hidden);
        }
      });
    }
  }

  clear(object) {
    if (!object || !object.node) return;
    if (
      object.node === this.lesserControls.object ||
      object.node?.proxyGroup === this.lesserControls.object
    )
      this.detachToLesser();
    if (
      object.node === this.mainControls.object ||
      object.node?.proxyGroup === this.mainControls.object
    )
      this.detach();
  }

  /**
   * @description 设置主控制器当前变换的对象, 次控制器变换对象等同当前设置对象，次控制器会丢失当前对象的控制权
   * @param {object} object - 当前对象
   */
  attach(object) {
    if (!object || !object.node) return null;
    if (object.node === this.lesserControls.object) this.detachToLesser();
    if (object.node.proxyGroup) this.mainControls.attach(object.node.proxyGroup);
    else this.mainControls.attach(object.node);

    return this.mainControls;
  }

  /**
   * @description 移除主控制器当前变换的对象
   * @param {object} object - 当前对象
   */
  detach() {
    this.mainControls.detach();

    return this.mainControls;
  }

  /**
   * @description 设置次控制器当前变换的对象, 主控制器变换对象等同当前设置对象，主控制器会丢失当前对象的控制权
   * @param {object} object - 当前对象
   */
  attachToLesser(object) {
    if (!object || !object.node) return null;
    if (object.node === this.mainControls.object) this.detach();
    this.lesserControls.attach(object.node);

    return this.lesserControls;
  }

  /**
   * @description 移除次控制器当前变换的对象
   * @param {object} object - 当前对象
   */
  detachToLesser() {
    this.lesserControls.detach();

    return this.lesserControls;
  }

  /**
   * @description 设置主控制器变换模式
   * @param {string} mode - 变换模式 translate平移 rotate旋转 scale缩放
   */
  setMode(mode) {
    if (mode !== 'translate' && mode !== 'rotate' && mode !== 'scale' && mode !== 'selectOnly')
      return;
    if (mode === 'selectOnly') {
      this.mainControls.showX = false;
      this.mainControls.showY = false;
      this.mainControls.showZ = false;
    } else {
      this.mainControls.showX = true;
      this.mainControls.showY = true;
      this.mainControls.showZ = true;
      this.mainControls.setMode(mode);
    }
  }

  /**
   * @description 获取主控制器变换模式
   */
  getMode() {
    return this.mainControls.mode;
  }

  /**
   * @description 设置次控制器变换模式
   * @param {string} mode - 变换模式 translate平移 rotate旋转 scale缩放
   */
  setLesserMode(mode) {
    if (mode !== 'translate' && mode !== 'rotate' && mode !== 'scale') return;
    this.lesserControls.setMode(mode);
  }

  /**
   * @description 获取主控制器变换模式
   */
  getLesserMode() {
    return this.lesserControls.mode;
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

  dispose() {
    this.mainControls.dispose();
    this.lesserControls.dispose();
    this.app = null;
    this.mainControls = null;
    this.lesserControls = null;
  }
}
