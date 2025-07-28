/* eslint-disable jsdoc/require-description */
import { Matrix4, Vector2, Vector3 } from 'three';
import { ObjectUtils } from '../utils';
import { _pointerHoverEvent, _pointerMoveEvent } from '../events';

const _m4 = new Matrix4();
const _position = new Vector3();
/**
 * 鼠标、键盘输入事件管理器
 */
export default class InputManager {
  static Event = {
    pointerdown: true,
    pointermove: true,
    pointerHover: true,
    pointerup: true,
    pointerleave: true,
    keydown: true,
    keyup: true
  };

  constructor(app) {
    this.app = app;
    this.domElement = app.domElement;
    this.enabled = true;

    this.pointers = {
      dom: new Vector2(), // 画布坐标
      world: new Vector3(), // 3D世界坐标
      id: undefined // 捕获目标
    };
    this.boundingClientRect = this.domElement.getBoundingClientRect(); // rect

    this.controlActivated = false; // 控制器是否处于活跃状态，避免指针事件冲突
    this._currHoverResults = null; // 记录当前hover射线结果

    this.changeActived = false;
    this.dragThreshold = 0.5;
    this.startX = null;
    this.startY = null;

    this.boundResizeHandler = this.onResize.bind(this);
    this.boundPointerDownHandler = this.onPointerDown.bind(this);
    this.boundPointerHoverHandler = this.onPointerHover.bind(this);
    this.boundPointerMoveHandler = this.onPointerMove.bind(this);
    this.boundPointerUpHandler = this.onPointerUp.bind(this);
    this.boundPointerCancelHandler = this.onPointerCancel.bind(this);
    this.boundKeyDownHandler = this.onKeyDown.bind(this);
    this.boundKeyUpHandler = this.onKeyUp.bind(this);
    this.boundBeforeUnloadHandler = this.onBeforeUnload.bind(this);

    this.on();
  }

  /**
   * 是否为按住TranSfromControl中心进行拖拽吸附调整模型
   *
   * @param {boolean} value - 是否拖拽中
   */
  signTransformState(value) {
    this.changeActived = !!value;
  }

  /**
   * 标记控制器是否处于活跃状态
   *
   * @param {boolean} value - 是否处于活跃状态
   */
  signControlState(value) {
    this.controlActivated = !!value;
  }

  on() {
    if (this.constructor.Event.pointerdown)
      this.domElement.addEventListener('pointerdown', this.boundPointerDownHandler);
    if (this.constructor.Event.pointerHover)
      this.domElement.addEventListener('pointermove', this.boundPointerHoverHandler);
    if (this.constructor.Event.pointermove)
      this.domElement.addEventListener('pointermove', this.boundPointerMoveHandler);
    if (this.constructor.Event.pointerup)
      this.domElement.addEventListener('pointerup', this.boundPointerUpHandler);
    if (this.constructor.Event.pointerleave)
      this.domElement.addEventListener('pointerleave', this.boundPointerCancelHandler);
    if (this.constructor.Event.keydown)
      window.addEventListener('keydown', this.boundKeyDownHandler);
    if (this.constructor.Event.keyup) window.addEventListener('keyup', this.boundKeyUpHandler);

    window.addEventListener('resize', this.boundResizeHandler);

    window.addEventListener('beforeunload', this.boundBeforeUnloadHandler);
  }

  off() {
    if (this.constructor.Event.pointerdown)
      this.domElement.removeEventListener('pointerdown', this.boundPointerDownHandler);
    if (this.constructor.Event.pointerHover)
      this.domElement.removeEventListener('pointermove', this.boundPointerHoverHandler);
    if (this.constructor.Event.pointermove)
      this.domElement.removeEventListener('pointermove', this.boundPointerMoveHandler);
    if (this.constructor.Event.pointerup)
      this.domElement.removeEventListener('pointerup', this.boundPointerUpHandler);
    if (this.constructor.Event.pointerleave)
      this.domElement.removeEventListener('pointerleave', this.boundPointerCancelHandler);
    if (this.constructor.Event.keydown)
      window.removeEventListener('keydown', this.boundKeyDownHandler);
    if (this.constructor.Event.keyup) window.removeEventListener('keyup', this.boundKeyUpHandler);

    window.removeEventListener('resize', this.boundResizeHandler);

    window.removeEventListener('beforeunload', this.boundBeforeUnloadHandler);
  }

  /**
   * @description 重置窗口大小事件
   */
  onResize() {
    this.boundingClientRect = this.domElement.getBoundingClientRect();
  }

  /**
   *
   * @description 指针点击事件
   * @param event
   */
  onPointerDown(event) {
    if (!this.enabled || event.button !== 0) return;
    if (this.pointers.length === 0) {
      this.domElement.setPointerCapture(event.pointerId); // 指定捕获目标
    }

    this.addPointer(event);
    // 记录点击初始状态
    this.startX = event.clientX;
    this.startY = event.clientY;
    // 记录点击初始位置
    _position.copy(this.app.activeCamera.position);

    this.app.events.emitPointerEvent(event); // 触发指针事件
  }

