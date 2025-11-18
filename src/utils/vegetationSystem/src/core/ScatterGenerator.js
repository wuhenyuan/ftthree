/* eslint-disable no-bitwise */
/**
 * Core scatter generator that only produces plain data objects.
 * This module avoids referencing Three.js, making it suitable for workers.
 */

/**
 *  创建伪随机数生成器
 * @param {} seed 随机数种子
 * @returns 
 */
function createRng(seed) {
  if (typeof seed !== 'number') {
    return Math.random;
  }
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    // eslint-disable-next-line operator-assignment
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 *  转换为向量对象
 * @param {*} input  输入对象，期望包含 x, y, z 属性
 * @returns 
 */
function toVector(input) {
  if (!input) {
    return { x: 0, y: 0, z: 0 };
  }
  if (typeof input.x === 'number' && typeof input.y === 'number' && typeof input.z === 'number') {
    return { x: input.x, y: input.y, z: input.z };
  }
  return { x: 0, y: 0, z: 0 };
}

 /** 转换为向量数组
  * @param {*} points 输入点数组
  * @returns 
  */
function toVectorArray(points) {
  if (!Array.isArray(points)) {
    return null;
  }
  return points
    .map(point => toVector(point))
    .filter(item => Number.isFinite(item.x) && Number.isFinite(item.y) && Number.isFinite(item.z));
}

 /** 判断点是否在多边形内（二维）
  * @param {number} x 点的 x 坐标
  * @param {number} z 点的 z 坐标
  * @param {Array} polygon 多边形顶点数组，包含 x 和 z 属性
  * @returns {boolean} 点是否在多边形内
  */
function pointInPolygon2D(x, z, polygon) {
  let inside = false;
  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
    const xi = polygon[i].x;
    const zi = polygon[i].z;
    const xj = polygon[j].x;
    const zj = polygon[j].z;
    const intersect = ((zi > z) !== (zj > z))
      && (x < ((xj - xi) * (z - zi)) / (zj - zi + Number.EPSILON) + xi);
    if (intersect) inside = !inside;
  }
  return inside;
}

/**
 *  核心散布生成器，仅生成纯数据对象。
 * 该模块避免引用 Three.js，适合用于 Worker。
 */
export default class ScatterGenerator {
  constructor(config) {
    this.config = { ...config };
    this.rng = createRng(config.seed);
  }

  /** 生成散布实例数据
   * @returns {Array} 散布实例数据数组
   */
  generate() {
    const {
      presets,
      count,
      radius,
      minRadius = 0,
      scale = { min: 0.85, max: 1.25 },
      rotation = 'randomY',
      distribution = 'disk',
      areaSize,
      origin,
      polygon,
      curve,
      alignToNormal = false
    } = this.config;

    const instances = [];
    if (!presets?.length || count <= 0 || radius <= 0) {
      return instances;
    }

    const originVec = toVector(origin);
    const polygonPoints = toVectorArray(polygon);
    const rectWidth = areaSize?.width ?? radius * 2;
    const rectHeight = areaSize?.height ?? radius * 2;
    const scaleSpan = Math.max(0, scale.max - scale.min);
    const nextFloat = this.rng;

    for (let i = 0; i < count; i++) {
      const preset = presets[Math.floor(nextFloat() * presets.length) % presets.length];
      let position;
      if (distribution === 'rect') {
        position = {
          x: originVec.x + (nextFloat() - 0.5) * rectWidth,
          y: originVec.y,
          z: originVec.z + (nextFloat() - 0.5) * rectHeight
        };
      } else if (distribution === 'polygon' && polygonPoints?.length >= 3) {
        position = this.samplePolygonPoint(polygonPoints, originVec, nextFloat);
      } else if (distribution === 'curve' && curve?.getPoint) {
        position = curve.getPoint(nextFloat());
      } else {
        const r = minRadius + nextFloat() * Math.max(0, radius - minRadius);
        const theta = nextFloat() * Math.PI * 2;
        position = {
          x: originVec.x + Math.cos(theta) * r,
          y: originVec.y,
          z: originVec.z + Math.sin(theta) * r
        };
      }
      const uniformScale = scale.min + scaleSpan * nextFloat();
      const rotationData = rotation === 'randomY' ? { y: nextFloat() * Math.PI * 2 } : {};
      instances.push({
        id: `${preset}-${i}`,
        preset,
        position,
        rotation: rotationData,
        alignToNormal,
        scale: { x: uniformScale, y: uniformScale, z: uniformScale }
      });
    }

    return instances;
  }

  /** 在多边形内采样点
   * @param {Array} polygon 多边形顶点数组
   * @param {Object} originVec 原点向量对象
   * @param {Function} nextFloat 伪随机数生成函数
   * @returns {Object} 采样到的点坐标对象
   */ 
  samplePolygonPoint(polygon, originVec, nextFloat) {
    let minX = Infinity;
    let maxX = -Infinity;
    let minZ = Infinity;
    let maxZ = -Infinity;
    polygon.forEach(vertex => {
      minX = Math.min(minX, vertex.x);
      maxX = Math.max(maxX, vertex.x);
      minZ = Math.min(minZ, vertex.z);
      maxZ = Math.max(maxZ, vertex.z);
    });

    let tries = 0;
    const maxTries = 64;
    let result = { ...originVec };
    while (tries < maxTries) {
      const x = minX + nextFloat() * (maxX - minX);
      const z = minZ + nextFloat() * (maxZ - minZ);
      if (pointInPolygon2D(x, z, polygon)) {
        result = { x, y: polygon[0]?.y ?? originVec.y, z };
        break;
      }
      tries += 1;
    }
    return result;
  }
}
