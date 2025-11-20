import { Vector3, MathUtils } from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls';
import BaseController from './BaseController';
import { MathTool, BaseUtils, ObjectUtils } from '../utils';
import Box3Mixin from '../object/box/Box3Mixin';
import createTween from '../animation/TweenTool';
import { MOUSE } from '../enum';

const _dir = new Vector3();
/**
 * @description 基础相机控制器
 */
class CameraController extends BaseController {
  /**
   * @description 相机控制器
   * @param {object} app - app主体类
   */
  constructor(app) {
    super(app);

    this.isCameraController = true;
    this.isAnimationPermit = true;

    this.orbit = new OrbitControls(this.object, this.app.domElement);

    this.enableRange = false; // 是否约束范围

    this.bindChangeEvent(this.orbitChange.bind(this));
    this.orbit.mouseButtons = {
      LEFT: MOUSE.PAN,
      MIDDLE: MOUSE.DOLLY,
      RIGHT: MOUSE.ROTATE
    };
    this.orbit.screenSpacePanning = false;
    this.enableThetaAngle = false;
    this.thetaAngleLimitRange = [-Infinity, Infinity];

    this.box3 = new Box3Mixin();

    this.rangeCenter = 0;
    this.rangeMin = -100;
    this.rangeMax = 100;

    this._enabled = true;

    this.roamingCameraState = {
      // 漫游镜头数据
      direction: 1, // 相机漫游循环方向
      playing: false, // 是否处于相机漫游中
      loopMode: 'none', // 循环模式
      version: 0, // 版本号
      step: 0 // 处于哪段漫游中
    };

    this.orbit.addEventListener(`end`, () => {
      const offset = _dir.copy(this.orbit.target).sub(this.object.position);
      const delta = 2;
      if (offset.length() > 0 && offset.length() <= delta) {
        // this.cameraControl.controls.target.copy((offset.normalize().multiplyScalar(2)).add(this.cameraControl.controls.target.clone()));
        this.orbit.target.copy(
          this.object.position.clone().addScaledVector(offset.normalize(), delta)
        );
        // this.object.lookAt(this.orbit.target);
      }
    });

    // this.bindChangeEvent(() => {
    //   const offset = _dir.copy(this.orbit.target).sub(this.object.position);
    //   const delta = 2;
    //   if (offset.length() > 0 && offset.length() <= delta) {
    //     // this.cameraControl.controls.target.copy((offset.normalize().multiplyScalar(2)).add(this.cameraControl.controls.target.clone()));
    //     this.orbit.target.copy(
    //       this.object.position.clone().addScaledVector(offset.normalize(), delta)
    //     );
    //     this.object.lookAt(this.orbit.target);
    //   }
    // });
  }

  /**
   * @description 设置/获取相机控制器开关
   * @param {boolean} value - 控制器开关
   */
  set enabled(value) {
    this._enabled = !!value;
    this.orbit.enabled = this._enabled;
  }

  /**
   * 获取相机控制器开关
   */
  get enabled() {
    return this._enabled;
  }

  /**
   * @description 更新控制器
   * @param {boolean} force - 是否强制更新
   */
  update(force, delta) {
    if ((this.enabled && (this.autoRotate || this.enableDamping)) || force) {
      this.orbit.update(delta);
    }
  }

  set viewMode(value) {
    this._viewMode = value;
  }

  get viewMode() {
    return this._viewMode;
  }

  /**
   * @description 获取轨道控制器
   */
  get controls() {
    return this.orbit;
  }

  /**
   * @description 获取当前活动相机
   */
  get camera() {
    return this.app.renderCamera;
  }

  get object() {
    return this.app.activeCamera;
  }

  /**
   * @description 设置/获取相机近裁面
   * @param {number} value - 相机近裁面距离
   */
  set near(value) {
    this.camera.near = value;
  }

  /**
   * 获取相机近裁面
   */
  get near() {
    return this.camera.near;
  }

  /**
   * @description 设置/获取相机远裁面
   * @param {number} value - 相机远裁面距离
   */
  set far(value) {
    this.camera.far = value;
  }

  /**
   * 获取相机远裁面
   */
  get far() {
    return this.camera.far;
  }

