---
title: tile3dLayer
---

# tile3dLayer

<a name="Tile3dLayer"></a>

## Tile3dLayer

**Kind**: global class

- [Tile3dLayer](#Tile3dLayer)
  - [new Tile3dLayer(viewer, opts)](#new_Tile3dLayer_new)
  - [.add3dtiles(url, styleParams, position)](#Tile3dLayer+add3dtiles)
  - [.toggleTilesets(visible)](#Tile3dLayer+toggleTilesets) ⇒ <code>\*</code>

<a name="new_Tile3dLayer_new"></a>

### new Tile3dLayer(viewer, opts)

3dtile 图层加载

| Param            | Type                | Description  |
| ---------------- | ------------------- | ------------ |
| viewer           | <code>Viewer</code> | 场景类       |
| opts             | <code>object</code> | 图层加载参数 |
| opts.url         | <code>string</code> | 图层加载路径 |
| opts.styleParams | <code>object</code> | 图层加载样式 |

<a name="Tile3dLayer+add3dtiles"></a>

### tile3dLayer.add3dtiles(url, styleParams, position)

房屋面的 3dtiles 加载

**Kind**: instance method of [<code>Tile3dLayer</code>](#Tile3dLayer)

| Param       | Type                | Description  |
| ----------- | ------------------- | ------------ |
| url         | <code>string</code> | 图层加载参数 |
| styleParams | <code>object</code> | 图层加载路径 |
| position    | <code>\*</code>     | 图层加载样式 |

<a name="Tile3dLayer+toggleTilesets"></a>

### tile3dLayer.toggleTilesets(visible) ⇒ <code>\*</code>

**Kind**: instance method of [<code>Tile3dLayer</code>](#Tile3dLayer)  
**Description:**: 隐藏房屋白膜

| Param   | Type            |
| ------- | --------------- |
| visible |                 |
|         | <code>\*</code> |
