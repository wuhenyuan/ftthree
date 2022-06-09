import * as THREE from 'three';

/**
 * @description  对指定的“IoT设备图标”、“子模型元素”，高亮发辉光，突出显示。
 * @param {THREE.Scene} scene - 场景
 * @param {*} name -名称
 */
function bloom(scene, name) {
  const object = scene.getObjectByName(name);
  if (object && object instanceof THREE.Mesh) {
    object.layers.enable(1);
  } else if (object instanceof THREE.Group) {
    object.traverse(child => {
      if (child instanceof THREE.Mesh) {
        child.layers.enable(1);
      }
    });
  }
}

// eslint-disable-next-line import/prefer-default-export
export { bloom };