  /**
   * @description 设置/获取相机视角
   * @param {number} value - 视角大小（单位角度）
   */
  set fov(value) {
    this.camera.fov = value;
  }

  /**
   * 获取相机视角
   */
  get fov() {
    return this.camera.fov;
  }

  /**
   * @description 设置/获取 摄像机镜头到观察点的距离
   * @param {number} value - 距离数值
   */
  set distance(value) {
    const delta = this.orbit.object.position.clone().sub(this.orbit.target);
    const dir = delta.clone().normalize();
    const position = this.orbit.target.clone().addScaledVector(dir, value);
    this.object.position.copy(position);
    this.update(true);
  }

  get distance() {
    return this.object.position.distanceTo(this.orbit.target);
  }

  /**
   * @description 设置/获取 摄像机距离范围[最小值, 最大值]
   * @param {Array<number>} value - 距离范围
   */
  set distanceLimited(value) {
    if (Array.isArray(value)) {
      const [min, max] = value;
      const _min = Math.min(min, max);
      const _max = Math.max(min, max);
      const lastMin = this.orbit.minDistance;
      const lastMax = this.orbit.maxDistance;
      this.orbit.minDistance = _min;
      this.orbit.maxDistance = _max;
      if (
        ObjectUtils.utilsFloatEqual(_min, lastMin, 10) &&
        ObjectUtils.utilsFloatEqual(_max, lastMax, 10)
      )
        return;
      this.updateDistance();
    }
  }

  get distanceLimited() {
    return [this.orbit.minDistance, this.orbit.maxDistance];
  }

  updateDistance() {
    const delta = this.orbit.object.position.clone().sub(this.orbit.target);
    const [min, max] = this.distanceLimited;
    const distance = MathUtils.clamp(delta.length(), min, max);

    const dir = delta.normalize();
    const position = this.orbit.target.clone().add(dir.multiplyScalar(distance));

    this.flyTo({
      position: position.toArray(),
      target: this.orbit.target.toArray(),
      time: 1
    });
  }

  /**
   * @description 设置/获取相机基于视点旋转状态
   * @param {boolean} value -是否自动旋转
   */
  set autoRotate(value) {
    this.orbit.autoRotate = !!value;
  }

  /**
   * 获取相机基于视点旋转状态
   */
  get autoRotate() {
    return this.orbit.autoRotate;
  }

  /**
   * @description 设置/获取自动旋转速度
   */
  set autoRotateSpeed(value) {
    this.orbit.autoRotateSpeed = value;
  }

  /**
   * 获取自动旋转速度
   */
  get autoRotateSpeed() {
    return this.orbit.autoRotateSpeed;
  }

  /**
   * @description 设置/获取相机阻尼开关状态
   * @param {boolean} value - 阻尼开关
   */
  set enableDamping(value) {
    this.orbit.enableDamping = !!value;
  }

  /**
   * 获取相机阻尼开关状态
   */
  get enableDamping() {
    return this.orbit.enableDamping;
  }

  /**
   * @description 设置/获取阻尼系数，只有enableDamping阻尼开关处于开启状态才有效果
   * @param {number} value- - 阻尼系数
   */
  set dampingFactor(value) {
    this.orbit.dampingFactor = value;
  }

  /**
   * 获取阻尼系数
   */
  get dampingFactor() {
    return this.orbit.dampingFactor;
  }

  /**
   * @description 设置/获取垂直角度（极角）范围，范围大小[-90, 90]
   * @param {Array<number>} value- - 垂直角度范围
   */
  set phiAngleLimitRange(value) {
    if (Array.isArray(value)) {
      const [min, max] = value;
      const n = 90 - min;
      const m = 90 - max;
      this.orbit.minPolarAngle = MathTool.angleToRadian(Math.min(n, m));
      this.orbit.maxPolarAngle = MathTool.angleToRadian(Math.max(n, m));
    }
  }

  /**
   *  获取垂直角度（极角）范围，范围大小[-90, 90]
   */
  get phiAngleLimitRange() {
    return [
      MathTool.radianToAngle(this.orbit.minPolarAngle),
      MathTool.radianToAngle(this.orbit.maxPolarAngle)
    ];
  }

