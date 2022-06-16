---
title: skyUtils
---

# skyUtils

<a name="SkyUtils"></a>

## SkyUtils

**Kind**: global class

- [SkyUtils](#SkyUtils)
  - [new SkyUtils()](#new_SkyUtils_new)
  - [.createSky(radius, widthSegments, heightSegments, skyCenter)](#SkyUtils.createSky) ⇒ <code>THREE.Mesh</code>
  - [.createSkyFromTextures(url)](#SkyUtils.createSkyFromTextures) ⇒ <code>THREE.Texture</code>
  - [.createSphereSkyBox(radius, map, startPolarAngle, polarAngle, color)](#SkyUtils.createSphereSkyBox) ⇒ <code>THREE.Mesh</code>
  - [.skySelect(viewer, type)](#SkyUtils.skySelect)

<a name="new_SkyUtils_new"></a>

### new SkyUtils()

天空盒

<a name="SkyUtils.createSky"></a>

### SkyUtils.createSky(radius, widthSegments, heightSegments, skyCenter) ⇒ <code>THREE.Mesh</code>

创建带地平线渐变的天空

**Kind**: static method of [<code>SkyUtils</code>](#SkyUtils)  
**Returns**: <code>THREE.Mesh</code> - sky

| Param          | Type                       | Description                                    |
| -------------- | -------------------------- | ---------------------------------------------- |
| radius         | <code>number</code>        | 半径 推荐 radius 最小值为 4000，最大值为 20000 |
| widthSegments  | <code>number</code>        | - 宽度段                                       |
| heightSegments | <code>number</code>        | 高度段                                         |
| skyCenter      | <code>THREE.Vector3</code> | 天空中心                                       |

<a name="SkyUtils.createSkyFromTextures"></a>

### SkyUtils.createSkyFromTextures(url) ⇒ <code>THREE.Texture</code>

贴图天空盒

**Kind**: static method of [<code>SkyUtils</code>](#SkyUtils)  
**Returns**: <code>THREE.Texture</code> - 天空纹理

| Param | Type                | Description |
| ----- | ------------------- | ----------- |
| url   | <code>string</code> | 贴图路径    |

<a name="SkyUtils.createSphereSkyBox"></a>

### SkyUtils.createSphereSkyBox(radius, map, startPolarAngle, polarAngle, color) ⇒ <code>THREE.Mesh</code>

球形贴图天空

**Kind**: static method of [<code>SkyUtils</code>](#SkyUtils)  
**Returns**: <code>THREE.Mesh</code> - sky

| Param           | Type                | Description |
| --------------- | ------------------- | ----------- |
| radius          | <code>number</code> | 半径        |
| map             | <code>string</code> | 贴图路径    |
| startPolarAngle | <code>\*</code>     |             |
| polarAngle      | <code>\*</code>     |             |
| color           | <code>\*</code>     | -天空盒颜色 |

<a name="SkyUtils.skySelect"></a>

### SkyUtils.skySelect(viewer, type)

天空切换

**Kind**: static method of [<code>SkyUtils</code>](#SkyUtils)

| Param  | Type                | Description                                            |
| ------ | ------------------- | ------------------------------------------------------ |
| viewer | <code>Viewer</code> | 场景                                                   |
| type   | <code>Type</code>   | 天空类型 blueSky，daySky，moringSky，duskSky，rainySky |
