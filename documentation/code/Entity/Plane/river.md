---
title: river
---

# river

<a name="River"></a>

## River

**Kind**: global class

- [River](#River)
  - [new River(opts)](#new_River_new)
  - [.setDirection(value)](#River+setDirection)
  - [.changeSpeed(value)](#River+changeSpeed)
  - [.changeDensity(value)](#River+changeDensity)
  - [.changeColor(value)](#River+changeColor)
  - [.changeOpacity(value)](#River+changeOpacity)
  - [.remove()](#River+remove)

<a name="new_River_new"></a>

### new River(opts)

河流

| Param          | Type                | Description      |
| -------------- | ------------------- | ---------------- |
| opts           | <code>object</code> | 动态河流参数设置 |
| opts.texture   | <code>string</code> | 反射分辨率       |
| opts.color     | <code>string</code> | 河流颜色         |
| opts.direction | <code>number</code> | 河流方向         |
| opts.speed     | <code>number</code> | 河流速度         |
| opts.opacity   | <code>number</code> | 河流透明度       |
| opts.isSky     | <code>number</code> | 是否反射天空图   |

<a name="River+setDirection"></a>

### river.setDirection(value)

改变水流方向 0,1,2，3

**Kind**: instance method of [<code>River</code>](#River)

| Param | Type                | Description |
| ----- | ------------------- | ----------- |
| value | <code>number</code> | 水流方向    |

<a name="River+changeSpeed"></a>

### river.changeSpeed(value)

改变水流速度

**Kind**: instance method of [<code>River</code>](#River)

| Param | Type                | Description |
| ----- | ------------------- | ----------- |
| value | <code>number</code> | 水流速      |

<a name="River+changeDensity"></a>

### river.changeDensity(value)

改变水流密度

**Kind**: instance method of [<code>River</code>](#River)

| Param | Type                | Description |
| ----- | ------------------- | ----------- |
| value | <code>number</code> | 水流密度    |

<a name="River+changeColor"></a>

### river.changeColor(value)

改变水流颜色

**Kind**: instance method of [<code>River</code>](#River)

| Param | Type                | Description |
| ----- | ------------------- | ----------- |
| value | <code>number</code> | 水流颜色    |

<a name="River+changeOpacity"></a>

### river.changeOpacity(value)

改变水流透明度

**Kind**: instance method of [<code>River</code>](#River)

| Param | Type                | Description |
| ----- | ------------------- | ----------- |
| value | <code>number</code> | 透明度      |

<a name="River+remove"></a>

### river.remove()

销毁

**Kind**: instance method of [<code>River</code>](#River)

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
<!--
 * @Description:
 * @Autor: cy
 * @Date: 2021-09-09 14:56:39
 * @LastEditors: wenrongz 2920356983@qq.com
 * @LastEditTime: 2023-03-14 14:08:05
-->

<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <meta http-equiv="X-UA-Compatible" content="ie=edge" />
    <title>河流材质</title>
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
      const river = new ftthree.River(viewer, {
        color: '#e8e8e8', // 颜色
        scale: 0.98, // 比例
        direction: 1, // 方向流向
        speed: 100, //  速度
        opacity: 1,
        isSky: false
      });

      const mesh = new ftthree.Mesh(geometry, river.material);
      mesh.rotation.x = -Math.PI / 2;
      viewer.scene.add(mesh);
      const mesh1 = new ftthree.Mesh(geometry, river.material);
      mesh1.rotation.x = -Math.PI / 2;
      mesh1.position.set(4000, 200, 0);
      viewer.scene.add(mesh1);

      const gui = new dat.GUI();
      const params = {
        水流颜色: '#e8e8e8',
        水流密度: 0.98,
        水流透明度: 1,
        水流速度: 100,
        水流方向: 1
      };
      window.water = river.water;
      gui.addColor(params, '水流颜色').onChange(value => {
        river.changeColor(value);
      });

      gui.add(params, '水流密度', 0, 10).onChange(value => {
        river.changeDensity(value);
      });

      gui.add(params, '水流透明度', 0, 1).onChange(value => {
        river.changeOpacity(value);
      });

      gui.add(params, '水流速度', 0, 300).onChange(value => {
        river.changeSpeed(value);
      });

      gui.add(params, '水流方向', [0, 1, 2, 3]).onChange(value => {
        river.setDirection(value);
      });
    </script>
  </body>
</html>
```

:::
