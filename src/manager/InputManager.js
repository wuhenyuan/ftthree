import { Vector2, Vector3 } from 'three';
/* eslint-disable jsdoc/require-description */
import { ObjectUtils } from '../utils';
import { _pointerHoverEvent, _pointerMoveEvent } from '../events';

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
    keyup: true,
    resize: true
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

    this.boundResizeHandler = this.onResize.bind(this);
    this.boundPointerDownHandler = this.onPointerDown.bind(this);
    this.boundPointerHoverHandler = this.onPointerHover.bind(this);
    this.boundPointerMoveHandler = this.onPointerMove.bind(this);
    this.boundPointerUpHandler = this.onPointerUp.bind(this);
    this.boundPointerCancelHandler = this.onPointerCancel.bind(this);
    this.boundKeyDownHandler = this.onKeyDown.bind(this);
    this.boundKeyUpHandler = this.onKeyUp.bind(this);
    this.boundBeforeUnloadHandler = this.onBeforeUnload.bind(this);

    this.boundDragStartHandler = this.onDragStart.bind(this);
    this.boundDragOverHandler = this.onDragOver.bind(this);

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

    if (this.constructor.Event.dragstart)
      this.domElement.addEventListener('dragstart', this.boundDragStartHandler);
    if (this.constructor.Event.dragover)
      this.domElement.addEventListener('dragover', this.boundDragStartHandler);

    if (this.constructor.Event.resize) window.addEventListener('resize', this.boundResizeHandler);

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

    if (this.constructor.Event.resize)
      window.removeEventListener('resize', this.boundResizeHandler);

    
    if (this.constructor.Event.dragstart)
      this.domElement.removeEventListener('dragstart', this.boundDragStartHandler);
    if (this.constructor.Event.dragover)
      this.domElement.removeEventListener('dragover', this.boundDragStartHandler);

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
            this.objects.industrialModelLayer,
            this.objects.tileSetLayer,
            this.objects.layer,
            this.objects.intsanceLayer,
            this.objects.helperLayer,
            this.objects.entityLayer,
            this.objects.guassianLayer,
            this.objects.dxfModelLayer,
            this.objects.humanModelLayer
          ],
          ignoreDom
        );
        // console.log('results', results);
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
            this.objects.industrialModelLayer,
            this.objects.layer,
            this.objects.tileSetLayer,
            this.objects.intsanceLayer,
            this.objects.guassianLayer,
            this.objects.dxfModelLayer,
            this.objects.humanModelLayer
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

    if (this.controlActivated) {
      // 延迟一下让工业编辑器能正确获取到状态信息
      setTimeout(() => {
        this.signControlState(false);
      });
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
    console.log('keydown', event.keyCode);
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

  onDragStart() { }

  onDragOver() { }

  dispose() {
    this.off();
    this.domElement = null;
  }
}
