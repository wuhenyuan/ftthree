import EventEmitter from 'eventemitter3';
import { BaseUtils, ObjectUtils } from '../utils';
import {
  _sceneLoadingEvent,
  _clickSelectedEvent,
  _clickEvent,
  _hoverInEvent,
  _hoverOutEvent,
  _transformEvent,
  _transformEndEvent,
  _transformStartEvent,
  _keyDownEvent,
  _keyUpEvent,
  _pointerDownEvent,
  _pointerUpEvent,
  _pointerMoveEvent,
  _pointerHoverEvent,
  _removeFromParentEvent,
  _iconSizeChangedEvent,
  _sceneInitializedEvent
} from '../events';

/**
 *
 * @description 事件管理
 */
export default class EventManager extends EventEmitter {
  constructor(app) {
    super();
    this.app = app;
    this.tags = new Map();
    this.hovers = {
      in: [],
      out: []
    };
    this.sceneLoadingProgress = 0;

    this.app.loader.mainManager.onProgress = (url, itemsLoaded, itemsTotal) => {
      this.app.loader.progressManager.handleLoaditem(url, itemsLoaded, itemsTotal);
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

    this.emit(_sceneLoadingEvent.type, null, {
      progress: this.sceneLoadingProgress
    });
    if (this.sceneLoadingProgress === 1.0) {
      this.app.loader.progressManager.reset();
    }

    console.log(`正在加载进度: ${parseInt(this.sceneLoadingProgress * 100, 10)}%`);
  }

  /**
   * 触发点击事件
   *
   * @param {Array} results - 射线结果
   */
  emitClickEvent(results) {
    if (results && results.length) {
      const [result] = results;
      this.emitClickSelectedEvent(result);

      // 触发内置绑定事件
      if (results.length) {
        for (let i = 0; i < results.length; i++) {
          const res = results[i];
          if (res.object) {
            const objs = ObjectUtils.utilsFindParents(res.object, obj => {
              return this.hasEvent(_clickEvent.type, obj);
            });
            if (objs.length) {
              objs.forEach(obj => {
                this.emit(_clickEvent.type, obj, {
                  ...res
                });
              });
              break;
            }
          }
        }
      }
    } else {
      this.emitClickSelectedEvent();
    }
  }

  emitClickSelectedEvent(result) {
    if (!result) {
      this.emit(_clickSelectedEvent.type, null, {});
    } else {
      // 当前如果选中了组，鼠标点击组内成员不触发事件
      if (
        this.app.industrialModelInputManager.target &&
        this.app.industrialModelInputManager.target.isGroup && 
        ObjectUtils.utilsFindParent(
          result.object,
          o => { return this.app.industrialModelInputManager.target === o }
        )
      ) {
        return;
      }
      this.emit(_clickSelectedEvent.type, null, result);
    }
  }

  /**
   * 触发悬停事件相关事件
   *
   * @param {Array} results - 射线结果
   */
  emitHoverEvent(results) {
    if (!results.length) {
      this.emitHoverOutEvent(new Set([...this.hovers.out, ...this.hovers.in]));
    } else {
      const [result] = results;
      const inHovers = ObjectUtils.utilsFindParents(result.object, obj => {
        return this.hasEvent(_hoverInEvent.type, obj);
      });

      // out优先级>in
      const outHovers = [];
      const outsContext = [...this.hovers.out, ...this.hovers.in];
      outsContext.forEach(el => {
        if (!inHovers.includes(el)) outHovers.push(el);
      });
      this.emitHoverOutEvent(outHovers);

      this.emitHoverInEvent(inHovers, result);
    }
  }

  /**
   * 触发悬停进入事件
   *
   * @param {Array} objs - 绑定事件的对象
   * @param {object} result - 射线结果
   */
  emitHoverInEvent(objs, result) {
    objs.forEach(obj => {
      if (!obj._hover && this.hasEvent(_hoverInEvent.type, obj)) {
        obj._hover = true;
        this.emit(_hoverInEvent.type, obj, {
          ...result
        });
      }
    });
  }

  /**
   * 触发悬停离开事件
   *
   * @param {Array} objs - 绑定事件的对象
   */
  emitHoverOutEvent(objs) {
    objs.forEach(obj => {
      if (!obj._hover && this.hovers.in.includes(obj)) return;

      if (obj._hover) {
        obj._hover = false;
      }

      if (this.hasEvent(_hoverInEvent.type, obj)) {
        this.emit(_hoverOutEvent.type, obj, {});
      }
    });
  }

  /**
   * 触发对象矩阵发生变换触发事件
   *
   * @param context -事件上下文
   * @param {object} obj - 绑定事件的对象
   * @param object
   * @param {string} mode - 变换的方式
   */
  emitTransformEvent(context, object, mode) {
    this.emit(_transformEvent.type, context, {
      mode,
      object
    });

    let target = object.node;
    if (object.isInstanced) target = object.node.proxyGroup;

    target.dispatchEvent(_transformEvent);

    if (object) {
      this.emit(_transformEvent.type, object, {
        mode,
        object
      });
    }
  }

  /**
   * 图标尺寸变化事件触发
   *
   * @param {object} object - 尺寸变化的对象
   */
  emitIconSizeChangedEvent(object) {
    this.emit(_iconSizeChangedEvent.type, undefined, object);
  }

  /**
   * 触发物体被父级移除触发事件
   *
   * @param {proxy} context - 绑定事件的对象
   */
  emitRemoveFromParentEvent(context) {
    if (this.hasEvent(_removeFromParentEvent.type, context)) {
      this.emit(_removeFromParentEvent.type, context);
    }
  }

  /**
   * 触发对象矩阵变换开始触发事件
   *
   * @param {object} obj - 绑定事件的对象
   * @param context
   * @param object
   * @param {string} mode - 变换的方式
   */
  emitTransformStartEvent(context, object, mode) {
    // TransformController
    this.emit(_transformStartEvent.type, context, {
      mode,
      object
    });

    let target = object.node;
    if (object.isInstanced) target = object.node.proxyGroup;

    // Node
    target.dispatchEvent(_transformStartEvent);

    // Proxy
    if (object) {
      this.emit(_transformStartEvent.type, object, {
        mode,
        object
      });
    }
  }

  /**
   * 触发对象矩阵变换结束触发事件
   *
   * @param {object} obj - 绑定事件的对象
   * @param context
   * @param object
   * @param {string} mode - 变换的方式
   */
  emitTransformEndEvent(context, object, mode) {
    this.emit(_transformEndEvent.type, context, {
      mode,
      object
    });

    let target = object.node;
    if (object.isInstanced) target = object.node.proxyGroup;

    target.dispatchEvent(_transformEndEvent);

    if (object) {
      this.emit(_transformEndEvent.type, object, {
        mode,
        object
      });
    }
  }

  /**
   * 触发键盘事件
   *
   * @param {object} event - 事件对象
   */
  emitKeyEvent(event) {
    this.emitInputEvent(event);
  }

  /**
   * 触发指针
   *
   * @param {object} event - 事件对象
   * @param {string} tag - 事件名标签
   * @param {Array} results - 射线检测结果
   */
  emitPointerEvent(event, tag, results) {
    this.emitInputEvent(event, tag, results);
  }

  /**
   * 触发键盘、指针输入事件
   *
   * @param {object} event - 事件对象
   * @param {string} tag - 事件名标签，不传事件event.type作为事件类型判断依据
   * @param {Array} results - 射线检测结果
   */
  emitInputEvent(event, tag, results) {
    // console.log(event);
    let emitEvent;
    const eventType = tag || event.type;
    switch (eventType) {
      case 'keydown':
        emitEvent = _keyDownEvent;
        break;
      case 'keyup':
        emitEvent = _keyUpEvent;
        break;
      case 'pointerdown':
        emitEvent = _pointerDownEvent;
        break;
      case 'pointerup':
        emitEvent = _pointerUpEvent;
        break;
      case 'pointermove':
        emitEvent = _pointerMoveEvent;
        break;
      case 'pointerhover':
        emitEvent = _pointerHoverEvent;
        break;
      default:
        break;
    }
    if (!emitEvent) return;
    let data = { event };
    if (results && results.length) {
      data = {
        ...data,
        ...results[0]
      };
    }
    this.emit(emitEvent.type, null, data);
  }

  // eslint-disable-next-line no-unused-vars
  emitHistoryChanged(cmd, ...args) {}

  /**
   * 触发app初始化结束后事件
   */
  emitSceneInitializedEvent() {
    this.emit(_sceneInitializedEvent.type, null);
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
    if (BaseUtils.isValid(tag)) {
      if (context) {
        this.tags.set(`${tag}${context.uuid}`, fn);
      } else {
        this.tags.set(tag, fn);
      }
    }
    const _event = this.getEventName(event, context);

    if (context) {
      if (event === _hoverInEvent.type) ObjectUtils.utilsArrayAddNode(this.hovers.in, context);
      if (event === _hoverOutEvent.type) ObjectUtils.utilsArrayAddNode(this.hovers.out, context);
    }

    if (once) {
      this.once(_event, fn, context);
    } else {
      this.on(_event, fn, context);
    }
  }

  getEventName(event, context) {
    if (context && context.uuid) return `${event}${context.uuid}`;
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
    let tag;
    if (BaseUtils.isString(fn) && (this.tags.has(fn) || this.tags.has(`${fn}${context?.uuid}`))) {
      if (context) {
        tag = `${fn}${context.uuid}`;
        _fn = this.tags.get(tag);
      } else {
        tag = fn;
        _fn = this.tags.get(tag);
      }
    }
    // 根据标签删除
    if (_fn) {
      this.removeListener(this.getEventName(event, context), _fn, context, once);
      this.tags.delete(tag);
    }
    // 根据绑定函数删除
    if (BaseUtils.isFunction(fn) && !_fn) {
      this.removeListener(this.getEventName(event, context), fn, context, once);
    }

    if (context) {
      if (event === _hoverInEvent.type) {
        if (context._hover) {
          context._hover = false;
        }
        ObjectUtils.utilsArrayRemoveNode(this.hovers.in, context);
      }
      if (event === _hoverOutEvent.type) {
        if (context._hover) {
          context._hover = false;
        }
        ObjectUtils.utilsArrayRemoveNode(this.hovers.out, context);
      }
    }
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
    if (args.length) {
      const [arg0] = args;
      arg0.type = event;
      if (context) arg0.eventTarget = context;
      // if (this.hasEvent(event, context)) console.log(arg0);
    }
    super.emit(this.getEventName(event, context), ...args);
  }

  dispose() {
    super.removeAllListeners();
    this.tags.clear();
    this.hovers = undefined;
  }
}
