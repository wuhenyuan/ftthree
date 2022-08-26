---
title: textureLine
---

# textureLine

<a name="TextureLine"></a>

## TextureLine

**Kind**: global class  
<a name="new_TextureLine_new"></a>

### new TextureLine(opts)

| Param                | Type                | Description  |
| -------------------- | ------------------- | ------------ |
| opts                 | <code>object</code> | 参数         |
| opts.path            | <code>Array</code>  | 路径         |
| opts.opacity         | <code>number</code> | 透明度       |
| opts.textureUrl      | <code>string</code> | 纹理贴图路径 |
| opts.textureDistance | <code>number</code> | 纹理间隔距离 |
| opts.lineWidth       | <code>number</code> | 线宽度       |

**Example**

```js
fthree.TextureLine({ path, opacity, textureUrl, textureDistance, lineWidth });
```

**Example**

```js
fthree.TextureLine({ path, opacity, textureUrl, textureDistance, lineWidth });
```

**运行示例**

<iframe
  :src="$withBase('/mapExamples/textureLine.html')"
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
    <title>贴图线</title>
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
        center: [-587.5491406825575, -1063.6509724382145],
        height: 92.1739201278533
      });
      window.viewer = viewer;
      const coordinates = [
        new ftthree.Vector3(-1000.008544, 0, 39.010647),
        new ftthree.Vector3(-99.865722, 0, 39.00211)
      ];

      let linetext = new ftthree.TextureLine({
        path: coordinates,
        opacity: 1,
        textureUrl: '../assets/images/line11.png',
        textureDistance: 50,
        lineWidth: 20
      });
      const group = new ftthree.Group();
      group.name = 'effect';
      viewer.addEntityLayer([linetext], group);
    </script>
  </body>
</html>
```

:::