  /**
   * @description 设置/获取水平旋转角限制开关状态
   * @param {boolean} 是否开启水平旋转角限制
   */
  set enableThetaAngle(value) {
    this._enableThetaAngle = !!value;
    if (!this._enableThetaAngle) {
      this.orbit.minAzimuthAngle = -Infinity;
    } else {
      this.orbit.minAzimuthAngle = this._minAzimuthAngle;
      this.orbit.maxAzimuthAngle = this._maxAzimuthAngle;
    }
  }

  /**
   * 获取水平旋转角限制开关状态
   */
  get enableThetaAngle() {
    return this._enableThetaAngle;
  }

  /**
   * @description 设置/获取水平角度（方位角）范围，范围大小[-180, 180]
   * @param {Array<number>} value - 水平角（单位角度）
   */
  set thetaAngleLimitRange(value) {
    const [min, max] = value;
    const minAzimuthAngle = MathTool.angleToRadian(MathUtils.clamp(Math.min(min, max), -180, 180));
    const maxAzimuthAngle = MathTool.angleToRadian(MathUtils.clamp(Math.max(min, max), -180, 180));
    this._minAzimuthAngle = minAzimuthAngle;
    this._maxAzimuthAngle = maxAzimuthAngle;
    if (this.enableThetaAngle) {
      this.orbit.minAzimuthAngle = minAzimuthAngle;
      this.orbit.maxAzimuthAngle = maxAzimuthAngle;
    }
  }

  get thetaAngleLimitRange() {
    return [
      MathTool.radianToAngle(this._minAzimuthAngle),
      MathTool.radianToAngle(this._maxAzimuthAngle)
    ];
  }

  /**
   * @description 设置/获取相机范围约束开关
   * @param {boolean} value - 是否约束范围
   */
  set enableRange(value) {
    this._enableRange = value;
  }

  /**
   * 获取相机范围约束开关状态
   */
  get enableRange() {
    return this._enableRange;
  }

  bindChangeEvent(callback) {
    this.orbit.addEventListener('change', callback);
  }

  orbitChange(event) {
    if (this._hasChanged()) {
      this.app.input.signControlState(true);
      this.rangeRestraint(event);
    }
  }

  _hasChanged() {
    const sphericalDelta = this.orbit.getSphericalDelta();
    const panOffset = this.orbit.getPanOffset();
    return (
      Math.abs(sphericalDelta.theta) > 0.08 ||
      Math.abs(sphericalDelta.phi) > 0.08 ||
      !this.enableDamping ||
      panOffset.length() > 1
    );
  }

  rangeRestraint(event) {
    if (!this.enableRange) return;

    this.generateRangeBox3();

    // 相机移动范围限制
    const originDir = event.target.object.position.clone().sub(event.target.target).normalize();
    if (!this.box3.containsPoint(event.target.target)) {
      const target = this.box3.clampPoint(event.target.target, new Vector3());
      const d = originDir.dot(event.target.object.position.clone().sub(event.target.target));
      const pos = target.clone().add(originDir.multiplyScalar(d));

      event.target.object.position.copy(pos);
      event.target.target.copy(target);
    }
  }

  generateRangeBox3() {
    this.box3.set(new Vector3().fromArray(this.rangeMin), new Vector3().fromArray(this.rangeMax));
    this.box3.min.x += this.rangeCenter[0];
    this.box3.min.y += this.rangeCenter[1];
    this.box3.min.z += this.rangeCenter[2];
    this.box3.max.x += this.rangeCenter[0];
    this.box3.max.y += this.rangeCenter[1];
    this.box3.max.z += this.rangeCenter[2];
  }

  /**
   * @description 设置/获取相机范围约束基准点
   */
  set rangeCenter(value) {
    this._rangeCenter = this.generateRangeValue(value, 0);
    this.updateRange();
  }

  /**
   * 获取相机范围约束基准点
   */
  get rangeCenter() {
    return this._rangeCenter;
  }

  /**
   * @description 设置/获取相机范围约束的包围盒最小点
   * @param {Array|number} value - 包围盒最小点，默认值负无穷
   */
  set rangeMin(value) {
    this._rangeMin = this.generateRangeValue(value, -Infinity);
    this.updateRange();
  }

