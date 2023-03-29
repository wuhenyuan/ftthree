---
title: realEarth
---

# realEarth

<a name="RealEarth"></a>

## RealEarth

**Kind**: global class  
<a name="new_RealEarth_new"></a>

### new RealEarth(options)

真实地球

| Param                          | Type                 | Description      |
| ------------------------------ | -------------------- | ---------------- |
| options                        | <code>object</code>  | 参数             |
| options.radius                 | <code>number</code>  | 半径             |
| options.opacity                | <code>number</code>  | 透明度           |
| options.map                    | <code>string</code>  | 地球贴图         |
| options.color                  | <code>string</code>  | 基础贴图颜色叠加 |
| options.displacementMapSupport | <code>boolean</code> | 是否支持高度贴图 |
| options.bumpMapSupport         | <code>boolean</code> | 是否支持凹凸贴图 |
| options.metalnessMapSupport    | <code>boolean</code> | 是否支持金属贴图 |
| options.metalness              | <code>number</code>  | 金属度           |
| options.emissiveSupport        | <code>boolean</code> | 是否支持发光通道 |
| options.emissiveMap            | <code>boolean</code> | 发光纹理         |
| options.emissiveIntensity      | <code>boolean</code> | 发光强度         |
| options.emissive               | <code>boolean</code> | 发光颜色         |

## **运行示例**

<iframe
  :src="$withBase('/mapExamples/realEarth.html')"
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
 * @LastEditTime: 2023-03-29 17:44:57
 * @FilePath: \ftthree\documentation\.vuepress\public\mapExamples\loadGlbModel.html
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
-->
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <meta http-equiv="X-UA-Compatible" content="ie=edge" />
    <title>css3d窗口渲染</title>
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

      .road-board {
        width: 300px;
        height: 300px;
      }

      .board-content {
        width: 50px;
        position: absolute;
        top: 0px;
        left: 0px;
        pointer-events: all;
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
        height: 5000
      });

      let SkyUtils = ftthree.SkyUtils;

      SkyUtils.createSphereSkyBox(5000, '../assets/images/earthSource/night6.jpg').then(sky => {
        viewer.scene.add(sky);
      });

      const realEarth = new ftthree.RealEarth({
        name: 'realEarth',
        radius: 1000,
        map: 'http://10.0.3.10/ftthree/images/earth/earth1.jpg',
        color: '#D5DDE9',
        opacity: 0.561,
        bumpMapSupport: true,
        metalnessMapSupport: true,
        metalness: 0.071,
        displacementMapSupport: true,
        emissiveSupport: true,
        emissiveMap: 'http://10.0.3.10/ftthree/images/earth/earth1.jpg',
        emissiveIntensity: 1.5,
        emissive: '#2D63C0'
      });

      const atmosphere = new ftthree.Atmosphere({
        height: 100,
        color: '#96D8FC',
        opacity: 1,
        name: 'atmosphere'
      });

      const atmosphereInner = new ftthree.AtmosphereInner({
        height: 170,
        color: '#6CC0FC',
        opacity: 1,
        name: 'atmosphereInner'
      });
      const technolgyCloud = new ftthree.TechnologyCloud({
        name: 'technologyCloud',
        radius: 1300,
        opacity: 0.5,
        xSpeed: 0.1,
        ySpeed: 0.12,
        number: 60,
        cloudImg: 'http://10.0.3.10/ftthree/image/earth/Earth_Clouds.jpg',
        color: '#4dbced',
        visible: true
      });
      viewer.addEntityLayer([realEarth, atmosphere, technolgyCloud, atmosphereInner], 'effect');
    </script>
  </body>
</html>
```

:::
