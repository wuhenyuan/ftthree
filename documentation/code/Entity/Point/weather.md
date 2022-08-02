## title: weather

# weather

<a name="Weather"></a>

## Weather

**Kind**: global class  
**Version**: 1.0.0  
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
| options.isCloud   | <code>boolean</code> | 是否多云    |
| options.position  | <code>Array</code>   | 粒子位置    |
| options.size      | <code>number</code>  | 粒子大小    |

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
<!--
 * @Author: wenrongz 2920356983@qq.com
 * @Date: 2022-05-06 10:55:43
 * @LastEditors: wenrongz 2920356983@qq.com
 * @LastEditTime: 2022-08-02 16:39:25
 * @FilePath: \ftthree\documentation\.vuepress\public\mapExamples\loadGlbModel.html
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
-->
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

      let weather = new ftthree.Weather({
        type: 'rain',
        name: 'rain1',
        count: 5000,
        area: 500,
        speed: 0.3,
        isThunder: true,
        isCloud: false,
        size: 30,
        position: [0, 0, 0]
      });
      viewer.addEntity(weather);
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
        console.log(weather);
        viewer.removeEntity(weather);
        if (value === '下雨') {
          weather = new ftthree.Weather({
            type: 'rain',
            name: 'rain1',
            count: 5000,
            area: 500,
            speed: 0.3,
            isThunder: true,
            isCloud: false,
            size: 30,
            position: [0, 0, 0]
          });
        } else {
          weather = new ftthree.Weather({
            type: 'snow',
            name: 'snow1',
            count: 5000,
            area: 500,
            speed: 0.3,
            isThunder: false,
            isCloud: false,
            size: 5,
            position: [0, 0, 0]
          });
        }
        viewer.addEntity(weather);
      });
    </script>
  </body>
</html>
```

:::
