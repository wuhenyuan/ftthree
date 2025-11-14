import * as THREE from 'three';

const sphere = new THREE.Sphere();

/**
 * 计算对象的包围球，递归遍历所有 Mesh。
 */
export function computeObjectBoundingSphere(
  obj,
  target = new THREE.Sphere(),
  forceComputeBoundingSphere = false,
) {
  target.makeEmpty();
  traverse(obj);
  return target;

  function traverse(node) {
    if (node.isMesh) {
      const mesh = node;
      const geometry = mesh.geometry;
      if (forceComputeBoundingSphere || !geometry.boundingSphere) {
        geometry.computeBoundingSphere();
      }

      sphere.copy(geometry.boundingSphere).applyMatrix4(mesh.matrixWorld);
      target.union(sphere);
    }

    for (const child of node.children) {
      traverse(child);
    }
  }
}

