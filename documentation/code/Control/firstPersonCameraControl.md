---
title: firstPersonCameraControl
---

# firstPersonCameraControl

<a name="FirstPersonCameraControl"></a>

## FirstPersonCameraControl

**Kind**: global class

- [FirstPersonCameraControl](#FirstPersonCameraControl)
  - [new FirstPersonCameraControl(opts)](#new_FirstPersonCameraControl_new)
  - [.colliders](#FirstPersonCameraControl+colliders)
  - [.enabled](#FirstPersonCameraControl+enabled)
  - [.enabled](#FirstPersonCameraControl+enabled)
  - [.rotateX(value)](#FirstPersonCameraControl+rotateX)
  - [.rotateY(value)](#FirstPersonCameraControl+rotateY)
  - [.update()](#FirstPersonCameraControl+update)

<a name="new_FirstPersonCameraControl_new"></a>

### new FirstPersonCameraControl(opts)

第一人称控制（带碰撞检测）

| Param             | Type                 | Description                                                                                                                       |
| ----------------- | -------------------- | --------------------------------------------------------------------------------------------------------------------------------- |
| opts              | <code>object</code>  | 参数                                                                                                                              |
| opts.viewer       | <code>Viewer</code>  | 场景类                                                                                                                            |
| opts.isOctree     | <code>boolean</code> | 是否开启八叉树碰撞，默认射线检测(大场景亦可)。八叉树（碰撞较为流畅，超过 4 万面场景建立八叉树会有卡顿崩溃问题，目前适用于小场景） |
| opts.colliders    | <code>Array</code>   | 碰撞对象                                                                                                                          |
| opts.moveSpeed    | <code>number</code>  | 移动速度                                                                                                                          |
| opts.speedUp      | <code>number</code>  | 加速度（同时按 shift 后的速度倍数）                                                                                               |
| opts.lookSpeed    | <code>number</code>  | 转向速度                                                                                                                          |
| opts.distance     | <code>number</code>  | 前后碰撞的距离                                                                                                                    |
| opts.personHeight | <code>number</code>  | 人的高度                                                                                                                          |

<a name="FirstPersonCameraControl+colliders"></a>

### firstPersonCameraControl.colliders

**Kind**: instance property of [<code>FirstPersonCameraControl</code>](#FirstPersonCameraControl)

| Param     | Type                | Description                         |
| --------- | ------------------- | ----------------------------------- |
| colliders | <code>object</code> | set objects for collision detection |

<a name="FirstPersonCameraControl+enabled"></a>

### firstPersonCameraControl.enabled

**Kind**: instance property of [<code>FirstPersonCameraControl</code>](#FirstPersonCameraControl)

| Param     | Type                 | Description                           |
| --------- | -------------------- | ------------------------------------- |
| isEnabled | <code>boolean</code> | set if this camera control is enabled |

<a name="FirstPersonCameraControl+enabled"></a>

### firstPersonCameraControl.enabled

**Kind**: instance property of [<code>FirstPersonCameraControl</code>](#FirstPersonCameraControl)  
**Description:**: getter if current camera control is enabled.  
<a name="FirstPersonCameraControl+rotateX"></a>

### firstPersonCameraControl.rotateX(value)

**Kind**: instance method of [<code>FirstPersonCameraControl</code>](#FirstPersonCameraControl)  
**Description:**: rotate camera by left/right  
**Return:**: null

| Param | Type                |
| ----- | ------------------- |
| value | <code>number</code> |

<a name="FirstPersonCameraControl+rotateY"></a>

### firstPersonCameraControl.rotateY(value)

**Kind**: instance method of [<code>FirstPersonCameraControl</code>](#FirstPersonCameraControl)  
**Description:**: rotate camera by up/down  
**Return:**: null

| Param | Type                |
| ----- | ------------------- |
| value | <code>number</code> |

<a name="FirstPersonCameraControl+update"></a>

### firstPersonCameraControl.update()

**Kind**: instance method of [<code>FirstPersonCameraControl</code>](#FirstPersonCameraControl)  
**Description:**: update current calcuate each frame.

## **运行示例**

<iframe
  :src="$withBase('/mapExamples/firstControl.html')"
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
    <title>第一人称相机控制</title>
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
      const viewer = new ftthree.Viewer(container, {
        center: [10, 1.5],
        height: 3,
        pitch: 0,
        bearing: 45
      });
      window.viewer = viewer;
      viewer.camera.near = 0.001;
      viewer.camera.far = 100;
      viewer.camera.updateProjectionMatrix(); // 刷新相机状态

      const glbLayer = new ftthree.GlbLayer(viewer.renderer);
      glbLayer.addGltfModel(
        'http://10.0.3.10/ftthree/model/scene.gltf',
        'scene',
        null,
        model => {
          viewer.scene.add(model);
          firstperson.colliders = [model];
          const firstperson = new ftthree.FirstPersonCameraControl({
            viewer,
            isOctree: true,
            colliders: [model],
            personHeight: 1.6,
            moveSpeed: 0.5,
            lookSpeed: 0.5
          });
          firstperson.enabled = true;
        },
        false
      );
    </script>
  </body>
</html>
```

:::
