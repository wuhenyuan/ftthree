---
title: rayHandle
---

# rayHandle

## Functions

<dl>
<dt><a href="#initClickEvent">initClickEvent(intersectList, callback)</a></dt>
<dd><p>鼠标点击</p>
</dd>
<dt><a href="#initMouseMoveEvent">initMouseMoveEvent()</a></dt>
<dd><p>鼠标移入移出</p>
</dd>
<dt><a href="#setMouseOut">setMouseOut(callback)</a></dt>
<dd><p>设置mouseout回调函数</p>
</dd>
<dt><a href="#addMoveObj">addMoveObj(meshs)</a></dt>
<dd><p>添加模型鼠标交互移入数组</p>
</dd>
<dt><a href="#removeMoveObj">removeMoveObj(meshs)</a></dt>
<dd><p>移除模型交互移入数组</p>
</dd>
</dl>

<a name="initClickEvent"></a>

## initClickEvent(intersectList, callback)

鼠标点击

**Kind**: global function

| Param         | Type                  | Description            |
| ------------- | --------------------- | ---------------------- |
| intersectList | <code>Array</code>    | 点击交互的模型元素数组 |
| callback      | <code>function</code> | 回调函数               |

<a name="initMouseMoveEvent"></a>

## initMouseMoveEvent()

鼠标移入移出

**Kind**: global function  
<a name="setMouseOut"></a>

## setMouseOut(callback)

设置 mouseout 回调函数

**Kind**: global function

| Param    | Type                  | Description |
| -------- | --------------------- | ----------- |
| callback | <code>function</code> | 回调函数    |

<a name="addMoveObj"></a>

## addMoveObj(meshs)

添加模型鼠标交互移入数组

**Kind**: global function

| Param | Type               | Description              |
| ----- | ------------------ | ------------------------ |
| meshs | <code>Array</code> | 鼠标移入交互模型元素数组 |

<a name="removeMoveObj"></a>

## removeMoveObj(meshs)

移除模型交互移入数组

**Kind**: global function

| Param | Type               | Description              |
| ----- | ------------------ | ------------------------ |
| meshs | <code>Array</code> | 鼠标移入交互模型元素数组 |
