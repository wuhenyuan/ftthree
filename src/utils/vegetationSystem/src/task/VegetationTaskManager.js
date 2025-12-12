import { WorkerMessageType } from '../../worker/protocol';
import FakeVegetationWorker from '../../worker/FakeVegetationWorker';

/**
 * 创建内联 Worker 的代码字符串
 * 包含完整的 ScatterGenerator 和 SimpleSurfaceSampler 实现
 */
function createInlineWorkerCode() {
  return `
// ==================== Worker 协议定义 ====================
const WorkerMessageType = {
  start: 'VEGETATION_TASK_START',
  cancel: 'VEGETATION_TASK_CANCEL',
  result: 'VEGETATION_TASK_RESULT',
  error: 'VEGETATION_TASK_ERROR'
};

// ==================== SimpleSurfaceSampler 完整实现 ====================
const EPSILON = 1e-7;
const DEFAULT_MAX_DISTANCE = Infinity;

function toVector3(input) {
  if (!input) {
    return { x: 0, y: 0, z: 0 };
  }
  if (typeof input.x === 'number' && typeof input.y === 'number' && typeof input.z === 'number') {
    return { x: input.x, y: input.y, z: input.z };
  }
  return { x: 0, y: 0, z: 0 };
}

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

function copyVector(vec) {
  return { x: vec.x, y: vec.y, z: vec.z };
}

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

function normalizeBounds(bounds) {
  if (!bounds) {
    return null;
  }
  const min = toVector3(bounds.min);
  const max = toVector3(bounds.max);
  return { min, max };
}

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

class SimpleSurfaceSampler {
  constructor(options = {}) {
    this.targets = [];
    if (options.targets) {
      this.setTargets(options.targets);
    }
  }

  setTargets(targets) {
    if (!Array.isArray(targets)) {
      this.targets = [];
      return;
    }
    this.targets = targets
      .map(item => this.prepareTarget(item))
      .filter(Boolean);
  }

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

  intersectTarget(target, origin, direction, maxDistance, alignToNormal) {
    const { positions, indices, triangleCount, uuid } = target;
    let closestHit = null;
    let closestDistance = maxDistance;

    // 优化：粗略的三角形包围盒剔除
    const ox = origin.x;
    const oy = origin.y;
    const oz = origin.z;
    const dx = direction.x;
    const dy = direction.y;
    const dz = direction.z;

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

      // 快速包围盒检查（跳过明显不相交的三角形）
      const minX = Math.min(ax, bx, cx);
      const maxX = Math.max(ax, bx, cx);
      const minY = Math.min(ay, by, cy);
      const maxY = Math.max(ay, by, cy);
      const minZ = Math.min(az, bz, cz);
      const maxZ = Math.max(az, bz, cz);
      
      // 射线与三角形包围盒相交测试（快速剔除）
      if (dx !== 0) {
        const t1 = (minX - ox) / dx;
        const t2 = (maxX - ox) / dx;
        if (Math.max(t1, t2) < 0 || Math.min(t1, t2) > closestDistance) continue;
      } else if (ox < minX || ox > maxX) continue;
      
      if (dy !== 0) {
        const t1 = (minY - oy) / dy;
        const t2 = (maxY - oy) / dy;
        if (Math.max(t1, t2) < 0 || Math.min(t1, t2) > closestDistance) continue;
      } else if (oy < minY || oy > maxY) continue;
      
      if (dz !== 0) {
        const t1 = (minZ - oz) / dz;
        const t2 = (maxZ - oz) / dz;
        if (Math.max(t1, t2) < 0 || Math.min(t1, t2) > closestDistance) continue;
      } else if (oz < minZ || oz > maxZ) continue;

      const result = intersectRayTriangle(origin, direction, ax, ay, az, bx, by, bz, cx, cy, cz);
      if (!result) {
        continue;
      }
      if (result.distance > closestDistance) {
        continue;
      }

      const hitPoint = {
        x: ox + dx * result.distance,
        y: oy + dy * result.distance,
        z: oz + dz * result.distance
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

// ==================== ScatterGenerator 实现 ====================
class ScatterGenerator {
  constructor(config) {
    this.config = config || {};
    this.count = Math.max(1, this.config.count || 1000);
    this.radius = Math.max(1, this.config.radius || 1000);
    this.minRadius = Math.max(0, this.config.minRadius || 0);
    this.seed = this.config.seed;
    this.distribution = this.config.distribution || 'disk';
    this.polygon = this.config.polygon || null;
    this.curve = this.config.curve || null;
    this.scaleMin = this.config.scale?.min ?? 0.85;
    this.scaleMax = this.config.scale?.max ?? 1.25;
    this.rotation = this.config.rotation || 'randomY';
    this.rng = this.seed !== undefined ? this.seededRandom(this.seed) : Math.random;
  }

  seededRandom(seed) {
    // 使用与原始代码相同的随机数生成算法
    let s = seed >>> 0;
    return function() {
      s = (s + 0x6d2b79f5) | 0;
      let t = Math.imul(s ^ (s >>> 15), 1 | s);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  generate() {
    const instances = [];
    const presets = this.config.presets || [];
    
    // 如果没有 presets，返回空数组
    if (!presets.length) {
      console.warn('[Worker ScatterGenerator] No presets defined, returning empty array');
      return instances;
    }
    
    for (let i = 0; i < this.count; i++) {
      const position = this.generatePosition();
      if (!position) continue;

      // 应用原点偏移 (对所有分布类型都生效)
      const origin = this.config.origin || { x: 0, y: 0, z: 0 };
      if (origin.x !== 0 || origin.y !== 0 || origin.z !== 0) {
        position.x += origin.x;
        position.y += origin.y;
        position.z += origin.z;
      }
      
      // 从 presets 数组中随机选择一个
      const preset = presets[Math.floor(this.rng() * presets.length) % presets.length];
      
      instances.push({
        id: i,
        preset: preset,
        position,
        rotation: this.generateRotation(),
        scale: this.generateScale()
      });
    }
    return instances;
  }

  generatePosition() {
    if (this.distribution === 'polygon' && this.polygon) {
      return this.samplePolygon();
    }
    if (this.distribution === 'curve' && this.curve) {
      return this.sampleCurve();
    }
    return this.sampleDisk();
  }

  sampleDisk() {
    // 使用与原始代码完全相同的算法
    const r = this.minRadius + this.rng() * Math.max(0, this.radius - this.minRadius);
    const theta = this.rng() * Math.PI * 2;
    return {
      x: Math.cos(theta) * r,
      y: 0,
      z: Math.sin(theta) * r
    };
  }

  samplePolygon() {
    if (!this.polygon || this.polygon.length < 3) {
      return this.sampleDisk();
    }
    
    // 缓存三角化结果，避免每次都重新计算（性能优化：10000次调用从~4秒降到~0.1秒）
    if (!this._polygonCache) {
      const triangles = [];
      for (let i = 1; i < this.polygon.length - 1; i++) {
        triangles.push([this.polygon[0], this.polygon[i], this.polygon[i + 1]]);
      }
      
      const areas = new Float32Array(triangles.length);
      for (let i = 0; i < triangles.length; i++) {
        const [a, b, c] = triangles[i];
        const ab = { x: b.x - a.x, z: b.z - a.z };
        const ac = { x: c.x - a.x, z: c.z - a.z };
        areas[i] = Math.abs(ab.x * ac.z - ab.z * ac.x) * 0.5;
      }
      
      // 预计算累积面积，用于快速查找
      const cumulativeAreas = new Float32Array(areas.length);
      let sum = 0;
      for (let i = 0; i < areas.length; i++) {
        sum += areas[i];
        cumulativeAreas[i] = sum;
      }
      
      this._polygonCache = {
        triangles,
        cumulativeAreas,
        totalArea: sum
      };
    }
    
    const { triangles, cumulativeAreas, totalArea } = this._polygonCache;
    const random = this.rng() * totalArea;
    
    // 二分查找三角形（比线性查找快 O(log n) vs O(n)）
    let triIndex = 0;
    let left = 0;
    let right = cumulativeAreas.length - 1;
    
    while (left < right) {
      const mid = (left + right) >>> 1; // 位运算更快
      if (random < cumulativeAreas[mid]) {
        right = mid;
      } else {
        left = mid + 1;
      }
    }
    triIndex = left;
    
    const [a, b, c] = triangles[triIndex];
    const r1 = Math.sqrt(this.rng());
    const r2 = this.rng();
    
    return {
      x: (1 - r1) * a.x + r1 * (1 - r2) * b.x + r1 * r2 * c.x,
      y: (1 - r1) * (a.y || 0) + r1 * (1 - r2) * (b.y || 0) + r1 * r2 * (c.y || 0),
      z: (1 - r1) * a.z + r1 * (1 - r2) * b.z + r1 * r2 * c.z
    };
  }

  sampleCurve() {
    if (!this.curve || !this.curve.points || this.curve.points.length < 2) {
      return this.sampleDisk();
    }
    
    const t = this.rng();
    const index = Math.floor(t * (this.curve.points.length - 1));
    const nextIndex = Math.min(index + 1, this.curve.points.length - 1);
    const localT = (t * (this.curve.points.length - 1)) - index;
    
    const p1 = this.curve.points[index];
    const p2 = this.curve.points[nextIndex];
    
    const centerX = p1.x + (p2.x - p1.x) * localT;
    const centerY = (p1.y || 0) + ((p2.y || 0) - (p1.y || 0)) * localT;
    const centerZ = p1.z + (p2.z - p1.z) * localT;
    
    const width = this.curve.width || 10;
    const offset = (this.rng() - 0.5) * width;
    
    const dx = p2.x - p1.x;
    const dz = p2.z - p1.z;
    const length = Math.sqrt(dx * dx + dz * dz);
    
    if (length < 0.001) {
      return { x: centerX, y: centerY, z: centerZ };
    }
    
    const perpX = -dz / length;
    const perpZ = dx / length;
    
    return {
      x: centerX + perpX * offset,
      y: centerY,
      z: centerZ + perpZ * offset
    };
  }

  generateRotation() {
    if (this.rotation === 'randomY') {
      return { x: 0, y: this.rng() * Math.PI * 2, z: 0 };
    }
    if (this.rotation === 'random') {
      return {
        x: this.rng() * Math.PI * 2,
        y: this.rng() * Math.PI * 2,
        z: this.rng() * Math.PI * 2
      };
    }
    return { x: 0, y: 0, z: 0 };
  }

  generateScale() {
    const s = this.scaleMin + this.rng() * (this.scaleMax - this.scaleMin);
    return { x: s, y: s, z: s };
  }
}

// ==================== Worker 主逻辑 ====================
console.log('[Worker] VegetationWorker 已启动');

// 全局错误处理
self.onerror = function(message, source, lineno, colno, error) {
  console.error('[Worker] 全局错误:', { message, source, lineno, colno, error });
  self.postMessage({
    type: WorkerMessageType.error,
    payload: {
      message: message || 'Worker global error',
      error: error ? error.toString() : 'Unknown error'
    }
  });
};

const activeTasks = new Map();

self.onmessage = (event) => {
  console.log('[Worker] 收到消息:', event.data?.type, event.data?.payload?.layerId);
  try {
    const { type, payload } = event.data || {};
    if (type === WorkerMessageType.start) {
      startTask(payload);
      return;
    }
    if (type === WorkerMessageType.cancel) {
      cancelTask(payload?.layerId);
    }
  } catch (error) {
    console.error('[Worker] onmessage 错误:', error);
    self.postMessage({
      type: WorkerMessageType.error,
      payload: {
        message: error.message || 'Worker message handler error',
        error: error.toString()
      }
    });
  }
};

function startTask(payload) {
  if (!payload?.layerId) {
    return;
  }
  cancelTask(payload.layerId);
  const task = {
    layerId: payload.layerId,
    scatter: payload.scatter ?? {},
    surface: payload.surface ?? null,
    targets: Array.isArray(payload.targets) ? payload.targets : [],
    batchSize: Math.max(1, payload.batchSize || 128),
    cancelled: false
  };
  activeTasks.set(task.layerId, task);
  runTask(task);
}

async function runTask(task) {
  const taskStart = performance.now();
  try {
    // 步骤 1: 生成散布实例
    const genStart = performance.now();
    const generator = new ScatterGenerator(task.scatter);
    const instances = generator.generate();
    console.log(\`[Worker] ✓ 生成散布: \${instances.length} 个实例 (\${(performance.now() - genStart).toFixed(2)}ms)\`);
    
    // 步骤 2: 初始化表面采样器
    const samplerStart = performance.now();
    const sampler = task.surface?.enabled
      ? new SimpleSurfaceSampler({ targets: task.targets })
      : null;
    if (sampler) {
      console.log(\`[Worker] ✓ 初始化表面采样器 (\${(performance.now() - samplerStart).toFixed(2)}ms)\`);
    }
    
    const surfaceOptions = sampler
      ? {
          direction: task.surface.direction ?? 'down',
          offset: task.surface.offset ?? 0,
          maxDistance: task.surface.maxDistance ?? 5000,
          fallback: task.surface.fallback ?? 'keep',
          alignToNormal: task.surface.alignToNormal ?? false
        }
      : null;
    const includeNormal = Boolean(surfaceOptions?.alignToNormal);

    // 步骤 3: 处理实例（表面贴合）
    const processStart = performance.now();
    let batchItems = [];
    let processedCount = 0;
    let discardedCount = 0;
    let surfaceSampleTime = 0;
    let lastProgressLog = 0;
    
    for (let i = 0; i < instances.length; i += 1) {
      if (task.cancelled) {
        return;
      }
      const original = instances[i];
      let processed = {
        id: original.id,
        preset: original.preset,
        position: { ...original.position },
        rotation: original.rotation ? { ...original.rotation } : {},
        scale: { ...original.scale }
      };

      if (sampler) {
        const sampleStart = performance.now();
        const sample = sampler.sample(processed.position, surfaceOptions);
        surfaceSampleTime += performance.now() - sampleStart;
        
        if (!sample) {
          discardedCount++;
          continue;
        }
        processed = {
          ...processed,
          position: sample.point,
          normal: sample.normal ?? null
        };
      }

      batchItems.push(processed);
      processedCount++;
      
      // 每 20% 打印进度
      const progress = ((i + 1) / instances.length) * 100;
      if (progress - lastProgressLog >= 20) {
        const elapsed = performance.now() - processStart;
        const rate = (i + 1) / (elapsed / 1000);
        console.log(\`[Worker]   处理进度: \${progress.toFixed(0)}% (\${i + 1}/\${instances.length}) - 速率: \${rate.toFixed(0)} 实例/秒\`);
        lastProgressLog = progress;
      }
      
      if (batchItems.length >= task.batchSize) {
        emitBatch(task.layerId, batchItems, includeNormal);
        batchItems = [];
        await yieldThread();
      }
    }

    if (batchItems.length) {
      emitBatch(task.layerId, batchItems, includeNormal);
    }
    
    const totalTime = performance.now() - taskStart;
    const processTime = performance.now() - processStart;
    console.log(\`[Worker] ✓ 处理实例: \${processedCount} 个有效, \${discardedCount} 个丢弃 (\${processTime.toFixed(2)}ms)\`);
    if (sampler) {
      const avgSampleTime = surfaceSampleTime / instances.length;
      console.log(\`[Worker]   - 表面采样总耗时: \${surfaceSampleTime.toFixed(2)}ms (平均 \${avgSampleTime.toFixed(3)}ms/实例)\`);
    }
    console.log(\`[Worker] 🎉 任务完成！总耗时: \${totalTime.toFixed(2)}ms\`);
    
    sendDone(task.layerId);
  } catch (error) {
    console.error('[Worker] ❌ 任务失败:', error);
    sendError(task.layerId, error);
  } finally {
    activeTasks.delete(task.layerId);
  }
}

function emitBatch(layerId, items, includeNormal) {
  if (!items.length) {
    return;
  }
  const packed = packBatch(items, includeNormal);
  self.postMessage(
    {
      type: WorkerMessageType.result,
      payload: {
        layerId,
        batch: packed.batch,
        done: false
      }
    },
    packed.transfer
  );
}

function packBatch(items, includeNormal) {
  const count = items.length;
  const positions = new Float32Array(count * 3);
  const scales = new Float32Array(count * 3);
  const rotationY = new Float32Array(count);
  const normals = includeNormal ? new Float32Array(count * 3) : null;
  const ids = new Array(count);
  const presets = new Array(count);

  for (let i = 0; i < count; i += 1) {
    const item = items[i];
    const posIndex = i * 3;
    positions[posIndex] = item.position.x ?? 0;
    positions[posIndex + 1] = item.position.y ?? 0;
    positions[posIndex + 2] = item.position.z ?? 0;

    scales[posIndex] = item.scale.x ?? 1;
    scales[posIndex + 1] = item.scale.y ?? 1;
    scales[posIndex + 2] = item.scale.z ?? 1;

    rotationY[i] = item.rotation?.y ?? 0;

    if (includeNormal && normals) {
      const normal = item.normal ?? { x: 0, y: 1, z: 0 };
      normals[posIndex] = normal.x;
      normals[posIndex + 1] = normal.y;
      normals[posIndex + 2] = normal.z;
    }

    ids[i] = item.id;
    presets[i] = item.preset;
  }

  const transfer = [positions.buffer, scales.buffer, rotationY.buffer];
  if (normals) {
    transfer.push(normals.buffer);
  }
  return {
    batch: {
      count,
      ids,
      presets,
      positions,
      scales,
      rotationY,
      normals
    },
    transfer
  };
}

function sendDone(layerId) {
  self.postMessage({
    type: WorkerMessageType.result,
    payload: {
      layerId,
      batch: null,
      done: true
    }
  });
}

function sendError(layerId, error) {
  self.postMessage({
    type: WorkerMessageType.error,
    payload: {
      layerId,
      message: error?.message || 'Unknown worker error'
    }
  });
}

function cancelTask(layerId) {
  const task = activeTasks.get(layerId);
  if (task) {
    task.cancelled = true;
    activeTasks.delete(layerId);
    self.postMessage({
      type: WorkerMessageType.result,
      payload: {
        layerId,
        batch: null,
        done: true,
        cancelled: true
      }
    });
  }
}

function yieldThread() {
  return new Promise(resolve => setTimeout(resolve, 0));
}
  `.trim();
}

