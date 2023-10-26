import { Matrix4 } from 'three';

/**
 * 增加数组元素
 *
 * @param arr
 * @param node
 */
export function utilsArrAdd(arr, node) {
  const i = arr.indexOf(node);
  if (i === -1) arr.push(node);
  return i;
}

/**
 * @param obj
 */
export function utilsDeepClone(obj) {
  return JSON.parse(JSON.stringify(obj));
}

/**
 * @param map
 */
export function updateUvTransform(map) {
  const tempMatrix4 = new Matrix4();
  if (map.matrixAutoUpdate === true) {
    map.updateMatrix();
  }
  const me = map.matrix.elements;
  tempMatrix4.set(
    me[0],
    me[3],
    0,
    me[6],
    me[1],
    me[4],
    0,
    me[7],
    me[2],
    me[5],
    0,
    me[8],
    0,
    0,
    0,
    1
  );

  return tempMatrix4;
}
