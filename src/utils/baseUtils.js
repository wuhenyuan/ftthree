/**
 * @description base useful function
 */
class BaseUtils {
  /**
   * Check whether it's boolean type.
   *
   * @param {*} value - js element
   * @returns {boolean}
   */
  static isBoolean(value) {
    return typeof value === 'boolean';
  }

  /**
   * Check whether it's null or undefined
   *
   * @param {*} value - The value.
   * @returns {boolean}
   */
  static isNull(value) {
    return value === undefined || value === null;
  }

  /**
   * Check whether it's not null or undefined
   *
   * @param {*} value - The value.
   * @returns {boolean}
   */
  static isValid(value) {
    return value !== undefined && value !== null;
  }

  /**
   * Check whether it's number string format.
   *
   * @param {string} value - The string to check.
   * @returns {boolean}
   */ isNumberString(value) {
    const reg = /^(\+|-)?\d+($|\.\d+$)/;
    if (reg.test(value)) {
      return true;
    }
    return false;
  }

  /**
   * Check whether it's boolean string format.
   *
   * @param {string} value - The string to check.
   * @returns {boolean}
   */
  static isBooleanString(value) {
    const lowerString = value.toLowerCase();
    if (lowerString === 'true' || lowerString === 'false') {
      return true;
    }
    return false;
  }

  static parseValue(value, defaultValue) {
    if (value === undefined || value === null) {
      return defaultValue;
    }
    return value;
  }

  static parseArray(value, defaultValue) {
    if (value === undefined || value === null) {
      return defaultValue;
    }
    return value.slice(0);
  }

  static parseBoolean(value, defaultValue) {
    if (value === undefined || value === null || Number.isNaN(value)) {
      return defaultValue;
    }
    if (!value || value === '0') {
      return false;
    }
    return true;
  }

  static parseNumber(value, defaultValue) {
    if (value === undefined || value === null || Number.isNaN(value)) {
      return defaultValue;
    }
    return value;
  }

  static parseFloat(value, defaultValue, fixed) {
    if (BaseUtils.isNumber(fixed)) {
      return parseFloat(parseFloat(value).toFixed(fixed));
    }
    if (BaseUtils.isNumber(value) || BaseUtils.isNumberString(value)) {
      return parseFloat(value);
    }
    return defaultValue;
  }

  /**
   * Output debug log.
   */
  static debug() {
    console.debug.apply();
  }

  /**
   * Output log.
   */
  static log() {
    console.log.apply();
  }

  /**
   * Output warn log.
   */
  static warn() {
    console.warn.apply();
  }

  /**
   * Output error log.
   */
  static error() {
    console.error.apply();
  }
}

export default BaseUtils;
