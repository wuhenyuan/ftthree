import { BaseUtils } from '../Utils';
import MathTool from '../Utils/MathTool';

class BaseObject {
  constructor(param) {
    const opt = {};
    Object.assign(opt, param);
    this.app = param.app;
    this.privateI = new WeakMap(); // 私有化参数
    this.privateI.app = param.app;
    this.privateI.userData = null;
    this.privateI.type = ''; // Temporary Data
    this.privateI.tempData = null; // Update internal order ID for fast searching
    this.privateI.parent = null;
    this.privateI.children = null; // The proxy object
    this.privateI.proxyObject = null; // Show important info what we can not wrap into private space, so bind to object
    this.name = BaseUtils.parseValue(param.name, '');
    this.id = BaseUtils.parseValue(param.id, '');
    this.uuid = param.uuid || MathTool.generateUUID();
  }

  // eslint-disable-next-line consistent-return
  addEventListener(type, condition, callback, tag, priority, options, once) {
    const one = once || false;
    const info = BaseUtils.parseEvent(type, condition, callback, tag, priority, options);
    if (this.onParseEvent(info)) {
      return this.app.eventManager.addEventListener(
        info.type.toLowerCase(),
        this,
        info.condition,
        info.callback,
        info.tag,
        {
          once: one,
          priority: info.priority,
          useCapture: info.useCapture,
          enumerable: info.enumerable,
          pausable: info.pausable
        }
      );
    }
  }

  getEventListener(type, condition, tag) {
    return this.app.eventManager.getEventListener(type.toLowerCase(), this, condition, tag);
  }

  removeEventListener(type, condition, tag) {
    this.app.eventManager.removeEventListener(type.toLowerCase(), this, condition, tag);
  }

  getUserData() {
    const uprivate = this.privateI;
    const { userData } = uprivate;
    if (userData) {
      return userData;
    }
    // if (Selector.asyncSelector) {
    //   uprivate.userData = new ObjectProxy({
    //     onChange: ev => {
    //       Selector.updateObjectAttribute(this, 'userData', ev.data);
    //     }
    //   });
    // } else {
    //   uprivate.userData = {};
    // }
    return uprivate.userData;
  }

  getParentObject() {}

  onAddResizableObject() {}

  onSetupUserData() {}

  onUpdate() {}

  onBeforeDestroy() {}

  onDestroy() {}

  getAttribute(key, separator) {
    let sep = separator;
    if (separator === undefined) {
      sep = '/';
    }
    return BaseUtils.getAttribute(this, key, sep);
  }

  hasAttribute(name, separator) {
    let sep = separator;
    if (separator === undefined) {
      sep = '/';
    }
    return BaseUtils.hasAttribute(this, name, sep);
  }

  setAttribute(key, value, separator) {
    let sep = separator;
    if (separator === undefined) {
      sep = '/';
    }
    BaseUtils.setAttribute(this, key, value, sep);
  }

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
