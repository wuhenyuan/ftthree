/* eslint-disable no-restricted-syntax */
import * as THREE from 'three';
// 建议使用 examples 路径，避免 linter 报错
import { XRButton } from 'three/examples/jsm/webxr/XRButton';
import { XRControllerModelFactory } from 'three/examples/jsm/webxr/XRControllerModelFactory'; // 加载和显示控制器模型
import { XRHandModelFactory } from 'three/examples/jsm/webxr/XRHandModelFactory';
import WebXrInputController from '../utils/webxr/WebXrInputController'; // 假设 WebXrInputController 在同一目录

/**
 * 通用 WebXR 管理器，支持手部追踪、传送、移动、WebXR Layers、Gaze 模式等功能
 */
class XRManager {
  /**
   * 构造函数
   * @param {THREE.WebGLRenderer} renderer
   * @param {THREE.Scene} scene
   * @param {THREE.Camera} camera
   */
  constructor(app, options) {
    this.app = app;
    this.renderer = app.renderer;
    this.scene = app.scene;
    this.camera = app.camera.object;
    this._externalLoopFunc = null; // 外部传入的 animateFunc
    this._fallbackLoopActive = false; // 用于恢复普通渲染循环

    this.controllers = []; // 存储控制器对象
    this.hands = []; // 存储手部对象

    this.gazeCursor = null; // gaze 模式下的圆环指示器
    this.gazeIntersection = null;

    this.teleportEnabled = false; // 传送功能开关
    this.moveEnabled = false; // 移动功能开关

    // 用户根节点，便于整体移动用户位置
    this.userRoot = new THREE.Group();
    this.userRoot.name = 'webxrLayer';
    this.pitchRoot = new THREE.Group();
    this.pitchRoot.add(this.camera);
    this.userRoot.add(this.pitchRoot);
    this.scene.add(this.userRoot);

    this.raycaster = new THREE.Raycaster();
    this.tempMatrix = new THREE.Matrix4(); // 用于射线检测
    this.INTERSECTION = null; // 传送选中地面
    // 传送选中地面指示器
    this.marker = new THREE.Mesh(
      new THREE.CircleGeometry(0.25, 32).rotateX(-Math.PI / 2),
      new THREE.MeshBasicMaterial({ color: 0xbcbcbc })
    );
    this.marker.visible = false;
    this.userRoot.add(this.marker);

    // 控制器与手部模型工厂
    this.controllerModelFactory = new XRControllerModelFactory();
    this.handModelFactory = new XRHandModelFactory();

    // ========== WebXR ReferenceSpace 传送相关 =============
    this.baseReferenceSpace = null; // 进入VR时的基础referenceSpace
    this.currentReferenceSpace = null; // 当前referenceSpace（可偏移）

    this.WebXrInputController = new WebXrInputController(this.controllers); // 创建 WebXrInputController 实例

    this.vrButton = null; // VR按钮引用
    this._xrEventHandlers = []; // XR事件handler
    this._xrEnabled = false; // XR功能开关状态
    this._rotationSpeed = 1;
    this._moveSpeed = 1;

    this.initXR(); // 只做初始化，不自动启用XR
    // 不自动调用enableXR，需外部手动调用
    // this.enableXR();

    // // 监听左手扳机（按钮0）按下和松开
    // this.onXRButton(0, 0, 'down', () => {
    //     console.log('左手扳机按下');
    // });
    // this.onXRButton(0, 0, 'up', () => {
    //     console.log('左手扳机松开');
    // });
    // // 监听左手握把（按钮1）
    // this.onXRButton(0, 1, 'down', () => {
    //     console.log('左手握把按下');
    // });
    // this.onXRButton(0, 1, 'up', () => {
    //     console.log('左手握把松开');
    // });
    // // 监听左手X/Y按钮（按钮3/4）
    // this.onXRButton(0, 3, 'down', () => {
    //     console.log('左手X按钮按下');
    // });
    // this.onXRButton(0, 3, 'up', () => {
    //     console.log('左手X按钮松开');
    // });
    // this.onXRButton(0, 4, 'down', () => {
    //     console.log('左手Y按钮按下');
    // });
    // this.onXRButton(0, 4, 'up', () => {
    //     console.log('左手Y按钮松开');
    // });
    // // 监听右手扳机（按钮0）
    // this.onXRButton(1, 0, 'down', () => {
    //     console.log('右手扳机按下');
    // });
    // this.onXRButton(1, 0, 'up', () => {
    //     console.log('右手扳机松开');
    // });
    // // 监听右手握把（按钮1）
    // this.onXRButton(1, 1, 'down', () => {
    //     console.log('右手握把按下');
    // });
    // this.onXRButton(1, 1, 'up', () => {
    //     console.log('右手握把松开');
    // });
    // // 监听右手A/B按钮（按钮3/4）
    // this.onXRButton(1, 3, 'down', () => {
    //     console.log('右手A按钮按下');
    // });
    // this.onXRButton(1, 3, 'up', () => {
    //     console.log('右手A按钮松开');
    // });
    // this.onXRButton(1, 4, 'down', () => {
    //     console.log('右手B按钮按下');
    // });
    // this.onXRButton(1, 4, 'up', () => {
    //     console.log('右手B按钮松开');
    // });
    // // 监听右手摇杆按下（按钮2）
    // this.onXRButton(1, 2, 'down', () => {
    //     console.log('右手摇杆按下');
    // });
    // this.onXRButton(1, 2, 'up', () => {
    //     console.log('右手摇杆松开');
    // });
    // ========== 移动/旋转状态 ==========
    this.movementState = {
      moveX: 0,
      moveY: 0,
      rotateX: 0,
      rotateY: 0
    };
    // 右手
    this.onXRAxis(0, 2, val => {
      console.log('右手摇杆X变化', val);
      this.movementState.moveX = Math.abs(val) > 0.1 ? val : 0;
    });
    this.onXRAxis(0, 3, val => {
      console.log('右手摇杆Y变化', val);
      this.movementState.moveY = Math.abs(val) > 0.1 ? val : 0;
    });
    // 左手
    this.onXRAxis(1, 2, val => {
      console.log('左手摇杆X变化', val);
      this.movementState.rotateX = Math.abs(val) > 0.1 ? val : 0;
    });
    this.onXRAxis(1, 3, val => {
      console.log('左手摇杆Y变化', val);
      this.movementState.rotateY = Math.abs(val) > 0.1 ? val : 0;
    });

    this.enabled = options?.enabled || false;
  }

