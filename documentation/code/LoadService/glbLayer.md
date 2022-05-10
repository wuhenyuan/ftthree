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
    <title>创建场景</title>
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
        height: 400,
        pitch: 0,
        bearing: 0.5
      });
      window.viewer = viewer;
      const glbLayer = new ftthree.GlbLayer();
      glbLayer.addGltfModel(
        'http://10.0.3.10/smart_city_traffic/mapSources/glb/szzz.glb',
        'museum',
        null,
        (model, animation) => {
          model.children.map(mesh => {
            mesh.material.wireframe = true;
          });
          viewer.scene.add(model);
          gui
            .add(
              {
                启用线框模式: true
              },
              '启用线框模式'
            )
            .onChange(function (value) {
              model.children.map(mesh => {
                if (mesh.isMesh) mesh.material.wireframe = value;
              });
            });

          gui
            .addColor(
              {
                颜色: '#000000'
              },
              '颜色'
            )
            .onChange(function (value) {
              //设置颜色
              model.children.map(mesh => {
                if (mesh.isMesh) mesh.material.color.set(value);
              });
            });

          gui
            .add(
              {
                透明度: 1.0
              },
              '透明度',
              0,
              1
            )
            .onChange(function (value) {
              //设置透明度
              model.children.map(mesh => {
                if (mesh.isMesh) {
                  mesh.material.transparent = true;
                  mesh.material.opacity = value;
                }
              });
            });
        }
      );
    </script>
  </body>
</html>
```

:::
