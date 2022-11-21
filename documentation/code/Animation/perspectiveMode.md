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
