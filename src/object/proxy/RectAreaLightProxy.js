import { Vector3, Quaternion } from 'three';
import { RectAreaLightHelper } from 'three/examples/jsm/helpers/RectAreaLightHelper';
import LightProxy from './LightProxy';

import { MathTool } from '../../utils';

export default class RectAreaLightProxy extends LightProxy {
  static type = 'RectAreaLight';

  constructor(app, params) {
    super(app, params);
    this.isRectAreaLight = true;
  }
  get isHelper() {
    return this._isHelper;
  }
  set isHelper(value) {
    if (value) {
      if (!this.helper) {
        this.helper = new RectAreaLightHelper(this.node);
        this.objects.lightLayer.add(this.helper);
        this._animationManager.regist(
          ''.concat('rectAreaLight', 'update').concat(123123),
          this.update.bind(this)
        );
      }
    } else {
      this.objects.lightLayer.remove(this.helper);
      if (this.helper) this.helper.dispose();
      this._animationManager.unload(''.concat('rectAreaLight', 'update').concat(123123));
      this.helper = null;
    }
    this._isHelper = value;
  }
  set helper(value) {
    this._helper = value;
  }

  get helper() {
    return this._helper;
  }

  updateHelper() {
    if (this.helper) {
      this.node.updateMatrixWorld(true);
      // if (this.node.target) this.node.target.updateMatrixWorld(true);
      // this.helper.update();
    }
  }

  update() {
    // this.helper.update();
  }

  remove() {
    this.objects.lightLayer.remove(this.helper);
    if (this.helper) this.helper.dispose();
    this._animationManager.unload(''.concat('rectAreaLight', 'update').concat(123123));
    this.helper = null;
  }

  set position(value) {
    this._position = value;
    if (this.node) {
      this.node.position.set(...value);
    }
  }

  get position() {
    return this._position;
  }

  // get target() {
  //   return this._target;
  // }

  // set target(value) {
  //   if (Array.isArray(value)) {
  //     this._target = value;
  //     this.node.lookAt(...value);
  //     // this.updateHelper();
  //   }
  // }

  handleLightLookAt() {
    const { rotateY, rotateX, position } = this;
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
    const t = new Vector3().set(...position);
    this.node.lookAt(...t.sub(v.multiplyScalar(1)));
  }
  set rotateY(value) {
    this._rotateY = value;
    this.handleLightLookAt();
  }

  get rotateY() {
    return this._rotateY;
  }

  set rotateX(value) {
    this._rotateX = value;
    this.handleLightLookAt();
  }

  get rotateX() {
    return this._rotateX;
  }

  get width() {
    return this.node.width;
  }

  set width(value) {
    this.node.width = value;
    this.node.updateMatrixWorld(true);
  }

  get height() {
    return this.node.height;
  }

  set height(value) {
    this.node.height = value;
    this.node.updateMatrixWorld(true);
  }

  /**
   *  序列化方法
   */
  serialize() {} //

  /**
   * 反序列化方法
   *
   * @param data
   */
  async deserialize(data) {
    super.deserialize(data);
    // 以下是复原自身特有部分，如果是聚光灯 就类似angle属性的反序列化
    if (this.node) {
      // const { target } = this;
      // const params = {
      //   id: `lightTarget-${data.id}`,
      //   name: 'RectAreaLightTarget',
      //   type: 'common',
      //   isLightTarget: true
      // };
      // const targetProxy = this.objects.createObjectFromNode(params, target);

      // this.objects.lightLayer.add(targetProxy.node);
      this.isHelper = data.isHelper;
      this.resetProperty('width', data);
      this.resetProperty('height', data);
      this.resetProperty('rotateX', data);
      this.resetProperty('rotateY', data);
      this.resetProperty('isHelper', data);
    }
  }
}
