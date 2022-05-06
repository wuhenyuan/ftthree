---
title: dom
---

# dom

## Classes

<dl>
<dt><a href="#DomUtil">DomUtil</a></dt>
<dd></dd>
</dl>

## Functions

<dl>
<dt><a href="#stopPropagation">stopPropagation(e)</a> ⇒ <code>Event</code></dt>
<dd><p>Stop browser event propagation</p>
</dd>
<dt><a href="#isHTML">isHTML(str)</a> ⇒ <code>str</code></dt>
<dd><p>判断是否为html字符串</p>
</dd>
</dl>

<a name="DomUtil"></a>

## DomUtil

**Kind**: global class  
<a name="new_DomUtil_new"></a>

### new DomUtil()

DOM utilities used internally.
Learned a lot from Leaflet.DomUtil

<a name="stopPropagation"></a>

## stopPropagation(e) ⇒ <code>Event</code>

Stop browser event propagation

**Kind**: global function  
**Returns**: <code>Event</code> - e

| Param | Type               | Description    |
| ----- | ------------------ | -------------- |
| e     | <code>Event</code> | browser event. |

<a name="isHTML"></a>

## isHTML(str) ⇒ <code>str</code>

判断是否为 html 字符串

**Kind**: global function  
**Returns**: <code>str</code> - 返回正则后的字符串

| Param | Type             | Description |
| ----- | ---------------- | ----------- |
| str   | <code>str</code> | -           |
