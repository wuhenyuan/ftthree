/* eslint-disable no-restricted-syntax */
import * as THREE from 'three';
// 建议使用 examples 路径，避免 linter 报错
import { XRButton } from 'three/examples/jsm/webxr/XRButton';
import { XRControllerModelFactory } from 'three/examples/jsm/webxr/XRControllerModelFactory'; // 加载和显示控制器模型
import { XRHandModelFactory } from 'three/examples/jsm/webxr/XRHandModelFactory';

/**
 * 通用 WebXR 管理器，支持手部追踪、传送、移动、WebXR Layers、Gaze 模式等功能
 */
class XrManager {
  /**
   * 构造函数
   * @param {THREE.WebGLRenderer} renderer
   * @param {THREE.Scene} scene
   * @param {THREE.Camera} camera
   */
  constructor(renderer, scene, camera) {
    this.renderer = renderer;
    this.scene = scene;
    this.camera = camera;

    this.controllers = []; // 存储控制器对象
    this.hands = []; // 存储手部对象

    this.gazeCursor = null; // gaze 模式下的圆环指示器
    this.gazeIntersection = null;

    this.teleportEnabled = false; // 传送功能开关
    this.moveEnabled = false; // 移动功能开关

    this.raycaster = new THREE.Raycaster(); // 用于射线检测

    // 用户根节点，便于整体移动用户位置
    this.userRoot = new THREE.Group();
    this.userRoot.add(this.camera);
    this.scene.add(this.userRoot);

    // 控制器与手部模型工厂
    this.controllerModelFactory = new XRControllerModelFactory();
    this.handModelFactory = new XRHandModelFactory();

    this.initXR();
  }

  /**
   * 初始化 WebXR
   */
  initXR() {
    this.renderer.xr.enabled = true;

    // 添加 WebXR 按钮（可根据需要由外部控制）
    document.body.appendChild(
      XRButton.createButton(this.renderer, {
        optionalFeatures: ['hand-tracking', 'local-floor', 'layers', 'bounded-floor']
      })
    );

    this.setupControllers();
    this.setupHands();
    this.setupGaze();
  }

  /**
   * 初始化控制器，绑定传送事件
   */
  setupControllers() {
    for (let i = 0; i < 2; i++) {
      // 获取控制器
      const controller = this.renderer.xr.getController(i);
      this.scene.add(controller);
      this.controllers.push(controller);

      // 添加控制器模型
      const grip = this.renderer.xr.getControllerGrip(i);
      const model = this.controllerModelFactory.createControllerModel(grip);
      grip.add(model);
      this.scene.add(grip);

      // 传送功能：按下 select 键触发
      controller.addEventListener('selectstart', () => {
        if (!this.teleportEnabled) return;
        this._tryControllerTeleport(controller);
      });
    }
  }

  /**
   * 用控制器方向进行传送
   * @param {THREE.Object3D} controller
   */
  _tryControllerTeleport(controller) {
    // 以控制器方向发射射线
    const dir = new THREE.Vector3(0, 0, -1).applyQuaternion(controller.quaternion);
    this.raycaster.set(controller.position, dir);
    // 检测与场景中名为 ground 的物体的交点
    const intersects = this.raycaster.intersectObjects(this.scene.children, true);
    const hit = intersects.find(obj => obj.object.name === 'ground');
    if (hit) {
      const target = hit.point;
      this.userRoot.position.set(target.x, 0, target.z);
      // 回调通知外部
      if (typeof this._onTeleport === 'function') {
        this._onTeleport(target);
      }
    }
  }

