import { Material, Color } from 'three';

/**
 * @description 材质工具
 */
export default class MaterialUtils {
  /**
   * @description 材质对比
   */
  static materialEquals(m1, m2) {
    if (m1 === m2) {
      return true;
    }
    if (m1 instanceof Material && m2 instanceof Material) {
      if (m1.name === m2.name && m1.name && m2.name) {return true;}
      else {
        const result =
          m1.type === m2.type &&
          m1.alphaTest === m2.alphaTest &&
          m1.opacity === m2.opacity &&
          m1.side === m2.side &&
          m1.visible === m2.visible &&
          m1.name === m2.name &&
          m1.transparent === m2.transparent &&
          this.colorEquals(m1.color, m2.color) &&
          this.colorEquals(m1.emissive, m2.emissive) &&
          m1.roughness === m2.roughness &&
          m1.metalness === m2.metalness &&
          m1.alphaMap === m2.alphaMap;
        return result;
      }
    }
    return false;
  }

  /**
   * 比较两种材质，可以是材质或材质数组
   */
  static materialsEquals(m1, m2) {
    if (m1 === m2) {
      return true;
    } else if (Array.isArray(m1) && Array.isArray(m2) && m1.length === m2.length) {
      for (let i = 0; i < m1.length; ++i) {
        if (!this.materialEquals(m1[i], m2[i])) {
          return false;
        }
      }
      return true;
    } else if (m1 instanceof Material && m2 instanceof Material) {
      return this.materialEquals(m1, m2);
    }
    return false;
  }

  /**
   * Compares two colors
   */
  static colorEquals(c1, c2) {
    if (c1 === c2) {
      return true;
    }
    if (c1 instanceof Color && c2 instanceof Color) {
      return c1.equals(c2);
    }
    return false;
  }
}
