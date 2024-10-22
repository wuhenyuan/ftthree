import { Vector3 } from "three";


/**
 * @description 粒子的向心加速度或者其他基于位置的力
 */
export default class CentripetalForce extends Vector3 {
    constructor(center, magnitude) {
        super();
        this.center = new Vector3();
        this.magnitude = 0;

        this.center.copy(center); // 设置向心力的中心
        this.magnitude = magnitude; // 设置向心力的大小
    }

    calculateCentripetalForce(position) {
        // 计算从中心点到当前粒子位置的向量差，并标准化
        this.subVectors(this.center, position).normalize().multiplyScalar(this.magnitude);
    }

    setPosition(position) {
        this.calculateCentripetalForce(position); // 调用计算向心力的方法
    }
}
