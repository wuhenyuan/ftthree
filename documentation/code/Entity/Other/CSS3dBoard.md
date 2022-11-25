---
title: CSS3dBoard
---

# CSS3dBoard

<a name="CSS3dBoard"></a>

## CSS3dBoard

**Kind**: global class  
<a name="new_CSS3dBoard_new"></a>

### new CSS3dBoard(options)

css3d 窗口渲染

| Param                           | Type                  | Description                                                                                                                                                                                                         |
| ------------------------------- | --------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| options                         | <code>object</code>   | 参数                                                                                                                                                                                                                |
| options.name                    | <code>string</code>   | css3d 窗口名称                                                                                                                                                                                                      |
| options.faceCamera              | <code>boolean</code>  | 是否永远面向相机                                                                                                                                                                                                    |
| options.position                | <code>Array</code>    | 元素坐标                                                                                                                                                                                                            |
| options.scale                   | <code>Array</code>    | css3d 比例大小                                                                                                                                                                                                      |
| options.style                   | <code>string</code>   | 样式信息                                                                                                                                                                                                            |
| options.style.className         | <code>string</code>   | 自定义的样式名                                                                                                                                                                                                      |
| options.style.html              | <code>string</code>   | html 文本                                                                                                                                                                                                           |
| options.style.height            | <code>number</code>   | 元素高度 // _ @param {ftthree.HorizontalOrigin} options.style.horizontalOrigin - 横向方向定位 CENTER,LEFT,RIGHT // _ @param {ftthree.VerticalOrigin} options.style.verticalOrigin - 垂直方向定位 CENTER,BOTTOM, TOP |
| options.show                    | <code>boolean</code>  | 是否显示                                                                                                                                                                                                            |
| options.renderOrder             | <code>number</code>   | 元素渲染层级                                                                                                                                                                                                        |
| options.attr                    | <code>object</code>   | 属性信息，可以任意附加属性                                                                                                                                                                                          |
| options.scaleByDistance         | <code>boolean</code>  | 是否根据层级缩放                                                                                                                                                                                                    |
| options.zoomOptions             | <code>object</code>   | 缩放参数                                                                                                                                                                                                            |
| options.zoomOptions.ascale      | <code>number</code>   | 缩放比例                                                                                                                                                                                                            |
| options.zoomOptions.visibleZoom | <code>number</code>   | 可见层级                                                                                                                                                                                                            |
| options.pointerEvents           | <code>boolean</code>  | 父元素是否可以鼠标交互，为 false 可以穿透操作以及缩放地图但无法进行鼠标交互以及触发相关事件                                                                                                                         |
| options.click                   | <code>function</code> | 元素点击事件                                                                                                                                                                                                        |

**运行示例**

<iframe
  :src="$withBase('/mapExamples/CSS3dBoard.html')"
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
 * @Author: wenrongz 2920356983@qq.com
 * @Date: 2022-05-06 10:55:43
 * @LastEditors: wenrongz 2920356983@qq.com
 * @LastEditTime: 2022-09-14 16:03:45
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

      .img-container {
        width: 650px;
        height: 350px;
        line-height: 350px;
        text-align: center;
        box-shadow: 0 0 100px rgba(220, 255, 220, 0.9) inset;
        -webkit-box-reflect: below 3px -webkit-linear-gradient(top, rgba(0, 0, 0, 0) 40%, rgba(0, 0, 0, 0.5));
        background-size: 100%;
        transform: rotateY(0deg);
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
        center: [14.2731, 3686.98903],
        height: 82.96657
      });
      viewer.cameraControl.controls.maxDistance = 4800;
      viewer.cameraControl.controls.target.set(14.27307, -0.00008, 82.96371);
      viewer.cameraControl.controls.enabled = false;

      viewer.scene.add(new ftthree.AxesHelper(1000, 1000, 1000));

      let SkyUtils = ftthree.SkyUtils,
        CSS3dBoard = ftthree.CSS3dBoard;

      SkyUtils.createSphereSkyBox(5000, '../assets/images/earthSource/night6.jpg').then(sky => {
        viewer.scene.add(sky);
      });
      const data = [
        {
          url: '../assets/gif/5fPvfSPAlX4uPP2mxQ7BrDgiXaVe3Ds5.gif'
        },
        {
          url: '../assets/gif/78xQfJ1phF0BCvtYEAsrucBFTPynDKCR.gif'
        },
        {
          url: '../assets/gif/Bp7LtT4orKA8VtP1Ap4PYrKq12SkGfco.gif'
        },
        {
          url: '../assets/gif/e0J6ZI5GBprrkHtJmRmcSffEDBOtaGoC.gif'
        },
        {
          url: '../assets/gif/F66BcQGh1ixr7cDg6mDR0s1NUBTAZ8FS.gif'
        },
        {
          url: '../assets/gif/IoUap61m6I6UkHaMXo8T3MeaNczBnl9z.gif'
        },
        {
          url: '../assets/gif/mbGd5HBLX48q6Zu4P324vxpIjl0UMcP6.gif'
        },
        {
          url: '../assets/gif/w3icsdHn9CwFhrpSNHcDtXiuFkPxrJHD.gif'
        },
        {
          url: '../assets/gif/y70jzDvBgHT1lde0FpsDMnHvFReFmgh5.gif'
        }
      ];

      let r = 1;
      const radian = ftthree.MathUtils.degToRad(40);
      for (let i = 0; i < 9; i++) {
        const dom = `<div style=" background-image: url(${data[i].url});" class="img-container"></div>`;
        const position = [Math.cos(radian * i + 1.5707) * r, 0, Math.sin(radian * i + 1.5707) * r];
        const css3d = new CSS3dBoard({
          name: 'roadlabelboard',
          innerHTML: dom,
          className: 'img',
          scale: [1, 1, 1],
          show: true,
          pointerEvents: 'none',
          renderOrder: 20,
          position,
          height: 0,
          width: 0,
          click: () => {},
          isZoom: false
        });

        viewer.addEntityLayer([css3d], 'css3d' + i);

        const pos = css3d.entities[0].position.clone();
        const noraml = pos.normalize();
        css3d.entities[0].lookAt(
          css3d.entities[0].position.clone().add(noraml.multiplyScalar(100))
        );
        css3d.entities[0].element.style.transformOrigin = '50% 50% 0';
        css3d.entities[0].element.style.width = 'auto';
        css3d.entities[0].element.style.height = 'auto';
      }

      r = 1000;
      viewer.createTween({
        startObject: { value: 0 },
        endObject: { value: 1 },
        update(obj) {
          const currentRadius = r * obj.value;
          viewer.entities.forEach(el => {
            if (!el.list[0].entities[0].position.__x__) {
              el.list[0].entities[0].position.__x__ = el.list[0].entities[0].position.x;
              el.list[0].entities[0].position.__z__ = el.list[0].entities[0].position.z;
            }
            el.list[0].entities[0].position.x =
              el.list[0].entities[0].position.__x__ * currentRadius;
            el.list[0].entities[0].position.z =
              el.list[0].entities[0].position.__z__ * currentRadius;
          });
        },
        duration: 2000,
        done() {
          setTimeout(() => {
            viewer.createTween({
              startObject: viewer.cameraControl.controls.object.position,
              endObject: { x: 14.2731, y: 321.34219, z: 3755.90822 },
              update() {},
              done() {
                viewer.cameraControl.controls.enabled = true;
              }
            });
          }, 500);
        }
      });
    </script>
  </body>
</html>
```

:::
