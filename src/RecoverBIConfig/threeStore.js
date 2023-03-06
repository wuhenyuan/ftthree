/*
 * @Description:
 * @Autor: xjh
 * @Date: 2023-02-28 17:58:21
 * @LastEditors: xjh
 * @LastEditTime: 2023-02-28 17:59:15
 */
import { Vector3, Vector2, Matrix4 } from 'three';

class ThreeStore {
  constructor() {
    const scope = this;
    scope.utils_dirX = new Vector3(1, 0, 0);
    scope.utils_dirY = new Vector3(0, 1, 0);
    scope.utils_dirZ = new Vector3(0, 0, 1);

    scope.utils_EPS = 0.000001; // 误差阀值

    // eslint-disable-next-line no-underscore-dangle
    scope._identity = new Matrix4();

    scope.tempV3 = new Vector3();
    scope.tempV2 = new Vector2();

    scope.tempSize = new Vector3();
    scope.tempCenter = new Vector3();

    scope.xAxis = new Vector3();
    scope.yAxis = new Vector3();
    scope.zAxis = new Vector3();

    scope.tempM4 = new Matrix4();
  }
}

const TStore = new ThreeStore();

export default TStore;
