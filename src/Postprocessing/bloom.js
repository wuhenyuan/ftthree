/*
 * @Author: wenrongz 2920356983@qq.com
 * @Date: 2022-06-07 21:11:16
 * @LastEditors: wenrongz 2920356983@qq.com
 * @LastEditTime: 2023-07-13 09:42:19
 * @FilePath: \ftthree\src\Postprocessing\bloom.js
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
 */
import { Group, Sprite } from 'three';

/**
 * @description  对指定的“IoT设备图标”、“子模型元素”，高亮发辉光，突出显示。
 * @param {THREE.Scene} scene - 场景
 * @param {*} name -名称
 */
function bloom(scene, name) {
  const object = scene.getObjectByName(name);
  if ((object && object.isMesh) || (object && object instanceof Sprite)) {
    object.layers.enable(1);
  } else if (object instanceof Group) {
    object.traverse(child => {
      if (child.isMesh) {
        child.layers.enable(1);
      }
    });
  }
}

// eslint-disable-next-line import/prefer-default-export
export { bloom };
