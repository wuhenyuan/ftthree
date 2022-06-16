---
title: glbLayer
---

# glbLayer

<a name="GlbLayer"></a>

## GlbLayer
**Kind**: global class  

* [GlbLayer](#GlbLayer)
    * [new GlbLayer()](#new_GlbLayer_new)
    * [.addGltfModel(url, key, config, callback)](#GlbLayer+addGltfModel)

<a name="new_GlbLayer_new"></a>

### new GlbLayer()
glb模型图层

<a name="GlbLayer+addGltfModel"></a>

### glbLayer.addGltfModel(url, key, config, callback)
加载glb或者是gltf格式的模型

**Kind**: instance method of [<code>GlbLayer</code>](#GlbLayer)  

| Param | Type | Description |
| --- | --- | --- |
| url | <code>string</code> | glb地址 |
| key | <code>string</code> | glb图层名称 |
| config | <code>object</code> | 需要存储在glb的要素信息 |
| callback | <code>function</code> | 回调函数（返回模型以及模型动画） |

