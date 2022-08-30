<!--
 * @Author: wenrongz 2920356983@qq.com
 * @Date: 2022-06-23 10:38:28
 * @LastEditors: wenrongz 2920356983@qq.com
 * @LastEditTime: 2022-08-30 11:30:12
 * @FilePath: \ftthree\documentation\code\Entity\Line\soildLine.md
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
-->

---

## title: soildLine

# soildLine

<a name="SoildLine"></a>

## SoildLine

**Kind**: global class  
<a name="new_SoildLine_new"></a>

### new SoildLine(options)

道路实线

| Param                 | Type                           | Description  |
| --------------------- | ------------------------------ | ------------ |
| options               | <code>object</code>            |              |
| options.name          | <code>string</code>            | 道路名称     |
| options.lineWidth     | <code>number</code>            | 道路宽度     |
| options.path          | <code>Array</code>             | 坐标数组     |
| options.canvas        | <code>HTMLCanvasElement</code> | 画布         |
| options.color         | <code>string</code>            | 道路实线颜色 |
| options.polygonOffset | <code>number</code>            | 多边形偏移   |

**运行示例**

<iframe
  :src="$withBase('/mapExamples/soildLine.html')"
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
    <title>道路实线</title>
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
      let roadLine = new ftthree.SoildLine({
        width: 4,
        path,
        color: '#FF8C00',
        canvas: viewer.canvas,
        name: '道路实线'
      });
      viewer.addEntityLayer([roadLine], 'effect');
    </script>
  </body>
</html>
```

:::
