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

| Param             | Type                | Description  |
| ----------------- | ------------------- | ------------ |
| opts              | <code>object</code> | 参数         |
| opts.viewer       | <code>Viewer</code> | 场景类       |
| opts.colliders    | <code>Array</code>  | 碰撞对象     |
| opts.moveSpeed    | <code>number</code> | 移动速度     |
| opts.lookSpeed    | <code>number</code> | 转向速度     |
| opts.distance     | <code>number</code> | 前后碰撞距离 |
| opts.personHeight | <code>number</code> | 人的高度     |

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
<!--
 * @Author: wenrongz 2920356983@qq.com
 * @Date: 2023-01-31 17:38:09
 * @LastEditors: wenrongz 2920356983@qq.com
 * @LastEditTime: 2023-02-02 14:28:18
 * @FilePath: \ftthree\documentation\.vuepress\public\mapExamples\firstControl.html
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
-->
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <meta http-equiv="X-UA-Compatible" content="ie=edge" />
    <title>使用配置初始化场景</title>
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
      // viewer.ambientLight.intensity = 0.4;

      // const ground = ['ck011', 'ck012', 'ck037', 'ck082', 'ck255', 'ck002'];
      // 模型再次设置

      const firstperson = new ftthree.FirstPersonCameraControl({
        viewer,
        colliders: null,
        personHeight: 1.6,
        moveSpeed: 0.02
      });
      firstperson.enabled = false;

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
