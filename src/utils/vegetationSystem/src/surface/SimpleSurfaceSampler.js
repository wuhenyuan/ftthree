/* eslint-disable no-param-reassign */
const EPSILON = 1e-7;
const DEFAULT_MAX_DISTANCE = Infinity;

/** 转换为向量对象
 * @param {*} input  输入对象，期望包含 x, y, z 属性
 * @returns {Object} 向量对象，包含 x, y, z 属性
 */
function toVector3(input) {
  if (!input) {
    return { x: 0, y: 0, z: 0 };
  }
  if (typeof input.x === 'number' && typeof input.y === 'number' && typeof input.z === 'number') {
    return { x: input.x, y: input.y, z: input.z };
  }
  return { x: 0, y: 0, z: 0 };
}


/** 归一化向量 
 * @param {Object} vec 向量对象，包含 x, y, z 属性 
 * @returns {Object|null} 归一化结果向量对象，包含 x, y, z 属性，若长度为零则返回 null
 */
function normalize(vec) {
  const length = Math.hypot(vec.x, vec.y, vec.z);
  if (length < EPSILON) {
    return null;
  }
  vec.x /= length;
  vec.y /= length;
  vec.z /= length;
  return vec;
}

/** 复制向量对象
 * @param {Object} vec 向量对象，包含 x, y, z 属性 
 * @returns {Object} 复制结果向量对象，包含 x, y, z 属性
 */
function copyVector(vec) {
  return { x: vec.x, y: vec.y, z: vec.z };
}

/** 转换为 Float32Array
 * @param {*} data 源数据
 * @returns {Float32Array|null} 转换结果
 */
function toFloat32Array(data) {
  if (!data) {
    return null;
  }
  if (data instanceof Float32Array) {
    return data;
  }
  if (ArrayBuffer.isView(data)) {
    return new Float32Array(data.buffer.slice(data.byteOffset, data.byteOffset + data.byteLength));
  }
  if (Array.isArray(data)) {
    return new Float32Array(data);
  }
  return null;
}

/** 构建索引数组
 * @param {*} data 源数据
 * @param {number} vertexCount 顶点数量
 * @returns {Uint32Array} 索引数组
 */
function buildIndexArray(data, vertexCount) {
  if (data && data.length) {
    if (data instanceof Uint32Array) {
      return data;
    }
    if (ArrayBuffer.isView(data)) {
      return new Uint32Array(data.buffer.slice(data.byteOffset, data.byteOffset + data.byteLength));
    }
    if (Array.isArray(data)) {
      return new Uint32Array(data);
    }
  }
  const result = new Uint32Array(vertexCount);
  for (let i = 0; i < vertexCount; i += 1) {
    result[i] = i;
  }
  return result;
}

/** 计算位置数组的边界框
 * @param {Float32Array} positions 位置数组
 * @returns {Object} 边界框对象，包含 min 和 max 属性，均为包含 x, y, z 属性的对象
 */
function computeBoundsFromPositions(positions) {
  let minX = Infinity;
  let minY = Infinity;
  let minZ = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  let maxZ = -Infinity;
  for (let i = 0; i < positions.length; i += 3) {
    const x = positions[i];
    const y = positions[i + 1];
    const z = positions[i + 2];
    if (x < minX) minX = x;
    if (y < minY) minY = y;
    if (z < minZ) minZ = z;
    if (x > maxX) maxX = x;
    if (y > maxY) maxY = y;
    if (z > maxZ) maxZ = z;
  }
  return {
    min: { x: minX, y: minY, z: minZ },
    max: { x: maxX, y: maxY, z: maxZ }
  };
}

/** 归一化边界框对象
 * @param {*} bounds 边界框对象，期望包含 min 和 max 属性，均为包含 x, y, z 属性的对象
 * @returns {Object|null} 归一化结果边界框对象，包含 min 和 max 属性，均为包含 x, y, z 属性的对象
 */
function normalizeBounds(bounds) {
  if (!bounds) {
    return null;
  }
  const min = toVector3(bounds.min);
  const max = toVector3(bounds.max);
  return { min, max };
}

/** 射线与边界框相交测试
  * @param {Object} origin 射线原点，包含 x, y, z 属性
  * @param {Object} direction 射线方向，包含 x, y, z 属性
  * @param {Object} bounds 边界框对象，包含 min 和 max 属性，均为包含 x, y, z 属性的对象
  * @param {number} maxDistance 最大距离
  * @returns {boolean} 相交结果，true 表示相交，false 表示不相交
  */
