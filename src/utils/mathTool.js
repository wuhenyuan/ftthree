import { MathUtils } from 'three';

class MathTool extends MathUtils {
  /**
   * @description 匹配数字是否一致
   * @param {number} v1 - The first number.
   * @param {number} v2 - The second number.
   * @param {number} [epsilon=0.001] - The epsilon range.
   */
  static equalsNumber(v1, v2, epsilon) {
    let eps = epsilon;
    if (epsilon === undefined) {
      eps = 0.0001;
    }
    return MathUtils.abs(v1 - v2) < eps;
  }

  /**
   * Convert angles to randians.
   *
   * @param {Array<number>} angles - The angles.
   * @returns {Array<number>}
   */
  static anglesToRadians(angles) {
    return angles.map(angle => {
      return MathUtils.degToRad(angle);
    });
  }

  /**
   * Convert randians to angles.
   *
   * @param {Array<number>} radians - The radians.
   * @returns {Array<number>}
   */
  static radiansToAngles(radians) {
    return radians.map(radian => {
      return MathUtils.radToDeg(radian);
    });
  }

  /**
   * Check whether is prime number.
   *
   * @param {number} value - The number.
   * @returns {boolean}
   */
  static isPrime(value) {
    for (let i = 2, s = Math.sqrt(value); i <= s; i++) {
      if (value % i === 0) {
        return false;
      }
    }
    return value > 1;
  }

  /**
   * Get the max aligned value.
   *
   * @param {number} value - The value.
   * @param {number} alignedValue - The value what you want to align.
   * @returns {number}
   */
  static ceilAlign(value, alignedValue) {
    const temp = value % alignedValue;
    if (temp) {
      return value + alignedValue - temp;
    }
    return value;
  }

  /**
   * Get the min aligned value.
   *
   * @param {number} value - The value.
   * @param {number} alignedValue - The value what you want to arrange.
   * @returns {number}
   */
  static floorAlign(value, alignedValue) {
    return value - (value % alignedValue);
  }

  /**
   * Check whether it's power of 2.
   *
   * @param {number} value
   * @returns {boolean}
   */
  static isPowerOfTwo(value) {
    return (value && value - 1) === 0 && value !== 0;
  }

  /**
   * Get the max number for power of 2.
   *
   * @param {number} value
   * @returns {number}
   */
  static ceilPowerOfTwo(value) {
    // eslint-disable-next-line no-restricted-properties
    return Math.pow(2, Math.ceil(Math.log(value) / Math.LN2));
  }

  /**
   * Convert number to integer.
   *
   * @param {number} value - The number
   * @returns {number}
   */
  static toInteger(value) {
    let uValue = value;
    uValue = +value;
    if (uValue !== value) {
      // isNaN
      uValue = 0;
    } else if (uValue !== 0 && uValue !== 1 / 0 && uValue !== -(1 / 0)) {
      uValue = (value > 0 || -1) * Math.floor(Math.abs(value));
    }
    return uValue;
  }

  /**
   * Get the fraction of number.
   *
   * @param {number} x - The number.
   * @returns {number}
   */
  static fract(x) {
    return x - Math.floor(x);
  }

  /**
   * Exchange the element of array.
   *
   * @param {Array} arr - The array.
   * @param {number} index1 - The first element's index.
   * @param {number} index2 - The second element's index.
   * @returns {Array}
   */
  static swapArray(arr, index1, index2) {
    const list = arr;
    // eslint-disable-next-line prefer-destructuring
    list[index1] = arr.splice(index2, 1, arr[index1])[0];
    return arr;
  }

  /**
   * Round up the number.
   *
   * @param {number} value - The value number.
   * @param {number} length - The length of fraction.
   * @returns {number}
   */
  static roundUp(value, length) {
    let sLength = length;
    if (typeof value === 'number') {
      let t = 1;
      for (; length > 0; t *= 10, sLength--);
      for (; length < 0; t /= 10, sLength++);
      return Math.round(value * t) / t;
    }
    return value;
  }

