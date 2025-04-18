import { Clock, Vector3 } from 'three';
import { Octree } from 'three/examples/jsm/math/Octree';
import { Capsule } from 'three/examples/jsm/math/Capsule';

const _v3 = new Vector3();

class CollisionController {
  /**
   * @description 基于八叉树的碰撞检测控制器
   * @param {PerspectiveCamera} camera - 相机
   * @param {HTMLCanvasElement} domElement - 画布
   * @param {iCapsule} capsuleParam - 碰撞体积
   * @param {Object3D} collisionGroup - 需要检测碰撞的组
   * @param {number} moveSpeed - 移动速度
   * @param {number} lookSpeed - 转向速度
   * @param {Vector3} position - 位置
   * @returns {*}
   */
  constructor(camera, domElement, capsuleParam, collisionGroup, position, lookSpeed, moveSpeed) {
    this.eventStates = {
      // 事件状态
      KeyW: false,
      KeyA: false,
      KeyS: false,
      KeyD: false,
      Space: false,
      mouseDown: false
    };
    this.isEnabled = false;
    this.clock = new Clock(); // 时钟
    this.GRAVITY = 10; // 重力
    this.lookSpeed = lookSpeed || 0.5;
    this.moveSpeed = moveSpeed || 0.5;
    this.STEPS_PER_FRAME = 5; // 每秒步数
    this.worldOctree = new Octree(); // 环境八叉树
    this.playerOnFloor = false; // 玩家是不是在地面上
    this.playerCollider = new Capsule(capsuleParam.start, capsuleParam.end, capsuleParam.radius); // 玩家碰撞体积（公开方法，setter和getter在下面）
    this.playerVelocity = new Vector3(); // 玩家速度
    this.playerDirection = new Vector3(); // 玩家方向
    this.camera = camera; // 相机
    this.camera.rotation.order = 'YXZ'; // 相机旋转方式需要调整一下
    this.collisionGroup = collisionGroup;
    this.domElement = domElement;
    this.position = position || new Vector3(0, 0, 0);

    this.bindmousedown = this.onMouseDown.bind(this);
    this.bindmouseup = this.onMouseUp.bind(this);
    this.bindmousemove = this.onMouseMove.bind(this);
    this.bindonKeyDown = this.onKeyDown.bind(this);
    this.bindonKeyUp = this.onKeyUp.bind(this);
    this.initWorld(); // 初始化碰撞检测
    this.addEventListener(); // 初始化事件侦听
  }

  /**
   * @param {boolean} isEnabled - set if this camera control is enabled
   */
  set enabled(isEnabled) {
    if (this.isEnabled !== isEnabled) {
      this.isEnabled = isEnabled;
      if (isEnabled) {
        this.addEventListener();
        this.camera.rotation.order = 'YZX'; // 相机旋转方式需要调整一下
      } else {
        this.camera.rotation.order = 'XYZ'; // 相机旋转方式需要调整一下
        this.removeEventListener();
      }
    }
  }

  /**
   * @description: getter if current camera control is enabled.
   */
  get enabled() {
    return this.isEnabled;
  }

  /**
   * @Description: 初始化碰撞
   * @msg:
   * @returns {*}
   */
  initWorld() {
    if (this.collisionGroup !== null) {
      for (let i = 0; i < this.collisionGroup.length; i++) {
        this.worldOctree.fromGraphNode(this.collisionGroup[i]);
      }
    }
  }

  onKeyUp(event) {
    switch (event.code) {
      case 'KeyW':
        this.eventStates[event.code] = false;
        break;
      case 'KeyA':
        this.eventStates[event.code] = false;
        break;
      case 'KeyS':
        this.eventStates[event.code] = false;
        break;
      case 'KeyD':
        this.eventStates[event.code] = false;
        break;
      case 'Space':
        this.eventStates[event.code] = false;
        break;
      default:
        break;
    }
  }

  onKeyDown(event) {
    switch (event.code) {
      case 'KeyW':
        this.eventStates[event.code] = true;
        break;
      case 'KeyA':
        this.eventStates[event.code] = true;
        break;
      case 'KeyS':
        this.eventStates[event.code] = true;
        break;
      case 'KeyD':
        this.eventStates[event.code] = true;
        break;
      case 'Space':
        this.eventStates[event.code] = true;
        break;
      default:
        break;
    }
  }

  onMouseDown(event) {
    // 鼠标移动
    this.domElement.addEventListener('mousemove', this.bindmousemove, false);
    // this.domElement.requestPointerLock();
    this.eventStates.mouseDown = true;
    this.prevMouseX = event.screenX;
    this.prevMouseY = event.screenY;
  }

  onMouseMove(event) {
    if (this.eventStates.mouseDown) {
      this.camera.rotation.y -= (event.movementX / 500) * this.lookSpeed;
      this.camera.rotation.x -= (event.movementY / 500) * this.lookSpeed;
    }
  }