  /**
   * 获取相机范围约束的包围盒最小点
   */
  get rangeMin() {
    return this._rangeMin;
  }

  /**
   * @description 设置/获取相机范围约束的包围盒最大点
   * @param {Array|number} value - 包围盒最大点，默认值正无穷
   */
  set rangeMax(value) {
    this._rangeMax = this.generateRangeValue(value, Infinity);
    this.updateRange();
  }

  /**
   * 获取相机范围约束的包围盒最大点
   */
  get rangeMax() {
    return this._rangeMax;
  }

  generateRangeValue(value, defaultValue) {
    let r;
    if (Array.isArray(value)) {
      r = value;
    } else if (BaseUtils.parseNumber(value)) {
      r = [value, value, value];
    } else {
      r = [defaultValue, defaultValue, defaultValue];
    }
    return r;
  }

  updateRange() {
    if (!this.rangeCenter || !this.rangeMin || !this.rangeMax || !this.enableRange) return;
    this.generateRangeBox3();
    const delta = this.orbit.object.position.clone().sub(this.orbit.target);
    const distance = MathUtils.clamp(delta.length(), this.minDistance, this.maxDistance);

    const dir = delta.clone().normalize();
    const target = new Vector3().fromArray(this.rangeCenter);
    const position = target.clone().add(dir.multiplyScalar(distance));

    if (!this.box3.containsPoint(this.orbit.target)) {
      this.flyTo({
        position: position.toArray(),
        target: target.toArray(),
        time: 1
      });
    }
  }

  /**
   * @description 相机飞行到某位置或物体
   * @param {object} params - 参数列表
   * @param {Array} params.position - 相机位置
   * @param {Array} params.target - 观察的目标点位置
   * @param {number} params.time - 运动时间(秒)
   * @param {number} params.delayTime - 延迟启动时间
   */
  flyTo(params) {
    if (this.flyToTween) {
      this.flyToTween.stop();
      if (this.flyToTween._onCompleteCallback) {
        this.flyToTween._onCompleteCallback();
      } else {
        this.flyToTween = null;
      }
    }
    const { enableRotate, enableZoom, enablePan, target } = this.orbit;
    const { position } = this.orbit.object;
    this.orbit.enableRotate = false;
    this.orbit.enableZoom = false;
    this.orbit.enablePan = false;
    if (!params.object) {
      this.flyToTween = createTween(
        {
          position: position.toArray(),
          target: target.toArray()
        },
        {
          position: params.position,
          target: params.target
        },
        params.time * 1000,
        params.delayTime || 0
      )
        .onUpdate(ev => {
          // console.log(ev.position)
          this.orbit.object.position.set(...ev.position);
          this.orbit.target.set(...ev.target);
          // this.orbit.object.updateMatrixWorld(true);
          this.update(true);
          // console.log(this.orbit.object.position);
        })
        .onComplete(() => {
          this.orbit.enableRotate = enableRotate;
          this.orbit.enableZoom = enableZoom;
          this.orbit.enablePan = enablePan;
          this.flyToTween = null;
          console.log('fly end');
          if (params.chainEvent) params.chainEvent();
        })
        .start();
      // .start();
    }
  }

  /**
   * @description 设置/获取摄像机观察点
   * @param {Array<number>}
   */
  set target(value) {
    if (Array.isArray(value)) {
      this.orbit.target.set(...value);
      this.update(true);
    }
  }

  get target() {
    return this.orbit.target.toArray();
  }

  /**
   * @description 设置/获取目标点x的值
   * @param {number} value - target.x
   */
  set tx(value) {
    if (BaseUtils.isNumber(value) || BaseUtils.isNumberString(value)) {
      this.orbit.target.x = Number(value);
      this.update(true);
    }
  }

  get tx() {
    return this.orbit.target.x;
  }

  /**
   * @description 设置/获取目标点y的值
   * @param {number} value - target.y
   */
  set ty(value) {
    if (BaseUtils.isNumber(value) || BaseUtils.isNumberString(value)) {
      this.orbit.target.y = Number(value);
      this.update(true);
    }
  }

