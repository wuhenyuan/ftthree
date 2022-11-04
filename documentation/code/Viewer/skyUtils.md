---
title: skyUtils
---

# skyUtils

<a name="SkyUtils"></a>

## SkyUtils

**Kind**: global class

- [SkyUtils](#SkyUtils)
  - [new SkyUtils()](#new_SkyUtils_new)
  - [.createSky(radius, widthSegments, heightSegments, skyCenter)](#SkyUtils.createSky) ⇒ <code>fthree.Mesh</code>
  - [.createSkyFromTextures(url)](#SkyUtils.createSkyFromTextures) ⇒ <code>THREE.Texture</code>
  - [.createSphereSkyBox(radius, map, positions)](#SkyUtils.createSphereSkyBox) ⇒ <code>THREE.Mesh</code>
  - [.updateSphereSkybox(scene, opts)](#SkyUtils.updateSphereSkybox)
  - [.createDynamicSky(cloudSpeed, cloudScale, cloudInt, skycolour1, skycolour2, radius, position, animationManager)](#SkyUtils.createDynamicSky)

<a name="new_SkyUtils_new"></a>

### new SkyUtils()

天空盒

<a name="SkyUtils.createSky"></a>

### SkyUtils.createSky(radius, widthSegments, heightSegments, skyCenter) ⇒ <code>fthree.Mesh</code>

创建带地平线渐变的天空

**Kind**: static method of [<code>SkyUtils</code>](#SkyUtils)  
**Returns**: <code>fthree.Mesh</code> - sky

| Param          | Type                        | Description                                    |
| -------------- | --------------------------- | ---------------------------------------------- |
| radius         | <code>number</code>         | 半径 推荐 radius 最小值为 4000，最大值为 20000 |
| widthSegments  | <code>number</code>         | - 宽度段                                       |
| heightSegments | <code>number</code>         | 高度段                                         |
| skyCenter      | <code>fthree.Vector3</code> | 天空中心                                       |

<a name="SkyUtils.createSkyFromTextures"></a>

### SkyUtils.createSkyFromTextures(url) ⇒ <code>THREE.Texture</code>

贴图天空盒

**Kind**: static method of [<code>SkyUtils</code>](#SkyUtils)  
**Returns**: <code>THREE.Texture</code> - 天空纹理

| Param | Type                | Description |
| ----- | ------------------- | ----------- |
| url   | <code>string</code> | 贴图路径    |

<a name="SkyUtils.createSphereSkyBox"></a>

### SkyUtils.createSphereSkyBox(radius, map, positions) ⇒ <code>THREE.Mesh</code>

球形贴图天空

**Kind**: static method of [<code>SkyUtils</code>](#SkyUtils)  
**Returns**: <code>THREE.Mesh</code> - sky

| Param     | Type                | Description  |
| --------- | ------------------- | ------------ |
| radius    | <code>number</code> | 半径         |
| map       | <code>string</code> | 贴图路径     |
| positions | <code>Array</code>  | 天空盒中心点 |

<a name="SkyUtils.updateSphereSkybox"></a>

### SkyUtils.updateSphereSkybox(scene, opts)

更新球形天空盒

**Kind**: static method of [<code>SkyUtils</code>](#SkyUtils)

| Param          | Type                     | Description |
| -------------- | ------------------------ | ----------- |
| scene          | <code>THREE.Scene</code> | 场景        |
| opts           | <code>object</code>      | 参数        |
| opts.radius    | <code>number</code>      | 半径        |
| opts.map       | <code>string</code>      | 纹理        |
| opts.positions | <code>Array</code>       | 数组        |

<a name="SkyUtils.createDynamicSky"></a>

### SkyUtils.createDynamicSky(cloudSpeed, cloudScale, cloudInt, skycolour1, skycolour2, radius, position, animationManager)

动态天空

**Kind**: static method of [<code>SkyUtils</code>](#SkyUtils)

| Param            | Type                | Default                          | Description    |
| ---------------- | ------------------- | -------------------------------- | -------------- |
| cloudSpeed       | <code>number</code> | <code>0.02</code>                | 云层流动速度   |
| cloudScale       | <code>number</code> | <code>2.1</code>                 | - 云朵大小     |
| cloudInt         | <code>number</code> | <code>0.5</code>                 | 云层色彩       |
| skycolour1       | <code>string</code> | <code>&quot;#336699&quot;</code> | 西方天空颜色   |
| skycolour2       | <code>string</code> | <code>&quot;#66b2ff&quot;</code> | 东方天空颜色   |
| radius           | <code>number</code> | <code>5000</code>                | 半径           |
| position         | <code>number</code> |                                  | 位置数组       |
| animationManager | <code>\*</code>     |                                  | 全局动画管理器 |

## **运行示例**

<iframe
  :src="$withBase('/mapExamples/skyBox.html')"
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
    <title>渐变天空</title>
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
        height: 236.304426254634
      });
      window.viewer = viewer;

      viewer.camera.near = 1;
      viewer.camera.far = 50000;

      viewer.cameraControl.maxDistance = 500;

      viewer.scene.background = new ftthree.Color(0xffffff); // 场景背景

      // 场景灯光
      //viewer.ambientLight.visible = false; // 隐藏基础灯光
      // const hemiLight = new ftthree.HemisphereLight(0xffffff, 0xffffff);
      // viewer.scene.add(hemiLight);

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

      const gui = new dat.GUI();
      const params = {
        type: '白天'
      };

      const addSkybox = url => {
        ftthree.SkyUtils.createSkyFromTextures(url).then(texture => {
          viewer.scene.background = texture;
        });
      };
      addSkybox('http://10.0.3.10/ftthree/skybox/217/');

      gui
        .add(params, 'type', [
          '渐变天空',
          '蓝天',
          '白天',
          '黄昏',
          '阴雨',
          '清晨',
          '黄昏2',
          '球形天空',
          '动态天空'
        ])
        .onChange(function (value) {
          //切换天空盒类型
          console.log(value);
          const sky = viewer.scene.getObjectByName('skybox');
          viewer.scene.background = null;
          if (sky) viewer.scene.remove(sky);
          switch (value) {
            case '渐变天空':
              // 加载渐变天空  radius最小值为4000，最大值为20000
              const sky = ftthree.SkyUtils.createSky(4000, 64, 64, new ftthree.Vector3(0, 0, 0));
              sky.name = 'skybox';
              viewer.scene.add(sky);
              break;
            case '蓝天':
              addSkybox('http://10.0.3.10/ftthree/skybox/day/');
              break;
            case '白天':
              addSkybox('http://10.0.3.10/ftthree/skybox/217/');
              break;
            case '清晨':
              addSkybox('http://10.0.3.10/ftthree/skybox/218/');
              break;
            case '黄昏':
              addSkybox('http://10.0.3.10/ftthree/skybox/219/');
              break;
            case '阴雨':
              addSkybox('http://10.0.3.10/ftthree/skybox/220/');
              break;
            case '球形天空':
              const skySphereBox = ftthree.SkyUtils.createSphereSkyBox(
                1000,
                'http://10.0.3.10/ftthree/skybox/4.jpg'
              ).then(skySphereBox => {
                skySphereBox.name = 'skybox';
                viewer.scene.add(skySphereBox);
              });
              break;
            case '黄昏2':
              addSkybox('http://10.0.3.10/ftthree/skybox/afternoon/');
              break;
            case '动态天空':
              const sky1 = ftthree.SkyUtils.createDynamicSky(
                0.02,
                2.1,
                0.5,
                '#336699',
                '#66b2ff',
                10000,
                [0, -100, 0],
                viewer.animationManager
              );
              viewer.scene.add(sky1);
              break;
            default:
              break;
          }
        });
    </script>
  </body>
</html>
```

:::
