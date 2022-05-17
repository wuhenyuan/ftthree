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

<a name="new_SkyUtils_new"></a>

### new SkyUtils()

天空盒

<a name="SkyUtils.createSky"></a>

### SkyUtils.createSky(radius, widthSegments, heightSegments, skyCenter) ⇒ <code>THREE.Mesh</code>

创建带地平线渐变的天空

**Kind**: static method of [<code>SkyUtils</code>](#SkyUtils)  
**Returns**: <code>THREE.Mesh</code> - sky

| Param          | Type                       | Description |
| -------------- | -------------------------- | ----------- |
| radius         | <code>number</code>        | 半径        |
| widthSegments  | <code>number</code>        | - 宽度段    |
| heightSegments | <code>number</code>        | 高度段      |
| skyCenter      | <code>THREE.Vector3</code> | 天空中心    |