  /**
   * @description 指针悬停事件
   * @param event
   */
  onPointerHover(event) {
    if (this.controlActivated && this.pointers.id === undefined) {
      // 鼠标未操作控制器强制将控制器活跃状态设置成false
      this.signControlState(false);
      return;
    }
    if (!this.enabled || this.controlActivated) return;

    this.updatePointer(event);
    if (this.app.events.hovers.in && this.app.events.hovers.in.length) {
      const results = this.app.raycaster.intersectObjects(
        event,
        ObjectUtils.utilsGetObject3dByProxy(this.app.events.hovers.in)
      );
      this.app.events.emitHoverEvent(results, event);
    }

    this._currHoverResults = null; // 清空历史记录
    if (this.app.helpers) {
      if (
        this.app.helpers.enabledMouseHelper ||
        this.app.events.hasEvent(_pointerHoverEvent.type)
      ) {
        const ignoreDom = this.app.helperManager.activeMouseHelpers.some(item => item.isIcon);
        const results = this.app.raycaster.intersectObjects(
          event,
          [
            this.objects.iconLayer,
            this.objects.modelLayer,
            this.objects.tileSetLayer,
            this.objects.layer,
            this.objects.intsanceLayer,
            this.objects.helperLayer,
            this.objects.entityLayer,
            this.objects.guassianLayer,
            this.objects.gaussianSplattingLayerV2,
            this.objects.dxfModelLayer
          ],
          ignoreDom
        );
        console.log('results', results);
        if (results.length) {
          if (this.app.transform.mainControls.axis?.length) {
            this.app.helpers.crossCurve.visible = true;
          }
          this.app.helpers.updateMouseHelper(results[0]);
        }

        this._currHoverResults = results;

        this.app.events.emitPointerEvent(event, 'pointerhover', results); // 触发指针事件
      }
    }
  }

  get objects() {
    return this.app.objects;
  }

  /**
   *
   * @description 指针移动事件
   * @param event
   */
  onPointerMove(event) {
    if (!this.enabled) return;
    if (this.pointers.id === undefined) return;
    // console.log('onPointerMove: ', event);

    if (this.app.events.hasEvent(_pointerMoveEvent.type)) {
      const results =
        this._currHoverResults ||
        this.app.raycaster.intersectObjects(
          event,
          [
            this.objects.modelLayer,
            this.objects.layer,
            this.objects.tileSetLayer,
            this.objects.intsanceLayer,
            this.objects.guassianLayer,
            this.objects.gaussianSplattingLayerV2,
            this.objects.dxfModelLayer
          ],
          true
        );

      this.app.events.emitPointerEvent(event, undefined, results); // 触发指针事件
    }
  }

  /**
   *
   * @description 指针点击结束事件
   * @param event
   */
  onPointerUp(event) {
    if (!this.enabled || this.pointers.id === undefined || event.button !== 0) return;

    if (this.changeActived) {
      const target = this.app.getObjectByNode(this.app.transform.mainControls.object);
      this.app.helpers.crossCurve.visible = false;
      target.followMouse = false;
      this.app.helpers.removeMouseHelper(target);
      this.app.transform.mainControls.enabled = true;
      this.app.input.signTransformState(false);
      return;
    }

    this.removePointer();
    if (this.pointers.id === undefined) {
      this.domElement.releasePointerCapture(event.pointerId); // 释放捕获目标
    }

    this.onResize();
    this.updatePointer(event);

    // 计算鼠标移动距离
    const deltaX = event.clientX - this.startX;
    const deltaY = event.clientY - this.startY;
    const distance = Math.sqrt(deltaX * deltaX + deltaY * deltaY);

    // 移动距离小于阈值，认为是点击事件，关闭控制器活跃状态
    if (distance < this.dragThreshold) {
      this.signControlState(false);
    }
    // 处于控制器活跃状态或者移动距离大于阈值且相机存在位置变换，跳过点击处理并将关闭控制器活跃状态
    if (
      this.controlActivated ||
      (distance > this.dragThreshold &&
        !ObjectUtils.utilsPointEqual(_position, this.app.activeCamera.position, 0.1) &&
        this.app.camera.orbit.mouseButtons.LEFT !== -1) // 禁用控制器左键的视为点击事件
    ) {
      this.signControlState(false);
      return;
    }
    const results = this.app.raycaster.intersectObjects(event, this.app.scene);
    console.log(results);
    this.app.events.emitClickEvent(results);
    this.app.events.emitPointerEvent(event, undefined, results); // 触发指针事件
  }

  /**
   *
   * @description 指针取消事件
   * @param event
   */
  onPointerCancel(event) {
    this.removePointer(event);
  }

  addPointer(event) {
    this.pointers.id = event.pointerId;
  }

  removePointer() {
    this.pointers.id = undefined;
  }

  updatePointer(event) {
    // const rect = this.domElement.getBoundingClientRect();
    // this.boundingClientRect = rect;
    const rect = this.boundingClientRect;
    const mouseDom = this.pointers.dom;
    mouseDom.x = event.clientX - rect.left;
    mouseDom.y = event.clientY - rect.top;
    const mouseWorld = this.pointers.world;
    mouseWorld.x = (mouseDom.x / rect.width) * 2 - 1;
    mouseWorld.y = (mouseDom.y / rect.height) * -2 + 1;
    // this.app.raycaster.setFromCamera(mouseWorld);
  }

  /**
   * @param event
   * @description 键盘事件
   */
  onKeyDown(event) {
    // console.log('keydown', event.keyCode);
    this.app.events.emitKeyEvent(event);
  }

  onKeyUp(event) {
    this.app.events.emitKeyEvent(event);
  }

  onBeforeUnload() {
    this.app.destroy();
    // 取消当前页面的所有网络请求
    const requests = performance.getEntriesByType('resource');
    Object.keys(requests).forEach(el => {
      const request = requests[el];
      const controller = new AbortController();
      const xhr = new XMLHttpRequest();
      xhr.open('GET', request.name);
      xhr.signal = controller.signal;
      xhr.abort();
    });
  }

  dispose() {
    this.off();
  }
}
