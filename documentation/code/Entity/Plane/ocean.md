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

| Param                | Type                | Description      |
| -------------------- | ------------------- | ---------------- |
| viewer               | <code>Viewer</code> | viewer 对象      |
| opts                 | <code>object</code> | 动态水面参数设置 |
| opts.texture         | <code>number</code> | 反射分辨率       |
| opts.sunDirection    | <code>Array</code>  | 太阳光方位       |
| opts.alpha           | <code>number</code> | 透明度           |
| opts.sunColor        | <code>string</code> | 太阳光颜色       |
| opts.waterColor      | <code>string</code> | 水面颜色         |
| opts.distortionScale | <code>number</code> | 波浪深度         |
| opts.size            | <code>number</code> | 波浪密度         |
| opts.flowSpeed       | <code>number</code> | 水流速度         |
| opts.direction       | <code>number</code> | 水流方向         |

<a name="Ocean+remove"></a>

### ocean.remove()

海洋对象释放

**Kind**: instance method of [<code>Ocean</code>](#Ocean)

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
<!--
 * @Description:
 * @Autor: cy
 * @Date: 2021-09-09 14:56:39
 * @LastEditors: wenrongz 2920356983@qq.com
 * @LastEditTime: 2023-03-08 10:52:49
-->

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
      const ocean = new ftthree.Ocean(viewer, {
        texture: 1024, //反射分辨率
        alpha: 0.6, //透明度
        sunColor: 0xfffbf5, //太阳光颜色
        waterColor: 0x2294ff, //水面颜色
        distortionScale: 2.5, //波浪深度
        size: 0.01, //波浪密度
        flowSpeed: 60, //水流速度
        direction: 1,
        sunDirection: [1, 1, 1]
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
      const gui = new dat.GUI();

      const waterUniforms = ocean.material.uniforms;

      gui
        .addColor(
          {
            waterColor: '#2294ff'
          },
          'waterColor'
        )
        .onChange(function (value) {
          waterUniforms.waterColor.value.setStyle(value);
        });

      gui
        .addColor(
          {
            sunColor: '#fffbf5'
          },
          'sunColor'
        )
        .onChange(function (value) {
          waterUniforms.sunColor.value.setStyle(value);
        });

      gui
        .add(
          {
            size: 0.01
          },
          'size',
          0.1,
          10
        )
        .onChange(function (value) {
          waterUniforms.size.value = value;
        });

      gui
        .add(
          {
            alpha: 0.6
          },
          'alpha',
          0,
          1
        )
        .onChange(function (value) {
          waterUniforms.alpha.value = value;
        });

      gui
        .add(
          {
            distortionScale: 2.5
          },
          'distortionScale',
          0,
          8
        )
        .onChange(function (value) {
          waterUniforms.distortionScale.value = value;
        });
    </script>
  </body>
</html>
```

:::
