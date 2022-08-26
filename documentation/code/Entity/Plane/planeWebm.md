---
title: planeWebm
---

# planeWebm

<a name="PlaneWebm"></a>

## PlaneWebm

**Kind**: global class  
<a name="new_PlaneWebm_new"></a>

### new PlaneWebm(options)

平面视频纹理

| Param              | Type                | Description        |
| ------------------ | ------------------- | ------------------ |
| options            | <code>\*</code>     |                    |
| options.position   | <code>Array</code>  | 坐标               |
| options.faceCamera | <code>number</code> | 是否永远面向相机   |
| options.size       | <code>Array</code>  | 平面视频纹理宽高   |
| options.rotation   | <code>Array</code>  | 平面纹理的旋转坐标 |
| options.url        | <code>string</code> | webm 路径          |

**运行示例**

<iframe
  :src="$withBase('/mapExamples/Plane4Webm.html')"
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
      const container = document.getElementById('three-container');
      const viewer = new ftthree.Viewer(container, {
        center: [0, 0],
        height: 100
      });
      window.viewer = viewer;
      const radarScan = new ftthree.PlaneWebm({
        position: [0, 0, 0],
        faceCamera: 0,
        size: [50, 50],
        url: 'http://10.0.3.10/three_simple_studio/assets/threeDResource/radar_01.webm' // 可修改路径，替换资源
      });

      const post = new ftthree.PlaneWebm({
        position: [0, 15, 0],
        faceCamera: 1,
        size: [20, 50],
        url: 'http://10.0.3.10/three_simple_studio/assets/threeDResource/post.webm'
      });
      const group = new ftthree.Group();
      group.name = 'effect';
      viewer.addEntityLayer([post, radarScan], group);
      // post.entities[0].geometry.rotateX(Math.PI / 2);

      gui
        .add(
          {
            宽度: 50
          },
          '宽度',
          0,
          200
        )
        .onChange(function (value) {
          //设置宽度
          radarScan.size[0] = value;
        });
      gui
        .add(
          {
            长度: 50
          },
          '长度',
          0,
          200
        )
        .onChange(function (value) {
          //设置长度
          radarScan.size[1] = value;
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
          radarScan.entities[0].material.transparent = true;
          radarScan.entities[0].material.opacity = value;
        });

      gui
        .addColor(
          {
            颜色: '#ffffff'
          },
          '颜色'
        )
        .onChange(function (value) {
          //设置颜色
          radarScan.entities[0].material.color.setStyle(value);
        });
    </script>
  </body>
</html>
```

:::
