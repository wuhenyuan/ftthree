---
title: lineText
---

# lineText

<a name="LineText"></a>

## LineText

**Kind**: global class  
<a name="new_LineText_new"></a>

### new LineText(opts)

| Param          | Type                | Description |
| -------------- | ------------------- | ----------- |
| opts           | <code>object</code> | 参数        |
| opts.showField | <code>string</code> | 展示内容    |
| opts.fontSize  | <code>number</code> | 字体大小    |
| opts.fontColor | <code>string</code> | 字体颜色    |
| opts.fontScale | <code>number</code> | 字体比例    |
| opts.fontUrl   | <code>number</code> | 字体路径    |

**Example**

```js
ftthree.LineText({ features, showField, fontSize, fontColor, fontScale, fontUrl });
```

**示例代码**

<iframe
  :src="$withBase('/mapExamples/LineText.html')"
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
    <title>线性文字</title>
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
        center: [-44.3634505539352, -14.47929204481678],
        height: 100
      });
      window.viewer = viewer;
      const coordinates = [
        [-0.744384, 0.32155],
        [-101.552124, 39.330048],
        [-101.403808, 39.330048],
        [-101.332397, 39.364032],
        [-101.041259, 39.368279],
        [-100.975341, 39.304549],
        [-100.914916, 39.245016],
        [-100.843505, 39.164141],
        [-100.805053, 39.104488],
        [-100.491943, 39.100226],
        [-100.437011, 39.095962],
        [-100.338134, 39.095962],
        [-100.195312, 39.027718],
        [-100.008544, 39.010647],
        [-99.865722, 39.00211],
        [-99.684448, 38.972221],
        [-99.51416, 38.929502],
        [-99.382324, 38.920955],
        [-99.321899, 38.895308],
        [-99.113159, 38.869651],
        [-99.0802, 38.85682],
        [-98.822021, 38.85682],
        [-98.448486, 38.848264],
        [-98.206787, 38.848264],
        [-98.020019, 38.878204],
        [-97.635498, 38.873928]
      ];
      const path = [];
      coordinates.forEach(coor => {
        path.push(new ftthree.Vector3(coor[0], 0, -coor[1]));
      });
      let linetext = new ftthree.LineText({
        paths: [
          {
            path: path,
            text: '是我家'
          }
        ],
        fontColor: '#fff',
        fontUrl: 'http://10.0.3.10/ftthree/font/font.typeface.json',
        fontSize: 1,
        fontScale: 1
      });

      const group = new ftthree.Group();
      group.name = 'effect';
      viewer.addEntityLayer([linetext], group);
    </script>
  </body>
</html>
```

:::
