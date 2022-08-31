---
title: effectGround
---

# effectGround

<a name="EffectGround"></a>

## EffectGround

**Kind**: global class  
<a name="new_EffectGround_new"></a>

### new EffectGround(options)

扩散特效地面

| Param          | Type                | Description |
| -------------- | ------------------- | ----------- |
| options        | <code>\*</code>     | -参数       |
| options.name   | <code>string</code> | 要素名称    |
| options.radius | <code>number</code> | 地面半径    |
| options.speed  | <code>number</code> | 扩散速度    |

**Example**

```js
ftthree.ftHeatMap({
  features,
  canvasWidth,
  canvasHeight,
  dimension,
  heatmapOption,
  height
});
```

**运行示例**

<iframe
  :src="$withBase('/mapExamples/effectGround.html')"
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
    <meta charset="utf-8" />
    <meta
      name="viewport"
      content="width=device-width, user-scalable=no, minimum-scale=1.0, maximum-scale=1.0"
    />
    <meta http-equiv="X-UA-Compatible" content="ie=edge" />
    <title>扩散地面</title>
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
        height: 500,
        composer: {
          enabled: false, // 是否开启后处理
          outlineEnabled: false, // 是否开启外轮廓高亮
          bloomRadius: 0, // 泛光半径
          bloomStrength: 0, // 泛光强度
          dofEnabled: false, // 景深
          unrealBloomEnabled: false, // 是否开启泛光
          saoEnabled: false,
          fxaaEnabled: false, // 是否开启抗锯齿
          ssaoEnabled: false, // 环境光遮蔽
          ssrDistance: 0.1,
          ssrThickness: 0.018,
          ssrEnabled: false, // 是否开启环境反射
          gammaEnabled: false
        }
      });
      window.viewer = viewer;

      viewer.camera.near = 0.01;
      viewer.camera.far = 50000;

      viewer.ambientLight.visible = false; // 隐藏基础灯光

      // 场景灯光
      const hemiLight = new ftthree.HemisphereLight(0xffffff, 0xffffff);
      viewer.scene.add(hemiLight);
      const skySphereBox = ftthree.SkyUtils.createSphereSkyBox(
        3000,
        'http://10.0.3.10/ftthree//skybox/27.jpg',
        '#ffffff'
      ).then(skySphereBox => {
        skySphereBox.name = 'skybox';
        viewer.scene.add(skySphereBox);
      });
      const ground = new ftthree.EffectGround({
        name: 'effectGround',
        radius: 500,
        speed: 0.05
      });
      viewer.addEntityLayer([ground], 'effect1');
    </script>
  </body>
</html>
```

:::
