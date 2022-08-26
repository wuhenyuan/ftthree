---
title: flowTrailPlaneLine
---

# flowTrailPlaneLine

<a name="FlowTrailPlaneLine"></a>

## FlowTrailPlaneLine

**Kind**: global class  
<a name="new_FlowTrailPlaneLine_new"></a>

### new FlowTrailPlaneLine(options)

道路流动线，与道路实线结合使用效果更佳

| Param             | Type                           | Description  |
| ----------------- | ------------------------------ | ------------ |
| options           | <code>Object</code>            |              |
| options.name      | <code>string</code>            | 道路名称     |
| options.lineWidth | <code>number</code>            | 道路宽度     |
| options.isClose   | <code>boolean</code>           | 是否闭环     |
| options.show      | <code>show</code>              | 是否显示     |
| options.path      | <code>Array</code>             | 坐标数组     |
| options.duration  | <code>duration</code>          | 动画持续时长 |
| options.canvas    | <code>HTMLCanvasElement</code> | 画布         |

**运行示例**

<iframe
  :src="$withBase('/mapExamples/flowTrailPlaneLine.html')"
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
    <title>流动线2</title>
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
        background: black;
      }
    </style>
  </head>

  <body>
    <div id="three-container"></div>

    <script src="../lib/ftthree.js"></script>
    <script>
      let container = document.getElementById('three-container');
      let viewer = new ftthree.Viewer(container, {
        center: [298.3052249750287, -250.82319258907643],
        height: 21.58394674422325
      });
      window.viewer = viewer;
      const pointarr = [
        [-101.744384, 39.32155],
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
      const data1 = [];
      const data2 = [];
      pointarr.forEach((point, index) => {
        data1.push(new ftthree.Vector3(index * 20, 0, 0));
        data2.push(new ftthree.Vector3(index * 20, 0, 200));
      });
      let flow = new ftthree.FlowTrailPlaneLine({
        name: 'flowGlowPlaneLine',
        lineWidth: 16,
        color: '#FF8C00',
        isClose: false,
        show: true,
        path: data1,
        duration: 3000,
        canvas: document.getElementById('three-container')
      });

      const group = new ftthree.Group();
      group.name = 'effect';
      viewer.addEntityLayer([flow], group);
    </script>
  </body>
</html>
```

:::
