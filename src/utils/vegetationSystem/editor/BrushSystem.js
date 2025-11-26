import * as THREE from 'three';

/**
 * 笔刷工具类（无状态，纯函数）
 * 提供植被实例的位置生成、变换计算等工具方法
 */
class BrushSystem {
    /**
     * 在圆形区域内生成随机分布的点
     * @param {THREE.Vector3} center - 笔刷中心
     * @param {number} radius - 笔刷半径
     * @param {number} density - 密度系数 (0-1)，1.0 表示每平方米约1个实例
     * @returns {THREE.Vector3[]} 生成的位置数组
     */
    static generatePoints(center, radius, density) {
        // 计算目标数量（基于圆形面积 * 密度）
        const area = Math.PI * radius * radius;
        const count = Math.max(1, Math.ceil(area * density));

        const points = [];

        for (let i = 0; i < count; i++) {
            // 使用平方根均匀采样（避免中心堆积）
            const r = radius * Math.sqrt(Math.random());
            const theta = Math.random() * 2 * Math.PI;

            const x = center.x + r * Math.cos(theta);
            const z = center.z + r * Math.sin(theta);

            points.push(new THREE.Vector3(x, center.y, z));
        }

        return points;
    }

    /**
     * 对单个点应用抖动（jitter），避免过于规则
     * @param {THREE.Vector3} point - 原始点
     * @param {number} amount - 抖动量（相对于半径的比例）
     * @returns {THREE.Vector3} 抖动后的点
     */
    static applyJitter(point, amount = 0.2) {
        const jitterX = (Math.random() - 0.5) * amount;
        const jitterZ = (Math.random() - 0.5) * amount;

        return new THREE.Vector3(
            point.x + jitterX,
            point.y,
            point.z + jitterZ
        );
    }

    /**
     * 应用随机变换（缩放、旋转、法线对齐）
     * @param {object} instance - 实例数据 { position, rotation?, scale? }
     * @param {object} settings - 笔刷设置
     * @param {THREE.Vector3} normal - 地形法线（可选）
     * @returns {object} 更新后的实例数据
     */
    static applyRandomTransform(instance, settings, normal = null) {
        const result = { ...instance };

        // 随机缩放
        if (settings.randomScale) {
            const [min, max] = settings.randomScale;
            const s = min + Math.random() * (max - min);
            result.scale = new THREE.Vector3(s, s, s);
        } else {
            result.scale = new THREE.Vector3(1, 1, 1);
        }

        // 随机旋转（仅 Y 轴）
        result.rotation = new THREE.Quaternion();
        if (settings.randomRotation) {
            result.rotation.setFromAxisAngle(
                new THREE.Vector3(0, 1, 0),
                Math.random() * Math.PI * 2
            );
        }

        // 法线对齐
        if (settings.alignToNormal && normal && normal.isVector3) {
            const up = new THREE.Vector3(0, 1, 0);
            const alignQuat = new THREE.Quaternion().setFromUnitVectors(up, normal.clone().normalize());
            result.rotation.premultiply(alignQuat);
        }

        return result;
    }

    /**
     * 检查两点之间的距离是否超过阈值
     * @param {THREE.Vector3} point1
     * @param {THREE.Vector3} point2
     * @param {number} threshold
     * @returns {boolean}
     */
    static isDistanceExceeded(point1, point2, threshold) {
        if (!point1 || !point2) return true;
        return point1.distanceTo(point2) >= threshold;
    }

    /**
     * 计算笔刷移动的距离阈值（用于控制绘制频率）
     * @param {number} radius - 笔刷半径
     * @param {number} ratio - 阈值比例（默认 0.2 = 20%）
     * @returns {number} 阈值距离
     */
    static calculateStrokeThreshold(radius, ratio = 0.2) {
        return Math.max(0.1, radius * ratio);
    }
}

export default BrushSystem;
