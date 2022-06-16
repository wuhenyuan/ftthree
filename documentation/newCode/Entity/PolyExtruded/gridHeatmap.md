---
title: gridHeatmap
---

# gridHeatmap

<a name="GridHeatMap"></a>

## GridHeatMap

**Kind**: global class  
**Version**: 1.0.0

- [GridHeatMap](#GridHeatMap)
  - [new GridHeatMap(obj)](#new_GridHeatMap_new)
  - [.updateGrid(grid, data, gradient, isAnimation, animationTime, callback)](#GridHeatMap.updateGrid)

<a name="new_GridHeatMap_new"></a>

### new GridHeatMap(obj)

生成网格热力图

**Returns**: <code>Group</code> - 根据参数返回网格热力图

| Param | Type                | Description                   |
| ----- | ------------------- | ----------------------------- |
| obj   | <code>object</code> | 需要绘制的数据,GeoJSON 点数组 |

**Example**

```js
GridHeatMap({
  data: [
    {
      geometry: {
        coordinates: [112, 23]
      },
      properties: {
        value: 'value'
      }
    }
  ],
  gradient: {
    '.1': '#00008B',
    '.25': '#00FF00',
    '.5': '#00FF00',
    '.55': '#FFFF33',
    // '.75': '#FF6600',
    '.8': '#FF3333'
  },
  space: 10
});
```

<a name="GridHeatMap.updateGrid"></a>

### GridHeatMap.updateGrid(grid, data, gradient, isAnimation, animationTime, callback)

更新网格。如果需要动态变化，需要调用 TWEEN 库

**Kind**: static method of [<code>GridHeatMap</code>](#GridHeatMap)

| Param         | Type                  | Description                                                      |
| ------------- | --------------------- | ---------------------------------------------------------------- |
| grid          | <code>Group</code>    | 需要更新的网格                                                   |
| data          | <code>Array</code>    | 用来更新网格的数据,需要与创建时的数据除了数值 value 之外其他相同 |
| gradient      | <code>object</code>   | 颜色分层对象,默认使用内置的分层                                  |
| isAnimation   | <code>boolean</code>  | 是否动态变化，默认为否                                           |
| animationTime | <code>number</code>   | 动态变化时间 默认为 1000 毫秒                                    |
| callback      | <code>function</code> | 回调函数，完成修改后调用                                         |
