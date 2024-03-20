import EventEmitter from 'eventemitter3';
import { BaseUtils } from '../utils';
import { _sceneLoadingEvent } from '../events';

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
    * @description 触发londing事件
    * @param force
    * @param {number} progress - 当前进程
    * //  * @param {Boolean} force - 是否强制执行，即使模型未全部加载完
    * //  * @param {String} url-当前资源路径
    */
  emitSceneLoadingEvent(progress, force) {
    if (this.sceneLoadingProgress >= 1) return;

    if (progress === 1 && this.app.currentCount !== this.app.count && !force) return;
    this.sceneLoadingProgress = Math.min(Math.max(progress, this.sceneLoadingProgress), 1.0);

    this.emit(_sceneLoadingEvent.type, this.sceneLoadingProgress);

    console.log(`正在加载进度: ${  parseInt(this.sceneLoadingProgress * 100, 10)  }%`);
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
    this.tags.set(tag, fn);
    if (once) {
      this.once(event, fn, context);
    } else {
      this.on(event, fn, context);
    }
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
      _fn = fn;
    }
    if (_fn)
      this.removeListener(event, _fn, context, once);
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

  dispose() {
    this.removeAllListeners();
  }
}
