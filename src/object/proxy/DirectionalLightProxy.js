import { DirectionalLightHelper, CameraHelper, Vector3, Quaternion } from 'three';
import LightProxy from './LightProxy';

import { MathTool } from '../../utils';

export default class DirectionalLightProxy extends LightProxy {
  static type = 'DirectionalLight';

  constructor(app, params) {
    super(app, params);
    this.isDirectionalLight = true;
  }

  /**
   * @description 设置阴影强度
   * @param {number} value - 阴影强度
   */
  set shadowIntensity(value) {
    this.node.shadow.intensity = value ?? 1;
  }

  get shadowIntensity() {
    return this.node.shadow.intensity;
  }

  handleShadowHelper(type) {
    if (type === 'add' && !this.shadowHelper) {
      this.shadowHelper = new CameraHelper(this.node.shadow.camera);
      this.objects.lightLayer.add(this.shadowHelper);
      return;
    }
    if (type === 'remove' && this.shadowHelper) {
      this.objects.lightLayer.remove(this.shadowHelper);
      this.shadowHelper.dispose();
      this.shadowHelper = null;
    }
  }

  /**
   * @description 设置helper
   * @param {boolean} value - 是否启用helper
   */
  set isHelper(value) {
    if (value) {
      if (!this.helper) {
        this.helper = new DirectionalLightHelper(this.node, 5);
        // this.node.add(this.helper);
        this.objects.lightLayer.add(this.helper);
      }
      if (this.castShadow) this.handleShadowHelper('add');
    } else {
      if (this.helper) {
        this.objects.lightLayer.remove(this.helper);
        this.helper.dispose();
        this.helper = null;
      }
      this.handleShadowHelper('remove');
    }
    this._isHelper = value;
  }

  get isHelper() {
    return this._isHelper;
  }

  // 刷新helper
  refreshHelper() {
    if (this.helper) {
      this.isHelper = false;
      this.isHelper = true;
    }
  }

  updateHelper() {
    if (this.helper) {
      this.node.updateMatrixWorld(true);
      if (this.node.target) this.node.target.updateMatrixWorld(true);
      this.helper.update();
    }
    if (this.castShadow && this.shadowHelper) {
      this.node.shadow.updateMatrices(this.node);
      this.shadowHelper.camera.updateProjectionMatrix();
      this.shadowHelper.updateMatrixWorld();
      // this._syncDirectionalLight();
      this.shadowHelper.update();
    }
  }

  // _syncDirectionalLight() {
  //   const i = this.node.position.clone();
  //   i.sub(this.node.target.position);
  //   if (this.node.target)this.node.target.position.copy(i);
  //   this.node.position.addVectors(this.node.target.position, i);
  // }

  /**
   * @description 设置光源的位置。
   * @param {THREE.Vector3 | [number, number, number]} value 光源的位置向量或数组。
   */
  set position(value) {
    this._position = value;
    if (this.node) {
      this.node.position.set(...value);
      this.refreshHelper();
    }
  }

  get position() {
    return this._position;
  }

  get target() {
    return [...this.node.target.position];
  }

  /**
   * @description 设置光源目标点的位置。
   * @param {THREE.Vector3 | [number, number, number]} value 目标点的位置向量或数组。
   */
  set target(value) {
    if (Array.isArray(value)) {
      this.node.target.position.set(...value);
      this.node.updateMatrixWorld(true);
      this.node.target.updateMatrixWorld(true);
      this.updateHelper();
    }
  }

  /**
   * @description 设置光源是否投射阴影。
   * @param {boolean} value 是否启用阴影投射。
   */
  set castShadow(value) {
    this._castShadow = value;
    this.node.castShadow = value;
    this.handleShadowHelper(value ? 'add' : 'remove');
  }

  get castShadow() {
    return this.node.castShadow;
  }

  /**
   * @description 设置阴影贴图的尺寸。
   * @param {[number, number]} value 阴影贴图的宽度和高度。
   */
  set mapSize(value) {
    if (this._publishQuality && this._publishQuality.shadow !== 'original') {
      const size = this._QualityMap[this._publishQuality.shadow.toLowerCase()];
      // eslint-disable-next-line prefer-destructuring
      this.node.shadow.mapSize.width = size[0];
      // eslint-disable-next-line prefer-destructuring
      this.node.shadow.mapSize.width = size[1];
    } else {
      this.node.shadow.mapSize.width = value[0] || 2048;
      this.node.shadow.mapSize.height = value[1] || 2048;
    }
    if (this.node.shadow.map) {
      this.node.shadow.map.dispose();
      this.node.shadow.map = null;
    }
  }

  get mapSize() {
    return this.node.shadow.mapSize;
  }

  /**
   * @description 设置阴影相机的近平面和远平面。
   * @param {{ near?: number, far: number }} value 相机的 near 和 far 值。
   */
  set camera(value) {
    this.node.shadow.camera.near = value.near || 1;
    this.node.shadow.camera.far = value.far;
    this.node.shadow.camera.updateProjectionMatrix();
  }

