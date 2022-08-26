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

贴图道路流动线

| Param             | Type                | Description  |
| ----------------- | ------------------- | ------------ |
| options           | <code>object</code> | 参数         |
| options.name      | <code>string</code> | 图层名字     |
| options.speed     | <code>number</code> | 流动速度     |
| options.lineWidth | <code>number</code> | 线宽度       |
| options.map       | <code>string</code> | 贴图路径     |
| options.path      | <code>Array</code>  | 道路坐标数组 |

---

**运行示例**

<!-- ::: details 运行效果 -->
<iframe
  :src="$withBase('/mapExamples/spriteLine.html')"
  width="100%"
  height="500px"
  frameborder="0"
  scrolling="No"
  leftmargin="0"
  topmargin="0"
/>
<!-- ::: -->

::: details 示例代码

```html
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <meta http-equiv="X-UA-Compatible" content="ie=edge" />
    <title>贴图飞线</title>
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
    <script src="../lib/dat.gui.min.js"></script>
    <script>
      const gui = new dat.GUI();
      let container = document.getElementById('three-container');
      let viewer = new ftthree.Viewer(container, {
        center: [0, 0],
        height: 100
      });
      window.viewer = viewer;

      const path = [-101.744384, 0, 39.32155, 101, 0, 39.330048];
      let spriteLine = new ftthree.SpriteLine({
        canvas: viewer.canvas,
        lineWidth: 1,
        map: '../assets/images/road.png',
        // color: '#9999FF',
        path,
        speed: 0.2
      });
      const group = new ftthree.Group();
      group.name = 'effect';
      viewer.addEntityLayer([spriteLine], group);

      gui
        .add(
          {
            速度: 0.05
          },
          '速度',
          0,
          5
        )
        .onChange(function (value) {
          //设置速度
          spriteLine.speed = value;
        });

      gui
        .add(
          {
            透明度: 1.0
          },
          '透明度',
          0,
          1
        )
        .onChange(function (value) {
          //设置透明度
          spriteLine.entities[0].material.transparent = true;
          spriteLine.entities[0].material.uniforms.opacity.value = value;
        });
    </script>
  </body>
</html>
```

:::
