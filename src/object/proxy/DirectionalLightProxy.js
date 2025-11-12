import { DirectionalLightHelper, CameraHelper, Vector3, Quaternion } from 'three';
import LightProxy from './LightProxy';

import { MathTool } from '../../utils';
import { appMode } from '../../app/App';

export default class DirectionalLightProxy extends LightProxy {
  static type = 'DirectionalLight';

  constructor(app, params) {
    super(app, params);
    this.isDirectionalLight = true;
  }

  set shadowIntensity(value) {
    this.node.shadow.intensity = value ?? 1;
  }

  get shadowIntensity() {
    return this.node.shadow.intensity;
  }

  handleShadowHelper(type) {
    if (this.app.mode === appMode[1]) return;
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

  set target(value) {
    if (Array.isArray(value)) {
      this.node.target.position.set(...value);
      if (this.app.mode === appMode[1]) return;
      this.node.updateMatrixWorld(true);
      this.node.target.updateMatrixWorld(true);
      this.updateHelper();
    }
  }

  set castShadow(value) {
    this._castShadow = value;
    this.node.castShadow = value;
    this.handleShadowHelper(value ? 'add' : 'remove');
  }

  get castShadow() {
    return this.node.castShadow;
  }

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

  set camera(value) {
    this.node.shadow.camera.near = value.near || 1;
    this.node.shadow.camera.far = value.far;
    this.node.shadow.camera.updateProjectionMatrix();
  }

  get camera() {
    return this.node.shadow.camera;
  }

  set bias(value) {
    this.node.shadow.bias = value;
  }

  get bias() {
    return this.node.shadow.bias;
  }

  set cameraLeft(value) {
    this.node.shadow.camera.left = value;
  }

  get cameraLeft() {
    return this.node.shadow.camera.left;
  }

  set cameraRight(value) {
    this.node.shadow.camera.right = value;
  }

  get cameraRight() {
    return this.node.shadow.camera.right;
  }

  set cameraTop(value) {
    this.node.shadow.camera.top = value;
  }

  get cameraTop() {
    return this.node.shadow.camera.top;
  }

  set cameraBottom(value) {
    this.node.shadow.camera.bottom = value;
  }

  get cameraBottom() {
    return this.node.shadow.camera.bottom;
  }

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

  set distance(value) {
    this._distance = value;
    this.position = this.getLightPosition();
  }

  get distance() {
    return this._distance;
  }

  set rotateY(value) {
    this._rotateY = value;
    this.position = this.getLightPosition();
  }

  get rotateY() {
    return this._rotateY;
  }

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
