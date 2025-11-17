import * as THREE from 'three';

/**
 * 基于种子的伪随机数，保证多环境一致性
 */
function createRng(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    // eslint-disable-next-line operator-assignment
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function toVector3(input) {
  if (!input) {
    return new THREE.Vector3(0, 0, 0);
  }
  if (input.isVector3) {
    return input.clone();
  }
  const { x = 0, y = 0, z = 0 } = input;
  return new THREE.Vector3(x, y, z);
}

function toVector3Array(points) {
  if (!Array.isArray(points)) {
    return null;
  }
  return points
    .map((pt) => toVector3(pt))
    .filter((vec) => Number.isFinite(vec.x) && Number.isFinite(vec.y) && Number.isFinite(vec.z));
}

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

function barycentricSample(u, v) {
  const sqrtU = Math.sqrt(u);
  const a = 1 - sqrtU;
  const b = v * sqrtU;
  return { a, b, c: 1 - a - b };
}

export class ScatterManager {
  config;

  instances = [];

  rng = Math.random;

  meshInfoCache = new WeakMap();

  constructor(config) {
    this.config = { ...config };
    if (typeof config.seed === 'number') {
      this.rng = createRng(config.seed);
    }
  }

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
      meshTargets,
      alignToNormal = false,
    } = this.config;

    const instances = [];
    if (!presets.length || count <= 0 || (radius ?? 0) < 0) {
      this.instances = instances;
      return instances;
    }

    const nextFloat = this.rng;
    const scaleSpan = Math.max(0, scale.max - scale.min);
    const originVec = toVector3(origin);
    const rectWidth = areaSize?.width ?? radius * 2;
    const rectHeight = areaSize?.height ?? radius * 2;
    const polygonPoints = toVector3Array(polygon);

    for (let i = 0; i < count; i++) {
      const preset = presets[Math.floor(nextFloat() * presets.length) % presets.length];
      let quaternion = null;
      let position;
      let surfaceNormal = null;

      if (distribution === 'rect') {
        const x = originVec.x + (nextFloat() - 0.5) * rectWidth;
        const z = originVec.z + (nextFloat() - 0.5) * rectHeight;
        position = new THREE.Vector3(x, originVec.y, z);
      } else if (distribution === 'polygon' && polygonPoints?.length >= 3) {
        position = this.samplePolygonPoint(polygonPoints, originVec, nextFloat);
      } else if (distribution === 'curve' && curve?.curve) {
        position = this.sampleCurvePoint(curve, nextFloat);
      } else if (distribution === 'mesh' && meshTargets?.length) {
        const sample = this.sampleMeshPoint(meshTargets, nextFloat);
        position = sample?.position ?? originVec.clone();
        surfaceNormal = sample?.normal ?? null;
        if (alignToNormal && surfaceNormal) {
          quaternion = this.alignRotationToNormal(rotation, nextFloat, surfaceNormal);
        }
      } else {
        const r = minRadius + nextFloat() * Math.max(0, radius - minRadius);
        const theta = nextFloat() * Math.PI * 2;
        position = new THREE.Vector3(
          originVec.x + Math.cos(theta) * r,
          originVec.y,
          originVec.z + Math.sin(theta) * r,
        );
      }

      if (!quaternion) {
        if (rotation === 'randomY') {
          quaternion = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, nextFloat() * Math.PI * 2, 0));
        } else {
          quaternion = new THREE.Quaternion();
        }
      }

      const uniformScale = scale.min + scaleSpan * nextFloat();
      const scaleVector = new THREE.Vector3(uniformScale, uniformScale, uniformScale);

      instances.push({
        id: `${preset}-${i}`,
        preset,
        position,
        rotation: quaternion,
        scale: scaleVector,
        normal: surfaceNormal,
      });
    }

    this.instances = instances;
    return instances;
  }

  alignRotationToNormal(rotationMode, nextFloat, normal) {
    const up = new THREE.Vector3(0, 1, 0);
    const normalQuat = new THREE.Quaternion();
    if (normal && normal.lengthSq() > 0.0001) {
      normalQuat.setFromUnitVectors(up, normal.clone().normalize());
    }
    if (rotationMode === 'randomY') {
      const randomYaw = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, nextFloat() * Math.PI * 2, 0));
      return normalQuat.multiply(randomYaw);
    }
    return normalQuat;
  }

  samplePolygonPoint(polygon, originVec, nextFloat) {
    let minX = Infinity;
    let maxX = -Infinity;
    let minZ = Infinity;
    let maxZ = -Infinity;
    polygon.forEach((vertex) => {
      minX = Math.min(minX, vertex.x);
      maxX = Math.max(maxX, vertex.x);
      minZ = Math.min(minZ, vertex.z);
      maxZ = Math.max(maxZ, vertex.z);
    });

    let tries = 0;
    const maxTries = 64;
    let candidate = new THREE.Vector3(originVec.x, polygon[0]?.y ?? originVec.y, originVec.z);
    while (tries < maxTries) {
      const x = minX + nextFloat() * (maxX - minX);
      const z = minZ + nextFloat() * (maxZ - minZ);
      if (pointInPolygon2D(x, z, polygon)) {
        candidate.set(x, polygon[0]?.y ?? originVec.y, z);
        break;
      }
      tries += 1;
    }
    return candidate.clone();
  }

  sampleCurvePoint(curveConfig, nextFloat) {
    const { curve, width = 0 } = curveConfig;
    if (!curve) return new THREE.Vector3();
    const t = nextFloat();
    const basePoint = curve.getPoint(t);
    const tangent = curve.getTangent(t).setY(0);
    const fallback = new THREE.Vector3(1, 0, 0);
    const perpendicular = tangent.lengthSq() > 0.0001
      ? new THREE.Vector3(-tangent.z, 0, tangent.x).normalize()
      : fallback;
    const offset = (nextFloat() - 0.5) * width;
    return basePoint.clone().add(perpendicular.multiplyScalar(offset));
  }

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
      .copy(a).multiplyScalar(bary.a)
      .addScaledVector(b, bary.b)
      .addScaledVector(c, bary.c);

    const normal = new THREE.Vector3().crossVectors(
      new THREE.Vector3().subVectors(b, a),
      new THREE.Vector3().subVectors(c, a),
    ).normalize();

    point.applyMatrix4(mesh.matrixWorld);
    const worldNormal = normal.applyMatrix3(new THREE.Matrix3().getNormalMatrix(mesh.matrixWorld)).normalize();

    return { position: point, normal: worldNormal };
  }

  getMeshInfo(mesh) {
    if (!mesh?.geometry) return null;
    const cached = this.meshInfoCache.get(mesh.geometry);
    if (cached) return cached;

    const geometry = mesh.geometry;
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
      totalArea,
    };
    this.meshInfoCache.set(mesh.geometry, info);
    return info;
  }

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

  getInstances() {
    return this.instances;
  }

  updateConfig(config) {
    this.config = { ...this.config, ...config };
    if (typeof config.seed === 'number') {
      this.rng = createRng(config.seed);
    }
  }
}

export default ScatterManager;
