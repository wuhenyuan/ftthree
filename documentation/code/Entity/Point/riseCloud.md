---
title: riseCloud
---

# riseCloud

<a name="RiseCloud"></a>

## RiseCloud

**Kind**: global class  
**Version**: 1.0.0  
<a name="new_RiseCloud_new"></a>

### new RiseCloud(options)

上升粒子

**Returns**: [<code>RiseCloud</code>](#RiseCloud) - -返回上升粒子

| Param             | Type                | Description        |
| ----------------- | ------------------- | ------------------ |
| options           | <code>object</code> | 参数               |
| options.name      | <code>string</code> | 图层名称           |
| options.count     | <code>number</code> | 粒子数量           |
| options.bounds    | <code>Array</code>  | 粒子范围           |
| options.maxHeight | <code>number</code> | 粒子上升的最高高度 |
| options.height    | <code>number</code> | 粒子最初高度       |
| options.scale     | <code>number</code> | 粒子比例大小       |
| options.speed     | <code>number</code> | 粒子上升速度       |
| options.url       | <code>string</code> | 粒子图片路径       |
| options.color     | <code>string</code> | 粒子颜色           |

## **运行示例**

<iframe
  :src="$withBase('/mapExamples/riseCloud.html')"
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
 * @Date: 2022-08-09 16:50:38
 * @LastEditors: wenrongz 2920356983@qq.com
 * @LastEditTime: 2022-08-10 11:58:30
 * @FilePath: \ftthree\documentation\.vuepress\public\mapExamples\riseCloud.html
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AEthis.vew
-->
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <meta http-equiv="X-UA-Compatible" content="ie=edge" />
    <title>上升粒子</title>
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
        height: 10
      });
      window.viewer = viewer;
      viewer.camera.far = 1000;
      viewer.camera.near = 0;
      viewer.cameraControl.controls.target.set(0, 10, 0);
      // viewer.cameraControl.controls.maxDistance = 300;
      // 修改光配合效果
      const directional = new ftthree.DirectionalLight(0xffeedd);
      directional.position.set(0, 0, 1);
      const skySphereBox = ftthree.SkyUtils.createSphereSkyBox(
        10000,
        'http://10.0.3.10/ftthree//skybox/night.jpg',
        '#ffffff'
      ).then(skySphereBox => {
        skySphereBox.name = 'skybox';
        viewer.scene.add(skySphereBox);
      });

      const glbLayer = new ftthree.GlbLayer();
      glbLayer.addGltfModel(
        'http://10.0.3.10/ftthree/model/zhongzhuanzhan.glb',
        'zhongzhuanzhan',
        null,
        (model, animation) => {
          viewer.scene.add(model);
        }
      );

      const riseCloud = new ftthree.RiseCloud({
        name: 'riseCloud',
        count: 400,
        bounds: [-200, -200, 200, 200],
        maxHeight: 100,
        height: 0,
        scale: 5,
        speed: 0.01
      });

      viewer.addEntityLayer([riseCloud], 'effect');
    </script>
  </body>
</html>
```

:::