  /**
   * 初始化 WebXR（只做初始化，不自动启用XR）
   */
  initXR() {
    // 不自动启用renderer.xr.enabled
    // 不自动添加按钮
    // 不自动添加事件监听
    // 只初始化控制器和手部
    this.setupControllers();
    this.setupHands();
  }

  /**
   * 启用XR/VR功能
   */
  enableXR() {
    if (this._xrEnabled) return;
    this._xrEnabled = true;
    this.renderer.xr.enabled = true;
    // 创建并显示VR按钮
    if (!this.vrButton) {
      this.vrButton = XRButton.createButton(this.renderer, {
        optionalFeatures: ['hand-tracking', 'local-floor', 'layers', 'bounded-floor']
      });
    }
    if (!document.body.contains(this.vrButton)) {
      document.body.appendChild(this.vrButton);
    }
    this.vrButton.style.display = '';
    // 添加XR相关事件监听
    this._addXREvents();
  }

  /**
   * 禁用XR/VR功能
   */
  disableXR() {
    if (!this._xrEnabled) return;
    this._xrEnabled = false;
    this.renderer.xr.enabled = false;
    // 移除VR按钮
    if (this.vrButton && document.body.contains(this.vrButton)) {
      document.body.removeChild(this.vrButton);
    }
    // 移除XR相关事件监听
    this._removeXREvents();
  }

