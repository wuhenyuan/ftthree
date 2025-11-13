import * as THREE from 'three';

const sphere = new THREE.Sphere();

/**
 * 计算对象的包围球，递归遍历所有 Mesh。
 */
export function computeObjectBoundingSphere(
  obj: THREE.Object3D,
  target = new THREE.Sphere(),
  forceComputeBoundingSphere = false,
): THREE.Sphere {
  target.makeEmpty();
  traverse(obj);
  return target;

  function traverse(node: THREE.Object3D): void {
    if ((node as THREE.Mesh).isMesh) {
      const mesh = node as THREE.Mesh;
      const geometry = mesh.geometry;
      if (forceComputeBoundingSphere || !geometry.boundingSphere) {
        geometry.computeBoundingSphere();
      }

      sphere.copy(geometry.boundingSphere!).applyMatrix4(mesh.matrixWorld);
      target.union(sphere);
    }

    for (const child of node.children) {
      traverse(child);
    }
  }
}

