/**
 * LRU (Least Recently Used) 缓存实现
 * 用于优化 Surface Sampler 的地形采样缓存
 */
class LRUCache {
    /**
     * @param {number} maxSize - 最大缓存条目数
     */
    constructor(maxSize = 1000) {
        this.maxSize = Math.max(1, maxSize);
        this.cache = new Map(); // Map 保持插入顺序
        this.stats = {
            hits: 0,
            misses: 0,
            evictions: 0
        };
    }

    /**
     * 生成高效的数值 key
     * 使用网格坐标代替字符串拼接
     * @param {number} x - X 坐标
     * @param {number} z - Z 坐标  
     * @param {number} resolution - 网格分辨率
     * @returns {number} 组合的数值 key
     */
    static getKey(x, z, resolution) {
        const gridX = Math.floor(x / resolution);
        const gridZ = Math.floor(z / resolution);
        // 使用位运算组合坐标 (限制为 ±32767)
        return ((gridX & 0xFFFF) << 16) | (gridZ & 0xFFFF);
    }

    /**
     * 获取缓存值
     * @param {number|string} key
     * @returns {any} 缓存的值或 undefined
     */
    get(key) {
        const value = this.cache.get(key);
        if (value !== undefined) {
            this.stats.hits++;
            // LRU: 将访问的项移到末尾(最近使用)
            this.cache.delete(key);
            this.cache.set(key, value);
            return value;
        }
        this.stats.misses++;
        return undefined;
    }

    /**
     * 设置缓存值
     * @param {number|string} key
     * @param {any} value
     */
    set(key, value) {
        // 如果已存在,先删除再添加到末尾
        if (this.cache.has(key)) {
            this.cache.delete(key);
        } else if (this.cache.size >= this.maxSize) {
            // 删除最旧的条目(Map 中的第一个)
            const firstKey = this.cache.keys().next().value;
            this.cache.delete(firstKey);
            this.stats.evictions++;
        }
        this.cache.set(key, value);
    }

    /**
     * 检查 key 是否存在
     * @param {number|string} key
     * @returns {boolean}
     */
    has(key) {
        return this.cache.has(key);
    }

    /**
     * 删除指定 key
     * @param {number|string} key
     * @returns {boolean} 是否成功删除
     */
    delete(key) {
        return this.cache.delete(key);
    }

    /**
     * 清空缓存
     */
    clear() {
        this.cache.clear();
        this.stats.hits = 0;
        this.stats.misses = 0;
        this.stats.evictions = 0;
    }

    /**
     * 获取当前缓存大小
     * @returns {number}
     */
    get size() {
        return this.cache.size;
    }

    /**
     * 获取统计信息
     * @returns {object}
     */
    getStats() {
        const total = this.stats.hits + this.stats.misses;
        return {
            ...this.stats,
            hitRate: total > 0 ? this.stats.hits / total : 0,
            size: this.size,
            maxSize: this.maxSize
        };
    }

    /**
     * 重置统计信息
     */
    resetStats() {
        this.stats.hits = 0;
        this.stats.misses = 0;
        this.stats.evictions = 0;
    }

    /**
     * 调整最大大小(会触发淘汰)
     * @param {number} newMaxSize
     */
    resize(newMaxSize) {
        this.maxSize = Math.max(1, newMaxSize);

        // 如果新大小小于当前大小,淘汰最旧的条目
        while (this.cache.size > this.maxSize) {
            const firstKey = this.cache.keys().next().value;
            this.cache.delete(firstKey);
            this.stats.evictions++;
        }
    }

    /**
     * 获取所有 keys
     * @returns {Array}
     */
    keys() {
        return Array.from(this.cache.keys());
    }

    /**
     * 获取所有 values
     * @returns {Array}
     */
    values() {
        return Array.from(this.cache.values());
    }

    /**
     * 遍历缓存
     * @param {function} callback - (value, key) => void
     */
    forEach(callback) {
        this.cache.forEach(callback);
    }
}

export default LRUCache;