  get ty() {
    return this.orbit.target.y;
  }

  /**
   * @description 设置/获取目标点z的值
   * @param {number} value - target.z
   */
  set tz(value) {
    if (BaseUtils.isNumber(value) || BaseUtils.isNumberString(value)) {
      this.orbit.target.z = Number(value);
      this.update(true);
    }
  }

  get tz() {
    return this.orbit.target.z;
  }

  /**
   * @description 设置/获取摄像机坐标点
   */
  set position(value) {
    if (Array.isArray(value)) {
      this.object.position.set(...value);
      this.update(true);
    }
  }

  get position() {
    return this.object.position.toArray();
  }

  /**
   * @description 设置/获取坐标点x的值
   * @param {number} value - poxition.x
   */
  set px(value) {
    if (BaseUtils.isNumber(value) || BaseUtils.isNumberString(value)) {
      this.object.position.x = Number(value);
      this.update(true);
    }
  }

  get px() {
    return this.object.position.x;
  }

  /**
   * @description 设置/获取坐标点y的值
   * @param {number} value - poxition.y
   */
  set py(value) {
    if (BaseUtils.isNumber(value) || BaseUtils.isNumberString(value)) {
      this.object.position.y = Number(value);
      this.update(true);
    }
  }

  get py() {
    return this.object.position.y;
  }

  /**
   * @description 设置/获取坐标点z的值
   * @param {number} value - poxition.z
   */
  set pz(value) {
    if (BaseUtils.isNumber(value) || BaseUtils.isNumberString(value)) {
      this.object.position.z = Number(value);
      this.update(true);
    }
  }

  get pz() {
    return this.object.position.z;
  }

  /**
   * @description 获取摄像机状态信息
   * @returns {object} 返回摄像机摄像机状态信息
   */
  getCameraState() {
    const result = {
      target: this.target,
      position: this.position,
      fov: this.fov,
      near: this.near,
      far: this.far,
      distance: this.object.position.distanceTo(this.orbit.target)
    };

    return result;
  }

  /**
   * @description 漫游相机
   * @param {object} params - 参数列表
   * @param {Array} params.positions - 坐标点数组
   * @param {Array} params.targets - 观察点数组
   * @param {Array} params.times - 动画时间数组
   * @param {Array|number} params.delay - 漫游延迟时间
   * @param {string} params.loopMode - 循环方式 none: 不循环 repeat：重头循环 round：往返循环
   * @param {number} params.step - 动画从哪段开始，默认0（第一段）
   */
  // roamingCamera({
  //   positions,
  //   targets,
  //   times,
  //   delay = 0,
  //   loopMode = 'none',
  //   step = 0,
  //   onStart = null,
  //   onEnd = null
  // }) {
  //   // const scope = this;
  //   const curPosition = positions[step];
  //   const curTarget = targets[step];
  //   const curTime = times[step];
  //   const curDelay = Array.isArray(delay) ? delay[step] : delay;
  //   let curStep = step;

  //   console.log('Loop mode:', loopMode);

  //   // 漫游开始回调
  //   if (step === 0 && typeof onStart === 'function') {
  //     console.log('onStart', onStart);
  //     onStart({ step, position: curPosition, target: curTarget });
  //   }

  //   this.roamingCameraState.version++; // 停止旧的漫游链
  //   const chainEvent = () => {
  //     // 链事件
  //     if (chainEvent.__version !== this.roamingCameraState.version) return; // 版本号不一致停止旧漫游指令
  //     if (curStep === positions.length - 1 && loopMode === 'none') {
  //       // 漫游结束onEnd调
  //       if (typeof onEnd === 'function') {
  //         console.log('onEnd', onEnd);
  //         onEnd({ step, position: curPosition, target: curTarget });
  //       }
  //       // 不重复 播放完结束
  //       this.roamingCameraState.playing = false;
  //       return;
  //     }
  //     if (curStep === positions.length - 1 && loopMode === 'repeat') {
  //       // 重复 重头开始
  //       curStep = -1;
  //     }
  //     if (
  //       ((curStep === 0 && this.roamingCameraState.direction === -1) ||
  //         (curStep === positions.length - 1 && this.roamingCameraState.direction === 1)) &&
  //       loopMode === 'round'
  //     ) {
  //       // 往返循环 头尾调转方向
  //       this.roamingCameraState.direction *= -1;
  //     }

