---
title: lutPass
---

### composer.enableLUTPass(lutEnabled, lutIntensity, lutType, lutUrl)

lut 滤镜

**Kind**: instance method of [<code>Composer</code>](#Composer)

| Param        | Type                 | Default                | Description      |
| ------------ | -------------------- | ---------------------- | ---------------- |
| lutEnabled   | <code>boolean</code> |                        | 是否开启         |
| lutIntensity | <code>number</code>  | <code>1</code>         | lut 强度         |
| lutType      | <code>number</code>  | <code>Lenox 340</code> | lut 滤镜类型     |
| lutUrl       | <code>string</code>  |                        | lut 滤镜素材地址 |

<a name="Composer+setlutEnabled"></a>

### composer.setlutEnabled(lutEnabled)

是否开启 lut 滤镜

**Kind**: instance method of [<code>Composer</code>](#Composer)

| Param      | Type                 | Description |
| ---------- | -------------------- | ----------- |
| lutEnabled | <code>boolean</code> | 是否开启    |

<a name="Composer+setLutIntensity"></a>

### composer.setLutIntensity(lutIntensity)

设置 lut 滤镜

**Kind**: instance method of [<code>Composer</code>](#Composer)

| Param        | Type                | Description  |
| ------------ | ------------------- | ------------ |
| lutIntensity | <code>number</code> | lut 滤镜强度 |

<a name="Composer+setLutType"></a>

### composer.setLutType(lutType)

设置 lut 滤镜类型

**Kind**: instance method of [<code>Composer</code>](#Composer)

| Param   | Type                | Description  |
| ------- | ------------------- | ------------ |
| lutType | <code>string</code> | lut 滤镜类型 |

## **运行示例**

<iframe
  :src="$withBase('/mapExamples/lutPass.html')"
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
    <title>lut滤镜</title>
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
          unrealBloomEnabled: false, // 是否开启泛光
          saoEnabled: false,
          ssaoEnabled: false, // 环境光遮蔽
          ssrDistance: 0,
          ssrThickness: 0,
          ssrEnabled: false, // 是否开启环境反射
          gammaEnabled: false,
          dofEnabled: false, // 开启景深模糊
          dofFocus: 50.0,
          dofAperture: 0.025,
          dofMaxblur: 0.01,
          lutEnabled: true, // lut滤镜是否开启
          lutIntensity: 1, // lut强度
          lutType: 'Lenox 340',
          lutUrl: '../assets/lut' // lut滤镜类型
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
        'http://10.0.3.10/ftthree/skybox/night.jpg'
      ).then(skySphereBox => {
        skySphereBox.name = 'skybox';
        viewer.scene.add(skySphereBox);
      });

      const lutMap = {
        'Arabica 12': null, // 暮光
        'Chemical 168': null, // 青松
        'Clayton 33': null, // 灰度
        'Django 25': null, // 老街
        'Faded 47': null, // 褪色
        'Fusion 88': null, // 庞贝城
        'Hyla 68': null, // 粉黛
        'Lenox 340': null, // 碧波
        'Lucky 64': null, // 白日梦
        'Paladin 1875': null, // 沙尘暴
        'Pasadena 21': null, // 西西里
        'Pitaya 15': null, // 莫奈
        'Sprocket 231': null, // 江南
        'Teigen 28': null, // 糖果
        'Zeke 39': null // 暗房
      };

      const params = {
        enabled: true,
        lut: 'Lenox 340',
        intensity: 1
      };

      setTimeout(() => {
        const lutPass = viewer.composer.lutPass;
        console.log(lutPass);
        const gui = new dat.GUI();
        gui.add(params, 'enabled').onChange(value => {
          viewer.composer.setlutEnabled(value);
        });
        gui.add(params, 'lut', Object.keys(lutMap)).onChange(value => {
          viewer.composer.setLutType(value);
        });
        gui
          .add(params, 'intensity')
          .min(0)
          .max(3)
          .onChange(value => {
            viewer.composer.setLutIntensity(value);
          });
      }, 300);
    </script>
  </body>
</html>
```

:::
