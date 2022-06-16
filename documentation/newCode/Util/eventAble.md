---
title: eventAble
---

# eventAble

## Classes

<dl>
<dt><a href="#Eventable">Eventable</a></dt>
<dd></dd>
</dl>

## Functions

<dl>
<dt><a href="#addEventListener">addEventListener(eventName, callbackFn)</a></dt>
<dd><p>添加监听</p>
</dd>
<dt><a href="#hasEventListener">hasEventListener(eventName)</a> ⇒ <code>boolean</code></dt>
<dd><p>是否存在监听</p>
</dd>
<dt><a href="#removeEventListener">removeEventListener(eventName, callbackFn)</a></dt>
<dd><p>移除监听</p>
</dd>
<dt><a href="#fireEvent">fireEvent(e)</a></dt>
<dd><p>响应事件监听</p>
</dd>
</dl>

<a name="Eventable"></a>

## Eventable

**Kind**: global class  
<a name="new_Eventable_new"></a>

### new Eventable(Base)

事件监听

| Param | Description |
| ----- | ----------- |
| Base  | 基类        |

<a name="addEventListener"></a>

## addEventListener(eventName, callbackFn)

添加监听

**Kind**: global function

| Param      | Type                | Description |
| ---------- | ------------------- | ----------- |
| eventName  | <code>string</code> | 事件名称    |
| callbackFn |                     | 回调事件    |

<a name="hasEventListener"></a>

## hasEventListener(eventName) ⇒ <code>boolean</code>

是否存在监听

**Kind**: global function  
**Returns**: <code>boolean</code> - -

| Param     | Type                | Description |
| --------- | ------------------- | ----------- |
| eventName | <code>string</code> | 事件名称    |

<a name="removeEventListener"></a>

## removeEventListener(eventName, callbackFn)

移除监听

**Kind**: global function

| Param      | Type                | Description |
| ---------- | ------------------- | ----------- |
| eventName  | <code>string</code> | 事件名称    |
| callbackFn |                     | 回调事件    |

<a name="fireEvent"></a>

## fireEvent(e)

响应事件监听

**Kind**: global function

| Param | Type                | Description |
| ----- | ------------------- | ----------- |
| e     | <code>object</code> | 事件类型    |
