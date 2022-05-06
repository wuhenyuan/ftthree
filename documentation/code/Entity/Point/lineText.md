---
title: 线性文字
---

# 线性文字

<a name="LineText"></a>

## 线性文字(LineText)

**Kind**: global class  
<a name="new_LineText_new"></a>

### new LineText(obj)

| Param | Type                | Description |
| ----- | ------------------- | ----------- |
| obj   | <code>object</code> | 参数        |

**Example**

```js
LineText({ features, showfield, fontsize, fontcolor, fontscale, fonturl });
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
<html>
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <meta http-equiv="X-UA-Compatible" content="ie=edge" />
    <title>线性文字</title>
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
        path.push(new ftthree.Vector3(coor[0], coor[1], 0));
      });
      console.log(coordinates);
      let linetext = new ftthree.LineText({
        paths: [
          {
            path: path,
            text: '凡拓展馆研发五部'
          }
        ],
        fontcolor: '#fff',
        fonturl: 'http://10.0.3.10/smart_city_traffic/mapSources/font/font.typeface.json',
        fontsize: 1,
        fontscale: 1
      });
      console.log(linetext);

      viewer.addEntity(linetext);
      setTimeout(() => {
        linetext.entities[0].position.set(0, 0, 0);
        // linetext.entities[0].scale.set(110, 110, 110);
      }, 1000);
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
