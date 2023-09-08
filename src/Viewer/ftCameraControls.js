/*
 * @Description:
 * @Autor: cy
 * @Date: 2022-04-19 15:22:31
 * @LastEditors: cy
 * @LastEditTime: 2023-08-07 11:46:19
 */

import { MOUSE, Vector3, Matrix4, Quaternion } from 'three';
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
      LEFT: MOUSE.PAN,
      MIDDLE: MOUSE.DOLLY,
      RIGHT: MOUSE.ROTATE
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
    const position = new Vector3(px, py, pz);
    const target = new Vector3(tx, ty, tz);

    const matrix = new Matrix4().lookAt(position, target, new Vector3(0, 1, 0));
    const quaternion = new Quaternion().setFromRotationMatrix(matrix);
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
   * @description 相机定位,参数可通过getCameraState获取
   * @param {object} target - 目标坐标
   * @param {string} opts.x - 目标坐标X坐标
   * @param {string} opts.y - 目标坐标Y坐标
   * @param {string} opts.z - 目标坐标Z坐标
   * @param {object} opts - 参数
   * @param {string} opts.distance - 距离目标点距离
   * @param {string} opts.time - 飞行时间，单位（秒)
   * @param {Function} callback -回调函数，视角切换完成后执行
   */

  flyTo(
    target = { x: 0, y: 0, z: 0 },
    opts = {
      distance: 100,
      time: undefined
    },
    callback
  ) {
    const targetPos = new Vector3(target.x, target.y, target.z); // 目标点位置
    const cameraPos = this.camera.position; // 摄像机位置
    const newPos = FTCameraControls.calcTargetPoint(targetPos, cameraPos, opts.distance);
    this.setLookAt(
      newPos.x,
      newPos.y,
      newPos.z,
      target.x,
      target.y,
      target.z,
      opts.time || 1.2,
      () => {
        this.update();
        if (callback && typeof callback === 'function') {
          callback();
        }
      }
    );
  }

  static calcTargetPoint(targetPos, cameraPos, distence) {
    // 计算连接线的方向向量D
    const D = new Vector3().subVectors(cameraPos, targetPos);

    // 计算单位方向向量N
    const N = D.clone().normalize();

    // 计算距离目标点n个单位的位置向量V
    const V = N.clone().multiplyScalar(distence || 1000000);

    // 计算连接线上距离目标点n个单位的点P
    return new Vector3().addVectors(targetPos, V);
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
