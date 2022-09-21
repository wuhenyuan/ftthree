---
title: light
---

# light

<a name="LightsController"></a>

## LightsController

**Kind**: global class

- [LightsController](#LightsController)
  - [new LightsController(opts)](#new_LightsController_new)
  - [.addLensFlare(lensDistance)](#LightsController+addLensFlare)
  - [.addHemisphereLight(skyColor, groundColor, intensity)](#LightsController+addHemisphereLight)
  - [.addAmientLight(options)](#LightsController+addAmientLight)
  - [.addSpotLight(opts)](#LightsController+addSpotLight)
  - [.addPointLight(opts)](#LightsController+addPointLight)
  - [.addDirectionalLight(opts)](#LightsController+addDirectionalLight)

<a name="new_LightsController_new"></a>

### new LightsController(opts)

光源调节

| Param      | Type                       | Description  |
| ---------- | -------------------------- | ------------ |
| opts       | <code>object</code>        | 光源调节参数 |
| opts.scene | <code>ftthree.Scene</code> | 场景         |
| opts.data  | <code>Array</code>         | 灯光数组     |

<a name="LightsController+addLensFlare"></a>

### lightsController.addLensFlare(lensDistance)

开启光晕

**Kind**: instance method of [<code>LightsController</code>](#LightsController)

| Param        | Type                | Description |
| ------------ | ------------------- | ----------- |
| lensDistance | <code>number</code> | 光晕距离    |

<a name="LightsController+addHemisphereLight"></a>

### lightsController.addHemisphereLight(skyColor, groundColor, intensity)

半球光 天空颜色和地板颜色之间的渐变光，照亮整个场景

**Kind**: instance method of [<code>LightsController</code>](#LightsController)

| Param       | Type                | Description |
| ----------- | ------------------- | ----------- |
| skyColor    | <code>string</code> | 天空颜色    |
| groundColor | <code>string</code> | 地板颜色    |
| intensity   | <code>number</code> | 强度        |

<a name="LightsController+addAmientLight"></a>

### lightsController.addAmientLight(options)

环境光 均匀照亮整个场景

**Kind**: instance method of [<code>LightsController</code>](#LightsController)

| Param             | Type                 | Description |
| ----------------- | -------------------- | ----------- |
| options           | <code>object</code>  | 环境光参数  |
| options.visible   | <code>boolean</code> | 是否开启    |
| options.intensity | <code>number</code>  | 强度        |
| options.color     | <code>number</code>  | 环境光颜色  |

<a name="LightsController+addSpotLight"></a>

### lightsController.addSpotLight(opts)

添加聚光灯 手电筒，锥形从亮到暗

**Kind**: instance method of [<code>LightsController</code>](#LightsController)

| Param             | Type                 | Description                                                                     |
| ----------------- | -------------------- | ------------------------------------------------------------------------------- |
| opts              | <code>object</code>  | 聚光灯                                                                          |
| opts.name         | <code>string</code>  | 灯名称                                                                          |
| opts.color        | <code>string</code>  | 颜色                                                                            |
| opts.intensity    | <code>number</code>  | 强度                                                                            |
| opts.position     | <code>Array</code>   | 位置                                                                            |
| opts.isCastShadow | <code>boolean</code> | 是否接受阴影                                                                    |
| opts.distance     | <code>number</code>  | 光线从亮到暗的范围                                                              |
| opts.isHelper     | <code>boolean</code> | 是否开启灯光辅助                                                                |
| opts.normalBias   | <code>number</code>  | 圆形表面，缩小受影响的网格，使其不会在自身上投射阴影 0.00 <---> 0.05 最好的区间 |
| opts.bias         | <code>number</code>  | 平面，0.00 <---> 0.05 最好的区间                                                |
| opts.angle        | <code>number</code>  | 平面，光锥末端的宽度，以弧度为单位                                              |

<a name="LightsController+addPointLight"></a>

### lightsController.addPointLight(opts)

添加点光源 无限小灯笼，从其位置向各个方向照明

**Kind**: instance method of [<code>LightsController</code>](#LightsController)

| Param             | Type                 | Description        |
| ----------------- | -------------------- | ------------------ |
| opts              | <code>object</code>  | 点光源参数         |
| opts.name         | <code>string</code>  | 灯名称             |
| opts.color        | <code>string</code>  | 颜色               |
| opts.intensity    | <code>number</code>  | 强度               |
| opts.position     | <code>Array</code>   | 位置               |
| opts.isCastShadow | <code>boolean</code> | 是否接受阴影       |
| opts.distance     | <code>number</code>  | 光线从亮到暗的范围 |
| opts.isLensFlare  | <code>boolean</code> | 是否开启光晕       |
| opts.lensDistance | <code>number</code>  | 光晕距离           |
| opts.isHelper     | <code>boolean</code> | 是否开启灯光辅助   |

<a name="LightsController+addDirectionalLight"></a>

### lightsController.addDirectionalLight(opts)

添加平行光

**Kind**: instance method of [<code>LightsController</code>](#LightsController)

| Param             | Type                 | Description        |
| ----------------- | -------------------- | ------------------ |
| opts              | <code>object</code>  | 平行光参数         |
| opts.name         | <code>string</code>  | 灯名称             |
| opts.color        | <code>string</code>  | 颜色               |
| opts.intensity    | <code>number</code>  | 强度               |
| opts.position     | <code>Array</code>   | 位置               |
| opts.isCastShadow | <code>boolean</code> | 是否接受阴影       |
| opts.distance     | <code>number</code>  | 光线从亮到暗的范围 |
| opts.isHelper     | <code>boolean</code> | 是否开启灯光辅助   |

## **运行示例**

<iframe
  :src="$withBase('/mapExamples/lightController.html')"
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
      viewer.cameraControl.controls.target.set(0, 100, 0);
      const skySphereBox = ftthree.SkyUtils.createSphereSkyBox(
        500,
        'http://10.0.3.10/ftthree/skybox/7.jpg',
        '#ffffff'
      ).then(skySphereBox => {
        skySphereBox.name = 'skybox';
        viewer.scene.add(skySphereBox);
      });
      const options = {
        scene: viewer.scene,
        data: [
          {
            type: 'pointLight',
            name: 'pointLight',
            intensity: 5,
            distance: 2000,
            color: '#d2691e',
            position: [-350, 50, -350],
            isCastShadow: false,
            isHelper: false,
            isLensFlare: true,
            lensDistance: 0.7
          }
        ]
      };
      const lightController = new ftthree.LightsController(options);
      const glbLayer = new ftthree.GlbLayer(viewer.renderer);
      glbLayer.addGltfModel(
        'http://10.0.3.10/ftthree/model/zhongzhuanzhan.glb',
        'zhongzhuanzhan',
        null,
        (model, animation) => {
          viewer.scene.add(model);
        }
      );
    </script>
  </body>
</html>
```

:::
