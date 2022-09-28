---
title: ocean
---

# ocean

<a name="Ocean"></a>

## Ocean

**Kind**: global class

- [Ocean](#Ocean)
  - [new Ocean(viewer, opts)](#new_Ocean_new)
  - [.remove()](#Ocean+remove)

<a name="new_Ocean_new"></a>

### new Ocean(viewer, opts)

海洋材质

| Param                | Type                               | Description      |
| -------------------- | ---------------------------------- | ---------------- |
| viewer               | <code>Viewer</code>                | viewer 对象      |
| opts                 | <code>object</code>                | 动态水面参数设置 |
| opts.texture         | <code>number</code>                | 反射分辨率       |
| opts.alpha           | <code>number</code>                | 透明度           |
| opts.sunColor        | <code>string</code>                | 太阳光颜色       |
| opts.waterColor      | <code>string</code>                | 水面颜色         |
| opts.distortionScale | <code>number</code>                | 波浪深度         |
| opts.size            | <code>number</code>                | 波浪密度         |
| opts.highly          | <code>number</code>                | 水面高度         |
| opts.flowing         | <code>number</code>                | 水流方向及速度   |
| opts.geometry        | <code>fthree.BufferGeometry</code> | 几何对象         |

<a name="Ocean+remove"></a>

### ocean.remove()

海洋对象释放

**Kind**: instance method of [<code>Ocean</code>](#Ocean)

**运行示例**

<iframe
  :src="$withBase('/mapExamples/ocean.html')"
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
    <title>海洋材质</title>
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
      const ocean = new ftthree.Ocean(viewer, {
        texture: 1024, //反射分辨率
        alpha: 1, //透明度
        sunColor: 0xfffbf5, //太阳光颜色
        waterColor: 0x2294ff, //水面颜色
        distortionScale: 2, //波浪深度
        size: 1, //波浪密度
        encoding: true, //是否开启RGB模式（如开启gamma，则需true。否则false。开启后期通道需设置为false）
        highly: -3.848, //水面高度
        flowing: 1 //水流方向及速度
      });
      console.log(ocean.material);
      const mesh = new ftthree.Mesh(geometry, ocean.material);
      mesh.rotation.x = -Math.PI / 2;
      viewer.scene.add(mesh);
      const geometry1 = new ftthree.PlaneGeometry(4000, 4000);
      const mesh1 = new ftthree.Mesh(geometry1, ocean.material);
      mesh1.rotation.x = -Math.PI / 2;
      mesh1.position.set(4000, 200, 0);
      viewer.scene.add(mesh1);
    </script>
  </body>
</html>
```

:::