  //     const nextStep = curStep + this.roamingCameraState.direction;

  //     setTimeout(
  //       () => {
  //         this.roamingCamera({ positions, targets, times, delay, loopMode, step: nextStep });
  //       },
  //       curDelay ? curDelay * 1000 : 200 // 0秒过渡的动画稍微停顿一段时间
  //     );
  //   };

  //   chainEvent.__version = this.roamingCameraState.version; // 相机漫游版本号

  //   this.roamingCameraState.step = step; // 漫游进程

  //   this.flyTo({
  //     position: curPosition,
  //     target: curTarget,
  //     time: curTime,
  //     chainEvent
  //   });
  // }
  roamingCamera({
    positions,
    targets,
    times,
    delay = 0,
    loopMode = 'none',
    step = 0,
    onStart = null,
    onEnd = null
  }) {
    const curPosition = positions[step];
    const curTarget = targets[step];
    const curTime = times[step];
    const curDelay = Array.isArray(delay) ? delay[step] : delay;
    let curStep = step;

    // 漫游开始回调
    if (step === 0 && typeof onStart === 'function') {
      console.log('onStart', onStart);
      onStart({ step, position: curPosition, target: curTarget });
    }

    this.roamingCameraState.version++; // 停止旧的漫游链

    const chainEvent = () => {
      if (chainEvent.__version !== this.roamingCameraState.version) {
        return; // 版本号不一致停止旧漫游指令
      }

      const nextStep = curStep + this.roamingCameraState.direction;
      if (nextStep < 0 || nextStep >= positions.length) {
        if (loopMode === 'none') {
          // 漫游结束回调
          if (typeof onEnd === 'function') {
            console.log('onStart', onStart);
            onEnd({ step: curStep, position: curPosition, target: curTarget });
          }
          this.roamingCameraState.playing = false;
          return;
        }
        if (loopMode === 'repeat') {
          curStep = -1; // 重头开始
        } else if (loopMode === 'round') {
          this.roamingCameraState.direction *= -1; // 反向
        }
      }

      setTimeout(
        () => {
          this.roamingCamera({
            positions,
            targets,
            times,
            delay,
            loopMode,
            step: nextStep,
            onStart,
            onEnd // 确保传递
          });
        },
        curDelay ? curDelay * 1000 : 200
      );
    };

    chainEvent.__version = this.roamingCameraState.version; // 相机漫游版本号
    this.roamingCameraState.step = step; // 漫游进程

    this.flyTo({
      position: curPosition,
      target: curTarget,
      time: curTime,
      chainEvent
    });
  }

  /**
   * @description 暂停相机漫游
   */
  pauseRoaming() {
    if (this.flyToTween) {
      this.flyToTween.pause();
      // this.orbit.enableRotate = true;
      // this.orbit.enableZoom = true;
      // this.orbit.enablePan = true;
    }
  }

  /**
   * @description 恢复相机漫游
   */
  resumeRoaming() {
    if (this.flyToTween) {
      this.flyToTween.resume();
      this.orbit.enableRotate = false;
      this.orbit.enableZoom = false;
      this.orbit.enablePan = false;
    }
  }

  /**
   * @description 停止相机漫游
   */
  stopRoaming() {
    if (this.flyToTween) {
      this.flyToTween.stop();
      this.roamingCameraState.version++; // 停止旧的漫游链
      this.orbit.enableRotate = true;
      this.orbit.enableZoom = true;
      this.orbit.enablePan = true;
    }
  }

