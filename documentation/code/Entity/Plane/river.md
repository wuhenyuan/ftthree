---
title: river
---

# river

<a name="River"></a>

## River

**Kind**: global class  
<a name="new_River_new"></a>

### new River(opts)

河流

| Param               | Type                | Description      |
| ------------------- | ------------------- | ---------------- |
| opts                | <code>object</code> | 动态河流参数设置 |
| opts.name           | <code>string</code> | 要素名称         |
| opts.color          | <code>string</code> | 河流颜色         |
| opts.flowXDirection | <code>number</code> | 河流 X 方向流向  |
| opts.flowYDirection | <code>number</code> | 河流 Y 方向流向  |
| opts.speed          | <code>number</code> | 河流速度         |

**运行示例**

<iframe
  :src="$withBase('/mapExamples/river.html')"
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
    <title>河流</title>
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
      let container = document.getElementById('three-container');
      let viewer = new ftthree.Viewer(container, {
        center: [-1430.7652814037788, 4490.369560517873],
        height: 1398.3354625797724
      });
      window.viewer = viewer;

      viewer.scene.background = new ftthree.Color(0xffffff); // 场景背景

      ftthree.SkyUtils.createSkyFromTextures('http://10.0.3.10/ftthree/skybox/day/').then(
        texture => {
          viewer.scene.background = texture;
        }
      );
      const geometry = new ftthree.PlaneGeometry(4000, 4000);
      const river = new ftthree.River({
        geometry,
        color: '#1D282C', // 颜色
        name: 'river',
        scale: 2, // 比例
        flowXDirection: 1, // X方向流向
        flowYDirection: 1, // Y方向流向
        speed: 0.06 //  速度
      });

      viewer.addEntityLayer([river], 'effect');
    </script>
  </body>
</html>
```

:::
