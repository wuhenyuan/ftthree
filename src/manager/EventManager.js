import EventEmitter from 'eventemitter3';
import { BaseUtils, ObjectUtils } from '../utils';
import { _sceneLoadingEvent, _clickSelectedEvent, _clickEvent } from '../events';


export default class EventManager extends EventEmitter {
  constructor(app) {
    super();
    this.app = app;
    this.tags = new Map();
    this.sceneLoadingProgress = 0;

    this.app.loader.mainManager.onProgress = (url, itemsLoaded, itemsTotal) => {
      this.emitSceneLoadingEvent(itemsLoaded / itemsTotal);
    };
  }

  /**
   * 触发londing事件
   *
   * @param force
   * @param {number} progress - 当前进程
   * @param {boolean} force - 是否强制执行，即使模型未全部加载完
   */
  emitSceneLoadingEvent(progress, force) {
    if (this.sceneLoadingProgress >= 1) return;

    if (progress === 1 && this.app.currentCount !== this.app.count && !force) return;
    this.sceneLoadingProgress = Math.min(Math.max(progress, this.sceneLoadingProgress), 1.0);

    this.emit(_sceneLoadingEvent.type, null, this.sceneLoadingProgress);

    console.log(`正在加载进度: ${parseInt(this.sceneLoadingProgress * 100, 10)}%`);
  }

  /**
   * 触发点击事件
   *
   * @param {Array} results - 射线结果
   */
  emitClickEvent(results) {
    this.emit(_clickSelectedEvent.type, null, results);

    if (results && results.length) {
      // let all = [];
      // results.forEach(el => {
      //   if (el.object) {
      //     const objs = ObjectUtils.utilsFindParents(el.object, (obj) => {
      //       return this.hasEvent(_clickEvent.type, obj);
      //     });
      //     all = all.concat(objs);
      //   }
      // });
      const el = results[0];
      if (el.object) {
        const objs = ObjectUtils.utilsFindParents(el.object, (obj) => {
          return this.hasEvent(_clickEvent.type, obj);
        });
        el.type = _clickEvent.type;
        objs.forEach(obj => {
          this.emit(_clickEvent.type, obj, {
            ...el,
            eventTarget: obj
          });
        });
        
      }
    }
  }

  /**
   * 事件监听
   *
   * @param {(string|symbol)} event -事件名称。
   * @param {Function} fn -监听函数。
   * @param {*} context -调用监听器的上下文。
   * @param {boolean} once -指定监听器是否为一次性监听器。
   * @param {string} tag-事件标签
   * @param tag
   */
  addEventListener(event, fn, context, once, tag) {
    if (BaseUtils.isValid(tag)) this.tags.set(tag, fn);
    const _event = this.getEventName(event, context);
    if (once) {
      this.once(_event, fn, context);
    } else {
      this.on(_event, fn, context);
    }
  }

  getEventName(event, context) {
    if (context && context.constructor.type) return `${event}${context.uuid}`;
    return event;
  }

  hasEvent(event, context) {
    return !!this.listenerCount(this.getEventName(event, context));
  }

  /**
   * 删除给定事件的侦听器。
   *
   * @param {(string|symbol)} event -事件名称。
   * @param {Function|string} fn -事件触发的回调函数 或 事件标签（tag）
   * @param {*} context -只删除具有此上下文的侦听器。
   * @param {boolean} once -只删除一次性监听器。
   */
  removeEventListener(event, fn, context, once) {
    let _fn;
    if (BaseUtils.isString(fn) && this.tags.has(fn)) {
      _fn = this.tags.get(fn);
    }
    if (BaseUtils.isFunction(fn)) {
      this.removeListener(this.getEventName(event, context), _fn, context, once);
    }

    if (_fn) this.removeListener(this.getEventName(event, context), _fn, context, once);
  }

 /**
  * 根据事件名称删除所有事件
  *
  * @param {(string|symbol)} event -事件名称。
  */
  removeAllListeners(event) {
    if (event) super.removeAllListeners(event);
  }

  /**
   * 事件调度
   *
   * @param {(string|symbol)} event事件名称。
   * @param {Function} fn监听函数。
   * @param {*} context调用监听器的上下文。
   * @param {boolean} once指定监听器是否为一次性监听器。
   * @param event
   * @param context
   * @param {...any} args
   */
  dispatchEvent(event, context, ...args) {
    this.emit(event, context, ...args);
  }

  emit(event, context, ...args) {
    super.emit(this.getEventName(event, context), ...args);
  }

  dispose() {
    super.removeAllListeners();
  }
}