  /**
   * @description 路径移动相机
   *
   * @param {object} params - 参数列表
   * @param {Array<Array|number>} params.points - 移动的路径点
   * @param {number} params.height - 相对路线偏移高度
   * @param {number} params.pitch - 镜头俯仰角(0~89)
   * @param {string} params.loopMode - 循环模式，none：不循环；round：往返循环；repeat：从头循环；默认none
   * @param {string} params.isRotate - 是否沿路径旋转模型， true同步 false不同步; 默认true
   * @param {number} params.speed - 移动的速度, 默认1
   * @param {Function} params.change - 动画切换开关状态时候触发事件
   * @param {Function} params.onStart - 开始路径移动相机事件
   * @param {Function} params.onEnd - 结束路径移动相机事件
   */
  pathingCamera({
    points,
    height,
    pitch,
    loopMode = 'none',
    isRotate = true,
    speed = 1,
    pathIndex,
    change,
    onStart = null,
    onEnd = null
  }) {
    let line;
    if (pathIndex) {
      line = this.app.getObjectById(pathIndex);
    }

    this.app.nodeTransformAnimation.register(this.object, {
      points,
      height,
      pitch,
      loopMode,
      isRotate,
      speed,
      animationType: 'translate',
      line,
      change,
      onStart,
      onEnd
    });
  }

  /**
   * @description 暂停路径移动相机
   */
  pausePathing() {
    this.app.nodeTransformAnimation.setActionState(this.object, 'translate', 'pause');
  }

  /**
   * @description 恢复路径移动相机
   */
  resumePathing() {
    this.app.nodeTransformAnimation.setActionState(this.object, 'translate', 'resume');
  }

  /**
   * @description 停止路径移动相机
   */
  stopPathing() {
    this.app.nodeTransformAnimation.setActionState(this.object, 'translate', 'stop');
  }

  /**
   * @description 相机跟随对象
   *
   * @param {object} params - 参数列表
   * @param {object|string|number} params.object - 跟随的对象或者对象id
   * @param {number} params.distance - 镜头与被跟踪物体的距离(单位:米)
   * @param {number} params.pitch - 镜头俯仰角(5~89)
   * @param {number} params.heading - 镜头偏航角(0正北, 0~359)
   */
  followObject({ object, distance, pitch, heading }) {
    let _object = object;
    if (!object.isProxy) {
      _object = this.app.getObjectById(object);
    }
    if (_object && _object.node) {
      this.app.nodeTransformAnimation.register(this.object, {
        followTarget: _object.node,
        distance,
        heading,
        pitch,
        animationType: 'follow'
      });
    }
  }

  /**
   * @description 暂停相机跟随对象
   */
  pauseFollow() {
    this.app.nodeTransformAnimation.setActionState(this.object, 'follow', 'pause');
  }

  /**
   * @description 恢复相机跟随对象
   */
  resumeFollow() {
    this.app.nodeTransformAnimation.setActionState(this.object, 'follow', 'resume');
  }

  /**
   * @description 停止相机跟随对象
   */
  stopFollow() {
    this.app.nodeTransformAnimation.setActionState(this.object, 'follow', 'stop');
  }

  /**
   * @param root0
   * @param {object}
   * @param {string} left: - 左键操作的内容 rotate dolly: 滚动， pan: 平移, 默认左键平移
   * @param {string} middle: - 中键操作的内容 rotate dolly: 滚动， pan: 平移，默认中键滚动缩放
   * @param {string} right: - 右键操作的内容 rotate dolly: 滚动， pan: 平移，默认右键旋转
   * @param root0.left
   * @param root0.middle
   * @param root0.right
   */
  setMouseButtons({ left = 'pan', middle = 'dolly', right = 'rotate' } = {}) {
    this.orbit.mouseButtons = {
      LEFT: MOUSE[left.toLocaleUpperCase()],
      MIDDLE: MOUSE[middle.toLocaleUpperCase()],
      RIGHT: MOUSE[right.toLocaleUpperCase()]
    };
  }

  /**
   * @description 获取漫游相机当前进程
   */
  get roamingCameraStep() {
    return this.roamingCameraState.step;
  }

  /**
   * @description 设置/获取相机空间平移方式
   * @param {boolean} value -  true：左右上下， false 左右前后(默认)
   */
  set screenSpacePanning(value) {
    this.orbit.screenSpacePanning = value;
  }

  get screenSpacePanning() {
    return this.orbit.screenSpacePanning;
  }

  dispose() {
    this.orbit.dispose();
  }
}
export default CameraController;
