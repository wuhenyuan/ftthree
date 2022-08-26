---
title: electricShield
---

# electricShield

<a name="ElectricShield"></a>

## ElectricShield

**Kind**: global class  
<a name="new_ElectricShield_new"></a>

### new ElectricShield(options)

发光罩

| Param            | Type                 | Description  |
| ---------------- | -------------------- | ------------ |
| options          | <code>object</code>  | 参数         |
| options.name     | <code>string</code>  | 图层名称     |
| options.show     | <code>boolean</code> | 是否可见     |
| options.color    | <code>string</code>  | 发光罩颜色   |
| options.opacity  | <code>number</code>  | 发光罩颜色   |
| options.radius   | <code>number</code>  | 半径         |
| options.rotation | <code>Array</code>   | 旋转数组     |
| options.position | <code>Array</code>   | 位置坐标数组 |
| options.scale    | <code>Array</code>   | 比例数组     |
| options.speed    | <code>number</code>  | 速度         |

**运行示例**

<iframe
  :src="$withBase('/mapExamples/electricShield.html')"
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
    <title>发光罩</title>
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
        center: [500, 500],
        height: 500
      });
      window.viewer = viewer;
      const shield2 = new ftthree.ElectricShield({
        name: 'electricShield',
        show: !0,
        color: '#9999FF',
        opacity: 1,
        radius: 100,
        rotation: [0, 0, 0],
        position: [0, 0, 0],
        scale: [1, 1, 1],
        speed: 0.02
      });
      const group = new ftthree.Group();
      group.name = 'effect';
      viewer.addEntityLayer([shield2], group);
    </script>
  </body>
</html>
```

:::
