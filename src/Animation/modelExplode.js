/*
 * @Author: wenrongz 2920356983@qq.com
 * @Date: 2022-07-05 11:56:20
 * @LastEditors: cy
 * @LastEditTime: 2023-04-14 18:13:13
 * @FilePath: \ftthree\src\Postprocessing\perspectiveMode.js
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
 */

import { Box3, Vector3 } from 'three';

// 初始化数据：遍历计算每个mesh的中心点，保存在userData上
// 爆炸计算逻辑：以当前中心的到原点的矢量A作为爆炸方向，|A| * d(爆炸系数 ) 作为爆炸距离；
// 渲染：在循环渲染中每次更改 d ,这样就可以实现爆炸动画效果了

class ModelExplode {
  /**
   * @description 模型爆炸动画类
   * @param {Viewer} viewer - 场景类
   * @param {Group} model - 需要爆炸动画的模型
   */
  constructor(viewer, model) {
    this.viewer = viewer;
    this.model = model;
    this.initExplodeModel(this.model);
  }

  // 初始化爆炸数据保存到每个mesh的userdata上
  initExplodeModel(modelObject) {
    const explodeBox = new Box3();
    explodeBox.setFromObject(modelObject);
    const explodeCenter = this.getWorldCenterPosition(explodeBox);
    const meshBox = new Box3();
    modelObject.traverse(value => {
      const child = value;
      if (child.isLine || child.isSprite) return;
      if (child.isMesh) {
        meshBox.setFromObject(child);
        const meshCenter = this.getWorldCenterPosition(meshBox);
        // 爆炸方向
        child.userData.worldDir = new Vector3().subVectors(meshCenter, explodeCenter).normalize();
        // 爆炸距离 mesh中心点到爆炸中心点的距离
        child.userData.worldDistance = new Vector3().subVectors(meshCenter, explodeCenter);
        // 原始坐标
        child.userData.originPosition = child.getWorldPosition(new Vector3());
        // mesh中心点
        child.userData.meshCenter = meshCenter.clone();
        child.userData.explodeCenter = explodeCenter.clone();
      }
    });
    // 模型包围盒
    // const modelBox3 = new Box3();
    // const meshBox3 = new Box3();
    // modelBox3.expandByObject(modelObject);
    // // 计算模型中心店
    // const modelWorldPs = this.getWorldCenterPosition(modelBox3, 0.5);
    // modelObject.traverse(value => {
    //   const child = value;
    //   if (child.isMesh) {
    //     meshBox3.setFromObject(value);
    //     // 获取每个mesh的中心点，爆炸方向为爆炸中心点指向mesh中心点
    //     const worldPs = new Vector3().addVectors(meshBox3.max, meshBox3.min).multiplyScalar(0.5);
    //     // if (isNaN(worldPs.x)) return;
    //     // 计算爆炸方向
    //     child.worldDir = new Vector3().subVectors(worldPs, modelWorldPs).normalize();
    //     // 保存初始坐标
    //     child.userData.oldPs = value.getWorldPosition(new Vector3());
    //   }
    // });
  }

  getWorldCenterPosition(box, scalar = 0.5) {
    return new Vector3().addVectors(box.max, box.min).multiplyScalar(scalar);
  }

  /**
   * @description 模型中心炸开
   * @param {number} scalar - 爆炸系数
   * @param {number} time - 动画时间（s）
   * @param {boolean} isExplode - 爆炸与否（否=>恢复模型本身位置）
   * @param {Function} callback - 动画完成的回调函数
   */
  explodeCenter(scalar, time, isExplode = true, callback = () => {}) {
    const that = this;
    that.model.traverse(child => {
      const curmesh = child;
      if (child.isMesh) {
        // 爆炸方向
        curmesh.userData.resultExplodeCenter = child.userData.explodeCenter;
        curmesh.userData.worldDir = new Vector3()
          .subVectors(child.userData.meshCenter, child.userData.explodeCenter)
          .normalize();
        // 爆炸距离 mesh中心点到爆炸中心点的距离
        curmesh.userData.worldDistance = new Vector3().subVectors(
          child.userData.meshCenter,
          child.userData.explodeCenter
        );
      }
    });
    that.viewer.createTween({
      startObject: isExplode ? { x: 1 } : { x: scalar },
      endObject: isExplode ? { x: scalar } : { x: 1 },
      update(obj) {
        that.updateCenterScalar(that.model, obj.x);
      },
      duration: time * 1000 || 2000,
      done() {
        if (callback instanceof Function) callback();
      }
    });
  }

