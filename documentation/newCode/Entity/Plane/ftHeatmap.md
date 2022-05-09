---
title: ftHeatmap
---

# ftHeatmap

<a name="ftHeatMap"></a>

## ftHeatMap

**Kind**: global class  
**Version**: 1.0.0  
<a name="new_ftHeatMap_new"></a>

### new ftHeatMap(obj)

生成热力图

**Returns**: <code>Mesh</code> - 根据参数返回热力图

| Param | Type                | Description                                                             |
| ----- | ------------------- | ----------------------------------------------------------------------- |
| obj   | <code>object</code> | 参数。包括 geojson 点集、canvas 宽和高，维度、热力图参数、3d 热力图高度 |

**Example**

```js
ftHeatMap({
  features,
  canvasWidth,
  canvasHeight,
  dimension,
  heatmapOption,
  meshHeight
});
```
