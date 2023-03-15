/*
 * @Author: oyzy
 * @Date: 2021-09-15 14:24:19
 * @LastEditTime: 2023-03-14 17:26:10
 * @LastEditors: wenrongz 2920356983@qq.com
 * @Description:
 * @FilePath: \ftthree\src\Handle\clickHandle.js
 */

import { Raycaster, Vector2 } from 'three';

export default class RayHandle {
  /**
   * @description 触发事件
   * @param {object} opts - 参数
   * @param {HTMLElement} opts.canvas - 画布
   * @param {PerspectiveCamera} opts.camera - 相机
   * @param {Scene} opts.scene - 场景
   */
  constructor(opts) {
    Object.assign(this, opts);
    this.mouseMoveObj = []; // 鼠标移入模型元素组
    this.function = {
      noneCallback: () => {}
    }; // 鼠标移出回调方法
  }

  /**
   * @description 鼠标点击
   * @param {Array} intersectList - 点击交互的模型元素数组
   * @param {Function} callback - 回调函数
   */
  initClickEvent(intersectList = [], callback) {
    const { canvas, camera, scene } = this;
    const raycaster = new Raycaster();
    const mouse = new Vector2();
    // 监听全局点击事件,通过ray检测选中哪一个object
    canvas.addEventListener(
      'mousedown',
      event => {
        console.log(event.buttons);
        if (event.buttons === 1) {
          this.clickdownTime = new Date().getTime();
        }
        mouse.x = (event.offsetX / canvas.clientWidth) * 2 - 1;
        mouse.y = -(event.offsetY / canvas.clientHeight) * 2 + 1;
        raycaster.setFromCamera(mouse, camera);
        const intersects = raycaster.intersectObjects(intersectList, true);
        // let isTrigger = false;
        if (intersects[0]) {
          console.log(intersects[0]);
          // intersects.forEach((int) => {
          //   const clickEntity = int.object;
          //   if (clickEntity && typeof clickEntity.click === 'function' && !isTrigger) {
          //     clickEntity.click(int);
          //     isTrigger = true;
          //   }
          // });
        }
      },
      false
    );
    canvas.addEventListener(
      'mouseup',
      event => {
        const curdate = new Date().getTime();

        if (event.buttons === 0 && this.clickdownTime && curdate - this.clickdownTime < 120) {
          this.clickdownTime = null;
          mouse.x = (event.offsetX / canvas.clientWidth) * 2 - 1;
          mouse.y = -(event.offsetY / canvas.clientHeight) * 2 + 1;
          raycaster.setFromCamera(mouse, camera);
          const intersects = raycaster.intersectObjects(scene.children, true);
          if (callback) callback();
          if (intersects[0]) {
            console.log(intersects[0]);
            intersects.forEach((int, index) => {
              const clickEntity = int.object;
              if (clickEntity && typeof clickEntity.customclick === 'function' && index < 4) {
                clickEntity.customclick(int);
              }
            });
          }
        }
        if (event.buttons === 0 && this.clickdownTime && curdate - this.clickdownTime > 250) {
          this.clickdownTime = null;
          const stdVector = new Vector2(0, 0);

          raycaster.setFromCamera(stdVector, camera);
          const intersects = raycaster.intersectObjects(this.viewer.curmodellist, true);
          if (intersects[0] && intersects[0].distance > this.viewer.cameraControl.camera.near) {
            this.viewer.cameraControl.controls.target.set(
              intersects[0].point.x,
              intersects[0].point.y,
              intersects[0].point.z
            );
          }
        }
      },
      false
    );
  }

  /**
   * @description 鼠标移入移出
   */
  initMouseMoveEvent() {
    const { canvas, camera } = this;
    const raycaster = new Raycaster();
    const mouse = new Vector2();
    // 监听全局点击事件,通过ray检测选中哪一个object
    canvas.onmousemove = event => {
      if (this.mouseMoveObj.length > 1) {
        mouse.x = (event.offsetX / canvas.clientWidth) * 2 - 1;
        mouse.y = -(event.offsetY / canvas.clientHeight) * 2 + 1;
        raycaster.setFromCamera(mouse, camera);
        const intersects = raycaster.intersectObjects(this.mouseMoveObj, true);

        intersects.forEach(int => {
          const clickEntity = int.object;
          if (clickEntity && typeof clickEntity.mousemove === 'function') {
            clickEntity.mousemove(int);
          }
        });
        if (intersects.length === 0) {
          this.function.noneCallback();
        }
      }
    };
  }

  /**
   * @description 设置mouseout回调函数
   * @param {Function} callback - 回调函数
   */
  setMouseOut(callback) {
    this.function.noneCallback = callback;
  }

  /**
   * @description 添加模型鼠标交互移入数组
   * @param {Array} meshs - 鼠标移入交互模型元素数组
   */
  addMoveObj(meshs) {
    this.mouseMoveObj = [...this.mouseMoveObj, ...meshs];
  }

  /**
   * @description 移除模型交互移入数组
   * @param {Array} meshs -鼠标移入交互模型元素数组
   */
  removeMoveObj(meshs) {
    this.mouseMoveObj = this.mouseMoveObj.filter(moveobj => {
      let isremove = true;
      meshs.forEach(mesh => {
        if (moveobj.uuid === mesh.uuid) {
          isremove = false;
        }
      });
      return isremove;
    });
  }
}
