---
title: buildingSplit
---

# buildingSplit

<a name="buildingSplit"></a>

## buildingSplit(viewer, childName, position, time)

**Kind**: global function

| Param     | Type                | Description              |
| --------- | ------------------- | ------------------------ |
| viewer    | <code>Viewer</code> | 场景类                   |
| childName | <code>string</code> | 需要拆分的网格名字       |
| position  | <code>Array</code>  | 偏移量数组[x,y,z]        |
| time      | <code>number</code> | 动画持续时间，单位：毫秒 |

## **运行示例**

<iframe
  :src="$withBase('/mapExamples/buildingSpilt.html')"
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
    <title>透视模式</title>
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
      viewer.cameraControl.controls.target.set(0, 100, 0);
      const skySphereBox = ftthree.SkyUtils.createSphereSkyBox(
        1000,
        'http://10.0.3.10/ftthree//skybox/night.jpg'
      ).then(skySphereBox => {
        skySphereBox.name = 'skybox';
        viewer.scene.add(skySphereBox);
      });

      const list = []; //需要切换的模型数组
      const glbLayer = new ftthree.GlbLayer(viewer.renderer);
      glbLayer.addGltfModel(
        'http://10.0.3.10/ftthree/model/zhongzhuanzhan.glb',
        'zhongzhuanzhan',
        null,
        (model, animation) => {
          viewer.scene.add(model);
          list.push(model);
        }
      );
      const perspectiveMode = new ftthree.PerspectiveMode({
        viewer,
        scene: viewer.scene,
        camera: viewer.camera,
        renderer: viewer.renderer,
        canvas: viewer.canvas
      });

      // 材质
      const material = new ftthree.MeshLambertMaterial({
        opacity: 0.1,
        transparent: true,
        color: 0x009dff,
        depthWrite: false,
        side: ftthree.DoubleSide
      });
      const plmaterial = new ftthree.MeshLambertMaterial({
        opacity: 0.1,
        transparent: true,
        color: 0x024fa4,
        depthWrite: false,
        side: ftthree.DoubleSide
      });

      const gui = new dat.GUI();
      const params = {
        实景模式: true
      };
      gui.add(params, '实景模式').onChange(value => {
        perspectiveMode.switchMaterial(
          list,
          [],
          {
            default: material,
            peilou: plmaterial
          },
          () => {
            console.log('切换成功');
          },
          null,
          value,
          300,
          300
        );
      });
    </script>
  </body>
</html>
```

:::
