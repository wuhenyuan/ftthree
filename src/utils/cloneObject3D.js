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
    material.color.set('#ffffff');
    material.metalness = 0;
    material.roughness = 1;
    material.needsUpdate = true;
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
  const cloneLookup = new Map();
  const cloneUUIDLookup = new Map();
  const cloneMaterialLookup = new Map();

  const clone = source.clone();

  if (!source.boxLocal || source.boxLocal.isEmpty()) {
    // 如果没有设置包围盒，则使用克隆的包围盒
    ObjectUtils.utilsSetBoxLocal(source);
  }

  let dels = [];

  parallelTraverse(source, clone, (sourceNode, clonedNode) => {
    if (sourceNode.ignoreTraverse) {
      dels.push(clonedNode);
      return;
    }

    // eslint-disable-next-line no-param-reassign
    clonedNode.boxLocal = sourceNode.boxLocal;
    cloneLookup.set(sourceNode, clonedNode);
  });

  source.traverse(sourceNode => {
    if (sourceNode.ignoreTraverse) return;
    const clonedNode = cloneLookup.get(sourceNode);

    if (!clonedNode) {
      throw new Error(
        `找不到的克隆节点 ${sourceNode.nodeName || sourceNode.type} "${sourceNode.name}"`
      );
    }

    if (preserveUUIDs) {
      clonedNode.uuid = sourceNode.uuid;
    }

    cloneUUIDLookup.set(sourceNode.uuid, clonedNode.uuid);

    if (clonedNode.isMesh) {
      ObjectUtils.utilsTraverseMaterial(sourceNode.material, mtl =>
        setCloneMaterialLookup(cloneMaterialLookup, mtl)
      );
    }
  });

  source.traverse(sourceNode => {
    const clonedNode = cloneLookup.get(sourceNode);

    if (!clonedNode) {
      return;
    }

    if (sourceNode.animations) {
      // 2023.11.27暂关闭克隆动画
      // clonedNode.animations = sourceNode.animations.map((animationClip) =>
      //   cloneAnimationClip(animationClip, cloneUUIDLookup)
      // );
    }

    if (sourceNode.isMesh) {
      ObjectUtils.utilsTraverseMaterial(clonedNode.material, (mtl, i) => {
        if (cloneMaterialLookup.has(mtl)) {
          if (i !== undefined) {
            clonedNode.material[i] = cloneMaterialLookup.get(mtl);
          } else {
            clonedNode.material = cloneMaterialLookup.get(mtl);
          }

          clonedNode._parent = clonedNode.parent;
          clonedNode._getDefaultMaterial(); // add default
        }
      });
    }

    if (!sourceNode.isSkinnedMesh) return;

    // clone 蒙皮网格 （骨架+骨骼）
    const sourceBones = sourceNode.skeleton.bones;

    clonedNode.skeleton = sourceNode.skeleton.clone();

    clonedNode.skeleton.bones = sourceBones.map(sourceBone => {
      if (!cloneLookup.has(sourceBone)) {
        throw new Error('所需的骨骼不是给定对象的后代。');
      }

      return cloneLookup.get(sourceBone);
    });

    clonedNode.bind(clonedNode.skeleton, sourceNode.bindMatrix);
  });

  dels.forEach(el => {
    if (el.removeFromParent) el.removeFromParent();
  });

  cloneLookup.clear();
  cloneUUIDLookup.clear();
  cloneMaterialLookup.clear();
  dels = null;

  return clone;
}
