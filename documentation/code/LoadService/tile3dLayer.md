---
title: tile3dLayer
---

# tile3dLayer

<a name="Tile3dLayer"></a>

## Tile3dLayer

**Kind**: global class

- [Tile3dLayer](#Tile3dLayer)
  - [new Tile3dLayer(viewer, opts)](#new_Tile3dLayer_new)
  - [.add3dtiles(url, styleParams, position)](#Tile3dLayer+add3dtiles)
  - [.toggleTilesets(visible)](#Tile3dLayer+toggleTilesets) ⇒ <code>\*</code>

<a name="new_Tile3dLayer_new"></a>

### new Tile3dLayer(viewer, opts)

3dtile 图层加载

| Param            | Type                | Description  |
| ---------------- | ------------------- | ------------ |
| viewer           | <code>Viewer</code> | 场景类       |
| opts             | <code>object</code> | 图层加载参数 |
| opts.url         | <code>string</code> | 图层加载路径 |
| opts.styleParams | <code>object</code> | 图层加载样式 |

<a name="Tile3dLayer+add3dtiles"></a>

### tile3dLayer.add3dtiles(url, styleParams, position)

房屋面的 3dtiles 加载

**Kind**: instance method of [<code>Tile3dLayer</code>](#Tile3dLayer)

| Param       | Type                | Description  |
| ----------- | ------------------- | ------------ |
| url         | <code>string</code> | 图层加载参数 |
| styleParams | <code>object</code> | 图层加载路径 |
| position    | <code>\*</code>     | 图层加载样式 |

<a name="Tile3dLayer+toggleTilesets"></a>

### tile3dLayer.toggleTilesets(visible) ⇒ <code>\*</code>

**Kind**: instance method of [<code>Tile3dLayer</code>](#Tile3dLayer)  
**Description:**: 隐藏房屋白膜

| Param   | Type            |
| ------- | --------------- |
| visible |                 |
|         | <code>\*</code> |

## **运行示例**

<iframe
  :src="$withBase('/mapExamples/tile3dLayer.html')"
  width="100%"
  height="400"
  frameborder="0"
  scrolling="No"
  leftmargin="0"
  topmargin="0"
/>

::: details 代码示例

```html
<!--
 * @Author: wenrongz 2920356983@qq.com
 * @Date: 2022-05-06 10:55:43
 * @LastEditors: wenrongz 2920356983@qq.com
 * @LastEditTime: 2022-10-08 16:07:06
 * @FilePath: \ftthree\documentation\.vuepress\public\mapExamples\loadGlbModel.html
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
-->
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <meta http-equiv="X-UA-Compatible" content="ie=edge" />
    <title>加载3dtiles</title>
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
        center: [-172772.5330977489, 349666.7688902972],
        height: 57264.34851664866
      });
      window.viewer = viewer;
      viewer.camera.far = 1000000;
      viewer.camera.near = 100;

      const directionalLight = new ftthree.DirectionalLight(0xffffff, 2);
      // directionalLight.position.set(30000, -200000, 20000);
      directionalLight.position.set(200000, -200000, 20000);
      directionalLight.castShadow = true;
      viewer.scene.add(directionalLight);

      const skySphereBox = ftthree.SkyUtils.createSphereSkyBox(
        1000000,
        'http://10.0.3.10/ftthree/skybox/night.jpg',
        '#ffffff'
      ).then(skySphereBox => {
        skySphereBox.name = 'skybox';
        viewer.scene.add(skySphereBox);
      });

      // 测试平面
      const planeGeometry = new ftthree.PlaneGeometry(100000, 100000);
      const material = new ftthree.MeshPhongMaterial({
        color: 0x999999,
        specular: 0x101010
      });
      const plane = new ftthree.Mesh(planeGeometry, material);
      plane.rotateX(-Math.PI / 2);
      viewer.scene.add(plane);

      //
      const styleParams = {
        opacity: 1.0
      };
      const tile3dLayer = new ftthree.Tile3dLayer(viewer);
      tile3dLayer.add3dtiles(
        'http://10.0.9.134:9000/model/15c8c120ec5b11ec9751636e8cdf71cb/tileset.json',
        styleParams
      );
    </script>
  </body>
</html>
```

:::
