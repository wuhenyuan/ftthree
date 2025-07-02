import { Vector3, Euler, Raycaster } from 'three';
import CollisionController from './collisionController';

class FirstPersonCameraControl {
  /**
   * @description 第一人称控制（带碰撞检测）
   * @param {object} opts - 参数
   * @param {Viewer} opts.viewer - 场景类
   * @param {boolean} opts.isOctree - 是否开启八叉树碰撞，默认射线检测(大场景亦可)。八叉树（碰撞较为流畅，超过4万面场景建立八叉树会有卡顿崩溃问题，目前适用于小场景）
   * @param {Array} opts.colliders - 碰撞对象
   * @param {number} opts.moveSpeed - 移动速度
   * @param {number} opts.speedUp - 加速度（同时按shift后的速度倍数）
   * @param {number} opts.lookSpeed - 转向速度
   * @param {number} opts.distance -  前后碰撞的距离
   * @param {number} opts.personHeight - 人的高度
   * @param {boolean} opts.isCollision - 是否碰撞检测
   * @param opts.flyTime
   * @param {boolean} opts.birthPosition - 自定义出生点
   */
  constructor({
    viewer,
    isOctree,
    colliders,
    moveSpeed,
    speedUp,
    lookSpeed,
    distance,
    personHeight,
    birthPosition,
    isCollision = true,
    flyTime = 1000
  }) {
    this.camera = viewer.activeCamera;
    this.domElement = viewer.domElement;
    this.animationManager = viewer.animationManager;
    this.cameraControl = viewer.camera;
    this.scene = viewer.scene;
    this.isEnabled = false;
    // internal params for move forward/right
    const groundList = []; // 如果碰撞检测为false,那就只加入地面
    colliders.forEach(mesh => {
      if (mesh.name.indexOf('dm') !== -1 || mesh.name.indexOf('ground') !== -1) {
        groundList.push(mesh);
      }
    });
    if (colliders.length === 0) colliders.push(...viewer.objectManger.modelLayer.children);
    this.rayCastObjects = isCollision ? colliders : groundList;
    this.rayOriginOffset = new Vector3(0, -1, 0);
    // const position = this.camera.position.clone();
    const position = birthPosition
      ? new Vector3(birthPosition[0], birthPosition[1], birthPosition[2])
      : this.camera.position.clone();

    this.isOctree = isOctree || false;
    if (this.isOctree) {
      // 引入基于八叉树的碰撞检测控制器
      this.controls = new CollisionController(
        this.camera,
        this.domElement,
        {
          start: new Vector3(0, 0.35, 0),
          end: new Vector3(0, personHeight - 0.6 || 1, 0),
          radius: distance || 0.35
        },
        this.rayCastObjects,
        position,
        lookSpeed,
        moveSpeed
      );
      this.controls.update();
    } else {
      // use bvh
      colliders.forEach(el => {
        viewer.raycasterManager.computeBoundsTree(el, viewer.raycaster.mainRaycaster);
      });
    }

    this.camerLocalDirection = new Vector3();
    this.tmpVector = new Vector3();
    this.rayCaster = viewer.raycaster.mainRaycaster;
    this.fallingTime = 0;
    this.distance = distance || 0.3;
    // internal params for mouse move rotation
    setTimeout(() => {
      const rotation = this.camera.rotation.clone();
      this.euler = new Euler(rotation.x, rotation.y, rotation.z, 'XYZ');
      this.euler.reorder('YZX');
    }, flyTime);
    this.prevMouseX = 0;
    this.prevMouseY = 0;
    // public settings
    this.applyGravity = true;
    this.applyCollision = true;
    this.positionEasing = true;
    this.lookflag = 1;
    this.playerHeight = personHeight || 1.4;
    this.g = 9.8;

    this.constrainVertical = false;
    this.verticalMin = 0;
    this.verticalMax = Math.PI;

    this.moveSpeed = moveSpeed || 0.01;
    this.lookSpeed = lookSpeed || 0.008;

    this.speed = this.moveSpeed;
    this.speedUp = speedUp || 1.5;
    // event bindings
    if (!this.isOctree) {
      this.bindmousedown = this.onMouseDown.bind(this);
      this.bindmouseup = this.onMouseUp.bind(this);
      this.bindmousemove = this.onMouseMove.bind(this);
      this.bindonKeyDown = this.onKeyDown.bind(this);
      this.bindonKeyUp = this.onKeyUp.bind(this);
    }
  }

  /**
   * @param  {object} colliders - set objects for collision detection
   */
  set colliders(colliders) {
    this.rayCastObjects = colliders;
  }

  /**
   * @param {boolean} isEnabled - set if this camera control is enabled
   */
  set enabled(isEnabled) {
    if (this.isEnabled !== isEnabled) {
      this.isEnabled = isEnabled;
      // this.euler.setFromQuaternion(this.camera.quaternion);
      if (isEnabled) this.addEvents();
      else this.removeEvents();
      if (this.isOctree) this.controls.enabled = isEnabled;
    }
  }

  /**
   * @description: getter if current camera control is enabled.
   */
  get enabled() {
    return this.isEnabled;
  }

  addEvents() {
    if (!this.isOctree) {
      this.domElement.addEventListener('pointerdown', this.bindmousedown, false);
      this.domElement.addEventListener('pointerup', this.bindmouseup, false);
      document.body.addEventListener('keydown', this.bindonKeyDown, false);
      document.body.addEventListener('keyup', this.bindonKeyUp, false);
    }
    this.animationManager.regist(
      ''.concat('firstPersonControl', 'Update_').concat(123123),
      this.update.bind(this)
    );
    this.cameraControl.controls.enabled = false;
  }

