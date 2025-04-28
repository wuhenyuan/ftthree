import { Color, ColorManagement, SRGBColorSpace, LinearSRGBColorSpace } from 'three';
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

  static isArray(value) {
    return Array.isArray(value);
  }

  static isNumber(value) {
    return typeof value === 'number';
  }

  static isString(value) {
    return typeof value === 'string';
  }

  static isUndefined(value) {
    return value === undefined;
  }

  static isRegExp(re) {
    return BaseUtils.isObject(re) && BaseUtils.objectToString(re) === '[object RegExp]';
  }

  static isObject(value) {
    return typeof value === 'object' && value !== null;
  }

  static isDate(d) {
    return BaseUtils.isObject(d) && BaseUtils.objectToString(d) === '[object Date]';
  }

  static isError(e) {
    return (
      BaseUtils.isObject(e) &&
      (BaseUtils.objectToString(e) === '[object Error]' || e instanceof Error)
    );
  }

  static isFunction(value) {
    return typeof value === 'function';
  }

  static objectToString(o) {
    return Object.prototype.toString.call(o);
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
   */
  static isNumberString(value) {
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

  static parseColor(value, colorSpace = SRGBColorSpace) {
    let _value = value;
    if (!this.isValid(_value)) return null;
    if (_value.startsWith && _value.startsWith('0x')) {
      _value = this.convert0xToHexColor(_value);
    }
    if (colorSpace === LinearSRGBColorSpace) ColorManagement.enabled = false;
    const c = new Color();
    if (Array.isArray(_value)) {
      c.set(..._value);
    }
    if (typeof value === 'string') {
      // eslint-disable-next-line no-useless-escape
      const m = /^(\w+)\(([^\)]*)\)/.exec(_value);
      if (m && !/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(m[2])) {
        c.set(...m[2].split(','));
      } else {
        c.set(_value);
      }
    } else {
      c.set(_value);
    }

    if (colorSpace === LinearSRGBColorSpace) ColorManagement.enabled = true;
    return c;
  }

  static getAttribute(object, key, separator) {
    let obj = object;
    let sep = separator;
    if (separator === undefined) {
      sep = '/';
    }
    if (!object || !key) {
      return undefined;
    } // Try to find attribute from object
    const keys = key.split(sep);
    if (keys.length) {
      for (let i = 0, l = keys.length; i < l; i++) {
        const value = object[keys[i]];
        if (value === undefined) {
          return undefined;
        }
        obj = value;
      }
    }
    return obj;
  }

  /**
   * @description 0x开头转换16进制
   * @param {} color
   * @returns
   */
  static convert0xToHexColor(color) {
    return `#${color.toString(16).slice(2)}`;
  }

  /**
   * @description 判断是否是颜色字符串
   * @param {string} value - 颜色字符串
   * @returns
   */
  static isColorString(value) {
    // [0~1, 0~1, 0~1]
    if (BaseUtils.isArray(value)) {
      return true;
    } // 0x000000~0xFFFFFF
    if (BaseUtils.isNumber(value)) {
      return true;
    } // String format
    if (BaseUtils.isString(value)) {
      // '#FFFFFF'
      if (value[0] === '#') {
        return true;
      } // rgb(r, g, b)
      if (value.startsWith('rgb(')) {
        return true;
      } // rgba(r, g, b, a)
      if (value.startsWith('rgba(')) {
        return true;
      }
    }
    return false;
  }

  static hexToRgb(hex) {
    // 通过位操作符提取 RGB 值
    // eslint-disable-next-line no-param-reassign
    hex = Math.floor(hex);

    const r = ((hex >> 16) & 255) / 255;
    const g = ((hex >> 8) & 255) / 255;
    const b = (hex & 255) / 255;

    // 返回 RGB 颜色值
    return [r, g, b];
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

  /**
   * @param {string}url -路径
   * @description 判断是否图片格式
   */
  static isImage(url) {
    if (!url) return false;
    const extension = url.split('.').pop().toLowerCase();
    if (extension === 'png' || extension === 'jpg' || extension === 'hdr') {
      return true;
    }
    return false;
  }

  static mergeArray(target = [], source = []) {
    if (!Array.isArray(source) && !(source instanceof Float32Array)) {
      return source;
    }
    for (let i = 0, l = source.length; i < l; i++) {
      target[i] = BaseUtils.mergeArray(target[i], source[i]);
    }
    return target;
  }

  static merge(target = {}, source = {}) {
    if (!BaseUtils.isObject(source)) {
      return source;
    }
    // eslint-disable-next-line no-restricted-syntax
    for (const key in source) {
      if (Array.isArray(source[key]) || source[key] instanceof Float32Array) {
        if (
          source instanceof Float32Array &&
          (!target[key] ||
            !(target[key] instanceof Float32Array) ||
            target[key].length !== source[key].length)
        ) {
          target[key] = new Float32Array(source[key].length);
        }
        target[key] = BaseUtils.mergeArray(target[key], source[key]);
      } else {
        target[key] = BaseUtils.merge(target[key], source[key]);
      }
    }
    return target;
  }

  static throttle(func, wait) {
    let timeout = null;
    let lastArgs = null;
    let lastThis = null;
    let lastCallTime = 0;

    const throttled = function (...args) {
      const now = Date.now();
      const remainingTime = wait - (now - lastCallTime);

      lastArgs = args;
      lastThis = this;

      if (remainingTime <= 0 || remainingTime > wait) {
        if (timeout) {
          clearTimeout(timeout);
          timeout = null;
        }
        lastCallTime = now;
        func.apply(lastThis, lastArgs);
      } else if (!timeout) {
        timeout = setTimeout(() => {
          lastCallTime = Date.now();
          timeout = null;
          func.apply(lastThis, lastArgs);
        }, remainingTime);
      }
    };

    return throttled;
  }

  static debounce(func, wait) {
    let timeout = null;

    const debounced = function (...args) {
      const context = this;
      clearTimeout(timeout);
      timeout = setTimeout(() => func.apply(context, args), wait);
    };

    return debounced;
  }
}

export default BaseUtils;
