import * as THREE from 'three';

const _tempPosition = new THREE.Vector3();

/** 克隆 Float32Array
 * @param {*} source 源数据
 * @returns {Float32Array|null} 克隆结果
 */
function cloneFloat32Array(source) {
  if (!source) {
    return null;
  }
  if (source instanceof Float32Array) {
    return new Float32Array(source);
  }
  if (ArrayBuffer.isView(source)) {
    return new Float32Array(source.buffer.slice(source.byteOffset, source.byteOffset + source.byteLength));
  }
  if (Array.isArray(source)) {
    return new Float32Array(source);
  }
  return null;
}

/** 克隆 Uint32Array
 * @param {*} source 源数据
 * @returns {Uint32Array|null} 克隆结果
 */
function cloneUint32Array(source) {
  if (!source) {
    return null;
  }
  if (source instanceof Uint32Array) {
    return new Uint32Array(source);
  }
  if (ArrayBuffer.isView(source)) {
    return new Uint32Array(source.buffer.slice(source.byteOffset, source.byteOffset + source.byteLength));
  }
  if (Array.isArray(source)) {
    return new Uint32Array(source);
  }
  return null;
}

/** 序列化网格节点
 * @param {THREE.Mesh} node 网格节点
 * @returns {Object|null} 序列化数据对象
 */
export function serializeMesh(node) {
  if (!node || !node.isMesh || !node.geometry) return null;
  const {geometry} = node;
  const positionAttr = geometry.getAttribute('position');
  if (!positionAttr) return null;

  const vertexCount = positionAttr.count;
  const positions = new Float32Array(vertexCount * 3);
  let minX = Infinity;
  let minY = Infinity;
  let minZ = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  let maxZ = -Infinity;

  for (let i = 0; i < vertexCount; i += 1) {
    _tempPosition.fromBufferAttribute(positionAttr, i);
    _tempPosition.applyMatrix4(node.matrixWorld);
    const idx = i * 3;
    positions[idx] = _tempPosition.x;
    positions[idx + 1] = _tempPosition.y;
    positions[idx + 2] = _tempPosition.z;
    if (_tempPosition.x < minX) minX = _tempPosition.x;
    if (_tempPosition.y < minY) minY = _tempPosition.y;
    if (_tempPosition.z < minZ) minZ = _tempPosition.z;
    if (_tempPosition.x > maxX) maxX = _tempPosition.x;
    if (_tempPosition.y > maxY) maxY = _tempPosition.y;
    if (_tempPosition.z > maxZ) maxZ = _tempPosition.z;
  }

  let indices = null;
  if (geometry.index?.array?.length) {
    indices = new Uint32Array(geometry.index.array.length);
    indices.set(geometry.index.array);
  }

  return {
    uuid: node.uuid,
    positions,
    indices,
    matrix: new Float32Array(node.matrixWorld.elements),
    bounds: {
      min: { x: minX, y: minY, z: minZ },
      max: { x: maxX, y: maxY, z: maxZ }
    }
  };
}

/** 反序列化网格数据
 * @param {Object} data 序列化数据对象
 * @returns {Object|null} 反序列化结果对象
 */
export function deserializeMesh(data) {
  if (!data) return null;
  const matrix = data.matrix
    ? new THREE.Matrix4().fromArray(
        data.matrix instanceof Float32Array
          ? data.matrix
          : new Float32Array(data.matrix)
      )
    : new THREE.Matrix4();
  return {
    uuid: data.uuid,
    positions: cloneFloat32Array(data.positions),
    indices: cloneUint32Array(data.indices),
    matrix,
    bounds: data.bounds
      ? {
          min: { x: Number(data.bounds.min?.x) || 0, y: Number(data.bounds.min?.y) || 0, z: Number(data.bounds.min?.z) || 0 },
          max: { x: Number(data.bounds.max?.x) || 0, y: Number(data.bounds.max?.y) || 0, z: Number(data.bounds.max?.z) || 0 }
        }
      : null
  };
}
