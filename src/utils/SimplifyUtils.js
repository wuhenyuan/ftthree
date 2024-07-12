import { Mesh, Line,BufferGeometry } from 'three';
import { SimplifyModifier } from 'three/examples/jsm/modifiers/SimplifyModifier';

/**
 * SimplifyUtils 类用于简化给定对象的对象几何形状
 */
export default class SimplifyUtils {
  /**
   * Gets simplified object.
   */
  static getSimplyfiedObject(object, simplifyRate) {
    if (!(object instanceof Mesh || object instanceof Line) || !object.geometry) {
      return object;
    }

    const modifier = new SimplifyModifier();
    const numberOfVerticesToRemove = this.getNumberOfVerticesToRemove(
      object.geometry,
      simplifyRate
    );
    if (numberOfVerticesToRemove > 0) {
      const clonedObj = object.clone(true);
      clonedObj.geometry = modifier.modify(clonedObj.geometry.clone(), numberOfVerticesToRemove); // don't need to dispose the cloned geometry?
      return clonedObj;
    }
    return object;
  }

  /**
   * 获取要删除的顶点数
   */
  static getNumberOfVerticesToRemove(geometry, simplifyRate) {
    let count = 0;
    if (geometry instanceof BufferGeometry) {
      if (geometry.index) {
        count = geometry.attributes.position.count;
      }
    }
    // if (count < 100) return 0 // don't simplify small objects
    const result = Math.floor(count * simplifyRate);
    if (count < 20) {
      return 0;
    }
    return result;
  }
}
