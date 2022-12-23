---
title: fogController
---

# fogController

<a name="FogController"></a>

## FogController

**Kind**: global class

- [FogController](#FogController)
  - [new FogController(viewer)](#new_FogController_new)
  - [.setFogs(enabled, fogColor, near, far)](#FogController+setFogs)

<a name="new_FogController_new"></a>

### new FogController(viewer)

雾控制器

| Param  | Type                |
| ------ | ------------------- |
| viewer | <code>Viewer</code> |

<a name="FogController+setFogs"></a>

### fogController.setFogs(enabled, fogColor, near, far)

设置雾化效果

**Kind**: instance method of [<code>FogController</code>](#FogController)

| Param  | Type                 | Description  |
| ------ | -------------------- | ------------ |
| isOpen | <code>boolean</code> | 雾化是否开启 |
| color  | <code>string</code>  | 雾的颜色     |
| near   | <code>number</code>  | 开始距离     |
| far    | <code>number</code>  | 结束距离     |

## **运行示例**

<iframe
  :src="$withBase('/mapExamples/Fog.html')"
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
    <title>雾化控制器测试示例</title>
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

      // 创建一个测试平面材质
      const plane = new ftthree.PlaneGeometry(100, 100);
      const material = new ftthree.MeshStandardMaterial({
        color: 0x049ef4,
        roughness: 1,
        metalness: 0,
        fog: true
      });
      const mesh = new ftthree.Mesh(plane, material);
      viewer.scene.add(mesh);

      const skySphereBox = ftthree.SkyUtils.createSphereSkyBox(
        1000,
        'http://10.0.3.10/ftthree/skybox/4.jpg'
      ).then(skySphereBox => {
        skySphereBox.name = 'skybox';
        viewer.scene.add(skySphereBox);
      });
      const glbLayer = new ftthree.GlbLayer(viewer.renderer);
      glbLayer.addGltfModel(
        'http://10.0.3.10/ftthree/model/zhongzhuanzhan.glb',
        'zhongzhuanzhan',
        null,
        (model, animation) => {
          viewer.scene.add(model);
        }
      );

      const fog = new ftthree.FogController(viewer);
      fog.setFogs(true, '#BEBEBE', 1, 100);

      const params = {
        enabled: true
      };

      const gui = new dat.GUI();
      gui.add(params, 'enabled').onChange(value => {
        fog.setFogs(value, '#BEBEBE', 1, 100);
      });
    </script>
  </body>
</html>
```

:::