function rayIntersectsBounds(origin, direction, bounds, maxDistance) {
  if (!bounds) {
    return true;
  }
  let tMin = 0;
  let tMax = Number.isFinite(maxDistance) ? maxDistance : Infinity;
  const axes = ['x', 'y', 'z'];
  for (let i = 0; i < axes.length; i += 1) {
    const axis = axes[i];
    const dirComponent = direction[axis];
    const invD = Math.abs(dirComponent) > EPSILON ? 1 / dirComponent : Infinity;
    let t0 = (bounds.min[axis] - origin[axis]) * invD;
    let t1 = (bounds.max[axis] - origin[axis]) * invD;
    if (invD < 0) {
      const temp = t0;
      t0 = t1;
      t1 = temp;
    }
    tMin = Math.max(tMin, t0);
    tMax = Math.min(tMax, t1);
    if (tMax <= tMin) {
      return false;
    }
  }
  return true;
}

/** 射线与三角形相交测试（Möller–Trumbore 算法）
 * @param {Object} origin 射线原点，包含 x, y, z 属性
 * @param {Object} direction 射线方向，包含 x, y, z 属性
 * @param {number} ax 三角形顶点 A 的 x 坐标
 * @param {number} ay 三角形顶点 A 的 y 坐标
 * @param {number} az 三角形顶点 A 的 z 坐标
 * @param {number} bx 三角形顶点 B 的 x 坐标
 * @param {number} by 三角形顶点 B 的 y 坐标
 * @param {number} bz 三角形顶点 B 的 z 坐标
 * @param {number} cx 三角形顶点 C 的 x 坐标
 * @param {number} cy 三角形顶点 C 的 y 坐标
 * @param {number} cz 三角形顶点 C 的 z 坐标
 * @returns {Object|null} 相交结果对象，包含 distance, edge1, edge2 属性，若不相交则返回 null
 */
function intersectRayTriangle(origin, direction, ax, ay, az, bx, by, bz, cx, cy, cz) {

  const edge1x = bx - ax;
  const edge1y = by - ay;
  const edge1z = bz - az;

  const edge2x = cx - ax;
  const edge2y = cy - ay;
  const edge2z = cz - az;

  const px = direction.y * edge2z - direction.z * edge2y;
  const py = direction.z * edge2x - direction.x * edge2z;
  const pz = direction.x * edge2y - direction.y * edge2x;

  const det = edge1x * px + edge1y * py + edge1z * pz;
  if (det > -EPSILON && det < EPSILON) {
    return null;
  }

  const invDet = 1 / det;
  const tx = origin.x - ax;
  const ty = origin.y - ay;
  const tz = origin.z - az;
  const u = (tx * px + ty * py + tz * pz) * invDet;
  if (u < 0 || u > 1) {
    return null;
  }

  const qx = ty * edge1z - tz * edge1y;
  const qy = tz * edge1x - tx * edge1z;
  const qz = tx * edge1y - ty * edge1x;
  const v = (direction.x * qx + direction.y * qy + direction.z * qz) * invDet;
  if (v < 0 || u + v > 1) {
    return null;
  }

  const distance = (edge2x * qx + edge2y * qy + edge2z * qz) * invDet;
  if (distance <= EPSILON) {
    return null;
  }

  return {
    distance,
    edge1: { x: edge1x, y: edge1y, z: edge1z },
    edge2: { x: edge2x, y: edge2y, z: edge2z }
  };
}

/** 计算法线向量
 * @param {Object} edge1 边缘向量 1，包含 x, y, z 属性
 * @param {Object} edge2 边缘向量 2，包含 x, y, z 属性
 * @returns {Object} 法线向量对象，包含 x, y, z 属性
 */
function computeNormal(edge1, edge2) {
  const nx = edge1.y * edge2.z - edge1.z * edge2.y;
  const ny = edge1.z * edge2.x - edge1.x * edge2.z;
  const nz = edge1.x * edge2.y - edge1.y * edge2.x;
  const length = Math.hypot(nx, ny, nz);
  if (length < EPSILON) {
    return { x: 0, y: 1, z: 0 };
  }
  return { x: nx / length, y: ny / length, z: nz / length };
}


/** 简单表面采样器，支持从多个网格目标上进行射线投射采样 */
export default class SimpleSurfaceSampler {
  constructor(options = {}) {
    this.targets = [];
    if (options.targets) {
      this.setTargets(options.targets);
    }
  }

  /** 设置采样目标数组，支持多个网格目标
   * @param {Array} targets 采样目标数组，每个目标包含 positions, indices, bounds 等属性
   */
  setTargets(targets) {
    if (!Array.isArray(targets)) {
      this.targets = [];
      return;
    }
    this.targets = targets
      .map(item => this.prepareTarget(item))
      .filter(Boolean);
  }


  /** 准备采样目标数据
   * @param {*} raw 原始目标数据
   * @returns {Object|null} 准备结果目标数据，包含 positions, indices, triangleCount, bounds 等属性
   */
  prepareTarget(raw) {
    if (!raw) {
      return null;
    }
    const positions = toFloat32Array(raw.positions);
    if (!positions || positions.length < 9) {
      return null;
    }
    const vertexCount = positions.length / 3;
    const indices = buildIndexArray(raw.indices, vertexCount);
    const triangleCount = Math.floor(indices.length / 3);
    if (!triangleCount) {
      return null;
    }
    const bounds = normalizeBounds(raw.bounds) ?? computeBoundsFromPositions(positions);
    return {
      uuid: raw.uuid ?? '',
      positions,
      indices,
      triangleCount,
      bounds
    };
  }

