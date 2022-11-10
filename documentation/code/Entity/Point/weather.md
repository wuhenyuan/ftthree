---
title: weather
---

# weather

<a name="Weather"></a>

## Weather

**Kind**: global class  
**Version**: 1.0.0  
<a name="new_Weather_new"></a>

### new Weather(options)

降雨天气或者降雪天气

**Returns**: [<code>Weather</code>](#Weather) - -返回降雨天气或者降雪天气

| Param                   | Type                 | Description           |
| ----------------------- | -------------------- | --------------------- |
| options                 | <code>object</code>  | 参数                  |
| options.type            | <code>string</code>  | 粒子类型              |
| options.count           | <code>number</code>  | 粒子数量              |
| options.area            | <code>number</code>  | 粒子范围              |
| options.speed           | <code>number</code>  | 粒子速度              |
| options.isThunder       | <code>boolean</code> | 是否打雷              |
| options.isCloud         | <code>boolean</code> | 是否多云              |
| options.position        | <code>Array</code>   | 粒子位置              |
| options.size            | <code>number</code>  | 粒子大小              |
| options.sizeAttenuation | <code>number</code>  | 粒子是否近大远小 (雪) |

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
    const sceneConfig = {
      staticSourceUrl: `http://10.0.3.10/ftthree`,
      themeConfig: [
        {
          cameraConfig: {
            to: {
              position: [135.6074, 69.8164, 224.5559],
              target: [-10.8963, -6.9714, -21.7416]
            },
            maxDistance: 550,
            minDistance: 0,
            dollySpeed: 0.4,
            truckSpeed: 0.6,
            polarRotateSpeed: 0.4,
            azimuthRotateSpeed: 0.4,
            dampingFactor: 0.4,
            draggingDampingFactor: 0.25,
            near: 0.1,
            far: 10000
          },
          effects: [],
          environment: {
            renderer: {
              isAmientLight: true,
              intensity: 1.5,
              exposure: 0.3,
              shadowEnabled: true // 是否开启阴影
            },
            lights: [],
            skybox: {},
            fog: {
              isOpen: true,
              color: 0x4a90e2,
              near: 100,
              far: 10000
            },
            postProcessing: {},
          },
          models: [
            {
              key: 'peilou',
              url: `model/zhongzhuanzhan.glb`,
              depthTestState: true,
              depthWrite: true,
              isBloom: false,
              bloomList: [], // 泛光模型列表
              castShadow: false,
              receiveShadow: false,
              transparent: true,
              position: [0, 0, 0],
              opacity: 1.0,
              renderOrder: 13,
              scale: [1, 1, 1],
              rotate: [0, -Math.PI / 1.8, 0],
              envmapUrl: []
            },
          ],
        }
      ],
    };

    const SkyUtils = ftthree.SkyUtils;
    const LightsController = ftthree.LightsController;
    const Viewer = ftthree.Viewer;
    const GlbLayer = ftthree.GlbLayer;
    const Weather = ftthree.Weather;
    

    const pending = [
      SkyUtils.createSkyFromTextures('http://10.0.3.10/ftthree/skybox/afternoon/'),
      SkyUtils.createSphereSkyBox(5000,'http://10.0.3.10/ftthree/skybox/27.jpg')
    ];

    let backgroundTextures;
    Promise.all(pending).then((textures) => {
      backgroundTextures = textures;
      updateBackground(0);
    });

    const updateBackground = (index) => {
      if (!backgroundTextures) {
        return;
      }
      if (!index) {
        viewer.scene.remove(backgroundTextures[1]);
        backgroundTextures[0].offset.y += 0.2;
        viewer.scene.background = backgroundTextures[0];
      } else {
        viewer.scene.background = null;
        viewer.scene.add(backgroundTextures[1]);
      }
    }  

    const updateFog = val => {
      viewer.scene.fog.density = val;
    }

    const callbackFn = model => {
      return model;
    };
    const indexedDBFn = () => {
      viewer.sceneConfig.addModelByConfig(sceneConfig.themeConfig[0].models, 'aa');
    };

    let viewer = new Viewer(container, {
      config: sceneConfig,
      modelCallback: callbackFn,
      indexdDBCallback: indexedDBFn
    });

    let lightsController = new LightsController({
      scene: viewer.scene,
      data: [
        {
          type: 'ambientLight',
          intensity: 2.0,
          color: 0xffffff,
          visible: true
        },
      ]
    });

    const glbLayer = new GlbLayer(viewer.renderer);
    glbLayer.addGltfModel(
      '../models/berg.glb',
      'berg',
      null,
      (model, animation) => {
        model.position.y = -10;
        viewer.scene.add(model);
      }
    );

    // 添加光晕
    lightsController.lensflare.position.set(...[-1530, 300, -2650]);
    lightsController.lightGroup.add(lightsController.lensflare);

    // 添加雾化
    viewer.scene.fog = new ftthree.FogExp2(0x3d3d3d, 0.002);

    viewer.cameraControl.controls.maxPolarAngle =(Math.PI / 180) * 75;
    viewer.cameraControl.controls.screenSpacePanning = false;

    const gui = new dat.GUI();
    const guiControls = {
      weather: 0,
    }

    const cb = () => {};

    const rainFolder = gui.addFolder('天气');
    rainFolder.closed = false;
    rainFolder.add(guiControls, 'weather', {
      '晴天黄昏': 0,
      '小雨': 1,
      '中雨': 2,
      '大雨': 3,
      '暴雨': 4,  
      '小雪': 5,
      '中雪': 6,
      '大雪': 7,
      '暴雪': 8,  
    }).onChange(val => {
      val = Number(val);
      lightsController.lensflare.visible = !val;
      let ambientLightIntensity = 2.0;
      if (!val) {
        updateBackground(0);
        viewer.scene.fog.color.set(0x3d3d3d);
      } else {
        updateBackground(1);
        ambientLightIntensity = 1.5;
        viewer.scene.fog.color.set(0x6a6966);
      }
      const ambient = lightsController.lightGroup.getObjectByProperty('type', 'AmbientLight');
      if (ambient) {
        ambient.intensity = ambientLightIntensity;
      }
      viewer.removeEntityLayer('effect');
      let rainOpts, snowOpts;
      let fogDensity = 0.002;
      switch (val) {
        case 0:
          break;
        case 1:
          rainOpts = {
            isThunder: false,
            count: 500,
          };
          fogDensity = 0.0025;
          break;
        case 2:
          rainOpts = {
            isThunder: false,
            count: 3000,
            speed: 0.3,
          };
          fogDensity = 0.004;
          break;
        case 3:
          rainOpts = {
            isThunder: false,
            count: 5000,
            speed: 0.4,
          };
          fogDensity = 0.006;
          break;
        case 4:
          rainOpts = {
            count: 7000,
            speed: 0.5,
          };
          fogDensity = 0.0075;
          break;
        case 5:
          snowOpts = {
            count: 500,
            speed: 0.2,
          };
          break;
        case 6:
          snowOpts = {
            speed: 0.4,
            count: 1200,
          };
          break;
        case 7:
          snowOpts = {
            speed: 0.5,
            count: 3000,
          };
          break;
        case 8:
          snowOpts = {
            speed: 0.7,
            count: 6000,
          };
          break;

      }
      updateFog(fogDensity);
      if (rainOpts) {
        let weather = new Weather({
          type: 'rain',
          name: 'rain1',
          count: 5000,
          area: 500,
          speed: 0.2,
          isThunder: true,
          isCloud: true,
          size: 30,
          position: [0, 500, 0],
          ...rainOpts,
        });
        viewer.addEntityLayer([weather], 'effect', cb);
      }

      if (snowOpts) {
        let weather = new Weather({
          type: 'snow',
          name: 'snow1',
          count: 2000,
          area: 500,
          speed: 0.3,
          isThunder: false,
          isCloud: false,
          size: 5,
          position: [0, -100, 0],
          sizeAttenuation: true,
          ...snowOpts
        });
     
        viewer.addEntityLayer([weather], 'effect', cb);

        weather.group.traverse(el => {
          if (el.isPoints) {
            el.material.fog = false;
            el.material.opacity = 1.0;
            el.material.vertexColors = true;
          }
        });
      }
      
    });
  </script>
</body>

</html>


```

:::