  /**
   * @description 模型延X轴平铺
   * @param {number} scalar - 爆炸系数
   * @param {number} time - 动画时间（s）
   * @param {boolean} isExplode - 爆炸与否（否=>恢复模型本身位置）
   * @param {Function} callback - 动画完成的回调函数
   */
  explodeByXPlane(scalar, time, isExplode = true, callback = () => {}) {
    const that = this;
    that.model.traverse(child => {
      const curmesh = child;
      if (child.isMesh) {
        // 爆炸方向
        const newexplodeCenter = new Vector3(
          child.userData.meshCenter.x,
          child.userData.explodeCenter.y,
          child.userData.explodeCenter.z
        );
        curmesh.userData.resultExplodeCenter = newexplodeCenter;
        curmesh.userData.worldDir = new Vector3()
          .subVectors(child.userData.meshCenter, newexplodeCenter)
          .normalize();
        // 爆炸距离 mesh中心点到爆炸中心点的距离
        curmesh.userData.worldDistance = new Vector3().subVectors(
          child.userData.meshCenter,
          newexplodeCenter
        );
      }
    });
    that.viewer.createTween({
      startObject: isExplode ? { x: 1 } : { x: scalar },
      endObject: isExplode ? { x: scalar } : { x: 1 },
      update(obj) {
        that.updateCenterScalar(that.model, obj.x);
      },
      duration: time * 1000 || 2000,
      done() {
        if (callback instanceof Function) callback();
      }
    });
  }

  /**
   * @description 模型延Y轴平铺
   * @param {number} scalar - 爆炸系数
   * @param {number} time - 动画时间（s）
   * @param {boolean} isExplode - 爆炸与否（否=>恢复模型本身位置）
   * @param {Function} callback - 动画完成的回调函数
   */
  explodeByYPlane(scalar, time, isExplode = true, callback = () => {}) {
    const that = this;
    that.model.traverse(child => {
      const curmesh = child;
      if (child.isMesh) {
        // 爆炸方向
        const newexplodeCenter = new Vector3(
          child.userData.explodeCenter.x,
          child.userData.meshCenter.y,
          child.userData.explodeCenter.z
        );
        curmesh.userData.resultExplodeCenter = newexplodeCenter;
        curmesh.userData.worldDir = new Vector3()
          .subVectors(child.userData.meshCenter, newexplodeCenter)
          .normalize();
        // 爆炸距离 mesh中心点到爆炸中心点的距离
        curmesh.userData.worldDistance = new Vector3().subVectors(
          child.userData.meshCenter,
          newexplodeCenter
        );
      }
    });
    that.viewer.createTween({
      startObject: isExplode ? { x: 1 } : { x: scalar },
      endObject: isExplode ? { x: scalar } : { x: 1 },
      update(obj) {
        that.updateCenterScalar(that.model, obj.x);
      },
      duration: time * 1000 || 2000,
      done() {
        if (callback instanceof Function) callback();
      }
    });
  }

  /**
   * @description 模型延Z轴平铺
   * @param {number} scalar - 爆炸系数
   * @param {number} time - 动画时间（s）
   * @param {boolean} isExplode - 爆炸与否（否=>恢复模型本身位置）
   * @param {Function} callback - 动画完成的回调函数
   */
  explodeByZPlane(scalar, time, isExplode = true, callback = () => {}) {
    const that = this;
    that.model.traverse(child => {
      const curmesh = child;
      if (child.isMesh) {
        // 爆炸方向
        const newexplodeCenter = new Vector3(
          child.userData.explodeCenter.x,
          child.userData.explodeCenter.y,
          child.userData.meshCenter.z
        );
        curmesh.userData.resultExplodeCenter = newexplodeCenter;
        curmesh.userData.worldDir = new Vector3()
          .subVectors(child.userData.meshCenter, newexplodeCenter)
          .normalize();
        // 爆炸距离 mesh中心点到爆炸中心点的距离
        curmesh.userData.worldDistance = new Vector3().subVectors(
          child.userData.meshCenter,
          newexplodeCenter
        );
      }
    });
    that.viewer.createTween({
      startObject: isExplode ? { x: 1 } : { x: scalar },
      endObject: isExplode ? { x: scalar } : { x: 1 },
      update(obj) {
        that.updateCenterScalar(that.model, obj.x);
      },
      duration: time * 1000 || 2000,
      done() {
        if (callback instanceof Function) callback();
      }
    });
  }

