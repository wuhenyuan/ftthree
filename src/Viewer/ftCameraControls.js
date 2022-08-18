/*
 * @Description:
 * @Autor: cy
 * @Date: 2022-04-19 15:22:31
 * @LastEditors: wenrongz 2920356983@qq.com
 * @LastEditTime: 2022-08-18 18:27:09
 */

import * as THREE from 'three';
import TWEEN from '@tweenjs/tween.js';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls';

class FTCameraControls {
  /**
   **
   *
   * @description 相机控制器(viewer内置)
   * @param {THREE.Camera} camera - 三维场景摄像机对象
   * @param {canvas} canvas - 三维场景Canvas对象
   */

  constructor(camera, canvas) {
    /**
     * @description three.js原生相机控制  此控制器任何原生属性 都可由FTCameraControl修改(不可读，读可通过Controls读取)
     * @type {THREE.OrbitControls}
     */
    this.controls = new OrbitControls(camera, canvas);
    this.controls.mouseButtons = {
      LEFT: THREE.MOUSE.PAN,
      MIDDLE: THREE.MOUSE.DOLLY,
      RIGHT: THREE.MOUSE.ROTATE
    };
    /**
     * @description 传入的Camera对象
     * @type {THREE.Camera}
     */
    this.camera = camera;
    return new Proxy(this, {
      set: (target, attr, value) => {
        const self = target;
        if (self.controls[attr]) {
          self.controls[attr] = value;
        } else {
          self[attr] = value;
        }

        return true;
      }
    });
  }

  /**
   * *
   *
   * @description 相机定位,参数可通过getCameraState获取
   * @param {number} px -相机位置点X
   * @param {number} py -相机位置点Y
   * @param {number} pz -相机位置点Z
   * @param {number} tx -相机目标点X
   * @param {number} ty -相机目标点Y
   * @param {number} yz -相机目标点Z
   * @param {number} flytime - 飞行时间，单位（秒)
   * @param {Function} callback -回调函数，视角切换完成后执行
   */

  setLookAt(px, py, pz, tx, ty, tz, flytime = 3, callback) {
    const camerapositon = this.camera.position;
    const cameratarget = this.controls.target;
    const position = new THREE.Vector3(px, py, pz);
    const target = new THREE.Vector3(tx, ty, tz);

    const matrix = new THREE.Matrix4().lookAt(position, target, new THREE.Vector3(0, 1, 0));
    const quaternion = new THREE.Quaternion().setFromRotationMatrix(matrix);
    new TWEEN.Tween({
      x: camerapositon.x,
      y: camerapositon.y,
      z: camerapositon.z,
      tx: cameratarget.x,
      ty: cameratarget.y,
      tz: cameratarget.z,
      num: 0
    })
      .to(
        {
          x: position.x,
          y: position.y,
          z: position.z,
          tx: target.x,
          ty: target.y,
          tz: target.z,
          num: 1
        },
        flytime * 1000
      )
      .onUpdate(obj => {
        this.controls.target.set(obj.tx, obj.ty, obj.tz);
        this.camera.position.set(obj.x, obj.y, obj.z);
        this.camera.quaternion.slerp(quaternion, obj.num);
      })
      .onComplete(() => {
        if (callback && typeof callback === 'function') {
          callback();
        }
      })
      .start();
  }

  /**
   * *
   *
   * @description 获取摄像机位置点和目标点
   * @returns {Array} 返回摄像机位置点和目标点
   */

  getCameraState() {
    const { position } = this.camera;
    const { target } = this.controls;
    return [position, target];
  }

  /**
   * *
   *
   * @description 相机刷新，应在render函数中调用
   */

  update() {
    this.controls.update();
  }
}

export default FTCameraControls;
