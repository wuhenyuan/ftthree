---
title: rippleWall
---

# rippleWall

<a name="RippleWall"></a>

## RippleWall

**Kind**: global class  
<a name="new_RippleWall_new"></a>

### new RippleWall(options)

上升围墙

| Param          | Type                | Description  |
| -------------- | ------------------- | ------------ |
| options        | <code>object</code> |              |
| options.name   | <code>string</code> | 围墙名称     |
| options.color  | <code>string</code> | 围墙颜色     |
| options.path   | <code>Array</code>  | 围墙路径     |
| options.hiz    | <code>string</code> |              |
| options.num    | <code>number</code> | 围墙重复次数 |
| options.height | <code>number</code> | 围墙高度     |
| options.speed  | <code>number</code> | 围墙上升速度 |

**运行示例**

<iframe
  :src="$withBase('/mapExamples/rippleWall.html')"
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
    <title>条纹光墙</title>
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
        height: 1000
      });
      window.viewer = viewer;
      let path = [];
      path.push(new ftthree.Vector3(700, 0, 700));
      path.push(new ftthree.Vector3(700, 0, -700));
      path.push(new ftthree.Vector3(-700, 0, -700));
      path.push(new ftthree.Vector3(-700, 0, 700));
      path.push(new ftthree.Vector3(700, 0, 700));
      let wall = new ftthree.RippleWall({
        name: 'rippleWall',
        color: '#9999FF',
        path: path,
        hiz: 0.15,
        num: 5,
        height: 500,
        speed: 15
      });
      const group = new ftthree.Group();
      group.name = 'effect';
      viewer.addEntityLayer([wall], group);
    </script>
  </body>
</html>
```

:::