  /**
   * Convert number to hex string format.
   *
   * @param {number} value - The number.
   * @param {string} [pattern="00000000"] - The pattern, default is 32 bits mode.
   * @returns {string}
   */ static toHexNumberString(value, pattern) {
    let sPattern = null;
    let sValue = null;
    if (pattern === undefined) {
      sPattern = '00000000';
    }
    const sign = value < 0;
    sValue = value.toString(16);
    if (sign) {
      sValue = value.substring(1);
    }
    let hexString = sPattern + sValue;
    hexString = hexString.substring(sValue.length, hexString.length);
    if (sign) {
      hexString = `-${hexString}`;
    }
    return hexString;
  }

  /**
   * Get the distance between vectors (squared).
   *
   * @param {Array<number>} v1 - The first vector.
   * @param {Array<number>} v2 - The second vector.
   * @returns {number}
   */
  static getDistanceToSquared(v1, v2) {
    let dx;
    let dy;
    if (v1.length === 2 && v2.length === 2) {
      dx = v1[0] - v2[0];
      dy = v1[1] - v2[1];
      return dx * dx + dy * dy;
    }
    dx = v1[0] - v2[0];
    dy = v1[1] - v2[1];
    const dz = v1[2] - v2[2];
    return dx * dx + dy * dy + dz * dz;
  }

  /**
   * Get the distance between vectors.
   *
   * @param {Array<number>} v1 - The first vector.
   * @param {Array<number>} v2 - The second vector.
   * @returns {number}
   */ static getDistance(v1, v2) {
    return Math.sqrt(MathUtils.getDistanceToSquared(v1, v2));
  }

  /**
   * get duration by speed
   *
   * @param {Array<Array<number>>} path - The path.
   * @param {number} speed - The speed. (m/s)
   * @param {boolean} [closure=false] - True indicates it's closure lines. default is false.
   * @returns {number}
   * @example
   * let box = new ftthree.Box();
   * let path = [[0, 0, 0], [10, 0, 0]]
   * box.movePath({
   * 	path,
   * 	duration: ftthree.MathUtils.getDurationFromSpeed(path, 4)
   * })
   */ static getDurationFromSpeed(path, speed, closure) {
    let clo = closure;
    if (closure === undefined) {
      clo = false;
    }
    if (!path || !speed || speed <= 0) {
      return 0;
    }
    const totalDistance = MathUtils.getDistanceFromPoints(path, clo);
    return (totalDistance / speed) * 1000;
  }

  /**
   * Generate random vector in [min, max] range.
   *
   * @param {Array<number>} min - The min vector.
   * @param {Array<number>} max - The max vector.
   * @returns {Array<number>}
   */
  static randomVector(min, max) {
    if (min.length === 2) {
      return [MathUtils.randomFloat(min[0], max[0]), MathUtils.randomFloat(min[1], max[1])];
    }
    if (min.length === 3) {
      return [
        MathUtils.randomFloat(min[0], max[0]),
        MathUtils.randomFloat(min[1], max[1]),
        MathUtils.randomFloat(min[2], max[2])
      ];
    }
    return null;
  }

  /**
   * Generate random vector [x, y] in [min, max] range.
   *
   * @param {number} min - The min value.
   * @param {number} max - The max value.
   * @returns {Array<number>}
   */
  static randomVector2Range(min, max) {
    return MathUtils.randomVector([min, min], [max, max]);
  }

  /**
   * Generate random vector [x, y, z] in [min, max] range.
   *
   * @param {number} min - The min value.
   * @param {number} max - The max value.
   * @returns {Array<number>}
   */
  static randomVector3Range(min, max) {
    return MathUtils.randomVector([min, min, min], [max, max, max]);
  }

  /**
   * Generate random color.
   *
   * @returns {number}
   */
  static randomColor() {
    return MathUtils.randomInt(0, 0xffffff);
  }

  /**
   * Get the direction vector.
   *
   * @param {Array<number>} v1 - The start vector.
   * @param {Array<number>} v2 - The end vector.
   * @returns {Array<number>}
   */
  static getDirection(v1, v2) {
    const dir = MathUtils.subVector(v2, v1);
    return MathUtils.normalizeVector(dir);
  }
}

export default MathTool;