  removeEvents() {
    if (!this.isOctree) {
      this.domElement.removeEventListener('pointerdown', this.bindmousedown, false);
      this.domElement.removeEventListener('pointerup', this.bindmouseup, false);
      document.body.removeEventListener('keydown', this.bindonKeyDown, false);
      document.body.removeEventListener('keyup', this.bindonKeyUp, false);
    }
    this.animationManager.unload(''.concat('firstPersonControl', 'Update_').concat(123123));
    this.cameraControl.controls.enabled = true;
  }

  onMouseDown(event) {
    this.domElement.addEventListener('pointermove', this.bindmousemove, false);
    this.prevMouseX = event.screenX;
    this.prevMouseY = event.screenY;
  }

  onMouseMove(event) {
    const movementX = this.prevMouseX ? event.screenX - this.prevMouseX : 0;
    const movementY = this.prevMouseY ? event.screenY - this.prevMouseY : 0;
    // euler旋转顺序 y z x
    // euler.x~y轴旋转
    // euler.y~z轴旋转
    this.euler.y -= movementX * this.lookSpeed;
    let tempX = this.euler.x;
    tempX -= movementY * this.lookflag * this.lookSpeed;
    this.euler.x = Math.min(0.8, Math.max(-1, tempX));
    this.camera.quaternion.setFromEuler(this.euler);
    const direction = new Vector3(0, 0, -1).applyQuaternion(this.camera.quaternion).normalize();
    const distance = 100;
    this.cameraControl.controls.target = this.camera.position.clone().add(direction.multiplyScalar(distance));
    this.prevMouseX = event.screenX;
    this.prevMouseY = event.screenY;
  }

  onMouseUp() {
    this.domElement.removeEventListener('pointermove', this.bindmousemove);
  }

  onKeyDown(event) {
    /* 判断是否按下shift键 */
    if (event.shiftKey) {
      this.speed = this.moveSpeed * this.speedUp;
    }
    switch (event.keyCode) {
      case 38: // up
        this.rotateY(-1);
        break;
      case 87: // w
        this.camerLocalDirection.z = 1;
        break;
      case 37: // left
        this.rotateX(-1);
        break;
      case 65: // a
        this.camerLocalDirection.x = -1;
        break;
      case 40: // down
        this.rotateY(1);
        break;
      case 83: // s
        this.camerLocalDirection.z = -1;
        break;
      case 39: // right
        this.rotateX(1);
        break;
      case 68: // d
        this.camerLocalDirection.x = 1;
        break;
      case 32:
        // 空格弹起
        break;
      default:
        break;
    }
  }

  onKeyUp(event) {
    this.speed = this.moveSpeed;
    switch (event.keyCode) {
      case 38: // up
      case 87: // w
        this.camerLocalDirection.z = 0;
        break;

      case 37: // left
      case 65: // a
        this.camerLocalDirection.x = 0;
        break;

      case 40: // down
      case 83: // s
        this.camerLocalDirection.z = 0;
        break;

      case 39: // right
      case 68: // d
        this.camerLocalDirection.x = 0;
        break;
      case 32:
        // 空格弹起
        break;
      default:
        break;
    }
  }

  /**
   * @description: rotate camera by left/right
   * @param {number} value
   * @return: null
   */
  rotateX(value) {
    this.euler.y -= value * this.lookSpeed;
    this.camera.quaternion.setFromEuler(this.euler);
  }

  /**
   * @description: rotate camera by up/down
   * @param  {number} value
   * @return: null
   */
  rotateY(value) {
    this.euler.x -= value * this.lookflag * 0.5 * this.lookSpeed;
    this.camera.quaternion.setFromEuler(this.euler);
  }

  /**
   * @description: update current calcuate each frame.
   */
  update() {
    // gravity test
    if (!this.isOctree) {
      this.gravityTest();
      this.collisionTest();
    } else {
      this.controls.update();
    }
  }

  gravityTest() {
    if (this.applyGravity && this.rayCastObjects) {
      let isFalling = true;
      this.fallingTime += 0.01;
      this.tmpVector.set(0, -1, 0);
      const intersect = this.hitTest();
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
        this.camera.position.y -= this.g ** (this.fallingTime, 2);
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
      const intersect = this.hitTest();
      if (intersect && intersect.distance < this.distance) {
        return;
      }
    }

    this.camera.position.addScaledVector(this.tmpVector, this.speed);
  }

  collisionTestZ() {
    this.tmpVector.setFromMatrixColumn(this.camera.matrix, 0);
    this.tmpVector.crossVectors(this.camera.up, this.tmpVector);
    this.tmpVector.multiplyScalar(this.camerLocalDirection.z);
    if (this.applyCollision) {
      const intersect = this.hitTest();
      if (intersect && intersect.distance < this.distance) {
        return;
      }
    }

    this.camera.position.addScaledVector(this.tmpVector, this.speed);
  }

  hitTest() {
    let result = null;
    const origin = this.camera.position.clone().add(this.rayOriginOffset);
    this.rayCaster.ray.origin = origin;
    this.rayCaster.ray.direction = this.tmpVector;
    const intersect = this.rayCaster.intersectObjects(this.rayCastObjects, true);
    if (intersect && intersect.length > 0) {
      // eslint-disable-next-line prefer-destructuring
      result = intersect[0];
    }
    return result;
  }
}

export default FirstPersonCameraControl;
