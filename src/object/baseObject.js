import { BaseUtils } from '../utils';
import MathTool from '../utils/mathTool';

class BaseObject {
  constructor(param) {
    const opt = {};
    Object.assign(opt, param);
    this.app = param.app;
    const privateI = new WeakMap(); // 私有化参数
    privateI.app = param.app;
    privateI.userData = null;
    privateI.type = ''; // Temporary Data
    privateI.tempData = null; // Update internal order ID for fast searching
    privateI.parent = null;
    privateI.children = null; // The proxy object
    privateI.proxyObject = null; // Show important info what we can not wrap into private space, so bind to object
    this.name = BaseUtils.parseValue(param.name, '');
    this.id = BaseUtils.parseValue(param.id, '');
    this.uuid = param.uuid || MathTool.generateUUID();
  }

  /**
   * @description
   * @param {string} type
   * @param {*} condition
   * @param {*} tag
   * @returns
   */
  getEventListener(type, condition, tag) {
    return this.app.eventManager.getEventListener(type.toLowerCase(), this, condition, tag);
  }

  removeEventListener() {}

  getUserData() {}

  getParentObject() {}

  isExpression(condition) {
    if (condition.startsWith('"') || condition.startsWith("'")) {
      return true;
    } // It's id format
    if (condition.startsWith('#')) {
      return true;
    } // It's type format
    if (condition.startsWith('.')) {
      return true;
    } // It's attribute name
    if (condition.startsWith('[') && condition.endsWith(']')) {
      return true;
    } // Has OR operator
    if (condition.indexOf('||') !== -1 || condition.indexOf('|') !== -1) {
      return true;
    } // Has AND operator
    if (condition.indexOf('&&') !== -1 || condition.indexOf('&') !== -1) {
      return true;
    } // It's tags format
    if (condition.startsWith('tags')) {
      if (condition[4] === ':' || condition[4] === '(') {
        return true;
      }
    }
    return false;
  }
}

export default BaseObject;
