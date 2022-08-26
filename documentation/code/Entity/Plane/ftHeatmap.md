---
title: ftHeatmap
---

# ftHeatmap

<a name="ftHeatMap"></a>

## ftHeatMap

**Kind**: global class  
**Version**: 1.0.0  
<a name="new_ftHeatMap_new"></a>

### new ftHeatMap(opts)

生成热力图

**Returns**: <code>Mesh</code> - 根据参数返回热力图

| Param              | Type                | Description                                                             |
| ------------------ | ------------------- | ----------------------------------------------------------------------- |
| opts               | <code>object</code> | 参数。包括 geojson 点集、canvas 宽和高，维度、热力图参数、3d 热力图高度 |
| opts.features      | <code>Array</code>  | geojson 点集                                                            |
| opts.canvasWidth   | <code>number</code> | canvas 宽                                                               |
| opts.canvasHeight  | <code>number</code> | canvas 高                                                               |
| opts.dimension     | <code>string</code> | 维度 '2d'                                                               |
| opts.heatmapOption | <code>object</code> | 热力图参数                                                              |
| opts.height        | <code>object</code> | 3D 热力图高度                                                           |

**Example**

```js
ftthree.ftHeatMap({
  features,
  canvasWidth,
  canvasHeight,
  dimension,
  heatmapOption,
  height
});
```

**运行示例**

<iframe
  :src="$withBase('/mapExamples/heatmap.html')"
  width="100%"
  height="400"
  frameborder="0"
  scrolling="No"
  leftmargin="0"
  topmargin="0"
/>

::: details 示例代码

```html
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <meta http-equiv="X-UA-Compatible" content="ie=edge" />
    <title>热力图</title>
    <style>
      * {
        margin: 0;
        padding: 0;
      }

      html,
      body {
        width: 100%;
        height: 100%;
      }

      #three-container {
        width: 100%;
        height: 100%;
        position: absolute;
        left: 0;
        top: 0;
      }
    </style>
  </head>

  <body>
    <div id="three-container"></div>

    <script src="../lib/ftthree.js"></script>
    <script>
      let container = document.getElementById('three-container');
      let viewer = new ftthree.Viewer(container, {
        center: [0, 0],
        height: 100
      });
      window.viewer = viewer;
      const features = [];
      for (i = 0; i < 1500; i += 1) {
        features.push({
          coordinates: [Math.random() * 100, Math.random() * 100],
          properties: {
            value: Math.random() * 60
          }
        });
      }
      const heatmap = new ftthree.ftHeatMap({
        features,
        canvasWidth: container.clientWidth,
        canvasHeight: container.clientHeight,
        dimension: '3d',
        heatmapOption: null,
        meshHeight: 0.5,
        center: new ftthree.Vector3(0, 0, 0)
      });

      // mesh.name = 'heatmap';

      const group = new ftthree.Group();
      group.name = 'effect';
      viewer.addEntityLayer([heatmap], group);
    </script>
  </body>
</html>
```

:::
