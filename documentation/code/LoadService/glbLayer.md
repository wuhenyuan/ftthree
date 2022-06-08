---
title: glbLayer
---

# glbLayer

<a name="GlbLayer"></a>

## GlbLayer

**Kind**: global class

- [GlbLayer](#GlbLayer)
  - [new GlbLayer()](#new_GlbLayer_new)
  - [.addGltfModel(url, key, config, callback)](#GlbLayer+addGltfModel)

<a name="new_GlbLayer_new"></a>

### new GlbLayer()

glb 模型图层

<a name="GlbLayer+addGltfModel"></a>

### glbLayer.addGltfModel(url, key, config, callback)

加载 glb 或者是 gltf 格式的模型

**Kind**: instance method of [<code>GlbLayer</code>](#GlbLayer)

| Param    | Type                  | Description                      |
| -------- | --------------------- | -------------------------------- |
| url      | <code>string</code>   | glb 地址                         |
| key      | <code>string</code>   | glb 图层名称                     |
| config   | <code>object</code>   | 需要存储在 glb 的要素信息        |
| callback | <code>function</code> | 回调函数（返回模型以及模型动画） |

## **运行示例**

<iframe
  :src="$withBase('/mapExamples/loadGlbModel.html')"
  width="100%"
  height="400"
  frameborder="0"
  scrolling="No"
  leftmargin="0"
  topmargin="0"
/>

::: details 代码示例

```html
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <meta http-equiv="X-UA-Compatible" content="ie=edge" />
    <title>加载模型</title>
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
        center: [0, 0],
        height: 400
      });
      window.viewer = viewer;
      const skySphereBox = ftthree.SkyUtils.createSphereSkyBox(
        1000,
        'http://10.0.3.10/ftthree/image/skybox/night.jpg',
        0,
        Math.PI,
        '#ffffff'
      );
      skySphereBox.name = 'skybox';
      viewer.scene.add(skySphereBox);

      const glbLayer = new ftthree.GlbLayer();
      glbLayer.addGltfModel(
        'http://10.0.3.10/smart_city_traffic/mapSources/glb/szzz.glb',
        // 'http://10.0.3.10/hanlan_construction/glb/cesuo.glb',
        'museum',
        null,
        (model, animation) => {
          model.children.map(mesh => {
            mesh.position.set(0, 0, 0);
          });
          viewer.scene.add(model);
        }
      );
    </script>
  </body>
</html>
```

:::