/**
 * 创建 Worker 实例
 * 使用 Blob URL 将完整的 Worker 代码内嵌到主文件中
 */
function createDefaultWorker() {
  if (typeof window === 'undefined' || typeof Worker === 'undefined') {
    return new FakeVegetationWorker();
  }
  try {
    // 创建内联 Worker（包含完整的 SimpleSurfaceSampler 实现）
    const workerCode = createInlineWorkerCode();
    const blob = new Blob([workerCode], { type: 'application/javascript' });
    const workerUrl = URL.createObjectURL(blob);
    const worker = new Worker(workerUrl);
    
    console.info('[VegetationTaskManager] 内联 Worker 创建成功');
    
    return worker;
  } catch (error) {
    console.warn('[VegetationTaskManager] 无法实例化 Worker，使用 FakeWorker。', error);
    return new FakeVegetationWorker();
  }
}

export default class VegetationTaskManager {
  constructor(options = {}) {
    const factory = options.workerFactory || createDefaultWorker;
    this.onResult = options.onResult || (() => {});
    this.onError = options.onError || (() => {});
    this.worker = factory();
    this.tasks = new Map();

    if (this.worker) {
      this.worker.onmessage = (event) => {
        const { type, payload } = event.data || {};
        if (type === WorkerMessageType.result) {
          if (payload?.done && payload.layerId) {
            this.tasks.delete(payload.layerId);
          }
          this.onResult(payload);
        } else if (type === WorkerMessageType.error) {
          if (payload?.layerId) {
            this.tasks.delete(payload.layerId);
          }
          this.onError(payload);
        }
      };
      if (typeof this.worker.addEventListener === 'function') {
        this.worker.addEventListener('error', event => {
          console.error('[VegetationTaskManager] Worker error:', event);
          this.onError({ message: event.message, error: event });
        });
      }
    }
  }

  buildTransferList(payload) {
    const transfer = [];
    if (!payload?.targets?.length) {
      return transfer;
    }
    payload.targets.forEach(target => {
      if (target?.positions?.buffer) {
        transfer.push(target.positions.buffer);
      }
      if (target?.indices?.buffer) {
        transfer.push(target.indices.buffer);
      }
      if (target?.matrix?.buffer) {
        transfer.push(target.matrix.buffer);
      }
    });
    return transfer;
  }

  startTask(payload) {
    if (!payload?.layerId || !this.worker) return;
    this.tasks.set(payload.layerId, true);
    const message = {
      type: WorkerMessageType.start,
      payload
    };
    const transfer = this.buildTransferList(payload);
    if (transfer.length) {
      this.worker.postMessage(message, transfer);
    } else {
      this.worker.postMessage(message);
    }
  }

  cancelTask(layerId) {
    if (!this.tasks.has(layerId) || !this.worker) {
      return;
    }
    this.tasks.delete(layerId);
    this.worker.postMessage({
      type: WorkerMessageType.cancel,
      payload: { layerId }
    });
  }

  dispose() {
    this.tasks.clear();
    if (this.worker?.terminate) {
      this.worker.terminate();
    }
  }
}
