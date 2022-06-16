---
title: light
---

# light

## Functions

<dl>
<dt><a href="#addHemisphereLight">addHemisphereLight(skyColor, groundColor, intensity)</a></dt>
<dd><p>模拟环境光</p>
</dd>
<dt><a href="#addSpotLight">addSpotLight(group, name, color, intensity, position, isCastShadow)</a></dt>
<dd><p>聚光灯参数</p>
</dd>
</dl>

<a name="addHemisphereLight"></a>

## addHemisphereLight(skyColor, groundColor, intensity)

模拟环境光

**Kind**: global function

| Param       | Type            | Description |
| ----------- | --------------- | ----------- |
| skyColor    | <code>\*</code> | 天空颜色    |
| groundColor | <code>\*</code> | 地板颜色    |
| intensity   | <code>\*</code> | 强度        |

<a name="addSpotLight"></a>

## addSpotLight(group, name, color, intensity, position, isCastShadow)

聚光灯参数

**Kind**: global function

| Param        | Type            | Description  |
| ------------ | --------------- | ------------ |
| group        | <code>\*</code> | 管理灯的组   |
| name         | <code>\*</code> | 灯名称       |
| color        | <code>\*</code> | 颜色         |
| intensity    | <code>\*</code> | 强度         |
| position     | <code>\*</code> | 位置         |
| isCastShadow | <code>\*</code> | 是否接受阴影 |
