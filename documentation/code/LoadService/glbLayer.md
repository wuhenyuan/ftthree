---
title: glbLayer
---

# glbLayer

<a name="GlbLayer"></a>

## GlbLayer

**Kind**: global class

- [GlbLayer](#GlbLayer)
  - [new GlbLayer(name)](#new_GlbLayer_new)
  - [.addGltfModel(url, key, config, callback)](#GlbLayer+addGltfModel)

<a name="new_GlbLayer_new"></a>

### new GlbLayer(name)

glb 模型图层

| Param | Type            | Description |
| ----- | --------------- | ----------- |
| name  | <code>\*</code> | 图层组名称  |

<a name="GlbLayer+addGltfModel"></a>

### glbLayer.addGltfModel(url, key, config, callback)

加载 glb 或者是 gltf 格式的模型

**Kind**: instance method of [<code>GlbLayer</code>](#GlbLayer)

| Param    | Type            | Description                      |
| -------- | --------------- | -------------------------------- |
| url      | <code>\*</code> | glb 地址                         |
| key      | <code>\*</code> | glb 图层名称                     |
| config   | <code>\*</code> | 需要存储在 glb 的要素信息        |
| callback | <code>\*</code> | 回调函数（返回模型以及模型动画） |
