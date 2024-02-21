import { Vector3, MathUtils } from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls';
import BaseController from './BaseController';
import { MathTool, BaseUtils } from '../Utils';
import FTBox3 from '../Object/FTBox3';
import { createTween } from '../Animation/TweenTool';

/**
 * @description 基础相机控制器
 */
class CameraController extends BaseController {
  constructor(app) {
    super(app);
    this.orbit = new OrbitControls(this.camera, this.app.domElement);

    this.enableRange = false; // 是否约束范围

    this.orbit.addEventListener('change', this.rangeRestraint.bind(this));

    this.box3 = new FTBox3();

    this.rangeCenter = 0;
    this.rangeMin = -100;
    this.rangeMax = 100;
  }

  /**
   * @description 设置相机控制器开关
   * @param {boolean} value - 控制器开关
   */
  set enabled(value) {
    this._enabled = !!value;
    this.orbit.enabled = this._enabled;
  }

  /**
   * @description 获取相机控制器开关
   */
  get enabled() {
    return this._enabled;
  }

  /**
   * @description 更新控制器
   * @param {boolean} force - 是否强制更新
   */
  update(force) {
    if ((!this.enabled && this.autoRotate) || force) {
      this.orbit.update();
    }
  }

  /**
   * @description 获取轨道控制器
   */
  get controls() {
    return this.orbit;
  }

  /**
   * @description 获取当前相机
   */
  get camera() {
    return this.app.activeCamera;
  }

  get object() {
    return this.app.activeCamera;
  }

  /**
   * @description 设置相机近裁面
   * @param {number} value - 近裁面距离
   */
  set near(value) {
    this.camera.near = value;
  }

  /**
   * @description 获取相机近裁面
   */
  get near() {
    return this.camera.near;
  }

  /**
   * @description 设置相机远裁面
   * @param {number} value - 设置相机远裁面距离
   */
  set far(value) {
    this.camera.far = value;
  }

  /**
   * @description 获取相机远裁面
   */
  get far() {
    return this.camera.far;
  }

  /**
   * @description 设置相机视角
   * @param {number} value - 视角大小
   */
  set fov(value) {
    this.camera.fov = value;
  }

  /**
   * @description 获取相机视角
   */
  get fov() {
    return this.camera.fov;
  }

  /**
   * @description 设置相机可向内的移动距离
   * @param {number} value - 最小距离
   */
  set minDistance(value) {
    this.orbit.minDistance = value;
    this.updateDistance();
  }

  /**
   * @description 获取相机可向内的移动距离
   */
  get minDistance() {
    return this.orbit.minDistance;
  }

  /**
   * @description 设置相机可向外的移动距离
   * @param {number} value - 最大距离
   */
  set maxDistance(value) {
    this.orbit.maxDistance = value;
    this.updateDistance();
  }

  updateDistance() {
    const delta = this.orbit.object.position.clone().sub(this.orbit.target);
    const distance = MathUtils.clamp(delta.length(), this.minDistance, this.maxDistance);

    const dir = delta.normalize();
    const position = this.orbit.target.clone().add(dir.multiplyScalar(distance));

    this.flyTo({
      position: position.toArray(),
      target: this.orbit.target.toArray(),
      duration: 1
    });
  }

  /**
   * @description 获取相机可向外的移动距离
   */
  get maxDistance() {
    return this.orbit.maxDistance;
  }

  /**
   * @description 设置相机基于视点旋转状态
   * @param {boolean} value -是否自动旋转
   */
  set autoRotate(value) {
    this.orbit.autoRotate = !!value;
  }

  /**
   * @description 获取相机基于视点旋转状态
   */
  get autoRotate() {
    return this.orbit.autoRotate;
  }

  /**
   * @description 设置自动旋转速度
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
   * @description 设置相机阻尼开关状态
   * @param {boolean} value - 阻尼开关
   */
  set enableDamping(value) {
    this.orbit.enableDamping = !!value;
  }

  /**
   * @description 获取相机阻尼开关状态
   */
  get enableDamping() {
    return this.orbit.enableDamping;
  }

  /**
   * @description 设置阻尼系数，只有enableDamping阻尼开关处于开启状态才有效果
   * @param {number} value- - 阻尼系数
   */
  set dampingFactor(value) {
    this.orbit.dampingFactor = value;
  }

