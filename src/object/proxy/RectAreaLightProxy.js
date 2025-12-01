import { Vector3, Quaternion, Euler } from 'three';
import { RectAreaLightHelper } from 'three/examples/jsm/helpers/RectAreaLightHelper';
import LightProxy from './LightProxy';

import { MathTool } from '../../utils';

export default class RectAreaLightProxy extends LightProxy {
  static type = 'RectAreaLight';

  constructor(app, params) {
    super(app, params);
    this.isRectAreaLight = true;
    this.castShadow = false;
    this._rotateX = -90;
  }

  /**
   * @description 设置是否投射阴影
   * @param {boolean} value - 是否开启阴影投射
   */
  set castShadow(value) {
    this._castShadow = value;
  }

  get castShadow() {
    return this._castShadow;
  }

  get isHelper() {
    return this._isHelper;
  }

  /**
   * @description 设置是否显示辅助器
   * @param {boolean} value - 是否启用辅助可视化
   */
  set isHelper(value) {
    if (value) {
      if (!this.helper) {
        this.helper = new RectAreaLightHelper(this.node);
        this.objects.lightLayer.add(this.helper);
      }
    } else {
      this.objects.lightLayer.remove(this.helper);
      if (this.helper) this.helper.dispose();
      this.helper = null;
    }
    this._isHelper = value;
  }

  /**
   * @description 设置辅助对象引用
   * @param {any} value - 辅助对象实例
   */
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

  /**
   * @description 设置位置数组
   * @param {number[]} value - 坐标数组，例如 [x, y, z]
   */
  set position(value) {
    this._position = value;
    if (this.node) {
      this.node.position.set(...value);
    }
  }

  get position() {
    return this._position;
  }

  /**
   * @description 设置绕 Y 轴旋转角度（度或弧度，取决实现）
   * @param {number} value - 旋转角度
   */
  set rotateY(value) {
    this._rotateY = value;
    this.handleLightLookAt();
  }

  get rotateY() {
    return this._rotateY;
  }

  /**
   * @description 设置绕 X 轴旋转角度（度或弧度，取决实现）
   * @param {number} value - 旋转角度
   */
  set rotateX(value) {
    this._rotateX = value;
    this.handleLightLookAt();
  }

  get rotateX() {
    return this._rotateX;
  }

  /**
   * @description 设置宽度
   * @param {number} value - 宽度数值
   */
  set width(value) {
    this.node.width = value;
  }

  get width() {
    return this.node.width;
  }

  /**
   * @description 设置高度
   * @param {number} value - 高度数值
   */
  set height(value) {
    this.node.height = value;
  }

  get height() {
    return this.node.height;
  }

  remove() {
    this.objects.lightLayer.remove(this.helper);
    if (this.helper) this.helper.dispose();
    this.helper = null;
  }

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

    // 特殊处理：当rotateX为-90度时
    // 此时Y轴旋转会变成Z轴旋转的效果
    if (Math.abs(rotateX) === 90) {
      // 创建四元数来组合旋转
      const quaternion = new Quaternion();

      // 创建一个临时四元数来表示调整后的Y轴旋转
      const adjustedQuat = new Quaternion();
      adjustedQuat.setFromAxisAngle(new Vector3(0, 0, 1), MathTool.angleToRadian(rotateY));

      // 创建X轴旋转四元数
      const xQuat = new Quaternion();
      xQuat.setFromAxisAngle(new Vector3(1, 0, 0), MathTool.angleToRadian(rotateX));

      // 组合旋转
      quaternion.multiplyQuaternions(xQuat, adjustedQuat);

      // 设置rotation属性（需要从四元数提取欧拉角）
      const euler = new Euler().setFromQuaternion(quaternion, 'YXZ');
      this.node.rotation.copy(euler);
    }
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
      this.isHelper = data.isHelper;
      this.resetProperty('width', data);
      this.resetProperty('height', data);
      this.resetProperty('rotateX', data);
      this.resetProperty('rotateY', data);
      this.resetProperty('isHelper', data);
    }
  }
}
