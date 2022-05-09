---
title: viewer
---

# viewer

<a name="Viewer"></a>

## Viewer

**Kind**: global class  
**Version**: 1.0.0

- [Viewer](#Viewer)
  - [new Viewer(dom, options)](#new_Viewer_new)
  - [.scene](#Viewer+scene) : <code>scene</code>
  - [.ambientLight](#Viewer+ambientLight) : <code>camera</code>
  - [.camera](#Viewer+camera) : <code>camera</code>
  - [.renderer](#Viewer+renderer) : <code>renderer</code>
  - [.animationManager](#Viewer+animationManager) : <code>animationManager</code>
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
const viewer = new Viewer(container, { center: [0, 0], height: 100, pitch: 0, bearing: 45 });
```

<a name="Viewer+scene"></a>

### viewer.scene : <code>scene</code>

场景

**Kind**: instance property of [<code>Viewer</code>](#Viewer)  
<a name="Viewer+ambientLight"></a>

### viewer.ambientLight : <code>camera</code>

基础灯光

**Kind**: instance property of [<code>Viewer</code>](#Viewer)  
<a name="Viewer+camera"></a>

### viewer.camera : <code>camera</code>

透视相机

**Kind**: instance property of [<code>Viewer</code>](#Viewer)  
<a name="Viewer+renderer"></a>

### viewer.renderer : <code>renderer</code>

渲染器

**Kind**: instance property of [<code>Viewer</code>](#Viewer)  
<a name="Viewer+animationManager"></a>

### viewer.animationManager : <code>animationManager</code>

动画控制器

**Kind**: instance property of [<code>Viewer</code>](#Viewer)  
<a name="Viewer+composer"></a>

### viewer.composer : <code>Composer</code>

后处理效果合成器

**Kind**: instance property of [<code>Viewer</code>](#Viewer)