  /**
   * @description 获取阻尼系数
   */
  get dampingFactor() {
    return this.orbit.dampingFactor;
  }

  /**
   * @description 设置垂直旋转的角度的下限
   * @param {number} value - 垂直角度（单位角度）
   */
  set minPolarAngle(value) {
    this.orbit.minPolarAngle = MathTool.angleToRadian(value);
  }

  /**
   * @description 获取垂直旋转的角度的下限, 默认值0
   */
  get minPolarAngle() {
    return MathTool.radianToAngle(this.orbit.minPolarAngle);
  }

  /**
   * @description 设置垂直旋转的角度的上限
   * @param {number} value - 垂直角度（单位角度）
   */
  set maxPolarAngle(value) {
    this.orbit.maxPolarAngle = MathTool.angleToRadian(value);
  }

  /**
   * @description 获取垂直旋转的角度的上限
   */
  get maxPolarAngle() {
    return MathTool.radianToAngle(this.orbit.maxPolarAngle);
  }

  /**
   * @description 水平旋转角限制开关状态
   * @param {boolean} 是否开启水平旋转角限制
   */
  set enableAzimuthAngle(value) {
    this._enableAzimuthAngle = !!value;
    if (!this._enableAzimuthAngle) {
      this.orbit.minAzimuthAngle = -Infinity;
    } else {
      this.orbit.minAzimuthAngle = this._minAzimuthAngle;
    }
  }

  /**
   * @description 获取水平旋转角限制开关状态
   */
  get enableAzimuthAngle() {
    return this._enableAzimuthAngle;
  }

  /**
   * @description 设置水平旋转的角度的下限， 需开启水平旋转角限制开关
   * @param {number} value - 水平角（单位角度）
   */
  set minAzimuthAngle(value) {
    if (this.enableAzimuthAngle) {
      this.orbit.minAzimuthAngle = MathTool.angleToRadian(value);
      this._minAzimuthAngle = this.orbit.minAzimuthAngle;
    }
  }

  /**
   * @description 获取水平旋转的角度的下限
   */
  get minAzimuthAngle() {
    return MathTool.radianToAngle(this.orbit.minAzimuthAngle);
  }

  /**
   * @description 设置水平旋转的角度的上限
   * @param {number} value - 水平角（单位角度）
   */
  set maxAzimuthAngle(value) {
    if (this.enableAzimuthAngle) {
      this.orbit.maxAzimuthAngle = MathTool.angleToRadian(value);
    }
  }

  /**
   * @description 获取水平旋转的角度的上限
   */
  get maxAzimuthAngle() {
    return MathTool.radianToAngle(this.orbit.maxAzimuthAngle);
  }

  /**
   * @description 相机范围约束开关
   * @param {boolean} value - 是否约束范围
   */
  set enableRange(value) {
    this._enableRange = value;
  }

  /**
   * @description 获取相机范围约束开关状态
   */
  get enableRange() {
    return this._enableRange;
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
   * @description 设置相机范围约束基准点
   */
  set rangeCenter(value) {
    this._rangeCenter = this.generateRangeValue(value, 0);
    this.updateRange();
  }

  /**
   * @description 获取相机范围约束基准点
   */
  get rangeCenter() {
    return this._rangeCenter;
  }

  /**
   * @description 设置相机范围约束的包围盒最小点
   * @param {Array|number} value - 包围盒最小点，默认值负无穷
   */
  set rangeMin(value) {
    this._rangeMin = this.generateRangeValue(value, -Infinity);
    this.updateRange();
  }

  /**
   * @description 获取相机范围约束的包围盒最小点
   */
  get rangeMin() {
    return this._rangeMin;
  }

  /**
   * @description 设置相机范围约束的包围盒最大点
   * @param {Array|number} value - 包围盒最大点，默认值正无穷
   */
  set rangeMax(value) {
    this._rangeMax = this.generateRangeValue(value, Infinity);
    this.updateRange();
  }

  /**
   * @description 获取相机范围约束的包围盒最大点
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
        duration: 1
      });
    }
  }

  /**
   * @description 相机飞行到某位置或物体
   * @param {object} params - 参数列表
   * @param {object} params.position - 相机位置
   * @param {object} params.target - 观察的目标点位置（与 object 参数选填其一）
   * @param {number} params.duration - 运动时间(秒)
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
        params.duration * 1000,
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
        })
        .start();
      // .start();
    }
  }
}
export default CameraController;
