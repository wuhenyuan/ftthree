/* eslint-disable no-underscore-dangle */
/*
 * @Author: hongxu.lin
 * @Date: 2020-07-06 15:11:50
 * @LastEditTime: 2023-01-31 11:37:29
 */

import { Vector3, Raycaster, Euler } from 'three';

class FirstPersonCameraControl {
  /**
   * @description 第一人称相机控制
   * @param {object} opts - 参数
   * @param {Viewer} opts.viewer - 场景类
   * @param {Array} opts.grounds - 重力检测模型数组
   * @param {Array} opts.colliders - 碰撞检测模型数组
   * @param {number} opts.playerHeight - 落地高度
   * @param {number} opts.moveSpeed - 移动速度
   */
  constructor({ viewer, grounds, colliders, playerHeight, moveSpeed }) {
    this.camera = viewer.camera;
    this.domElement = viewer.renderer.domElement;
    this.animationManager = viewer.animationManager;
    this.cameraControl = viewer.cameraControl;
    this.isEnabled = false;
    // internal params for move forward/right
    this.rayCastObjects = grounds;
    this.graOriginOffset = new Vector3(0, -1, 0);
    this.rayOriginOffset = new Vector3(0, 1, 0);
    this.camerLocalDirection = new Vector3();
    this.tmpVector = new Vector3();
    this._rayCaster = new Raycaster();
    this.fallingTime = 0;
    // internal params for mouse move rotation
    this._euler = new Euler(0, 0, 0, 'YZX');
    this._prevMouseX = 0;
    this._prevMouseY = 0;
    // public settings
    this.applyGravity = true;
    this.applyCollision = true;
    this.positionEasing = false;
    this.lookflag = 1;
    this.lookSpeed = 0.008;
    this.moveSpeed = moveSpeed || 0.1;
    this.playerHeight = playerHeight || 1.6;
    this.g = 0.2;
    this._colliders = colliders;
    // event bindings
    this.bindmousedown = this.onMouseDown.bind(this);
    this.bindmouseup = this.onMouseUp.bind(this);
    this.bindmousemove = this.onMouseMove.bind(this);
    this.bindonKeyDown = this.onKeyDown.bind(this);
    this.bindonKeyUp = this.onKeyUp.bind(this);
    this.animationManager.regist(
      ''.concat('firstPersonControl', 'Update_').concat(123123),
      this.update.bind(this)
    );
  }

  /**
   * @param  {object} colliders - set objects for collision detection
   */
  set colliders(colliders) {
    this._colliders = colliders;
  }

  /**
   * @param {boolean} isEnabled - set if this camera control is enabled
   */
  set enabled(isEnabled) {
    if (this.isEnabled !== isEnabled) {
      this.isEnabled = isEnabled;
      this._euler.setFromQuaternion(this.camera.quaternion);
      if (isEnabled) this.addEvents();
      else this.removeEvents();
    }
  }

  /**
   * @description: getter if current camera control is enabled.
   */
  get enabled() {
    return this.isEnabled;
  }

  addEvents() {
    this.domElement.addEventListener('mousedown', this.bindmousedown, false);
    this.domElement.addEventListener('mouseup', this.bindmouseup, false);
    document.body.addEventListener('keydown', this.bindonKeyDown, false);
    document.body.addEventListener('keyup', this.bindonKeyUp, false);
    // this.cameraControl.enabled = false;
  }

  removeEvents() {
    this.domElement.removeEventListener('mousedown', this.bindmousedown);
    this.domElement.removeEventListener('mouseup', this.bindmouseup);
    document.body.removeEventListener('keydown', this.bindonKeyDown);
    document.body.removeEventListener('keyup', this.bindonKeyUp);
    this.animationManager.unload(''.concat('firstPersonControl', 'Update_').concat(123123));
    // this.cameraControl.enabled = true;
  }

  onMouseDown(event) {
    this.domElement.addEventListener('mousemove', this.bindmousemove, false);
    this._prevMouseX = event.screenX;
    this._prevMouseY = event.screenY;
  }

  onMouseMove(event) {
    const movementX = this._prevMouseX ? event.screenX - this._prevMouseX : 0;
    const movementY = this._prevMouseY ? event.screenY - this._prevMouseY : 0;
    // euler旋转顺序 y z x
    // euler.x~y轴旋转
    // euler.y~z轴旋转
    this._euler.y -= movementX * this.lookSpeed;
    this._euler.x -= movementY * this.lookflag * this.lookSpeed;
    this.camera.quaternion.setFromEuler(this._euler);
    this._prevMouseX = event.screenX;
    this._prevMouseY = event.screenY;
  }

  onMouseUp() {
    this.domElement.removeEventListener('mousemove', this.bindmousemove);
  }

