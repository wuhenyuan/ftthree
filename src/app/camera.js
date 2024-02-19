/*
 * @Author: wenrongz 2920356983@qq.com
 * @Date: 2024-01-31 16:12:22
 * @LastEditors: janez 2920356983@qq.com
 * @LastEditTime: 2024-02-18 18:14:30
 * @FilePath: \ftthree\src\app\camera.js
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
 */
import { Object3D, PerspectiveCamera, OrthographicCamera } from 'three';
import { ProjectionType } from '../enum';
import { BaseUtils } from '../utils';

/**
 * base camera
 */
class Camera extends Object3D {
  /**
   * @description 相机基类
   * @param {object} param - 参数
   * @param {object} param.fov - 视场角
   * @param {object} param.viewDistanceMin - 最小可视距离
   * @param {object} param.viewDistanceMax - 最大可视距离
   */
  constructor(param) {
    const defaultParams = param !== undefined ? param : {};
    super(defaultParams);
    this.items = new WeakMap(); // 把部分参数进行私有化操作
    this.projectType = ProjectionType.Perspective; // 默认是透视相机
    this.projectTween = null;
    this.fov = BaseUtils.parseValue(param.fov, 45);
    this.near = BaseUtils.parseValue(param.viewDistanceMin, 0, 1);
    this.far = BaseUtils.parseValue(param.viewDistanceMax, 13000);
    this.resize(param.size[0], param.size[1]);
    this.viewModeInfo = {
      type: null,
      target: null,
      position: null,
      lookAt: null
    }; // 视图切换
    this.node = null; // 相机作为节点
    if (this.projectType === PerspectiveCamera) {
      this.node = new PerspectiveCamera(this.fov, 1 * (param.size[0], param.size[1]), this.near, this.far);
    } else {
      // 正视投影相机，目前很少用上（没用上）
      this.node = new OrthographicCamera(
        param.size[0] / -2,
        param.size[0] / 2,
        param.size[1] / 2,
        param.size[1] / -2,
        this.near,
        this.far
      );
    }
  }

  setFov(value) {
    this.node.fov = value;
    this.node.updateProjectionMatrix();
  }

  getFov() {
    return this.node.fov;
  }

  setNear(value) {
    this.node.near = value;
    this.node.updateProjectionMatrix();
  }

  getNear() {
    return this.node.near;
  }

  setFar(value) {
    this.node.far = value;
    this.node.updateProjectionMatrix();
  }

  getFar() {
    return this.node.far;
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

  resize() {
    
  }
}

export default Camera;
