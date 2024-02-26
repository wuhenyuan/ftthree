import EventEmitter from 'eventemitter3';

export default class EventManager extends EventEmitter {
  constructor(app) {
    super();
    this.app = app;
  }

  /**
   * 事件监听
   *
   * @param {(string|symbol)} event事件名称。
   * @param {Function} fn监听函数。
   * @param {*} context调用监听器的上下文。
   * @param {boolean} once指定监听器是否为一次性监听器。
   * @param event
   * @param fn
   * @param context
   * @param once
   */
  addEventListener(event, fn, context, once) {
    if (once) {
        this.once(event, fn, context);
    } else {
        this.on(event, fn, context);
    }
  }

  /**
   * 删除给定事件的侦听器。
   *
   * @param {(string|symbol)} event事件名称。
   * @param {Function} fn只删除与此函数匹配的监听器。
   * @param {*} context只删除具有此上下文的侦听器。
   * @param {boolean} once只删除一次性监听器。
   * @param event
   * @param fn
   * @param context
   * @param once
   * @public
   */
  removeEventListener(event, fn, context, once) {
    this.removeListener(event, fn, context, once);
  }

  /**
   * 事件调度
   *
   * @param {(string|symbol)} event事件名称。
   * @param {Function} fn监听函数。
   * @param {*} context调用监听器的上下文。
   * @param {boolean} once指定监听器是否为一次性监听器。
   * @param event
   * @param {...any} args
   */
  dispatchEvent(event, ...args) {
    this.emit(event, ...args);
  }

}
