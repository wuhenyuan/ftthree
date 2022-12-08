### composer.enableSsaoPass(ssaoEnabled, ssaoRadius, ssaoMinDistance, ssaoMaxDistance)

全局投影是否开启

**Kind**: instance method of [<code>Composer</code>](#Composer)

| Param           | Type                 | Default            | Description      |
| --------------- | -------------------- | ------------------ | ---------------- |
| ssaoEnabled     | <code>boolean</code> |                    | 是否开启         |
| ssaoRadius      | <code>number</code>  | <code>12.32</code> | 全局投影半径     |
| ssaoMinDistance | <code>number</code>  | <code>0.001</code> | 全局投影最小距离 |
| ssaoMaxDistance | <code>number</code>  | <code>0.3</code>   | 全局投影最大距离 |

<a name="Composer+setSSAOEnabled"></a>

### composer.setSSAOEnabled(ssaoEnabled)

设置全局阴影是否开启

**Kind**: instance method of [<code>Composer</code>](#Composer)

| Param       | Type            | Description      |
| ----------- | --------------- | ---------------- |
| ssaoEnabled | <code>\*</code> | 全局阴影是否开启 |

<a name="Composer+setSSAORadius"></a>

### composer.setSSAORadius(ssaoRadius)

设置全局投影半径

**Kind**: instance method of [<code>Composer</code>](#Composer)

| Param      | Type                | Description  |
| ---------- | ------------------- | ------------ |
| ssaoRadius | <code>number</code> | 全局阴影半径 |

<a name="Composer+setSsaoMaxDistance"></a>

### composer.setSsaoMaxDistance(ssaoMaxDistance)

设置全局投影最大距离

**Kind**: instance method of [<code>Composer</code>](#Composer)

| Param           | Type            | Description      |
| --------------- | --------------- | ---------------- |
| ssaoMaxDistance | <code>\*</code> | 全局投影最大距离 |

<a name="Composer+setSsaoMinDistance"></a>

### composer.setSsaoMinDistance(ssaoMinDistance)

设置全局投影最小距离

**Kind**: instance method of [<code>Composer</code>](#Composer)

| Param           | Type                | Description      |
| --------------- | ------------------- | ---------------- |
| ssaoMinDistance | <code>number</code> | 全局投影最小距离 |

<a name="Composer+enableFocusPass"></a>

## **运行示例**

<iframe
  :src="$withBase('/mapExamples/ssao.html')"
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
    <title>环境光遮蔽</title>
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
        center: [579.7108959850567, 708.1672429354804],
        height: 339.7765130499533,
        composer: {
          enabled: true, // 是否开启后处理
          outlineEnabled: false, // 是否开启外轮廓高亮
          bloomRadius: 0, // 泛光半径
          bloomStrength: 5, // 泛光强度
          dofEnabled: false, // 景深
          unrealBloomEnabled: false, // 是否开启泛光
          saoEnabled: false,
          ssaoEnabled: true, // 环境光遮蔽
          ssaoRadius: 12.32,
          ssaoMinDistance: 0.001,
          ssaoMaxDistance: 0.3,
          ssrDistance: 0,
          ssrThickness: 0,
          ssrEnabled: false, // 是否开启环境反射
          gammaEnabled: false,
          smaaEnabled: false
        }
      });
      window.viewer = viewer;

      viewer.camera.near = 0.1;
      viewer.camera.far = 10000;

      viewer.camera.minDistance = 20;

      viewer.ambientLight.visible = false; // 隐藏基础灯光

      viewer.scene.add(new ftthree.DirectionalLight());
      viewer.scene.add(new ftthree.HemisphereLight());

      // 加载测试模型
      const glbLayer = new ftthree.GlbLayer(viewer.renderer);
      glbLayer.addGltfModel(
        'http://10.0.3.10/ftthree/model/SM_jianzhu.glb',
        'model',
        null,
        (model, animation) => {
          model.scale.set(0.1, 0.1, 0.1);
          viewer.scene.add(model);
        }
      );

      const addHdr = () => {
        viewer.environmentHDR.getEquirectangularMapTexture(
          viewer.environmentHDR.pmremGenerator,
          '',
          envmap => {
            viewer.scene.environment = envmap;
            console.log(envmap);
          },
          true
        );
      };
      addHdr();

      const skySphereBox = ftthree.SkyUtils.createSphereSkyBox(
        10000,
        'http://10.0.3.10/ftthree/skybox/4.jpg'
      ).then(skySphereBox => {
        skySphereBox.name = 'skybox';
        viewer.scene.add(skySphereBox);
      });

      const gui = new dat.GUI();
      const params = {
        enable: true,
        ssaoRadius: 12.32,
        ssaoMinDistance: 0.001,
        ssaoMaxDistance: 0.3
      };
      gui.add(params, 'enable').onChange(value => {
        viewer.composer.setSSAOEnabled(value);
      });
      gui
        .add(params, 'ssaoRadius')
        .min(0)
        .max(32)
        .onChange(value => {
          viewer.composer.setSSAORadius(value);
        });
      gui
        .add(params, 'ssaoMinDistance')
        .min(0.001)
        .max(0.02)
        .onChange(value => {
          viewer.composer.setSsaoMinDistance(value);
        });
      gui
        .add(params, 'ssaoMaxDistance')
        .min(0.01)
        .max(0.5)
        .onChange(value => {
          viewer.composer.setSsaoMaxDistance(value);
        });
    </script>
  </body>
</html>
```

:::
