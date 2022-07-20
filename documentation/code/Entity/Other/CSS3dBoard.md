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

| Param                           | Type                 | Description                |
| ------------------------------- | -------------------- | -------------------------- |
| options                         | <code>\*</code>      | 参数                       |
| options.name                    | <code>string</code>  | css3d 窗口名称             |
| options.faceCamera              | <code>boolean</code> | 是否永远面向相机           |
| options.innerHTML               | <code>string</code>  | 插入 html 文本内容         |
| options.className               | <code>string</code>  | 类名称                     |
| options.scale                   | <code>Array</code>   | css3d 比例大小             |
| options.show                    | <code>boolean</code> | 是否显示                   |
| options.pointerEvents           | <code>string</code>  | 元素是否对指针事件做出反应 |
| options.renderOrder             | <code>number</code>  | 元素渲染层级               |
| options.position                | <code>Array</code>   | 元素坐标                   |
| options.height                  | <code>number</code>  | 元素高度                   |
| options.text                    | <code>number</code>  | 元素文本内容               |
| options.click                   | <code>number</code>  | 元素点击事件               |
| options.isZoom                  | <code>boolean</code> | 是否缩放                   |
| options.zoomOptions             | <code>boolean</code> | 缩放参数                   |
| options.zoomOptions.ascale      | <code>number</code>  | 缩放比例                   |
| options.zoomOptions.visibleZoom | <code>number</code>  | 可见层级                   |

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
        center: [0.0004356099494112247, 0.00280199233170936],
        height: 2935.525044204965
      });
      window.viewer = viewer;
      viewer.cameraControl.controls.target.set(
        14.273078170687706,
        -0.00008404301840137505,
        82.96371798829206
      );
      const glbLayer = new ftthree.GlbLayer();
      glbLayer.addGltfModel(
        'http://10.0.3.10/ftthree/model/zhongguo.glb',
        'zhongguo',
        null,
        (model, animation) => {
          viewer.scene.add(model);
          model.scale.set(1000, 1000, 1000);
        }
      );
      glbLayer.addGltfModel(
        'http://10.0.3.10/ftthree/model/zhongguodi.glb',
        'zhongguodi',
        null,
        (model, animation) => {
          viewer.scene.add(model);
          model.scale.set(1000, 1000, 1000);
        }
      );

      // 创建css3d
      let text = '中国';
      const css3d = new ftthree.CSS3dBoard({
        name: 'roadlabelboard',
        faceCamera: true,
        innerHTML: `<div class="road-board" userData="${text}">
        <div class="board-content board-text">${text}</div>
      </div>`,
        className: 'roadlabelboard',
        scale: [10, 10, 10],
        show: true,
        pointerEvents: 'none',
        renderOrder: 20,
        position: [0, 10, 0],
        height: 50,
        click: () => {
          console.log('呦呵点中啦');
        },
        isZoom: true,
        zoomOptions: {
          ascale: 3,
          visibleZoom: 0
        }
      });
      this.viewer.addEntity(css3d);
    </script>
  </body>
</html>
```

:::