  /** 采样指定点
   * @param {Object} point 采样点，包含 x, y, z 属性
   * @param {Object} options 采样选项，包含 offset, maxDistance, direction, alignToNormal, fallback 等属性
   * @returns {Object|null} 采样结果对象，包含 point, normal, distance, target 属性，若采样失败则返回 null
   */
  sample(point, options = {}) {
    if (!point) {
      return null;
    }
    const origin = copyVector(toVector3(point));
    origin.y += options.offset ?? 0;
    const maxDistance = Number.isFinite(options.maxDistance) ? options.maxDistance : DEFAULT_MAX_DISTANCE;
    const directions = this.resolveDirections(options.direction ?? 'down');
    const alignToNormal = options.alignToNormal ?? false;

    for (let i = 0; i < directions.length; i += 1) {
      const dir = normalize(copyVector(directions[i]));
      if (!dir) {
        continue;
      }
      const hit = this.castRay(origin, dir, maxDistance, alignToNormal);
      if (hit) {
        if (!alignToNormal) {
          hit.normal = null;
        }
        return hit;
      }
    }

    if (options.fallback === 'discard') {
      return null;
    }
    return {
      point: { x: point.x, y: point.y, z: point.z },
      normal: null,
      distance: 0,
      target: null
    };
  }

  /** 解析方向参数，支持字符串和向量对象 */
  resolveDirections(direction) {
    if (direction === 'up') {
      return [{ x: 0, y: 1, z: 0 }];
    }
    if (direction === 'both') {
      return [
        { x: 0, y: -1, z: 0 },
        { x: 0, y: 1, z: 0 }
      ];
    }
    if (direction && typeof direction === 'object' && typeof direction.x === 'number') {
      return [direction];
    }
    return [{ x: 0, y: -1, z: 0 }];
  }

  /** 投射射线进行采样
   * @param {Object} origin 射线原点，包含 x, y, z 属性
   * @param {Object} direction 射线方向，包含 x, y, z 属性
   * @param {number} maxDistance 最大距离
   * @param {boolean} alignToNormal 是否对齐法线
   * @returns {Object|null} 采样结果对象，包含 point, normal, distance, target 属性，若采样失败则返回 null
  */
  castRay(origin, direction, maxDistance, alignToNormal) {
    let closest = null;
    for (let i = 0; i < this.targets.length; i += 1) {
      const target = this.targets[i];
      if (!rayIntersectsBounds(origin, direction, target.bounds, maxDistance)) {
        continue;
      }
      const hit = this.intersectTarget(target, origin, direction, maxDistance, alignToNormal);
      if (hit && (!closest || hit.distance < closest.distance)) {
        closest = hit;
      }
    }
    return closest;
  }

  /** 与单个目标进行射线相交测试
   * @param {Object} target 采样目标，包含 positions, indices, triangleCount, bounds 等属性
   * @param {Object} origin 射线原点，包含 x, y, z 属性
   * @param {Object} direction 射线方向，包含 x, y, z 属性
   * @param {number} maxDistance 最大距离
   * @param {boolean} alignToNormal 是否对齐法线
   * @returns {Object|null} 采样结果对象，包含 point, normal, distance, target 属性，若采样失败则返回 null
   */
  intersectTarget(target, origin, direction, maxDistance, alignToNormal) {
    const { positions, indices, triangleCount, uuid } = target;
    let closestHit = null;
    let closestDistance = maxDistance;

    for (let tri = 0; tri < triangleCount; tri += 1) {
      const ia = indices[tri * 3] * 3;
      const ib = indices[tri * 3 + 1] * 3;
      const ic = indices[tri * 3 + 2] * 3;

      const ax = positions[ia];
      const ay = positions[ia + 1];
      const az = positions[ia + 2];
      const bx = positions[ib];
      const by = positions[ib + 1];
      const bz = positions[ib + 2];
      const cx = positions[ic];
      const cy = positions[ic + 1];
      const cz = positions[ic + 2];

      const result = intersectRayTriangle(origin, direction, ax, ay, az, bx, by, bz, cx, cy, cz);
      if (!result) {
        continue;
      }
      if (result.distance > closestDistance) {
        continue;
      }

      const hitPoint = {
        x: origin.x + direction.x * result.distance,
        y: origin.y + direction.y * result.distance,
        z: origin.z + direction.z * result.distance
      };

      closestDistance = result.distance;
      closestHit = {
        point: hitPoint,
        normal: alignToNormal ? computeNormal(result.edge1, result.edge2) : null,
        distance: result.distance,
        target: uuid
      };
    }
    return closestHit;
  }
}