  /**
   * @description 模型延X轴炸开
   * @param {number} scalar - 爆炸系数
   * @param {number} time - 动画时间（s）
   * @param {boolean} isExplode - 爆炸与否（否=>恢复模型本身位置）
   * @param {Function} callback - 动画完成的回调函数
   */
  explodeByXAxios(scalar, time, isExplode = true, callback = () => {}) {
    const that = this;
    that.model.traverse(child => {
      const curmesh = child;
      if (child.isMesh) {
        // 爆炸方向
        const newexplodeCenter = new Vector3(
          child.userData.explodeCenter.x,
          child.userData.meshCenter.y,
          child.userData.meshCenter.z
        );
        curmesh.userData.resultExplodeCenter = newexplodeCenter;
        curmesh.userData.worldDir = new Vector3()
          .subVectors(child.userData.meshCenter, newexplodeCenter)
          .normalize();
        // 爆炸距离 mesh中心点到爆炸中心点的距离
        curmesh.userData.worldDistance = new Vector3().subVectors(
          child.userData.meshCenter,
          newexplodeCenter
        );
      }
    });
    that.viewer.createTween({
      startObject: isExplode ? { x: 1 } : { x: scalar },
      endObject: isExplode ? { x: scalar } : { x: 1 },
      update(obj) {
        that.updateCenterScalar(that.model, obj.x);
      },
      duration: time * 1000 || 2000,
      done() {
        if (callback instanceof Function) callback();
      }
    });
  }

  /**
   * @description 模型延Y轴炸开
   * @param {number} scalar - 爆炸系数
   * @param {number} time - 动画时间（s）
   * @param {boolean} isExplode - 爆炸与否（否=>恢复模型本身位置）
   * @param {Function} callback - 动画完成的回调函数
   */
  explodeByYAxios(scalar, time, isExplode = true, callback = () => {}) {
    const that = this;
    that.model.traverse(child => {
      const curmesh = child;
      if (child.isMesh) {
        // 爆炸方向
        const newexplodeCenter = new Vector3(
          child.userData.meshCenter.x,
          child.userData.explodeCenter.y,
          child.userData.meshCenter.z
        );
        curmesh.userData.resultExplodeCenter = newexplodeCenter;
        curmesh.userData.worldDir = new Vector3()
          .subVectors(child.userData.meshCenter, newexplodeCenter)
          .normalize();
        // 爆炸距离 mesh中心点到爆炸中心点的距离
        curmesh.userData.worldDistance = new Vector3().subVectors(
          child.userData.meshCenter,
          newexplodeCenter
        );
      }
    });
    that.viewer.createTween({
      startObject: isExplode ? { x: 1 } : { x: scalar },
      endObject: isExplode ? { x: scalar } : { x: 1 },
      update(obj) {
        that.updateCenterScalar(that.model, obj.x);
      },
      duration: time * 1000 || 2000,
      done() {
        if (callback instanceof Function) callback();
      }
    });
  }

  /**
   * @description 模型延Z轴炸开
   * @param {number} scalar - 爆炸系数
   * @param {number} time - 动画时间（s）
   * @param {boolean} isExplode - 爆炸与否（否=>恢复模型本身位置）
   * @param {Function} callback - 动画完成的回调函数
   */
  explodeByZAxios(scalar, time, isExplode = true, callback = () => {}) {
    const that = this;
    that.model.traverse(child => {
      const curmesh = child;
      if (child.isMesh) {
        // 爆炸方向
        const newexplodeCenter = new Vector3(
          child.userData.meshCenter.x,
          child.userData.meshCenter.y,
          child.userData.explodeCenter.z
        );
        curmesh.userData.resultExplodeCenter = newexplodeCenter;
        curmesh.userData.worldDir = new Vector3()
          .subVectors(child.userData.meshCenter, newexplodeCenter)
          .normalize();
        // 爆炸距离 mesh中心点到爆炸中心点的距离
        curmesh.userData.worldDistance = new Vector3().subVectors(
          child.userData.meshCenter,
          newexplodeCenter
        );
      }
    });
    that.viewer.createTween({
      startObject: isExplode ? { x: 1 } : { x: scalar },
      endObject: isExplode ? { x: scalar } : { x: 1 },
      update(obj) {
        that.updateCenterScalar(that.model, obj.x);
      },
      duration: time * 1000 || 2000,
      done() {
        if (callback instanceof Function) callback();
      }
    });
  }

  // 更新中心爆炸系数
  updateCenterScalar(model, scalar) {
    model.traverse(value => {
      if (!value.isMesh || !value.userData.originPosition) return;
      const distance = value.userData.worldDir
        .clone()
        .multiplyScalar(value.userData.worldDistance.length() * scalar);
      const offset = new Vector3().subVectors(
        value.userData.meshCenter,
        value.userData.originPosition
      );
      const center = value.userData.resultExplodeCenter;
      const newPos = new Vector3().copy(center).add(distance).sub(offset);
      const localPosition = value.parent?.worldToLocal(newPos.clone());
      if (localPosition) value.position.copy(localPosition);
    });
    // model.traverse(value => {
    //   if (!value.isMesh || !value.worldDir) return;
    //   // 爆炸公式
    //   value.position.copy(
    //     new Vector3()
    //       .copy(value.userData.oldPs)
    //       .add(new Vector3().copy(value.worldDir).multiplyScalar(scalar))
    //   );
    // });
  }
}

export default ModelExplode;
