---
title: outLine
---

# outLine

## Functions

<dl>
<dt><a href="#addOutLineObject">addOutLineObject(composer, object)</a></dt>
<dd><p>对指定的“子模型元素”，外轮廓高亮显示</p>
</dd>
<dt><a href="#setOutlineStyle">setOutlineStyle(composer, options)</a></dt>
<dd><p>设置外轮廓高亮的样式</p>
</dd>
</dl>

<a name="addOutLineObject"></a>

## addOutLineObject(composer, object)

对指定的“子模型元素”，外轮廓高亮显示

**Kind**: global function

| Param    | Type                | Description  |
| -------- | ------------------- | ------------ |
| composer |                     | 后处理效果类 |
| object   | <code>object</code> | 子模型元素   |

<a name="setOutlineStyle"></a>

## setOutlineStyle(composer, options)

设置外轮廓高亮的样式

**Kind**: global function

| Param                    | Type                | Description                  |
| ------------------------ | ------------------- | ---------------------------- |
| composer                 |                     | 后处理效果类                 |
| options                  | <code>\*</code>     | 样式参数                     |
| options.edgeStrength     | <code>number</code> | 外轮廓高亮的强度             |
| options.edgeGlow         | <code>number</code> | 光晕                         |
| options.edgeThickness    | <code>number</code> | 粗细                         |
| options.pulsePeriod      | <code>number</code> | 闪烁（0 为不闪烁，一直常显） |
| options.visibleEdgeColor | <code>\*</code>     | 外轮廓颜色                   |
| options.hiddenEdgeColor- | <code>\*</code>     | 被挡住的颜色                 |
