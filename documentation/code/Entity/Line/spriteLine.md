---
title: 精灵图飞线
---

# 精灵图飞线

<a name="SpriteLine"></a>

## 精灵图飞线(SpriteLine)

**Kind**: global class

- [精灵图飞线](#精灵图飞线)
  - [精灵图飞线(SpriteLine)](#精灵图飞线spriteline)
    - [new SpriteLine(options)](#new-spritelineoptions)
    - [spriteLine.getLineMaterial(lineWidth, map) ⇒ <code>material</code>](#spritelinegetlinemateriallinewidth-map--material)
    - [spriteLine.createLineGeometry(path) ⇒ <code>geometry</code>](#spritelinecreatelinegeometrypath--geometry)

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
      viewer.addEntity(spriteLine);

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
