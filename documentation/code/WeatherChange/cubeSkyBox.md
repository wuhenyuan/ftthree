---
title: cubeSkyBox
---

# cubeSkyBox

<a name="CubeSkyBox"></a>

## CubeSkyBox

**Kind**: global class

- [CubeSkyBox](#CubeSkyBox)
  - [new CubeSkyBox(viewer, opts)](#new_CubeSkyBox_new)
  - [.initSkyBox(textures1, textures2, size)](#CubeSkyBox+initSkyBox)
  - [.loadSkyPics(callback)](#CubeSkyBox+loadSkyPics)
  - [.loadPic(callback, url, index, list)](#CubeSkyBox+loadPic)
  - [.initSkyMaterials(textures1, textures2)](#CubeSkyBox+initSkyMaterials) ⇒ <code>Array</code>
  - [.getShaderMaterial(texture1, texture2)](#CubeSkyBox+getShaderMaterial) ⇒ <code>object</code>

<a name="new_CubeSkyBox_new"></a>

### new CubeSkyBox(viewer, opts)

立方体天空盒

| Param  | Type                | Description |
| ------ | ------------------- | ----------- |
| viewer | <code>Viewer</code> | -场景类     |
| opts   | <code>object</code> | 参数        |

<a name="CubeSkyBox+initSkyBox"></a>

### cubeSkyBox.initSkyBox(textures1, textures2, size)

初始化天空盒子

**Kind**: instance method of [<code>CubeSkyBox</code>](#CubeSkyBox)

| Param     | Type                | Description |
| --------- | ------------------- | ----------- |
| textures1 |                     |             |
| textures2 |                     |             |
| size      | <code>number</code> | 大小        |

<a name="CubeSkyBox+loadSkyPics"></a>

### cubeSkyBox.loadSkyPics(callback)

遍历天空盒的图片并加载

**Kind**: instance method of [<code>CubeSkyBox</code>](#CubeSkyBox)

| Param    | Type                  |
| -------- | --------------------- |
| callback | <code>function</code> |

<a name="CubeSkyBox+loadPic"></a>

### cubeSkyBox.loadPic(callback, url, index, list)

读取纹理图加载

**Kind**: instance method of [<code>CubeSkyBox</code>](#CubeSkyBox)

| Param    | Type                  | Description |
| -------- | --------------------- | ----------- |
| callback | <code>function</code> | 回调函数    |
| url      | <code>string</code>   | 图片路径    |
| index    | <code>number</code>   | 索引        |
| list     | <code>Array</code>    | 图片数组    |

<a name="CubeSkyBox+initSkyMaterials"></a>

### cubeSkyBox.initSkyMaterials(textures1, textures2) ⇒ <code>Array</code>

初始化天空盒材质

**Kind**: instance method of [<code>CubeSkyBox</code>](#CubeSkyBox)  
**Returns**: <code>Array</code> - list

| Param     | Type               | Description |
| --------- | ------------------ | ----------- |
| textures1 | <code>Array</code> | 纹理数组 1  |
| textures2 | <code>Array</code> | 纹理数组 2  |

<a name="CubeSkyBox+getShaderMaterial"></a>

### cubeSkyBox.getShaderMaterial(texture1, texture2) ⇒ <code>object</code>

初始化天空盒着色器材质

**Kind**: instance method of [<code>CubeSkyBox</code>](#CubeSkyBox)

| Param    | Type               | Description |
| -------- | ------------------ | ----------- |
| texture1 | <code>Array</code> | 纹理数组 1  |
| texture2 | <code>Array</code> | 纹理数组 2  |