  /**
   * 添加XR事件监听
   */
  _addXREvents() {
    // 先移除，防止重复
    this._removeXREvents();
    // 事件处理函数
    this._onSessionStart = () => {
      this._fallbackLoopActive = true; // 标记当前为 XR 模式
      this.app.EffectManager.enable = false; // 禁用特效
      this.app.endFrameLoop(); // 停掉主渲染循环
      this._externalLoopFunc = this.app.animate; // 主渲染内容
      this.renderer.setAnimationLoop(time => {
        if (this._externalLoopFunc) {
          this.renderer.render(this.app.scene, this.app.camera.object);
          this._externalLoopFunc(time); // 调用原来的 animateFunc === 切换为animationloop去渲染主场景
        }
        this.update(); // XR 特有逻辑（移动、gaze 处理等）
      });
      // ========== 记录WebXR基础referenceSpace ==========
      this.baseReferenceSpace = this.renderer.xr.getReferenceSpace();
      this.currentReferenceSpace = this.baseReferenceSpace;
    };
    this._onSessionEnd = () => {
      this._fallbackLoopActive = false;
      this.renderer.setAnimationLoop(null); // 停止 XR 循环
      // 强制恢复主渲染循环
      if (this.app && typeof this.app.startFrameLoop === 'function') {
        this.app.startFrameLoop();
      }
    };
    this.renderer.xr.addEventListener('sessionstart', this._onSessionStart);
    this.renderer.xr.addEventListener('sessionend', this._onSessionEnd);
    this._xrEventHandlers = [
      { type: 'sessionstart', handler: this._onSessionStart },
      { type: 'sessionend', handler: this._onSessionEnd }
    ];
  }

  /**
   * 移除XR事件监听
   */
  _removeXREvents() {
    if (!this._xrEventHandlers) return;
    this._xrEventHandlers.forEach(({ type, handler }) => {
      this.renderer.xr.removeEventListener(type, handler);
    });
    this._xrEventHandlers = [];
  }

