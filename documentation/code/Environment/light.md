---
title: light
---

# light

<a name="LightsController"></a>

## LightsController

环境光 均匀照亮整个场景
半球光 天空颜色和地板颜色之间的渐变光，照亮整个场景
定向光 相互平行的太阳光线，无论位置如何，都具有无限范围
点光源 无限小灯笼，从其位置向各个方向照明
聚光灯 手电筒，锥形从亮到暗
矩形区域光 摄影棚灯
性能成本 AmbientLight < HemisphereLight < DirectionalLight < PointLight < SpotLight < RectAreaLight

**Kind**: global class

- [LightsController](#LightsController)
  - [new LightsController(opts)](#new_LightsController_new)
  - [.addHemisphereLight(skyColor, groundColor, intensity)](#LightsController+addHemisphereLight)
  - [.addAmientLight(options)](#LightsController+addAmientLight)
  - [.addSpotLight(opts)](#LightsController+addSpotLight)
  - [.getLightShadowMapSize(mapSize)](#LightsController+getLightShadowMapSize)
  - [.addPointLight(opts)](#LightsController+addPointLight)
  - [.addSunLight(param0)](#LightsController+addSunLight)
  - [.lensFlareSW(param0)](#LightsController+lensFlareSW)

<a name="new_LightsController_new"></a>

### new LightsController(opts)

光源调节

| Param      | Type                       | Description  |
| ---------- | -------------------------- | ------------ |
| opts       | <code>object</code>        | 光源调节参数 |
| opts.scene | <code>ftthree.Scene</code> | 场景         |
| opts.data  | <code>Array</code>         | 灯光数组     |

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

| Param             | Type                 | Description   |
| ----------------- | -------------------- | ------------- |
| options           | <code>object</code>  | 环境光参数    |
| options.visible   | <code>boolean</code> | 是否开启      |
| options.intensity | <code>number</code>  | 强度          |
| options.color     | <code>number</code>  | 环境光颜色    |
| options.tabsName  | <code>string</code>  | BI 环境光名称 |

<a name="LightsController+addSpotLight"></a>

### lightsController.addSpotLight(opts)

添加聚光灯 手电筒，锥形从亮到暗

**Kind**: instance method of [<code>LightsController</code>](#LightsController)

| Param             | Type                 | Description                        |
| ----------------- | -------------------- | ---------------------------------- |
| opts              | <code>object</code>  | 聚光灯                             |
| opts.name         | <code>string</code>  | 灯名称                             |
| opts.tabsName     | <code>string</code>  | BI 灯名称                          |
| opts.color        | <code>string</code>  | 颜色                               |
| opts.intensity    | <code>number</code>  | 强度                               |
| opts.position     | <code>Array</code>   | 位置                               |
| opts.isCastShadow | <code>boolean</code> | 是否接受阴影                       |
| opts.distance     | <code>number</code>  | 光线从亮到暗的范围                 |
| opts.isHelper     | <code>boolean</code> | 是否开启灯光辅助                   |
| opts.normalBias   | <code>number</code>  | 法线阴影偏移                       |
| opts.bias         | <code>number</code>  | 阴影偏移                           |
| opts.target       | <code>Array</code>   | 目标位置                           |
| opts.mapSize      | <code>number</code>  | 阴影质量，默认 4096                |
| opts.angle        | <code>number</code>  | 平面，光锥末端的宽度，以弧度为单位 |
| opts.radius       | <code>number</code>  | 阴影半径                           |
| opts.decay        |                      | 灯光衰减程度                       |

<a name="LightsController+getLightShadowMapSize"></a>

### lightsController.getLightShadowMapSize(mapSize)

获取 BI mapSize

**Kind**: instance method of [<code>LightsController</code>](#LightsController)

| Param        | Type                                                             | Description |
| ------------ | ---------------------------------------------------------------- | ----------- |
| mapSize      |                                                                  |             |
| opts.mapSize | <code>number</code> \| <code>string</code> \| <code>Array</code> | 阴影质量    |

<a name="LightsController+addPointLight"></a>

### lightsController.addPointLight(opts)

添加点光源 无限小灯笼，从其位置向各个方向照明

**Kind**: instance method of [<code>LightsController</code>](#LightsController)

| Param             | Type                                                             | Description        |
| ----------------- | ---------------------------------------------------------------- | ------------------ |
| opts              | <code>object</code>                                              | 点光源参数         |
| opts.name         | <code>string</code>                                              | 灯名称             |
| opts.tabsName     | <code>string</code>                                              | BI 灯名称          |
| opts.color        | <code>string</code>                                              | 颜色               |
| opts.intensity    | <code>number</code>                                              | 强度               |
| opts.position     | <code>Array</code>                                               | 位置               |
| opts.isCastShadow | <code>boolean</code>                                             | 是否接受阴影       |
| opts.distance     | <code>number</code>                                              | 光线从亮到暗的范围 |
| opts.isHelper     | <code>boolean</code>                                             | 是否开启灯光辅助   |
| opts.mapSize      | <code>number</code> \| <code>string</code> \| <code>Array</code> | 阴影质量           |
| opts.normalBias   | <code>number</code>                                              | 法线阴影偏移       |
| opts.bias         | <code>number</code>                                              | 阴影偏移           |
| opts.radius       | <code>number</code>                                              | 阴影半径           |

<a name="LightsController+addSunLight"></a>

### lightsController.addSunLight(param0)

主光源

**Kind**: instance method of [<code>LightsController</code>](#LightsController)

| Param               | Type                                      | Description                |
| ------------------- | ----------------------------------------- | -------------------------- |
| param0              | <code>number</code>                       | 主光源参数                 |
| param0.name         | <code>number</code>                       | 主光源名称                 |
| param0.tabsName     | <code>number</code>                       | BI 主光源名称              |
| param0.intensity    | <code>number</code>                       | -主光源强度                |
| param0.color        | <code>number</code>                       | 主光源颜色                 |
| param0.isCastShadow | <code>number</code>                       | 是否投射阴影               |
| param0.isHelper     | <code>number</code>                       | 是否开启辅助线开关         |
| param0.near         | <code>number</code>                       | 阴影近平面                 |
| param0.far          | <code>number</code>                       | 阴影远平面                 |
| param0.bias         | <code>number</code>                       | 主光源阴影偏移             |
| param0.definition   | <code>number</code>                       | 主光源阴影清晰度 2048 默认 |
| param0.scope        | <code>number</code>                       | 主光源阴影范围 默认 2048   |
| param0.position     | <code>Array</code>                        | 主光源坐标数组             |
| param0.target       | <code>Array</code>                        | 目标位置                   |
| param0.mapSize      | <code>Array</code> \| <code>string</code> | 阴影贴图尺寸               |
| param0.radius       | <code>number</code>                       | 阴影半径                   |
| param0.focus        | <code>number</code>                       | 阴影采样参数               |

<a name="LightsController+lensFlareSW"></a>

### lightsController.lensFlareSW(param0)

太阳光晕

**Kind**: instance method of [<code>LightsController</code>](#LightsController)

| Param               | Type                 | Description  |
| ------------------- | -------------------- | ------------ |
| param0              | <code>object</code>  | 太阳光晕     |
| param0.isLensflare  | <code>boolean</code> | 太阳光晕开关 |
| param0.lensDistance | <code>number</code>  | 太阳光晕距离 |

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
    <title>太阳光晕效果</title>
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
      viewer.camera.far = 20000;
      viewer.ambientLight.visibled = false;
      viewer.cameraControl.maxDistance = 500;
      viewer.cameraControl.controls.target.set(0, 100, 0);
      const skySphereBox = ftthree.SkyUtils.createSphereSkyBox(
        2000,
        'http://10.0.3.10/ftthree/skybox/7.jpg'
      ).then(skySphereBox => {
        skySphereBox.name = 'skybox';
        viewer.scene.add(skySphereBox);
      });
      const options = {
        scene: viewer.scene,
        data: [
          {
            name: 'sunLight1',
            type: 'sunLight',
            isCastShadow: true,
            isHelper: false,
            color: '#ffc97d',
            intensity: 1,
            high: 17.87,
            angle: 226.6,
            bias: 20.31,
            definition: 2048,
            scope: 50,
            intensity: 1
          },
          {
            name: 'lensFlare1',
            type: 'lensFlare',
            isLensflare: true,
            lensDistance: 0.2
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
          model.traverse(child => {
            if (child.isMesh) {
              child.castShadow = true;
            }
          });
        }
      );
    </script>
  </body>
</html>
```

:::
