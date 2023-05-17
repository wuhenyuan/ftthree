import { Raycaster, Vector2 } from 'three';

class MouseDownEvent {
  /**
   * @description 鼠标单击双击的事件监听，包括场景中的模型元素等，并判断鼠标左右键，返回模型坐标等。
   * @param {viewer} viewer -  -场景类
   * @param {Function} onDown - 回调函数，鼠标单机场景中的模型元素，参数为当前移入的模型子网格名字和鼠标左右键字符串'left'、'right'。
   * @param {Function} onDouble - 回调函数， 鼠标双击场景中的模型元素，参数为当前移入的模型子网格名字和鼠标左右键字符串'left'、'right'。
   * @param {Array} eventChilds - 需要测量的模型子元素
   */
  constructor(viewer, onDown, onDouble, eventChilds) {
    this.clickTimeId = 0;
    this.clickTimeEqu = 0;
    this.viewer = viewer;
    this.onDown = onDown;
    this.onDouble = onDouble;
    this.raycaster = new Raycaster();
    this.mouse = new Vector2();
    this.eventChilds = eventChilds;
    viewer.canvas.addEventListener('pointerup', this.onMouseUp.bind(this), false);
  }

  /**
   * @param event
   */
  onMouseUp(event) {
    event.preventDefault();
    this.mouse.x =
      (event.clientX / this.viewer.renderer.domElement.width) * window.devicePixelRatio * 2 - 1;
    this.mouse.y =
      -((event.clientY / this.viewer.renderer.domElement.height) * window.devicePixelRatio) * 2 + 1;
    this.raycaster.setFromCamera(this.mouse, this.viewer.camera);

    const intersects = this.raycaster.intersectObjects(this.eventChilds, true);
    if (intersects.length > 0) {
      this.clickTimeId++;
      for (let i = 0; i < this.eventChilds.length; i++) {
        if (intersects[0].object === this.eventChilds[i] && intersects[0].object.visible === true) {
          if (this.clickTimeId >= 2) {
            this.clickTimeId = 0;
            if (event.button === 0) {
              this.onDouble(intersects[0].object, 'left', [
                intersects[0].point.x,
                intersects[0].point.y,
                intersects[0].point.z
              ]);
            } else if (event.button === 2) {
              this.onDouble(intersects[0].object, 'right', [
                intersects[0].point.x,
                intersects[0].point.y,
                intersects[0].point.z
              ]);
            }
          }

          // eslint-disable-next-line no-loop-func
          setTimeout(() => {
            if (this.clickTimeId === 1) {
              this.clickTimeId = 0;
              if (event.button === 0) {
                this.onDown(intersects[0].object, 'left', [
                  intersects[0].point.x,
                  intersects[0].point.y,
                  intersects[0].point.z
                ]);
              } else if (event.button === 2) {
                this.onDown(intersects[0].object, 'right', [
                  intersects[0].point.x,
                  intersects[0].point.y,
                  intersects[0].point.z
                ]);
              }
            }
          }, 300);
        }
      }
    }
  }
}

export default MouseDownEvent;
