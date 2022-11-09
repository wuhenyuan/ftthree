---
title: viewer
---

# viewer

<a name="Viewer"></a>

## Viewer

**Kind**: global class

- [Viewer](#Viewer)
  - [new Viewer(dom, options)](#new_Viewer_new)
  - [.canvas](#Viewer+canvas) : <code>HTMLCanvasElement</code>
  - [.scene](#Viewer+scene) : <code>ftthree.Scene</code>
  - [.camera](#Viewer+camera) : <code>ftthree.PerspectiveCamera</code>
  - [.cameraControl](#Viewer+cameraControl) : <code>FTCameraControl</code>
  - [.renderer](#Viewer+renderer) : <code>ftthree.WebGLRenderer</code>
  - [.animationManager](#Viewer+animationManager) : <code>animationManager</code>
  - [.composer](#Viewer+composer) : <code>Composer</code>
  - [.css3dRenderer](#Viewer+css3dRenderer)
  - [.ambientLight](#Viewer+ambientLight) : <code>THREE.AmbientLight</code>
  - [.addEntityLayer(entitys, name)](#Viewer+addEntityLayer)
  - [.removeEntityLayer(name)](#Viewer+removeEntityLayer)
  - [.addEntity(entity, group)](#Viewer+addEntity)
  - [.removeEntity(entity, group)](#Viewer+removeEntity)
  - [.createTween(object)](#Viewer+createTween) ⇒ <code>Tween</code>
  - [.destroy()](#Viewer+destroy)

<a name="new_Viewer_new"></a>

### new Viewer(dom, options)

初始化场景

**Returns**: [<code>Viewer</code>](#Viewer) - 返回场景 viewer

| Param   | Description        |
| ------- | ------------------ |
| dom     | dom 元素或者 domid |
| options | 场景初始化参数     |

**Example**

```js
const container = document.getElementById('map');
const viewer = new Viewer(container, { center: [0, 0], height: 100, up: 'z' });
```

<a name="Viewer+canvas"></a>

### viewer.canvas : <code>HTMLCanvasElement</code>

场景 canvas 对象

**Kind**: instance property of [<code>Viewer</code>](#Viewer)  
<a name="Viewer+scene"></a>

### viewer.scene : <code>ftthree.Scene</code>

场景

**Kind**: instance property of [<code>Viewer</code>](#Viewer)  
<a name="Viewer+camera"></a>

### viewer.camera : <code>ftthree.PerspectiveCamera</code>

透视相机

**Kind**: instance property of [<code>Viewer</code>](#Viewer)  
<a name="Viewer+cameraControl"></a>

### viewer.cameraControl : <code>FTCameraControl</code>

相机控制器

**Kind**: instance property of [<code>Viewer</code>](#Viewer)  
<a name="Viewer+renderer"></a>

### viewer.renderer : <code>ftthree.WebGLRenderer</code>

渲染器

**Kind**: instance property of [<code>Viewer</code>](#Viewer)  
<a name="Viewer+animationManager"></a>

### viewer.animationManager : <code>animationManager</code>

动画控制器

**Kind**: instance property of [<code>Viewer</code>](#Viewer)  
<a name="Viewer+composer"></a>

### viewer.composer : <code>Composer</code>

后处理效果类

**Kind**: instance property of [<code>Viewer</code>](#Viewer)  
<a name="Viewer+css3dRenderer"></a>

### viewer.css3dRenderer

css3d 渲染器

**Kind**: instance property of [<code>Viewer</code>](#Viewer)  
<a name="Viewer+ambientLight"></a>

### viewer.ambientLight : <code>THREE.AmbientLight</code>

基础灯光

**Kind**: instance property of [<code>Viewer</code>](#Viewer)  
<a name="Viewer+addEntityLayer"></a>

### viewer.addEntityLayer(entitys, name)

批量添加要素进图层，图层添加进场景

**Kind**: instance method of [<code>Viewer</code>](#Viewer)

| Param    | Type                  | Description        |
| -------- | --------------------- | ------------------ |
| name     | <code>Array</code>    | 要素数组           |
| name     | <code>string</code>   | 图层名称           |
| callback | <code>function</code> | 回调函数，返回图层 |

<a name="Viewer+removeEntityLayer"></a>

### viewer.removeEntityLayer(name)

从场景移除图层

**Kind**: instance method of [<code>Viewer</code>](#Viewer)

| Param | Type                | Description |
| ----- | ------------------- | ----------- |
| name  | <code>string</code> | 图层名      |

<a name="Viewer+addEntity"></a>

### viewer.addEntity(entity, group)

从图层添加要素

**Kind**: instance method of [<code>Viewer</code>](#Viewer)

| Param  | Type                | Description |
| ------ | ------------------- | ----------- |
| entity | <code>Entity</code> |             |
| group  | <code>Group</code>  | 图层组      |

<a name="Viewer+removeEntity"></a>

### viewer.removeEntity(entity, group)

从图层移除要素

**Kind**: instance method of [<code>Viewer</code>](#Viewer)

| Param  | Type                | Description |
| ------ | ------------------- | ----------- |
| entity | <code>Entity</code> |             |
| group  | <code>Group</code>  | 图层组      |

<a name="Viewer+createTween"></a>

### viewer.createTween(object) ⇒ <code>Tween</code>

创建 tween 补间动画

**Kind**: instance method of [<code>Viewer</code>](#Viewer)  
**Returns**: <code>Tween</code> - tween

| Param  | Type            |
| ------ | --------------- |
| object | <code>\*</code> |

**Example**

```js
viewer.createTween({
  startObject: {
    x: isDay ? 1 : 0
  },
  endObject: {
    x: !isDay ? 1 : 0
  },
  update(object) {
    that.time.value = object.x;
    !isDay ? color1.lerp(color2, object.x) : color2.lerp(color1, 1 - object.x);
  },
  duration: 1000,
  done() {
    console.log(111);
  }
});
```

<a name="Viewer+destroy"></a>

### viewer.destroy()

销毁场景

**Kind**: instance method of [<code>Viewer</code>](#Viewer)

### viewer.renderer.setClearAlpha()

背景透明

**Example**

```js
viewer.renderer.setClearAlpha(0.8);
```

## **运行示例**

<iframe
  :src="$withBase('/mapExamples/renderAlpha.html')"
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
    <title>加载模型</title>
    <style>
      * {
        margin: 0;
        padding: 0;
      }

      html,
      body {
        margin: 0;
        overflow: hidden;
        /* 溢出隐藏 */
        background: url('../assets/images/back.webp') center no-repeat;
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

      // 设置背景透明
      viewer.renderer.setClearAlpha(0.8);

      viewer.cameraControl.controls.target.set(0, 100, 0);

      const glbLayer = new ftthree.GlbLayer(viewer.renderer);
      glbLayer.addGltfModel(
        'http://10.0.3.10/ftthree/model/zhongzhuanzhan.glb',
        'zhongzhuanzhan',
        null,
        (model, animation) => {
          viewer.scene.add(model);
        }
      );
    </script>
  </body>
</html>
```

:::
