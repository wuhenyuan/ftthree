import { Box3, Matrix4, Vector3, Quaternion } from 'three';
import { EPS } from '../../constants';

export default class Box3Mixin extends Box3 {
  constructor(min, max) {
    super(min, max);
    this.isBox3Mixin = true;
  }

  /**
   * 获取物体在自身坐标系下的包围盒
   *
   * @param object
   * @param withScale - 是否保持缩放
   * @param withRotation - 是否保持旋转
   * @param excludeTest - 计算包围盒时排除的物体
   * @param includeTest - 计算包围盒时指定的物体
   * @returns {Box3}
   */
  setFromObjectLocal(object, withScale, withRotation, excludeTest, includeTest) {
    const _object = object;
    if (_object) {
      const scale = _object.scale.clone();
      const rotation = _object.rotation.clone();
      if (!withScale) {
        if (Math.abs(scale.x) < EPS) scale.x = EPS;
        if (Math.abs(scale.y) < EPS) scale.y = EPS;
        if (Math.abs(scale.z) < EPS) scale.z = EPS;
      }

      const matrix = new Matrix4().compose(_object.position, _object.quaternion, scale);

      new Matrix4().decompose(_object.position, _object.quaternion, _object.scale);

      if (withScale) _object.scale.copy(scale);
      if (withRotation) _object.rotation.copy(rotation);

      const { parent } = _object;
      _object.parent = null;

      this.setFromObjectEX(_object, excludeTest, includeTest);

      matrix.decompose(_object.position, _object.quaternion, _object.scale);

      _object.parent = parent;
      _object.updateMatrix();
      _object.updateMatrixWorld();
    }

    return this;
  }

  /**
   * 合并两个包围盒
   * @param {*} v1
   * @param {*} v2
   * @returns
   */
  fixBox3MinMax(v1, v2) {
    return {
      min: new Vector3(Math.min(v1.x, v2.x), Math.min(v1.y, v2.y), Math.min(v1.z, v2.z)),
      max: new Vector3(Math.max(v1.x, v2.x), Math.max(v1.y, v2.y), Math.max(v1.z, v2.z))
    };
  }

  /**
   * 计算包围盒拓展版
   *
   * @param {Object3D} 3d对象
   * @param {Function} excludeTest-函数排除计算的物体
   * @param {Function} includeTest-函数指定计算的物体
   * @param object
   * @param excludeTest
   * @param includeTest
   */
  setFromObjectEX(object, excludeTest, includeTest) {
    this.makeEmpty();

    let i;
    let l;
    let obj;
    let stack = [];
    const v1 = new Vector3();
    if (object) {
      object.updateMatrixWorld(true);
      stack.push(object);
    }

    let geometry;
    while (stack.length) {
      obj = stack.shift();

      if (
        !obj ||
        // obj.isText ||
        obj.isWater ||
        (!obj.visible && obj !== object) ||
        (excludeTest && excludeTest(obj)) ||
        (includeTest && !includeTest(obj))
      ) {
        continue;
      }

      if (obj.GaussianSplattingNodeV2 && obj.model && obj.model.baseSplatTree) {
        const { matrixWorld } = obj.model;

        const { sceneMax, sceneMin } = obj.model.baseSplatTree?.subTrees[0];
        const minWorld = new Vector3(sceneMin.x, sceneMin.y, sceneMin.z).applyMatrix4(matrixWorld);
        const maxWorld = new Vector3(sceneMax.x, sceneMax.y, sceneMax.z).applyMatrix4(matrixWorld);
        const { min, max } = this.fixBox3MinMax(minWorld, maxWorld);
        const gaussianBox = new Box3(min, max);

        if (gaussianBox) {
          this.union(gaussianBox);
        }
        continue;
      }

      if (obj.geometry && obj.type.indexOf('Line') === -1) geometry = obj.geometry;
      else geometry = undefined;

      if (obj.boxLocal && !obj.boxLocal.isEmpty()) {
        this.union(obj.boxLocal.clone().applyMatrix4(obj.matrixWorld));
      } else {
        if (geometry !== undefined) {
          if (geometry.isGeometry) {
            for (i = 0, l = geometry.vertices.length; i < l; i++) {
              v1.copy(geometry.vertices[i]);
              v1.applyMatrix4(obj.matrixWorld);

              this.expandByPoint(v1);
            }
          } else if (geometry.isBufferGeometry) {
            const attribute = geometry.attributes.position;

            if (attribute !== undefined) {
              for (i = 0, l = attribute.count; i < l; i++) {
                v1.fromBufferAttribute(attribute, i).applyMatrix4(obj.matrixWorld);

                this.expandByPoint(v1);
              }
            }
          }
        }

        stack = stack.concat(obj.children);
      }
    }

    return this;
  }

  // // 由某个点放大缩小包围盒
  // zoomByPoint(point) {
  //   point.x > this.max.x && (this.max.x = point.x);
  //   this.min.min( point );
  // 	this.max.max( point );

  // 	return this;
  // }

  getSize(target = new Vector3()) {
    return this.isEmpty() ? target.set(0, 0, 0) : target.subVectors(this.max, this.min);
  }
}
