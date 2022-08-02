---
title: weather
---

# weather

<a name="Weather"></a>

## Weather

**Kind**: global class  
**Version**: 1.0.0

- [Weather](#Weather)
  - [new Weather(options)](#new_Weather_new)
  - [.addCloud()](#Weather+addCloud)

<a name="new_Weather_new"></a>

### new Weather(options)

降雨天气或者降雪天气

**Returns**: [<code>Weather</code>](#Weather) - -返回降雨天气或者降雪天气

| Param             | Type                 | Description |
| ----------------- | -------------------- | ----------- |
| options           | <code>object</code>  | 参数        |
| options.type      | <code>string</code>  | 粒子类型    |
| options.count     | <code>number</code>  | 粒子数量    |
| options.area      | <code>number</code>  | 粒子范围    |
| options.speed     | <code>number</code>  | 粒子速度    |
| options.isThunder | <code>boolean</code> | 是否打雷    |

<a name="Weather+addCloud"></a>

### weather.addCloud()

增加云层

**Kind**: instance method of [<code>Weather</code>](#Weather)

## **运行示例**

<iframe
  :src="$withBase('/mapExamples/weather.html')"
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
    <title>天气变化</title>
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
      viewer.cameraControl.controls.maxDistance = 300;
      // 修改光配合效果
      const directional = new ftthree.DirectionalLight(0xffeedd);
      directional.position.set(0, 0, 1);
      viewer.scene.add(directional);
      // viewer.scene.fog = new ftthree.FogExp2(0xadacaa, 0.0015);
      // viewer.renderer.setClearColor(viewer.scene.fog.color);
      const skySphereBox = ftthree.SkyUtils.createSphereSkyBox(
        10000,
        '../assets/skybox/27.jpg',
        '#ffffff'
      ).then(skySphereBox => {
        skySphereBox.name = 'skybox';
        viewer.scene.add(skySphereBox);
      });

      const particle = new ftthree.Weather({
        type: 'rain',
        count: 10000,
        area: 500,
        speed: 0.3,
        isThunder: true
      });
      viewer.addEntity(particle);
      const glbLayer = new ftthree.GlbLayer();
      glbLayer.addGltfModel(
        'http://10.0.3.10/ftthree/model/zhongzhuanzhan.glb',
        'zhongzhuanzhan',
        null,
        (model, animation) => {
          viewer.scene.add(model);
        }
      );

      const gui = new dat.GUI();
      const params = {
        type: '下雨'
      };

      gui.add(params, 'type', ['下雨', '下雪']).onChange(function (value) {
        viewer.removeEntity(particle);
        if (value === '下雨') {
          const particle = new ftthree.Weather({
            type: 'rain',
            count: 10000,
            area: 500,
            speed: 0.3,
            isThunder: true
          });
          viewer.addEntity(particle);
        } else {
          const particle = new ftthree.Weather({
            type: 'snow',
            count: 10000,
            area: 500,
            speed: 0.3,
            isThunder: true
          });
          viewer.addEntity(particle);
        }
      });
    </script>
  </body>
</html>
```

:::
