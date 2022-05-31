/*
 * @Description:
 * @Autor: xjh
 * @Date: 2021-09-09 10:07:12
 * @LastEditors: cy
 * @LastEditTime: 2021-09-13 17:24:35
 */
import { isNil, isString } from './common';

/**
 **
 *
 * @description 事件监听
 * @param Base -基类
 * @class
 * @name Eventable
 */
const Eventable = Base =>
  class extends Base {
    /**
     **
     *
     * @description 添加监听
     * @param {string} eventName -事件名称
     * @param callbackFn -回调事件
     */
    addEventListener(eventName, callbackFn) {
      if (isString(eventName)) {
        if (isNil(this.listeners)) {
          this.listeners = {};
        }
        if (isNil(this.listeners[eventName])) {
          this.listeners[eventName] = [];
        }
        this.listeners[eventName].push(callbackFn);
      }
    }

    /**
     **
     *
     * @description 是否存在监听
     * @param {string} eventName -事件名称
     * @returns {boolean} -
     */
    hasEventListener(eventName) {
      return isString(eventName) && isNil(this.listeners) && isNil(this.listeners[eventName]);
    }

    /**
     **
     *
     * @description 移除监听
     * @param {string} eventName -事件名称
     * @param callbackFn -回调事件
     */
    removeEventListener(eventName, callbackFn) {
      if (this.listeners[eventName] instanceof Array)
        for (let l = this.listeners[eventName], a = 0, n = l.length; a < n; a++)
          if (l[a] === callbackFn) {
            l.splice(a, 1);
            break;
          }
    }

    /**
     * *
     *
     * @description 响应事件监听
     * @param {object} e -事件类型
     */
    fireEvent(e) {
      if (!e.type) throw new Error('event type unknown.');
      if (this.listeners[e.type] instanceof Array)
        for (let t = this.listeners[e.type].slice(), l = 0; l < t.length; l++) t[l].call(this, e);
    }
  };

export default Eventable;
