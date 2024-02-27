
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
    return typeof value === "number";
  }

  static isString(value) {
    return typeof value === "string";
  }

  static isUndefined(value) {
    return value === undefined;
  }

  static isRegExp(re) {
    return BaseUtils.isObject(re) && BaseUtils.objectToString(re) === "[object RegExp]";
  }

  static isObject(value) {
    return typeof value === "object" && value !== null;
  }

  static isDate(d) {
    return BaseUtils.isObject(d) && BaseUtils.objectToString(d) === "[object Date]";
  }

  static isError(e) {
    return (
      BaseUtils.isObject(e) &&
      (BaseUtils.objectToString(e) === "[object Error]" || e instanceof Error)
    );
  }

  static isFunction(value) {
    return typeof value === "function";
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
   * @description 判断是否是颜色字符串
   * @param {string} value -  - 颜色字符串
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
      if (value[0] === "#") {
        return true;
      } // rgb(r, g, b)
      if (value.startsWith("rgb(")) {
        return true;
      } // rgba(r, g, b, a)
      if (value.startsWith("rgba(")) {
        return true;
      }
    }
    return false;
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
     * 根据路径返回文件类型
     *
     * @param {string} -path - 路径
     * @param path
     * @returns {string} 文件类型
     */
    static utilsGetFileType(path) {
      const fileExtension = path.split('.').pop().toLowerCase();
      return fileExtension;
    }
  
    /**
     * 根据条件查找物体父级节点
     *
     * @param obj - THREE.Object3D 从该节点往上找（包括该节点）
     * @param test - Function 测试方法，例如往上级找柜子 function(object){ return object.isCabinet;} 参见下面的testCabinet方法
     * @param topMost - Boolean 是否找最顶层符合条件的父级
     * @returns {*} 返回找到的节点，未找到返回null
     */
    static utilsFindParent(obj, test, topMost) {
      let result = null;
  
      let obj2 = obj;
  
      while (obj2) {
        if (test(obj2)) {
          result = obj;
          if (!topMost) break;
        }
        obj2 = obj2.parent;
      }
  
      return result;
    }

    
  /**
   * @param {string}url -  -路径
   * @description 判断是否图片格式
   */
  static isImage(url){
    const  extension = BaseUtils.utilsGetFileType(url);
    if(extension==='png'|| extension==='jpg') {
       return true;
    } 
      return false;
  }

  
}

export default BaseUtils;
