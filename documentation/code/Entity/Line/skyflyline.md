<!--
 * @Author: wenrongz 2920356983@qq.com
 * @Date: 2022-05-06 10:55:43
 * @LastEditors: wenrongz 2920356983@qq.com
 * @LastEditTime: 2022-11-22 17:58:13
 * @FilePath: \ftthree\documentation\code\Entity\Line\skyflyline.md
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
-->

---

## title: skyflyline

# skyflyline

<a name="SkyFlyLine"></a>

## SkyFlyLine

**Kind**: global class  
<a name="new_SkyFlyLine_new"></a>

### new SkyFlyLine(options)

上升飞线

| Param           | Type                | Description            |
| --------------- | ------------------- | ---------------------- |
| options         | <code>object</code> | 飞线参数               |
| options.bounds  | <code>number</code> | 飞线随机范围           |
| options.count   | <code>number</code> | 单条飞线内的个数       |
| options.lineNum | <code>number</code> | 随机飞线数量           |
| options.scale   | <code>number</code> | 飞线大小               |
| options.height  | <code>number</code> | 动画到达最高的高度     |
| options.center  | <code>Array</code>  | 整个飞线数组的中心坐标 |
| options.imgurl  | <code>string</code> | 贴图相对路径           |

**运行示例**

<iframe
  :src="$withBase('/mapExamples/skyflyline.html')"
  width="100%"
  height="400"
  frameborder="0"
  scrolling="No"
  leftmargin="0"
  topmargin="0"
/>

::: details 示例代码

```html
<!--
 * @Description: 
 * @Autor: cy
 * @Date: 2021-09-13 16:49:43
 * @LastEditors: wenrongz 2920356983@qq.com
 * @LastEditTime: 2022-11-22 17:57:24
-->
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <meta http-equiv="X-UA-Compatible" content="ie=edge" />
    <title>上升飞线</title>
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
    <script>
      let container = document.getElementById('three-container');
      let viewer = new ftthree.Viewer(container, {
        center: [0, 0],
        height: 1000,
        composer: {
          enabled: true, // 是否开启后处理
          outlineEnabled: false, // 是否开启外轮廓高亮
          bloomRadius: 0, // 泛光半径
          bloomStrength: 5, // 泛光强度
          dofEnabled: false, // 景深
          unrealBloomEnabled: true, // 是否开启泛光
          saoEnabled: false,
          ssaoEnabled: false, // 环境光遮蔽
          ssrDistance: 0,
          ssrThickness: 0,
          ssrEnabled: false, // 是否开启环境反射
          gammaEnabled: false,
          smaaEnabled: true
        }
      });
      window.viewer = viewer;
      viewer.cameraControl.maxDistance = 1000;

      const glbLayer = new ftthree.GlbLayer(viewer.renderer);
      glbLayer.addGltfModel('../models/berg.glb', 'berg', null, (model, animation) => {
        model.position.y = -10;
        viewer.scene.add(model);
      });
      // 天空盒
      ftthree.SkyUtils.createSphereSkyBox(5000, '../assets/images/earthSource/night.jpg').then(
        sky => {
          viewer.scene.add(sky);
        }
      );

      let flyLine = new ftthree.SkyFlyLine({
        bounds: [0, 0, 1000, 1000],
        imgurl: '../assets/images/line.png',
        count: 3,
        lineNum: 50,
        scale: 2,
        height: 200,
        center: new ftthree.Vector3(0, -100, 0)
      });
      viewer.addEntityLayer([flyLine], 'effect');
    </script>
  </body>
</html>
```

:::
