<a name="Composer+enableFocusPass"></a>

### composer.enableFocusPass(dofEnabled, dofFocus, dofAperture, dofMaxblur)

是否开启景深模糊

**Kind**: instance method of [<code>Composer</code>](#Composer)

| Param       | Type                 | Description      |
| ----------- | -------------------- | ---------------- |
| dofEnabled  | <code>boolean</code> | 景深开关         |
| dofFocus    | <code>number</code>  | 景深焦距         |
| dofAperture | <code>number</code>  | 景深孔径         |
| dofMaxblur  | <code>number</code>  | 景深最大模糊程度 |

<a name="Composer+setFocusEnabled"></a>

### composer.setFocusEnabled(dofEnabled)

设置是否开启景深

**Kind**: instance method of [<code>Composer</code>](#Composer)

| Param      | Type                 | Description |
| ---------- | -------------------- | ----------- |
| dofEnabled | <code>boolean</code> | 景深开关    |

<a name="Composer+setDofFocus"></a>

### composer.setDofFocus(dofFocus)

设置景深孔径

**Kind**: instance method of [<code>Composer</code>](#Composer)

| Param    | Type                | Description |
| -------- | ------------------- | ----------- |
| dofFocus | <code>number</code> | 景深孔径    |

<a name="Composer+setDofAperture"></a>

### composer.setDofAperture(dofAperture)

设置景深焦距

**Kind**: instance method of [<code>Composer</code>](#Composer)

| Param       | Type                | Description |
| ----------- | ------------------- | ----------- |
| dofAperture | <code>number</code> | 景深焦距    |

<a name="Composer+setDofMaxblur"></a>

### composer.setDofMaxblur(dofMaxblur)

设置景深最大模糊程度

**Kind**: instance method of [<code>Composer</code>](#Composer)

| Param      | Type                | Description      |
| ---------- | ------------------- | ---------------- |
| dofMaxblur | <code>number</code> | 景深最大模糊程度 |

## **运行示例**

<iframe
  :src="$withBase('/mapExamples/focusShader.html')"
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
    <meta charset="utf-8" />
    <meta
      name="viewport"
      content="width=device-width, user-scalable=no, minimum-scale=1.0, maximum-scale=1.0"
    />
    <meta http-equiv="X-UA-Compatible" content="ie=edge" />
    <title>景深模糊</title>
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
        center: [-726.1878317097083, -149.3581844695271],
        height: 236.304426254634,
        composer: {
          enabled: true, // 是否开启后处理
          outlineEnabled: false, // 是否开启外轮廓高亮
          bloomRadius: 0, // 泛光半径
          bloomStrength: 5, // 泛光强度
          dofEnabled: true, // 开启景深模糊
          unrealBloomEnabled: false, // 是否开启泛光
          saoEnabled: false,
          ssaoEnabled: false, // 环境光遮蔽
          ssrDistance: 0,
          ssrThickness: 0,
          ssrEnabled: false, // 是否开启环境反射
          gammaEnabled: false,
          dofFocus: 50.0,
          dofAperture: 0.025,
          dofMaxblur: 0.01
          smaaEnabled: false
        }
      });
      window.viewer = viewer;

      viewer.camera.near = 1;
      viewer.camera.far = 50000;

      viewer.cameraControl.maxDistance = 500;

      viewer.scene.background = new ftthree.Color(0xffffff); // 场景背景

      // 场景灯光
      viewer.ambientLight.visible = false; // 隐藏基础灯光
      const hemiLight = new ftthree.HemisphereLight(0xffffff, 0xffffff);
      viewer.scene.add(hemiLight);

      const spotLight = new ftthree.SpotLight(0xffffff);
      spotLight.angle = Math.PI / 16;
      spotLight.penumbra = 0.5;
      spotLight.position.set(0, 200, 1000);
      viewer.scene.add(spotLight);

      // 加载测试模型
      const glbLayer = new ftthree.GlbLayer(viewer.renderer);
      glbLayer.addGltfModel(
        'http://10.0.3.10/ftthree/model/peilou.glb',
        'model',
        null,
        (model, animation) => {
          viewer.scene.add(model);
        }
      );

      const skySphereBox = ftthree.SkyUtils.createSphereSkyBox(
        1000,
        'http://10.0.3.10/ftthree/skybox/night.jpg',
      ).then(skySphereBox => {
        skySphereBox.name = 'skybox';
        viewer.scene.add(skySphereBox);
      });

      const focusPass = viewer.composer.focusPass;
      const gui = new dat.GUI();
      gui.add(focusPass, 'enabled');
    </script>
  </body>
</html>
```

:::
