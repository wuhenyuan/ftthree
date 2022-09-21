---
title: perspectiveMode
---

# perspectiveMode

<a name="PerspectiveMode"></a>

## PerspectiveMode

**Kind**: global class

- [PerspectiveMode](#PerspectiveMode)
  - [new PerspectiveMode(sceneObj)](#new_PerspectiveMode_new)
  - [.switchMaterial(meshs, hidemesh, material, callback, scaleMesh, display, time1, time2)](#PerspectiveMode+switchMaterial)
  - [.destroy(models)](#PerspectiveMode+destroy)

<a name="new_PerspectiveMode_new"></a>

### new PerspectiveMode(sceneObj)

透视模式，用于模型显现和隐藏的动画效果、包括透明变化、生长变化。

| Param    | Type                | Description |
| -------- | ------------------- | ----------- |
| sceneObj | <code>object</code> | 场景对象    |

<a name="PerspectiveMode+switchMaterial"></a>

### perspectiveMode.switchMaterial(meshs, hidemesh, material, callback, scaleMesh, display, time1, time2)

渐变隐藏显现模型

**Kind**: instance method of [<code>PerspectiveMode</code>](#PerspectiveMode)

| Param     | Type                  | Default       | Description                                  |
| --------- | --------------------- | ------------- | -------------------------------------------- |
| meshs     | <code>Array</code>    |               | 模型数组                                     |
| hidemesh  | <code>\*</code>       |               | 隐藏的模型                                   |
| material  | <code>Obect</code>    |               | 材质哈希表                                   |
| callback  | <code>function</code> |               | 回调函数                                     |
| scaleMesh | <code>\*</code>       | <code></code> | 比例模型                                     |
| display   | <code>boolean</code>  |               | 显示（恢复原有材质）还是隐藏（进入透视模式） |
| time1     | <code>number</code>   |               | 动画压平的时间                               |
| time2     | <code>number</code>   |               | 模型抬升的时间                               |

<a name="PerspectiveMode+destroy"></a>

### perspectiveMode.destroy(models)

释放材质以及几何信息

**Kind**: instance method of [<code>PerspectiveMode</code>](#PerspectiveMode)

| Param  | Type               | Description |
| ------ | ------------------ | ----------- |
| models | <code>Array</code> | 模型数组    |

## **运行示例**

<iframe
  :src="$withBase('/mapExamples/perspectiveMode.html')"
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
    <title>透视模式</title>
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
      const skySphereBox = ftthree.SkyUtils.createSphereSkyBox(
        1000,
        'http://10.0.3.10/ftthree//skybox/night.jpg',
        '#ffffff'
      ).then(skySphereBox => {
        skySphereBox.name = 'skybox';
        viewer.scene.add(skySphereBox);
      });

      const list = []; //需要切换的模型数组
      const glbLayer = new ftthree.GlbLayer(viewer.renderer);
      glbLayer.addGltfModel(
        'http://10.0.3.10/ftthree/model/zhongzhuanzhan.glb',
        'zhongzhuanzhan',
        null,
        (model, animation) => {
          viewer.scene.add(model);
          list.push(model);
        }
      );
      const perspectiveMode = new ftthree.PerspectiveMode({
        viewer,
        scene: viewer.scene,
        camera: viewer.camera,
        renderer: viewer.renderer,
        canvas: viewer.canvas
      });

      // 材质
      const material = new ftthree.MeshLambertMaterial({
        opacity: 0.1,
        transparent: true,
        color: 0x009dff,
        depthWrite: false,
        side: ftthree.DoubleSide
      });
      const plmaterial = new ftthree.MeshLambertMaterial({
        opacity: 0.1,
        transparent: true,
        color: 0x024fa4,
        depthWrite: false,
        side: ftthree.DoubleSide
      });

      const gui = new dat.GUI();
      const params = {
        实景模式: true
      };
      gui.add(params, '实景模式').onChange(value => {
        perspectiveMode.switchMaterial(
          list,
          [],
          {
            default: material,
            peilou: plmaterial
          },
          () => {
            console.log('切换成功');
          },
          null,
          value,
          300,
          300
        );
      });
    </script>
  </body>
</html>
```

:::
