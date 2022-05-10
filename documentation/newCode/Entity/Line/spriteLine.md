---
title: spriteLine
---

# spriteLine

<a name="SpriteLine"></a>

## SpriteLine

**Kind**: global class

- [SpriteLine](#SpriteLine)
  - [new SpriteLine(options)](#new_SpriteLine_new)
  - [.getLineMaterial(lineWidth, map)](#SpriteLine+getLineMaterial) ⇒ <code>material</code>
  - [.createLineGeometry(path)](#SpriteLine+createLineGeometry) ⇒ <code>geometry</code>

<a name="new_SpriteLine_new"></a>

### new SpriteLine(options)

精灵图飞线

| Param   | Type            | Description |
| ------- | --------------- | ----------- |
| options | <code>\*</code> | 参数        |

<a name="SpriteLine+getLineMaterial"></a>

### spriteLine.getLineMaterial(lineWidth, map) ⇒ <code>material</code>

获取线的材质

**Kind**: instance method of [<code>SpriteLine</code>](#SpriteLine)  
**Returns**: <code>material</code> - 材质

| Param     | Type            | Description |
| --------- | --------------- | ----------- |
| lineWidth | <code>\*</code> | 线宽        |
| map       | <code>\*</code> | 纹理图路径  |

<a name="SpriteLine+createLineGeometry"></a>

### spriteLine.createLineGeometry(path) ⇒ <code>geometry</code>

- **Kind**: instance method of [<code>SpriteLine</code>](#SpriteLine)  
  **Returns**: <code>geometry</code> - 线几何

| Param | Type            | Description |
| ----- | --------------- | ----------- |
| path  | <code>\*</code> | 飞线路径    |
