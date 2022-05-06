---
title: 场景视图
---

# 场景视图

<a name="Viewer"></a>

## 场景视图(Viewer)

**Kind**: global class  
**Version**: 1.0.0

- [场景视图](#场景视图)
  - [场景视图(Viewer)](#场景视图viewer)
    - [new Viewer(dom, options)](#new-viewerdom-options)
    - [viewer.scene : <code>scene</code>](#viewerscene--scene)
    - [viewer.ambientLight : <code>camera</code>](#viewerambientlight--camera)
    - [viewer.camera : <code>camera</code>](#viewercamera--camera)
    - [viewer.renderer : <code>renderer</code>](#viewerrenderer--renderer)
    - [viewer.animationManager : <code>animationManager</code>](#vieweranimationmanager--animationmanager)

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