  onKeyDown(event) {
    // eslint-disable-next-line default-case
    switch (event.keyCode) {
      case 38: // up
        this.rotateY(-1);
        console.log('没进来？up');
        break;
      case 87: // w
        this.camerLocalDirection.z = 1;
        console.log('没进来？w');
        break;

      case 37: // left
        this.rotateX(-1);
        console.log('没进来？left');
        break;
      case 65: // a
        this.camerLocalDirection.x = -1;
        console.log('没进来？a');
        break;

      case 40: // down
        this.rotateY(1);
        console.log('没进来？down');
        break;
      case 83: // s
        this.camerLocalDirection.z = -1;
        console.log('没进来？s');
        break;

      case 39: // right
        this.rotateX(1);
        console.log('没进来？right');
        break;
      case 68: // d
        this.camerLocalDirection.x = 1;
        console.log('没进来？d');
        break;
    }
  }

  onKeyUp(event) {
    // eslint-disable-next-line default-case
    switch (event.keyCode) {
      case 38: // up
      case 87: // w
        // eslint-disable-next-line no-underscore-dangle
        this.camerLocalDirection.z = 0;
        break;

      case 37: // left
      case 65: // a
        // eslint-disable-next-line no-underscore-dangle
        this.camerLocalDirection.x = 0;
        break;

      case 40: // down
      case 83: // s
        // eslint-disable-next-line no-underscore-dangle
        this.camerLocalDirection.z = 0;
        break;

      case 39: // right
      case 68: // d
        // eslint-disable-next-line no-underscore-dangle
        this.camerLocalDirection.x = 0;
        break;
    }
  }

  /**
   * @description: rotate camera by left/right
   * @param {number} value
   * @return: null
   */
  rotateX(value) {
    this._euler.y -= value * this.lookSpeed;
    this.camera.quaternion.setFromEuler(this._euler);
  }

  /**
   * @description: rotate camera by up/down
   * @param  {number} value
   * @return: null
   */
  rotateY(value) {
    this._euler.x -= value * this.lookflag * 0.5 * this.lookSpeed;
    this.camera.quaternion.setFromEuler(this._euler);
  }

  /**
   * @description: update current calcuate each frame.
   */
  update() {
    // gravity test
    this.gravityTest();
    // collision test
    this.collisionTest();
  }

  gravityTest() {
    if (this.applyGravity && this.rayCastObjects) {
      let isFalling = true;
      this.fallingTime += 0.01;
      this.tmpVector.set(0, -1, 0);
      const intersect = this.hitTest(this.rayCastObjects, this.graOriginOffset);
      if (intersect) {
        const newPosition = intersect.point.add(new Vector3(0, this.playerHeight, 0));
        if (this.positionEasing) {
          if (
            newPosition.y >= this.camera.position.y ||
            newPosition.y - this.camera.position.y < 0.2
          ) {
            // 上下楼梯时逐步上升 以免明显顿挫感
            this.camera.position.y += (newPosition.y - this.camera.position.y) * 0.08;
            this.fallingTime = 0;
            isFalling = false;
            return;
          }
        } else if (intersect.distance < this.playerHeight) {
          this.camera.position.y = newPosition.y;
          this.fallingTime = 0;
          isFalling = false;
        }
      }

      if (isFalling) {
        // eslint-disable-next-line no-restricted-properties
        this.camera.position.y -= this.g * Math.pow(this.fallingTime, 2);
      }
    }
  }

  collisionTest() {
    if (this.camerLocalDirection.x !== 0) this.collisionTestX();
    if (this.camerLocalDirection.z !== 0) this.collisionTestZ();
  }

  collisionTestX() {
    this.tmpVector.setFromMatrixColumn(this.camera.matrix, 0);
    this.tmpVector.multiplyScalar(this.camerLocalDirection.x);
    if (this.applyCollision) {
      // eslint-disable-next-line no-underscore-dangle
      const intersect = this.hitTest(this._colliders, this.rayOriginOffset);
      if (intersect && intersect.distance < 0.3) {
        return;
      }
    }

    this.camera.position.addScaledVector(this.tmpVector, this.moveSpeed);
  }

  collisionTestZ() {
    this.tmpVector.setFromMatrixColumn(this.camera.matrix, 0);
    this.tmpVector.crossVectors(this.camera.up, this.tmpVector);
    this.tmpVector.multiplyScalar(this.camerLocalDirection.z);
    if (this.applyCollision) {
      // eslint-disable-next-line no-underscore-dangle
      const intersect = this.hitTest(this._colliders, this.rayOriginOffset);
      if (intersect && intersect.distance < 0.3) {
        return;
      }
    }

    this.camera.position.addScaledVector(this.tmpVector, this.moveSpeed);
  }

  hitTest(rayCastObjects, rayOriginOffset) {
    let result = null;
    const origin = this.camera.position.clone().add(rayOriginOffset);
    this._rayCaster.ray.origin = origin;
    this._rayCaster.ray.direction = this.tmpVector;
    const intersect = this._rayCaster.intersectObjects(rayCastObjects, true);
    if (intersect && intersect.length > 0) {
      // eslint-disable-next-line prefer-destructuring
      result = intersect[0];
    }
    return result;
  }
}

export default FirstPersonCameraControl;
