---
title: gridHeatmap
---

# gridHeatmap

<a name="GridHeatMap"></a>

## GridHeatMap

**Kind**: global class  
**Version**: 1.0.0

- [GridHeatMap](#GridHeatMap)
  - [new GridHeatMap(opts)](#new_GridHeatMap_new)
  - [.updateGrid(grid, data, gradient, isAnimation, animationTime, callback)](#GridHeatMap.updateGrid)

<a name="new_GridHeatMap_new"></a>

### new GridHeatMap(opts)

生成网格热力图

**Returns**: <code>Group</code> - 根据参数返回网格热力图

| Param      | Type                | Description    |
| ---------- | ------------------- | -------------- |
| opts       | <code>object</code> | 参数           |
| opts.data  | <code>Array</code>  | 需要绘制的数据 |
| opts.space | <code>number</code> | 分段数         |

**Example**

```js
ftthree.GridHeatMap({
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

**运行示例**

<iframe
  :src="$withBase('/mapExamples/gridHeatMap.html')"
  width="100%"
  height="400"
  frameborder="0"
  scrolling="No"
  leftmargin="0"
  topmargin="0"
/>

::: details 示例代码

```html
<html>
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <meta http-equiv="X-UA-Compatible" content="ie=edge" />
    <title>网格热力</title>
  </head>
  <body>
    <div id="three-container"></div>
    <script src="http://10.0.9.140:5500/build/ftthree.js"></script>
    <script>
      let container = document.getElementById('three-container');
      let viewer = new ftthree.Viewer(container, {
        center: [0, 0],
        height: 100,
        pitch: 0,
        bearing: 45
      });
      window.viewer = viewer;
      const features = [];
      for (let i = 0; i < 100; i += 1) {
        for (let j = 0; j < 100; j++) {
          features.push({
            coordinates: [i * 2, j * 2],
            properties: {
              value: ((i + j) * Math.random()) / 20
            }
          });
        }
      }
      const gridheatmap = new ftthree.GridHeatMap({
        data: features,
        space: 10
      });

      const group = new ftthree.Group();
      group.name = 'effect';
      viewer.addEntityLayer([gridheatmap], group);

      setTimeout(() => {
        const features1 = [];
        for (let i = 0; i < 100; i += 1) {
          for (let j = 0; j < 100; j++) {
            features1.push({
              coordinates: [i * 2, j * 2],
              properties: {
                value: ((i + j) * Math.random()) / 20
              }
            });
          }
        }
        ftthree.GridHeatMap.updateGrid({
          gridheatmap: gridheatmap,
          data: features1,
          isAnimation: true,
          space: 100,
          callback: () => {
            console.log('完成渲染');
          }
        });
      }, 3000);
    </script>
    <style>
      #three-container {
        width: 100%;
        height: 400px;
      }
    </style>
  </body>
</html>
```

:::