  get camera() {
    return this.node.shadow.camera;
  }

  /**
   * @description 设置阴影偏移值，减少阴影伪影。
   * @param {number} value 偏移值。
   */
  set bias(value) {
    this.node.shadow.bias = value;
  }

  get bias() {
    return this.node.shadow.bias;
  }

  /**
   * @description 设置相机视锥体左侧边界。
   * @param {number} value 左边界值。
   */
  set cameraLeft(value) {
    this.node.shadow.camera.left = value;
  }

  get cameraLeft() {
    return this.node.shadow.camera.left;
  }

  /**
   * @description 设置相机视锥体右侧边界。
   * @param {number} value 右边界值。
   */
  set cameraRight(value) {
    this.node.shadow.camera.right = value;
  }

  get cameraRight() {
    return this.node.shadow.camera.right;
  }

  /**
   * @description 设置相机视锥体上边界。
   * @param {number} value 上边界值。
   */
  set cameraTop(value) {
    this.node.shadow.camera.top = value;
  }

  get cameraTop() {
    return this.node.shadow.camera.top;
  }

  /**
   * @description 设置相机视锥体下边界。
   * @param {number} value 下边界值。
   */
  set cameraBottom(value) {
    this.node.shadow.camera.bottom = value;
  }

  get cameraBottom() {
    return this.node.shadow.camera.bottom;
  }

  /**
   * @description 设置阴影模糊半径。
   * @param {number} value 模糊半径值。
   */
  set radius(value) {
    this.node.shadow.camera.radius = value;
    this.updateHelper();
  }

  get radius() {
    return this.node.shadow.camera.radius;
  }

  // set focus(value) {
  //   this.node.shadow.camera.focus = value;
  // }

  // get focus() {
  //   return this.node.shadow.camera.focus;
  // }

  /**
   * @description 设置阴影相机的视锥体范围（左右上下边界）。
   * @param {number} value 视锥体的范围（scope）。
   */
  set scope(value) {
    this.node.shadow.camera.scope = value;
    this.cameraLeft = -value || -2048;
    this.cameraRight = value || 2048;
    this.cameraTop = value || 2048;
    this.cameraBottom = -value || -2048;
    // this.updateHelper();
    this.refreshHelper();
  }

  get scope() {
    return this.node.shadow.camera.scope;
  }

  /**
   * @description 设置光源与目标点的距离，并根据角度更新位置。
   * @param {number} value 距离值。
   */
  set distance(value) {
    this._distance = value;
    this.position = this.getLightPosition();
  }

  get distance() {
    return this._distance;
  }

  /**
   * @description 设置光源绕 Y 轴的旋转角度，并更新位置。
   * @param {number} value Y 轴旋转角度（弧度）。
   */
  set rotateY(value) {
    this._rotateY = value;
    this.position = this.getLightPosition();
  }

  get rotateY() {
    return this._rotateY;
  }

  /**
   * @description 设置光源绕 X 轴的旋转角度，并更新位置。
   * @param {number} value X 轴旋转角度（弧度）。
   */
  set rotateX(value) {
    this._rotateX = value;
    this.position = this.getLightPosition();
  }

  get rotateX() {
    return this._rotateX;
  }

  /**
   *  序列化方法
   */
  serialize() {} //

  getLightPosition() {
    const { rotateY, rotateX, distance, target } = this;
    const rRad = MathTool.angleToRadian(rotateY);
    const aRad = MathTool.angleToRadian(rotateX);
    const v = new Vector3(0, 0, 1);
    const tempQua = new Quaternion();
    const targetQua = new Quaternion();
    tempQua.setFromAxisAngle(new Vector3(0, 1, 0), rRad);
    targetQua.multiply(tempQua);
    tempQua.setFromAxisAngle(new Vector3(1, 0, 0), aRad);
    targetQua.multiply(tempQua);
    v.applyQuaternion(targetQua);
    v.normalize();
    const t = new Vector3().set(...target);
    return [...t.add(v.multiplyScalar(distance))];
  }

  /**
   * 反序列化方法
   *
   * @param data
   */
  async deserialize(data) {
    super.deserialize(data);
    // 以下是复原自身特有部分，如果是聚光灯 就类似angle属性的反序列化
    if (this.node) {
      this.node.target.name = 'DirectionalLightTarget';
      const { target } = this.node;
      const params = {
        id: `lightTarget-${data.id}`,
        name: target.name,
        type: 'common',
        isLightTarget: true
      };
      const targetProxy = this.objects.createObjectFromNode(params, target);

      this.objects.lightLayer.add(targetProxy.node);

      this.resetProperty('target', data);
      this.resetProperty('castShadow', data);
      this.resetProperty('mapSize', data);
      this.resetProperty('camera', data);
      this.resetProperty('bias', data);
      this.resetProperty('scope', data);
      this.resetProperty('radius', data);
      this.resetProperty('isHelper', data);
      this.resetProperty('distance', data);
      this.resetProperty('rotateX', data);
      this.resetProperty('rotateY', data);
      this.resetProperty('shadowIntensity', data);
    }
  }
}
