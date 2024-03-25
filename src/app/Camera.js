/*
 * @Author: wenrongz 2920356983@qq.com
 * @Date: 2024-01-31 16:12:22
 * @LastEditors: janez 2920356983@qq.com
 * @LastEditTime: 2024-02-20 10:48:06
 * @FilePath: \ftthree\src\app\camera.js
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
 */
import { PerspectiveCamera, OrthographicCamera } from 'three';
import { ProjectionType, Layers } from '../enum';
/**
 * base camera
 */
class Camera {
  /**
   * @description 相机基类
   * @param {number} fov - 视野角度
   * @param {number} width - 视野宽度
   * @param {number}height - 高度 
   * @param {number} near - 近裁剪面
   * @param {number} far - 远裁剪面
   */
  constructor(fov, width, height, near, far) {
    this.zoom = 1;
    this._near = near;
    this._far = far;
    this._fov = fov;
    this._aspect = width / height;

    this.cameraP = new PerspectiveCamera(this.fov, 1 * (width / height), this.near, this.far);

    this.cameraP.position.set(1, 1, 1);

    this.cameraO = new OrthographicCamera(
      -width / 2,
      width / 2,
      height / 2,
      -height / 2,
      this.near,
      this.far
    );

    this.activeCamera = this.cameraP; // 默认透视投影相机

    this.cameraO.layers.enable(Layers.ignoreRaycast);
    this.cameraP.layers.enable(Layers.ignoreRaycast);
  }

  /**
   * @description 获取当前活动相机
   */
  get activeCamera() {
    return this._activeCamera;
  }

  /**
   * @description 设置当前活动相机
   * @param {string|fthree.Camera} value - Orthographic/2D => 正交相机 Perspective/3D 透视投影相机
   */
  set activeCamera(value) {
    if (typeof value === 'string') {
      this._activeCamera =
        value === ProjectionType.Orthographic || value === ProjectionType['2D']
          ? this.cameraO
          : this.cameraP;
    } else {
      this._activeCamera = value;
    }
  }

  /**
   * @description 设置透视相机视角
   * @param {number} value - 视角
   */
  set fov(value) {
    this._fov = value;
    this.cameraP.fov = value;
    this.cameraP.updateProjectionMatrix();
  }

  /**
   * @description 获取相机视角
   */
  get fov() {
    return this._fov;
  }

  /**
   * @description 设置相机视野尺寸
   * @param {number} width - 视野宽度
   * @param {number} height - 视野高度
   */
  setSize(width, height) {
    this.cameraO.left = -width / 2;
    this.cameraO.right = width / 2;
    this.cameraO.top = height / 2;
    this.cameraO.bottom = -height / 2;
    this.cameraP.aspect = width / height;

    this.updateProjectionMatrix();
  }

  /**
   * @description 更新相机投影矩阵
   */
  updateProjectionMatrix() {
    this.cameraO.updateProjectionMatrix();
    this.cameraP.updateProjectionMatrix();
  }

  /**
   * @description 获取近裁剪面距离
   */
  get near() {
    return this._near;
  }

  /**
   * @description 设置近裁剪面距离
   * @param {number} value - 近裁剪面距离
   */
  set near(value) {
    this._near = value;
    this.cameraO.near = value;
    this.cameraP.near = value;
    this.updateProjectionMatrix();
  }

  /**
   * @description 获取远裁剪面距离
   */
  get far() {
    return this._far;
  }

  /**
   * @description 设置远裁剪面距离
   * @param {number} value - 远裁剪面距离
   */
  set far(value) {
    this._far = value;
    this.cameraO.far = value;
    this.cameraP.far = value;
    this.updateProjectionMatrix();
  }

  /**
   * @description 相机刷新
   */
  onRefresh() {
    const { node } = this;
    node.setFov(this.fov);
    node.setNear(this.near);
    node.setFar(this.far);
  }
}

export default Camera;