  /**
   * 初始化控制器，绑定传送事件
   */
  setupControllers() {
    for (let i = 0; i < 2; i++) {
      // 获取控制器
      const controller = this.renderer.xr.getController(i);
      controller.userData.isSelecting = false;

      // 添加射线
      const geometry = new THREE.BufferGeometry();
      geometry.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0, 0, 0, -1], 3));
      geometry.setAttribute('color', new THREE.Float32BufferAttribute([0.5, 0.5, 0.5, 0, 0, 0], 3));
      const material = new THREE.LineBasicMaterial({
        vertexColors: true,
        blending: THREE.AdditiveBlending
      });
      const line = new THREE.Line(geometry, material);
      line.name = 'ray';
      controller.add(line);

      this.userRoot.add(controller);
      this.controllers.push(controller);

      // 添加控制器模型
      const grip = this.renderer.xr.getControllerGrip(i);
      const model = this.controllerModelFactory.createControllerModel(grip);
      grip.add(model);
      this.userRoot.add(grip);

      // 为每个 controller 添加 'connected' 事件监听，将 e.data.gamepad 赋值到 controller.gamepad
      controller.addEventListener('connected', e => {
        if (e.data.gamepad) {
          controller.gamepad = e.data.gamepad;
        }
      });
    }
    this.WebXrInputController.controllers = this.controllers; // 确保 WebXrInputController 始终指向最新的 controllers
  }

  /**
   * 初始化手部追踪
   */
  setupHands() {
    for (let i = 0; i < 2; i++) {
      const hand = this.renderer.xr.getHand(i);
      // 使用 mesh 模式创建手部模型
      const model = this.handModelFactory.createHandModel(hand, 'mesh');
      hand.add(model);
      this.userRoot.add(hand);
      this.hands.push(hand);
    }
  }

  /**
   * 启用/禁用传送功能（与移动互斥）
   * @param {boolean} enable 是否启用
   */
  enableTeleport(enable = false) {
    this.teleportEnabled = enable;
    // 事件处理函数需绑定 this
    if (!this._selectStartHandler) {
      this._selectStartHandler = function () {
        this.userData.isSelecting = true;
      };
    }
    if (!this._selectEndHandler) {
      // 这里不能用箭头函数，否则 this 不是 controller
      const self = this;
      this._selectEndHandler = function () {
        if (self.INTERSECTION && self.baseReferenceSpace) {
          const offset = {
            x: -self.INTERSECTION.x,
            y: 0,
            z: -self.INTERSECTION.z
          };
          const teleportTransform = new window.XRRigidTransform(offset);
          self.currentReferenceSpace =
            self.baseReferenceSpace.getOffsetReferenceSpace(teleportTransform);
          self.renderer.xr.setReferenceSpace(self.currentReferenceSpace);
        }
        this.userData.isSelecting = false;
      };
    }
    for (const controller of this.controllers) {
      // 先解绑，防止重复绑定
      controller.removeEventListener('selectstart', this._selectStartHandler);
      controller.removeEventListener('selectend', this._selectEndHandler);
      if (enable) {
        controller.addEventListener('selectstart', this._selectStartHandler);
        controller.addEventListener('selectend', this._selectEndHandler);
      } else {
        controller.userData.isSelecting = false;
      }
    }
    if (enable) {
      this.moveEnabled = false;
    }
  }

  /**
   * 启用/禁用移动功能（与传送互斥）
   * @param {boolean} enable 是否启用
   */
  enableMove(enable = true) {
    this.moveEnabled = enable;
    if (enable) {
      this.teleportEnabled = false;
    }
  }

  /**
   * 每帧更新，处理移动与 gaze 逻辑
   */
  update() {
    // if (this.moveEnabled) {
    // }
    // 只在开启传送时处理 VR 传送射线检测
    if (this.teleportEnabled) {
      this.INTERSECTION = undefined;
      for (const controller of this.controllers) {
        if (controller.userData.isSelecting) {
          this.tempMatrix.identity().extractRotation(controller.matrixWorld);
          this.raycaster.ray.origin.setFromMatrixPosition(controller.matrixWorld);
          this.raycaster.ray.direction.set(0, 0, -1).applyMatrix4(this.tempMatrix);
          const intersects = this.raycaster.intersectObject(
            this.ground || this.scene.getObjectByName('ground')
          );
          if (intersects && intersects.length > 0) {
            this.INTERSECTION = intersects[0].point;
          }
        }
      }
      if (this.INTERSECTION) {
        this.marker.position.copy(this.INTERSECTION);
        this.marker.visible = true;
      } else {
        this.marker.visible = false;
      }
    } else {
      // 关闭传送时 marker 隐藏
      this.marker.visible = false;
    }

    this.WebXrInputController.poll(); // 轮询所有输入
    // ========== XR 移动/旋转逻辑 ==========
    // 左右旋转（Yaw）
    if (this.movementState.rotateX !== 0) {
      this.userRoot.rotation.y -= this.movementState.rotateX * 0.04;
    }
    // 上下旋转（Pitch）
    if (this.movementState.rotateY !== 0) {
      this.pitchRoot.rotation.x -= this.movementState.rotateY * 0.02;
      // 限制Pitch范围，防止翻转
      this.pitchRoot.rotation.x = Math.max(
        -Math.PI / 2,
        Math.min(Math.PI / 2, this.pitchRoot.rotation.x)
      );
    }
    // 移动
    if (this.movementState.moveX !== 0 || this.movementState.moveY !== 0) {
      // 获取相机的世界前方方向（包含y分量）
      const cameraDir = new THREE.Vector3();
      this.camera.getWorldDirection(cameraDir);
      cameraDir.normalize();

      // 计算右方向
      const rightDir = new THREE.Vector3();
      rightDir.crossVectors(cameraDir, this.camera.up).normalize();

      // 组合摇杆输入
      const moveVec = new THREE.Vector3();
      moveVec.addScaledVector(cameraDir, this.movementState.moveY); // 前后
      moveVec.addScaledVector(rightDir, this.movementState.moveX); // 左右
      if (moveVec.lengthSq() > 0) {
        moveVec.normalize().multiplyScalar(0.05);
        this.userRoot.position.add(moveVec);
      }
    }
  }

  /**
   * 注册传送事件回调
   * @param {Function} callback 回调函数
   */
  onTeleport(callback) {
    this._onTeleport = callback;
  }

  /**
   * 注册移动事件回调
   * @param {Function} callback 回调函数
   */
  onMove(callback) {
    this._onMove = callback;
  }

  /**
   * 注册退出 XR 回调方法（给主程序用）
   * @param {*} callback
   */
  onXRExit(callback) {
    this._onXRExit = callback;
    this.app.startFrameLoop(); // 恢复正常帧循环
  }

  /**
   * 摇杆事件。
   * @param {number} idx 控制器索引
   * @param {number} btnIdx 按钮索引
   * @param {string} type 事件类型
   * @param {Function} cb 回调函数
   */
  onXRButton(idx, btnIdx, type, cb) {
    this.WebXrInputController.onButton(idx, btnIdx, type, cb);
    console.log('onXRButton', idx, btnIdx, type);
  }

  /**
   * 外部注册摇杆事件。
   * @param {number} idx 控制器索引
   * @param {number} axisIdx 轴索引
   * @param {Function} cb 回调函数
   */
  onXRAxis(idx, axisIdx, cb) {
    this.WebXrInputController.onAxis(idx, axisIdx, cb);
    console.log('onXRAxis', idx, axisIdx);
  }

  get enabled() {
    return this._xrEnabled;
  }

  set enabled(value) {
    if (value) {
      this.enableXR();
    } else {
      this.disableXR();
    }
  }

  get rotationSpeed() {
    return this._rotationSpeed;
  }

  set rotationSpeed(value) {
    this._rotationSpeed = value;
  }

  get moveSpeed() {
    return this._moveSpeed;
  }

  set moveSpeed(value) {
    this._moveSpeed = value;
  }

  destroy() {
    this.disableXR();

    // 2. 移除并销毁VR按钮
    if (this.vrButton && document.body.contains(this.vrButton)) {
      document.body.removeChild(this.vrButton);
      this.vrButton = null;
    }

    // 3. 移除所有控制器和手部对象
    if (this.userRoot) {
      // 移除控制器
      if (this.controllers) {
        this.controllers.forEach(controller => {
          // 移除所有事件监听
          controller.removeEventListener('selectstart', this._selectStartHandler);
          controller.removeEventListener('selectend', this._selectEndHandler);
          controller.removeEventListener('connected', () => {});
          // 移除所有子对象
          while (controller.children.length > 0) {
            const child = controller.children[0];
            controller.remove(child);
            if (child.geometry) child.geometry.dispose();
            if (child.material) child.material.dispose();
          }
          controller.removeFromParent();
        });
        this.controllers.length = 0;
      }

      // 移除手部
      if (this.hands) {
        this.hands.forEach(hand => {
          while (hand.children.length > 0) {
            const child = hand.children[0];
            hand.remove(child);
            if (child.geometry) child.geometry.dispose();
            if (child.material) child.material.dispose();
          }
          hand.removeFromParent();
        });
        this.hands.length = 0;
      }

      // 移除marker
      if (this.marker) {
        this.marker?.geometry?.dispose?.();
        this.marker?.material?.dispose?.();
        this.marker.removeFromParent();
        this.marker = null;
      }

      // 移除userRoot
      this.userRoot.removeFromParent();
      this.userRoot = null;
    }

    // 4. 清理引用
    this.pitchRoot = null;
    this.raycaster = null;
    this.tempMatrix = null;
    this.INTERSECTION = null;
    this.baseReferenceSpace = null;
    this.currentReferenceSpace = null;
    this.gazeCursor = null;
    this.gazeIntersection = null;

    // 5. 销毁WebXrInputController
    if (this.WebXrInputController && typeof this.WebXrInputController.destroy === 'function') {
      this.WebXrInputController.destroy();
    }
    this.WebXrInputController = null;

    // 6. 其他引用
    this.controllerModelFactory = null;
    this.handModelFactory = null;
    this._selectStartHandler = null;
    this._selectEndHandler = null;
    this._onTeleport = null;
    this._onMove = null;
    this._onXRExit = null;
    this._xrEventHandlers = null;
    this._externalLoopFunc = null;
  }
}

export default XRManager;
