import {InterleavedBufferAttribute} from 'three';

/**
 * GeometryUtils class
 */
export default class GeometryUtils {
  /**
   * Compares two materials
   */
  static geometryEquals(g1, g2) {
    if (g1 === g2) {
      return true;
    }
    const result =
      g1.type === g2.type &&
      g1.name === g2.name &&
      g1.morphTargetsRelative === g2.morphTargetsRelative &&
      this.equals(g1.boundingBox, g2.boundingBox) &&
      this.equals(g1.boundingSphere, g2.boundingSphere) &&
      this.attributesEqual(g1.attributes, g2.attributes) &&
      this.bufferAttributeEqual(g1.index, g2.index);
    // there are more, but let's compare these for now!
    return result;
  }

  /**
   * Checks if two types equal each other.
   * This method requires type T defined 'equals' method.
   */
  static equals(t1, t2) {
    if (t1 === t2) {
      return true;
    } 
    if (!t1 && !t2) {
      return true;
    } 
    if (t1 && t2) {
      return t1.equals(t2);
    } 
    // in case, one of b1 or b2 is null or undefined
    return false;
    
  }

  static attributesEqual(a1, a2) {
    if (a1 === a2) {
      return true;
    }
    const keys1 = Object.keys(a1).sort();
    const keys2 = Object.keys(a2).sort();
    if (keys1.length !== keys2.length) {
      return false;
    }
    for (let i = 0; i < keys1.length; ++i) {
      if (keys1[i] !== keys2[i]) {
        return false;
      }
      const ba1 = a1[keys1[i]];
      const ba2 = a2[keys2[i]];
      const equals = this.bufferAttributeEqual(ba1, ba2);
      if (!equals) {
        return false;
      }
    }
    return true;
  }

  static bufferAttributeEqual(b1, b2) {
    if (b1 === b2) {
      return true;
    }
    if (!b1 || !b2) {
      return false;
    }
    const equals =
      b1.name === b2.name &&
      b1.itemSize === b2.itemSize &&
      b1.count === b2.count &&
      b1.normalized === b2.normalized;
    if (!equals) {
      return false;
    }

    // compare 'array' if there is
    if (b1.array && b2.array) {
      if (b1.array.length !== b2.array.length) {
        return false;
      }
      for (let i = 0; i < b1.array.length; ++i) {
        if (b1.array[i] !== b2.array[i]) {
          return false;
        }
      }
    } else if (b1.array || b2.array) {
      return false;
    }

    // compare 'data' if there is
    const d1 = b1.data;
    const d2 = b2.data;
    if (d1 && d2) {
      if (d1.length !== d2.length) {
        return false;
      }
      for (let i = 0; i < d1.length; ++i) {
        if (d1[i] !== d2[i]) {
          return false;
        }
      }
    } else if (d1 || d2) {
      return false;
    }
    return true;
  }

  /**
   * 将 InterleavedBufferAttribute 转换为 BufferAttribute，因为 mergeGeometries 不支持 InterleavedBufferAttribute。
   *
   * @param geometry
   */
  static tryConvertInterleavedBufferAttributes(geometry) {
    if (!geometry || !geometry.attributes) {
      return;
    }
    Object.keys(geometry.attributes).forEach(key => {
      const val = geometry.attributes[key];
      if (val instanceof InterleavedBufferAttribute) {
        const bufferAttr = val.clone(); // returns BufferAttribute
        geometry.attributes[key] = bufferAttr;
      }
    });
  }
}