  /**
   * 初始化 gaze 模式（头部/眼动指针，适配 Vision Pro 等设备）
   */
  setupGaze() {
    // 监听 session，检测 targetRayMode
    this.renderer.xr.addEventListener('sessionstart', () => {
      const session = this.renderer.xr.getSession();
      if (!session) return;
      // 检查是否有 gaze 输入源
      let hasGaze = false;
      for (const source of session.inputSources) {
        if (source.targetRayMode === 'gaze') {
          hasGaze = true;
          break;
        }
      }
      if (hasGaze && !this.gazeCursor) {
        // 创建 gaze 圆环
        const geometry = new THREE.RingGeometry(0.02, 0.04, 32).translate(0, 0, -1);
        const material = new THREE.MeshBasicMaterial({ opacity: 0.5, transparent: true });
        this.gazeCursor = new THREE.Mesh(geometry, material);
        this.gazeCursor.name = 'gazeCursor';
        this.userRoot.add(this.gazeCursor);
      }
      // 监听 select 事件，gaze 传送
      session.addEventListener('select', event => {
        if (event.inputSource && event.inputSource.targetRayMode === 'gaze') {
          this.tryGazeTeleport();
        }
      });
    });
    this.renderer.xr.addEventListener('sessionend', () => {
      if (this.gazeCursor) {
        this.userRoot.remove(this.gazeCursor);
        this.gazeCursor = null;
      }
    });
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
      this.scene.add(hand);
      this.hands.push(hand);
      // TODO: 可扩展手势识别与事件
    }
  }

  /**
   * 启用/禁用传送功能（与移动互斥）
   * @param {boolean} enable 是否启用
   */
  enableTeleport(enable = true) {
    this.teleportEnabled = enable;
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
   * 启用 WebXR Layers（需设备支持）
   * @param {boolean} enable 是否启用
   */
  enableLayers(enable = true) {
    const session = this.renderer.xr.getSession();
    if (session && session.updateRenderState) {
      try {
        if (enable && session.renderState.layers) {
          console.log('✅ WebXR Layers supported:', session.renderState.layers);
        } else {
          console.warn('🚫 WebXR Layers not available on this device.');
        }
      } catch (e) {
        console.warn('WebXR Layers error:', e);
      }
    }
  }

  /**
   * 每帧更新，处理移动与 gaze 逻辑
   */
  update() {
    // 处理移动
    if (this.moveEnabled) {
      const session = this.renderer.xr.getSession();
      if (session) {
        (session.inputSources || []).forEach(source => {
          if (source.gamepad && source.handedness) {
            const { axes = [] } = source.gamepad;
            const x = axes.length >= 4 ? axes[2] : axes[0] || 0;
            const y = axes.length >= 4 ? axes[3] : axes[1] || 0;
            const dir = new THREE.Vector3(x, 0, y).applyQuaternion(this.userRoot.quaternion);
            this.userRoot.position.add(dir.multiplyScalar(0.05));
            if (typeof this._onMove === 'function') {
              this._onMove(dir);
            }
          }
        });
      }
    }

    // 处理 gaze 模式下的传送指示器
    if (this.teleportEnabled && this.gazeCursor) {
      const session = this.renderer.xr.getSession();
      if (!session) return;
      // 查找 gaze 输入源
      const gazeSource = (session.inputSources || []).find(
        source => source.targetRayMode === 'gaze'
      );
      if (gazeSource && gazeSource.targetRaySpace) {
        // 获取 gaze 的朝向和位置
        const referenceSpace = this.renderer.xr.getReferenceSpace();
        const pose = session.getPose(gazeSource.targetRaySpace, referenceSpace);
        if (pose) {
          // gazeCursor 固定在相机正前方，位置由 RingGeometry.translate 设置为 (0, 0, -1)
          // 计算射线与 ground 交点
          const cameraWorldPos = new THREE.Vector3();
          this.camera.getWorldPosition(cameraWorldPos);
          const cameraWorldQuat = new THREE.Quaternion();
          this.camera.getWorldQuaternion(cameraWorldQuat);
          const dir = new THREE.Vector3(0, 0, -1).applyQuaternion(cameraWorldQuat);
          this.raycaster.set(cameraWorldPos, dir);
          const intersects = this.raycaster.intersectObjects(this.scene.children, true);
          const hit = intersects.find(obj => obj.object.name === 'ground');
          if (hit) {
            this.gazeIntersection = hit.point;
            // 将圆环放置到交点处
            this.gazeCursor.position.copy(this.userRoot.worldToLocal(hit.point.clone()));
            this.gazeCursor.visible = true;
          } else {
            this.gazeCursor.visible = false;
            this.gazeIntersection = null;
          }
        }
      }
    }
  }

  /**
   * gaze 选择时传送（Vision Pro 手捏/点击时会触发 select 事件）
   */
  tryGazeTeleport() {
    if (
      this.teleportEnabled &&
      this.gazeIntersection &&
      this.gazeCursor &&
      this.gazeCursor.visible
    ) {
      const target = this.gazeIntersection;
      this.userRoot.position.set(target.x, 0, target.z);
      if (typeof this._onTeleport === 'function') {
        this._onTeleport(target);
      }
    }
  }

  /**
   * 注册手势事件回调（预留，需自定义实现）
   * @param {Function} callback 回调函数
   */
  onHandGesture(callback) {
    this._onHandGesture = callback;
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
}

export default XrManager;
