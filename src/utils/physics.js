import { Vector3 } from 'three';


/**
 * @description 物理系统
 */
export default class Physics {
  constructor() {
    this.velocity = new Vector3();
    this.position = new Vector3();
    this.forceMap = new Map();
    this.resultantForce = new Vector3();
  }

  // 设置力
  setForce(type, force) {
    this.forceMap.set(type, force);
    this.composite(); // 计算合力
  }

  // 移除力
  removeForce(type) {
    if (this.forceMap.has(type)) {
      this.forceMap.delete(type);
      this.composite(); // 更新合力
    }
  }

  // 获取特定类型的力
  getForce(type) {
    return this.forceMap.get(type) || null;
  }

  // 计算合力
  composite() {
    this.resultantForce.set(0, 0, 0); // 重置合力
    // eslint-disable-next-line no-restricted-syntax
    for (const force of this.forceMap.values()) {
      this.resultantForce.add(force); // 累加所有力
    }
  }

  // 更新物理状态
  update(deltaTime) {
    const forceToApply = this.resultantForce.clone().multiplyScalar(deltaTime);
    this.velocity.add(forceToApply); // 更新速度

    // 更新位置
    const displacement = this.velocity.clone().multiplyScalar(deltaTime);
    this.position.add(displacement);
  }
}