  onMouseUp() {
    // TODO:鼠标锁定之后需要单独做成一个功能
    // document.exitPointerLock();
    this.eventStates.mouseDown = false;
    this.domElement.removeEventListener('mousemove', this.bindmousemove);
  }

  /**
   * @Description: 初始化按键侦听
   * @msg:
   * @returns {*}
   */
  addEventListener() {
    // 键盘按下
    document.body.addEventListener('keydown', this.bindonKeyDown, false);
    // 键盘抬起
    document.body.addEventListener('keyup', this.bindonKeyUp, false);
    // 鼠标按下
    this.domElement.addEventListener('mousedown', this.bindmousedown, false);
    // 鼠标抬起
    this.domElement.addEventListener('mouseup', this.bindmousedown, false);
  }

  removeEventListener() {
    document.body.removeEventListener('keydown', this.bindonKeyDown, false);
    document.body.removeEventListener('keyup', this.bindonKeyUp, false);
    this.domElement.removeEventListener('mousedown', this.bindmousedown, false);
    this.domElement.removeEventListener('mouseup', this.bindmouseup, false);
  }

  /**
   * @Description: 玩家碰撞
   * @msg:
   * @returns {*}
   */
  playerCollisions() {
    const result = this.worldOctree.capsuleIntersect(this.playerCollider);
    this.playerOnFloor = false;
    if (result) {
      this.playerOnFloor = result.normal.y > 0;
      if (!this.playerOnFloor) {
        this.playerVelocity.addScaledVector(result.normal, -result.normal.dot(this.playerVelocity));
      }
      this.playerCollider.translate(result.normal.multiplyScalar(result.depth));
    }
  }

  /**
   * @param deltaTime
   * @Descripttion: 更新玩家
   * @msg:
   * @returns {*}
   */
  updatePlayer(deltaTime) {
    let damping = Math.exp(-4 * deltaTime) - 1;
    if (!this.playerOnFloor) {
      this.playerVelocity.y -= this.GRAVITY * deltaTime;
      damping *= 0.1;
    }
    this.playerVelocity.addScaledVector(this.playerVelocity, damping);
    const deltaPosition = _v3.copy(this.playerVelocity).multiplyScalar(deltaTime);
    this.playerCollider.translate(deltaPosition);
    this.playerCollisions();
    this.camera.position.copy(this.playerCollider.end);
  }

  /**
   * @Descripttion: 获得前后方向
   * @msg:
   * @returns {*}
   */
  getForwardVector() {
    this.camera.getWorldDirection(this.playerDirection);
    this.playerDirection.y = 0;
    this.playerDirection.normalize();

    return this.playerDirection;
  }

  /**
   * @Descripttion: 获得左右方向
   * @msg:
   * @returns {*}
   */
  getSideVector() {
    this.camera.getWorldDirection(this.playerDirection);
    this.playerDirection.y = 0;
    this.playerDirection.normalize();
    this.playerDirection.cross(this.camera.up);

    return this.playerDirection;
  }

  /**
   * @Description: 控制器
   * @msg:
   * @param {number} deltaTime
   * @returns {*}
   */
  controls(deltaTime) {
    // gives a bit of air control
    const speedDelta = deltaTime * (this.playerOnFloor ? 25 : 8);

    if (this.eventStates.KeyW) {
      this.playerVelocity.add(this.getForwardVector().multiplyScalar(speedDelta * this.moveSpeed));
    }

    if (this.eventStates.KeyS) {
      this.playerVelocity.add(this.getForwardVector().multiplyScalar(-speedDelta * this.moveSpeed));
    }

    if (this.eventStates.KeyA) {
      this.playerVelocity.add(this.getSideVector().multiplyScalar(-speedDelta * this.moveSpeed));
    }

    if (this.eventStates.KeyD) {
      this.playerVelocity.add(this.getSideVector().multiplyScalar(speedDelta * this.moveSpeed));
    }

    if (this.playerOnFloor) {
      if (this.eventStates.Space) {
        this.playerVelocity.y = 7;
      }
    }
  }

  /**
   * @Description: 更新控制器
   * @msg:
   * @returns {*}
   */
  update() {
    const deltaTime = Math.min(0.05, this.clock.getDelta()) / this.STEPS_PER_FRAME;
    for (let i = 0; i < this.STEPS_PER_FRAME; i++) {
      this.controls(deltaTime);
      this.updatePlayer(deltaTime);
    }
  }

  /**
   * @Description getter & setter
   */
  get position() {
    return this.position;
  }

  set position(value) {
    this.playerCollider.translate(value);
    // eslint-disable-next-line no-underscore-dangle
    this._position = value;
  }
}
export default CollisionController;
