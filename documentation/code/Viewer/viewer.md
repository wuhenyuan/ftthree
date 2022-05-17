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
  - [.scene](#Viewer+scene) : <code>THREE.Scene</code>
  - [.ambientLight](#Viewer+ambientLight) : <code>THREE.AmbientLight</code>
  - [.camera](#Viewer+camera) : <code>THREE.PerspectiveCamera</code>
  - [.cameraControl](#Viewer+cameraControl) : <code>FTCameraControl</code>
  - [.renderer](#Viewer+renderer) : <code>THREE.WebGLRenderer</code>
  - [.animationManager](#Viewer+animationManager) : <code>animationManager</code>
  - [.openPostprocessing](#Viewer+openPostprocessing) : <code>boolean</code>
  - [.composer](#Viewer+composer) : <code>Composer</code>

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

### viewer.scene : <code>THREE.Scene</code>

场景

**Kind**: instance property of [<code>Viewer</code>](#Viewer)  
<a name="Viewer+ambientLight"></a>

### viewer.ambientLight : <code>THREE.AmbientLight</code>

基础灯光

**Kind**: instance property of [<code>Viewer</code>](#Viewer)  
<a name="Viewer+camera"></a>

### viewer.camera : <code>THREE.PerspectiveCamera</code>

透视相机

**Kind**: instance property of [<code>Viewer</code>](#Viewer)  
<a name="Viewer+cameraControl"></a>

### viewer.cameraControl : <code>FTCameraControl</code>

相机控制器

**Kind**: instance property of [<code>Viewer</code>](#Viewer)  
<a name="Viewer+renderer"></a>

### viewer.renderer : <code>THREE.WebGLRenderer</code>

渲染器

**Kind**: instance property of [<code>Viewer</code>](#Viewer)  
<a name="Viewer+animationManager"></a>

### viewer.animationManager : <code>animationManager</code>

动画控制器

**Kind**: instance property of [<code>Viewer</code>](#Viewer)  
<a name="Viewer+openPostprocessing"></a>

### viewer.openPostprocessing : <code>boolean</code>

是否开启后处理

**Kind**: instance property of [<code>Viewer</code>](#Viewer)  
<a name="Viewer+composer"></a>

### viewer.composer : <code>Composer</code>

后处理效果合成器

**Kind**: instance property of [<code>Viewer</code>](#Viewer)
