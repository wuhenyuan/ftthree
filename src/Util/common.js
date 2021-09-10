/*
 * @Description:
 * @Autor: xjh
 * @Date: 2021-09-08 11:14:26
 * @LastEditors: xjh
 * @LastEditTime: 2021-09-08 11:33:59
 */

/**
 * @classdesc
 * Utilities methods used internally. It is static and should not be initiated.
 * @class
 * @static
 * @name Util
 */

/**
 * Whether the object is null or undefined.
 *
 * @param  {object}  obj - object
 * @returns {boolean} boolean
 */
export function isNil(obj) {
  return obj == null;
}

/**
 * Check whether the object is a string
 *
 * @param {object} obj - object
 * @returns {boolean} boolean
 */
export function isString(obj) {
  if (isNil(obj)) {
    return false;
  }
  return typeof obj === 'string' || (obj.constructor !== null && obj.constructor === String);
}
