/*
 * @Author: wenrongz 2920356983@qq.com
 * @Date: 2023-05-17 16:49:26
 * @LastEditors: wenrongz 2920356983@qq.com
 * @LastEditTime: 2023-05-17 17:43:35
 * @FilePath: \ftthree\src\Handle\mathTool.js
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
 */
import { Vector3, Vector2 } from 'three';

/**
 * @description 三维坐标映射二维坐标，使二维div浮于指定三维目标上
 * @param {Viewer} viewer - 场景类
 * @param {Array} array -当前坐标数组，[x,y,z]。
 * @returns   实时返回二维坐标，x对应left，y对应bottom，'null'在视野外了
 */
function mapped3to2(viewer, array) {
  const halfWidth = viewer.canvas.clientWidth / 2;
  const halfHeight = viewer.canvas.clientHeight / 2;
  const objects = new Vector3(array[0], array[1], array[2]);

  const vector = objects.clone().project(viewer.camera);
  let newObj;

  const vector2 = new Vector3(0, 0, 0);
  vector2.copy(objects);
  const tempV = vector2
    .applyMatrix4(viewer.camera.matrixWorldInverse)
    .applyMatrix4(viewer.camera.projectionMatrix);

  if (Math.abs(tempV.x) > 1 || Math.abs(tempV.y) > 1 || Math.abs(tempV.z) > 1) {
    newObj = 'null';
  } else {
    newObj = new Vector2(vector.x * halfWidth + halfWidth, vector.y * halfHeight + halfHeight);
  }

  return newObj;
}

// eslint-disable-next-line import/prefer-default-export
export { mapped3to2 };
