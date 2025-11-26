/* eslint-disable no-param-reassign */
import * as THREE from 'three';

/**
 * 用于植被实例的高性能空间索引
 * 使用简化的网格划分方法实现 O(1) 插入和 O(k) 查询
 * k 是查询区域内的实例数量,而非总实例数
 */
class VegetationSpatialIndex {
    /**
     * @param {object} options
     * @param {number} options.cellSize - 网格单元尺寸(默认 50)
     * @param {object} options.bounds - 可选的边界 { minX, minZ, maxX, maxZ }
     */
    constructor(options = {}) {
        this.cellSize = options.cellSize ?? 50;
        this.bounds = options.bounds ?? null;

        // 使用 Map 存储网格,key 是组合的网格坐标
        this.grid = new Map();

        // 跟踪每个实例的位置,用于快速删除
        this.instanceCells = new Map(); // instanceId -> cellKey

        // 统计信息
        this.stats = {
            totalInstances: 0,
            totalCells: 0,
            maxInstancesPerCell: 0
        };
    }

    /**
     * 计算网格单元的 key
     * @private
     */
    _getCellKey(x, z) {
        const cellX = Math.floor(x / this.cellSize);
        const cellZ = Math.floor(z / this.cellSize);
        // 使用位运算组合坐标为单个数字 (限制在 ±32767 范围内)
        return (cellX & 0xFFFF) << 16 | (cellZ & 0xFFFF);
    }

    /**
     * 获取或创建网格单元
     * @private
     */
    _getOrCreateCell(cellKey) {
        let cell = this.grid.get(cellKey);
        if (!cell) {
            cell = [];
            this.grid.set(cellKey, cell);
            this.stats.totalCells++;
        }
        return cell;
    }

    /**
     * 插入实例
     * @param {string} instanceId - 实例唯一 ID
     * @param {THREE.Vector3|object} position - 位置
     * @param {any} data - 关联数据(如 preset, reference 等)
     */
    insert(instanceId, position, data = null) {
        const x = position.x ?? position[0] ?? 0;
        const z = position.z ?? position[2] ?? 0;
        const cellKey = this._getCellKey(x, z);

        // 如果已存在,先删除
        if (this.instanceCells.has(instanceId)) {
            this.remove(instanceId);
        }

        const cell = this._getOrCreateCell(cellKey);
        cell.push({
            id: instanceId,
            x,
            z,
            data
        });

        this.instanceCells.set(instanceId, cellKey);
        this.stats.totalInstances++;
        this.stats.maxInstancesPerCell = Math.max(
            this.stats.maxInstancesPerCell,
            cell.length
        );
    }

    /**
     * 删除实例
     * @param {string} instanceId
     * @returns {boolean} 是否成功删除
     */
    remove(instanceId) {
        const cellKey = this.instanceCells.get(instanceId);
        if (cellKey === undefined) {
            return false;
        }

        const cell = this.grid.get(cellKey);
        if (!cell) {
            this.instanceCells.delete(instanceId);
            return false;
        }

        const index = cell.findIndex(item => item.id === instanceId);
        if (index >= 0) {
            cell.splice(index, 1);
            this.instanceCells.delete(instanceId);
            this.stats.totalInstances--;

            // 如果单元为空,删除它
            if (cell.length === 0) {
                this.grid.delete(cellKey);
                this.stats.totalCells--;
            }

            return true;
        }

        return false;
    }

    /**
     * 半径查询
     * @param {THREE.Vector3|object} position - 查询中心
     * @param {number} radius - 查询半径
     * @param {number} limit - 最大返回数量(0 表示无限制)
     * @returns {Array<{id, x, z, distance, data}>} 结果按距离排序
     */
    queryRadius(position, radius, limit = 0) {
        const centerX = position.x ?? position[0] ?? 0;
        const centerZ = position.z ?? position[2] ?? 0;
        const radiusSq = radius * radius;

        // 计算需要检查的网格范围
        const minCellX = Math.floor((centerX - radius) / this.cellSize);
        const maxCellX = Math.floor((centerX + radius) / this.cellSize);
        const minCellZ = Math.floor((centerZ - radius) / this.cellSize);
        const maxCellZ = Math.floor((centerZ + radius) / this.cellSize);

        const results = [];

        // 遍历相关网格单元
        for (let cellX = minCellX; cellX <= maxCellX; cellX++) {
            for (let cellZ = minCellZ; cellZ <= maxCellZ; cellZ++) {
                const cellKey = ((cellX & 0xFFFF) << 16) | (cellZ & 0xFFFF);
                const cell = this.grid.get(cellKey);
                if (!cell) {
                    continue;
                }

                // 检查单元内的每个实例
                for (let i = 0; i < cell.length; i++) {
                    const item = cell[i];
                    const dx = item.x - centerX;
                    const dz = item.z - centerZ;
                    const distSq = dx * dx + dz * dz;

                    if (distSq <= radiusSq) {
                        results.push({
                            id: item.id,
                            x: item.x,
                            z: item.z,
                            distance: Math.sqrt(distSq),
                            data: item.data
                        });
                    }
                }
            }
        }

        // 按距离排序
        results.sort((a, b) => a.distance - b.distance);

        // 应用限制
        if (limit > 0 && results.length > limit) {
            return results.slice(0, limit);
        }

        return results;
    }

    /**
     * 矩形范围查询
     * @param {object} bbox - { minX, minZ, maxX, maxZ }
     * @returns {Array<{id, x, z, data}>}
     */
    queryBounds(bbox) {
        const { minX, minZ, maxX, maxZ } = bbox;

        const minCellX = Math.floor(minX / this.cellSize);
        const maxCellX = Math.floor(maxX / this.cellSize);
        const minCellZ = Math.floor(minZ / this.cellSize);
        const maxCellZ = Math.floor(maxZ / this.cellSize);

        const results = [];

        for (let cellX = minCellX; cellX <= maxCellX; cellX++) {
            for (let cellZ = minCellZ; cellZ <= maxCellZ; cellZ++) {
                const cellKey = ((cellX & 0xFFFF) << 16) | (cellZ & 0xFFFF);
                const cell = this.grid.get(cellKey);
                if (!cell) {
                    continue;
                }

                for (let i = 0; i < cell.length; i++) {
                    const item = cell[i];
                    if (
                        item.x >= minX &&
                        item.x <= maxX &&
                        item.z >= minZ &&
                        item.z <= maxZ
                    ) {
                        results.push({
                            id: item.id,
                            x: item.x,
                            z: item.z,
                            data: item.data
                        });
                    }
                }
            }
        }

        return results;
    }

    /**
     * 清空所有数据
     */
    clear() {
        this.grid.clear();
        this.instanceCells.clear();
        this.stats = {
            totalInstances: 0,
            totalCells: 0,
            maxInstancesPerCell: 0
        };
    }

    /**
     * 获取统计信息
     */
    getStats() {
        return {
            ...this.stats,
            averageInstancesPerCell:
                this.stats.totalCells > 0
                    ? this.stats.totalInstances / this.stats.totalCells
                    : 0
        };
    }

    /**
     * 重建索引(当大量实例位置改变时使用)
     * @param {Array<{id, position, data}>} instances
     */
    rebuild(instances) {
        this.clear();
        instances.forEach(item => {
            this.insert(item.id, item.position, item.data);
        });
    }
}

export default VegetationSpatialIndex;
