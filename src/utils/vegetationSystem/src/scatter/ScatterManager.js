import * as THREE from 'three';
import ScatterGeneratorCore from '../core/ScatterGenerator';

/** 创建伪随机数生成器
 * @param {} seed 随机数种子
 * @returns
 */
function createRng(seed) {
  if (typeof seed !== 'number') {
    return () => Math.random();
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

/** 重心坐标采样
 * @param {number} u
 * @param {number} v
 * @returns
 */
function barycentricSample(u, v) {
  const sqrtU = Math.sqrt(u);
  const a = 1 - sqrtU;
  const b = v * sqrtU;
  return { a, b, c: 1 - a - b };
}

/**
 * 散布管理器，负责根据配置生成散布实例。
 */
export class ScatterManager {
  config;

  instances = [];

  meshInfoCache = new WeakMap();

  constructor(config) {
    this.config = { ...config };
    this.core = new ScatterGeneratorCore(config);
    this.rng = createRng(config.seed);
  }

  /**
   *  生成散布实例数据
   * @returns
   */
  generate() {
    const { distribution, meshTargets, alignToNormal = false } = this.config;

    if (distribution === 'mesh' && meshTargets?.length) {
      this.instances = this.generateFromMesh(meshTargets, alignToNormal);
      return this.instances;
    }

    this.instances = this.core.generate().map(entry => {
      const quaternion = entry.rotation?.y
        ? new THREE.Quaternion().setFromEuler(new THREE.Euler(0, entry.rotation.y, 0))
        : new THREE.Quaternion();
      return {
        id: entry.id,
        preset: entry.preset,
        position: new THREE.Vector3(entry.position.x, entry.position.y, entry.position.z),
        rotation: quaternion,
        scale: new THREE.Vector3(entry.scale.x, entry.scale.y, entry.scale.z),
        normal: null
      };
    });
    return this.instances;
  }

  /**
   *  从网格上生成散布实例
   * @param {*} meshTargets - 网格目标数组
   * @param {*} alignToNormal - 是否对齐法线
   * @returns  散布实例数组
   */
  generateFromMesh(meshTargets, alignToNormal) {
    const { presets = [], count = 0 } = this.config;
    const instances = [];
    const random = this.rng;
    for (let i = 0; i < count; i++) {
      const preset = presets[Math.floor(random() * presets.length) % presets.length];
      const sample = this.sampleMeshPoint(meshTargets, random);
      if (!sample) continue;
      let quaternion = new THREE.Quaternion();
      if (alignToNormal && sample.normal) {
        quaternion = this.alignRotationToNormal('randomY', random(), sample.normal);
      }
      instances.push({
        id: `${preset}-${i}`,
        preset,
        position: sample.position,
        rotation: quaternion,
        scale: new THREE.Vector3(1, 1, 1),
        normal: sample.normal
      });
    }
    return instances;
  }

  /** 根据法线对齐旋转
   * @param {string} rotationMode 旋转模式
   * @param {number} nextFloat 随机数
   * @param {THREE.Vector3} normal 法线向量
   * @returns {THREE.Quaternion} 对齐后的四元数
   */
  alignRotationToNormal(rotationMode, nextFloat, normal) {
    const up = new THREE.Vector3(0, 1, 0);
    const normalQuat = new THREE.Quaternion();
    if (normal && normal.lengthSq() > 0.0001) {
      normalQuat.setFromUnitVectors(up, normal.clone().normalize());
    }
    if (rotationMode === 'randomY') {
      const randomYaw = new THREE.Quaternion().setFromEuler(
        new THREE.Euler(0, nextFloat * Math.PI * 2, 0)
      );
      return normalQuat.multiply(randomYaw);
    }
    return normalQuat;
  }

  /** 在曲线上采样点
   * @param {Object} curveConfig 曲线配置对象
   * @param {number} nextFloat 随机数
   * @returns {THREE.Vector3} 采样到的点坐标
   */
  sampleCurvePoint(curveConfig, nextFloat) {
    const { curve, width = 0 } = curveConfig;
    if (!curve) return new THREE.Vector3();
    const t = nextFloat;
    const basePoint = curve.getPoint(t);
    const tangent = curve.getTangent(t).setY(0);
    const fallback = new THREE.Vector3(1, 0, 0);
    const perpendicular =
      tangent.lengthSq() > 0.0001
        ? new THREE.Vector3(-tangent.z, 0, tangent.x).normalize()
        : fallback;
    const offset = (nextFloat - 0.5) * width;
    return basePoint.clone().add(perpendicular.multiplyScalar(offset));
  }

  /** 在网格上采样点
   * @param {Array} meshTargets 网格目标数组
   * @param {Function} nextFloat 随机数生成函数
   * @returns {Object} 采样到的点和法线
   */
  sampleMeshPoint(meshTargets, nextFloat) {
    const mesh = meshTargets[Math.floor(nextFloat() * meshTargets.length) % meshTargets.length];
    if (!mesh) return null;
    const info = this.getMeshInfo(mesh);
    if (!info || !info.totalArea) return null;
    const randomArea = nextFloat() * info.totalArea;
    const triIndex = this.searchTriangleIndex(info.cumulativeAreas, randomArea);
    if (triIndex < 0) return null;

    const { positions, indices } = info;
    const ia = indices ? indices[triIndex * 3] : triIndex * 3;
    const ib = indices ? indices[triIndex * 3 + 1] : triIndex * 3 + 1;
    const ic = indices ? indices[triIndex * 3 + 2] : triIndex * 3 + 2;
    const a = new THREE.Vector3().fromBufferAttribute(positions, ia);
    const b = new THREE.Vector3().fromBufferAttribute(positions, ib);
    const c = new THREE.Vector3().fromBufferAttribute(positions, ic);

    const bary = barycentricSample(nextFloat(), nextFloat());
    const point = new THREE.Vector3()
      .copy(a)
      .multiplyScalar(bary.a)
      .addScaledVector(b, bary.b)
      .addScaledVector(c, bary.c);

    const normal = new THREE.Vector3()
      .crossVectors(new THREE.Vector3().subVectors(b, a), new THREE.Vector3().subVectors(c, a))
      .normalize();

    point.applyMatrix4(mesh.matrixWorld);
    const worldNormal = normal
      .applyMatrix3(new THREE.Matrix3().getNormalMatrix(mesh.matrixWorld))
      .normalize();

    return { position: point, normal: worldNormal };
  }

  /** 获取网格信息缓存
   * @param {THREE.Mesh} mesh 网格对象
   * @returns {Object} 网格信息对象
   */
  getMeshInfo(mesh) {
    if (!mesh?.geometry) return null;
    const cached = this.meshInfoCache.get(mesh.geometry);
    if (cached) return cached;

    const { geometry } = mesh;
    const positions = geometry.getAttribute('position');
    if (!positions) return null;

    let indices = geometry.index?.array || null;
    if (!indices) {
      indices = new Uint32Array(positions.count);
      for (let i = 0; i < positions.count; i += 1) {
        indices[i] = i;
      }
    }

    const triCount = indices.length / 3;
    const cumulativeAreas = new Float32Array(triCount);
    let totalArea = 0;
    const a = new THREE.Vector3();
    const b = new THREE.Vector3();
    const c = new THREE.Vector3();
    const ab = new THREE.Vector3();
    const ac = new THREE.Vector3();

    for (let i = 0; i < triCount; i++) {
      const ia = indices[i * 3];
      const ib = indices[i * 3 + 1];
      const ic = indices[i * 3 + 2];
      a.fromBufferAttribute(positions, ia);
      b.fromBufferAttribute(positions, ib);
      c.fromBufferAttribute(positions, ic);
      ab.subVectors(b, a);
      ac.subVectors(c, a);
      const area = ab.cross(ac).length() * 0.5;
      totalArea += area;
      cumulativeAreas[i] = totalArea;
    }

    const info = {
      mesh,
      geometry,
      positions,
      indices,
      cumulativeAreas,
      totalArea
    };
    this.meshInfoCache.set(mesh.geometry, info);
    return info;
  }

  /** 二分法搜索三角形索引
   * @param {Float32Array} cumulativeAreas 累积面积数组
   * @param {number} value 随机面积值
   * @returns {number} 三角形索引
   */
  searchTriangleIndex(cumulativeAreas, value) {
    let low = 0;
    let high = cumulativeAreas.length - 1;
    while (low <= high) {
      const mid = (low + high) >> 1;
      const area = cumulativeAreas[mid];
      if (area >= value) {
        if (mid === 0 || cumulativeAreas[mid - 1] < value) {
          return mid;
        }
        high = mid - 1;
      } else {
        low = mid + 1;
      }
    }
    return cumulativeAreas.length - 1;
  }

  /** 获取生成的散布实例
   * @returns {Array} 散布实例数组
   */
  getInstances() {
    return this.instances;
  }

  /** 更新配置并重新生成散布实例
   * @param {Object} config 新的配置对象
   */
  updateConfig(config) {
    this.config = { ...this.config, ...config };
    this.core = new ScatterGeneratorCore(this.config);
    this.rng = createRng(this.config.seed);
  }
}

export default ScatterManager;
