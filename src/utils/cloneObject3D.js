// import { PropertyBinding, AnimationClip } from 'three';
import ObjectUtils from './ObjectUtils';

/**
 * @param a
 * @param b
 * @param callback
 */
function parallelTraverse(a, b, callback) {
  callback(a, b);

  for (let i = 0; i < a.children.length; i++) {
    parallelTraverse(a.children[i], b.children[i], callback);
  }
}
// 支持以下PropertyBinding路径格式:
// uuid.propertyName
// uuid.propertyName [propertyIndex]
// uuid.objectName [objectIndex] .propertyName [propertyIndex]
// 不支持使用object3D名称或父节点的属性绑定
// function cloneKeyframeTrack(sourceKeyframeTrack, cloneUUIDLookup) {
//   const {
//     nodeName: uuid,
//     objectName,
//     objectIndex,
//     propertyName,
//     propertyIndex
//   } = PropertyBinding.parseTrackName(sourceKeyframeTrack.name);

//   let path = '';

//   if (uuid !== undefined) {
//     const clonedUUID = cloneUUIDLookup.get(uuid);

//     if (clonedUUID === undefined) {
//       throw new Error(
//         `错误克隆模型。无法找到有uuid的KeyframeTrack目标: "${uuid}"`
//       );
//     }

//     path += clonedUUID;
//   }

//   if (objectName !== undefined) {
//     path += `.${  objectName}`;
//   }

//   if (objectIndex !== undefined) {
//     path += `[${  objectIndex  }]`;
//   }

//   if (propertyName !== undefined) {
//     path += `.${  propertyName}`;
//   }

//   if (propertyIndex !== undefined) {
//     path += `[${  propertyIndex  }]`;
//   }

//   const clonedKeyframeTrack = sourceKeyframeTrack.clone();
//   clonedKeyframeTrack.name = path;

//   return clonedKeyframeTrack;
// }

// 克隆动画剪辑
// function cloneAnimationClip(sourceAnimationClip, cloneUUIDLookup) {
//   const clonedTracks = sourceAnimationClip.tracks.map((keyframeTrack) =>
//     cloneKeyframeTrack(keyframeTrack, cloneUUIDLookup)
//   );
//   return new AnimationClip(
//     sourceAnimationClip.name,
//     sourceAnimationClip.duration,
//     clonedTracks
//   );
// }

// 克隆材质
/**
 * @param sourceMaterial
 */
function cloneMaterial(sourceMaterial) {
  if ( sourceMaterial._isMergeMaterial ) return sourceMaterial
  return sourceMaterial.clone();
}

/**
 * @param cloneMaterialLookup
 * @param material
 */
function setCloneMaterialLookup(cloneMaterialLookup, material) {
  if (cloneMaterialLookup.has(material)) {
    // console.log('所需材质已被克隆');
    return;
  }
  if (material.name.includes('金属_白')) {
    material.color.r = 1;
    material.color.g = 1;
    material.color.b = 1;
    material.metalness = 0;
    material.roughness = 1;
    // material.needsUpdate = true;
  }

  material.forceSinglePass = true;
  cloneMaterialLookup.set(material, cloneMaterial(material));
}

// 克隆3D对象
/**
 * @param source
 * @param preserveUUIDs
 */
export default function cloneObject3D(source, preserveUUIDs) {
  const clone = source.clone();
  const cloneLookup = new Map();
  const cloneUUIDLookup = new Map();
  const cloneMaterialLookup = new Map();
  const dels = [];

  if (!source.boxLocal || source.boxLocal.isEmpty()) {
    ObjectUtils.utilsSetBoxLocal(source);
  }

  const skinnedToFix = [];  // ⭐ 新增：SkinnedMesh 延迟处理队列

  // 第一遍遍历（同步结构、材质、骨骼节点被加入 cloneLookup）
  parallelTraverse(source, clone, (sourceNode, clonedNode) => {

    if (sourceNode.ignoreTraverse) {
      dels.push(clonedNode);
      return;
    }

    clonedNode.boxLocal = sourceNode.boxLocal;

    cloneLookup.set(sourceNode, clonedNode);

    if (preserveUUIDs) clonedNode.uuid = sourceNode.uuid;

    cloneUUIDLookup.set(sourceNode.uuid, clonedNode.uuid);

    if (sourceNode.isMesh) {
      ObjectUtils.utilsTraverseMaterial(sourceNode.material, mtl =>
        setCloneMaterialLookup(cloneMaterialLookup, mtl)
      );
      ObjectUtils.utilsTraverseMaterial(clonedNode.material, (mtl, i) => {
        if (cloneMaterialLookup.has(mtl)) {
          const clonedMtl = cloneMaterialLookup.get(mtl);
          if (i !== undefined) clonedNode.material[i] = clonedMtl;
          else clonedNode.material = clonedMtl;
        }
      });

      clonedNode._parent = clonedNode.parent;
      clonedNode._getDefaultMaterial?.();
    }

    // -----------------------------
    // ⭐ SkinnedMesh 推迟到第二遍处理
    // -----------------------------
    if (sourceNode.isSkinnedMesh) {
      skinnedToFix.push([sourceNode, clonedNode]);
    }

  });

  // 清除 ignoreTraverse 的节点
  for (const node of dels) {
    node.removeFromParent?.();
  }

  // 第二遍：修复 SkinnedMesh（此时所有 bones 已进入 cloneLookup）
  for (const [sourceNode, clonedNode] of skinnedToFix) {
    const sourceBones = sourceNode.skeleton.bones;

    const newSkeleton = sourceNode.skeleton.clone();
    newSkeleton.bones = sourceBones.map(sourceBone => {
      const boneClone = cloneLookup.get(sourceBone);
      if (!boneClone) {
        throw new Error(`骨骼 ${sourceBone.name} 不是 source 的后代，无法克隆`);
      }
      return boneClone;
    });

    clonedNode.skeleton = newSkeleton;
    clonedNode.bind(newSkeleton, sourceNode.bindMatrix);
  }

  cloneLookup.clear();
  cloneUUIDLookup.clear();
  cloneMaterialLookup.clear();

  return clone;
}

