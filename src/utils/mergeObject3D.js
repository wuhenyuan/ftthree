import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils';

/**
 * 拷贝一个 Object3D（保留变换、结构），仅保留有贴图的 Mesh
 *
 * @param {THREE.Object3D} obj 
 * @returns {THREE.Object3D|null}
 */
function cloneHierarchyWithTexturedMeshes(obj) {
  let cloned = null;

  if (obj.isMesh && obj.material && !Array.isArray(obj.material) && obj.material.map) {
    cloned = obj.clone();
    cloned.geometry = obj.geometry.clone();
    cloned.material = obj.material.clone();
    cloned.applyMatrix4(obj.matrixWorld);
    cloned.matrixAutoUpdate = false;
    return cloned;
  }

  const children = [];
  obj.children.forEach((child) => {
    const clonedChild = cloneHierarchyWithTexturedMeshes(child);
    if (clonedChild) {
      children.push(clonedChild);
    }
  });

  if (children.length > 0) {
    cloned = new THREE.Group();
    cloned.name = obj.name;
    children.forEach((c) => cloned.add(c));
    return cloned;
  }

  return null;
}


export const mergeMap = new Map();

/**
 * 合并无贴图的 Mesh + 保留有贴图的 Mesh 层级，输出新 group
 *
 * @param {THREE.Group} group
 * @param url
 * @returns {THREE.Group}
 */
export default function extractAndMergeMeshesPreserveHierarchy(group, url) { 
  if (mergeMap.has(url)) return mergeMap.get(url);
  const resultGroup = new THREE.Group();
  const geometriesWithColor = [];
  group.updateMatrixWorld(true);

  group.traverse((child) => {
    if (child.isMesh && child.material && !Array.isArray(child.material)) {
      const {material} = child;
      if (!material.map) {
        // 无贴图 Mesh：准备合并
        const mesh = child;
        const color = material.color ? material.color.clone() : new THREE.Color(0xffffff);
        const {geometry} = mesh;
        const positionAttr = geometry.getAttribute('position');
        const {count} = positionAttr;
        const colorArray = new Float32Array(count * 3);
        for (let i = 0; i < count; i++) {
          colorArray[i * 3 + 0] = color.r;
          colorArray[i * 3 + 1] = color.g;
          colorArray[i * 3 + 2] = color.b;
        }
        geometry.setAttribute('color', new THREE.BufferAttribute(colorArray, 3));
        geometry.applyMatrix4(mesh.matrixWorld);
        geometriesWithColor.push(geometry);
      } else{
        const clone = child.clone();
        // 保持世界矩阵
        clone.applyMatrix4(child.matrixWorld);
        // clone.matrixAutoUpdate = false;

        resultGroup.add(clone);
      }
    }
  });

  if (geometriesWithColor.length > 0) {
    const mergedGeometry = mergeGeometries(geometriesWithColor);
    const mergedMaterial = new THREE.MeshStandardMaterial({ vertexColors: true, metalness: 0.5, roughness: 0.5, side: 0 });
    const mergedMesh = new THREE.Mesh(mergedGeometry, mergedMaterial);
    mergedMesh.name = 'MergedUntexturedMeshes';
    // mergedMesh.matrixAutoUpdate = false;
    resultGroup.add(mergedMesh);
  }

  // 添加保留层级结构的有贴图部分
//   const texturedPart = cloneHierarchyWithTexturedMeshes(group);
//   if (texturedPart) {
//     resultGroup.add(texturedPart);
//   }

  mergeMap.set(url, resultGroup);

  return resultGroup;
}
