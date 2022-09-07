---
title: light
---

# light

<a name="LightsController"></a>

## LightsController

**Kind**: global class

- [LightsController](#LightsController)
  - [new LightsController(opts)](#new_LightsController_new)
  - [.addLensFlare(lensDistance)](#LightsController+addLensFlare)
  - [.addHemisphereLight(skyColor, groundColor, intensity)](#LightsController+addHemisphereLight)
  - [.addAmientLight(options)](#LightsController+addAmientLight)
  - [.addSpotLight(opts)](#LightsController+addSpotLight)
  - [.addPointLight(opts)](#LightsController+addPointLight)
  - [.addDirectionalLight(opts)](#LightsController+addDirectionalLight)

<a name="new_LightsController_new"></a>

### new LightsController(opts)

光源调节

| Param | Type                | Description  |
| ----- | ------------------- | ------------ |
| opts  | <code>object</code> | 光源调节参数 |

<a name="LightsController+addLensFlare"></a>

### lightsController.addLensFlare(lensDistance)

开启光晕

**Kind**: instance method of [<code>LightsController</code>](#LightsController)

| Param        | Type                | Description |
| ------------ | ------------------- | ----------- |
| lensDistance | <code>number</code> | 光晕距离    |

<a name="LightsController+addHemisphereLight"></a>

### lightsController.addHemisphereLight(skyColor, groundColor, intensity)

半球光 天空颜色和地板颜色之间的渐变光，照亮整个场景

**Kind**: instance method of [<code>LightsController</code>](#LightsController)

| Param       | Type            | Description |
| ----------- | --------------- | ----------- |
| skyColor    | <code>\*</code> | 天空颜色    |
| groundColor | <code>\*</code> | 地板颜色    |
| intensity   | <code>\*</code> | 强度        |

<a name="LightsController+addAmientLight"></a>

### lightsController.addAmientLight(options)

环境光 均匀照亮整个场景

**Kind**: instance method of [<code>LightsController</code>](#LightsController)

| Param             | Type                 | Description |
| ----------------- | -------------------- | ----------- |
| options           | <code>object</code>  | 环境光参数  |
| options.visible   | <code>boolean</code> | 是否开启    |
| options.intensity | <code>number</code>  | 强度        |
| options.color     | <code>number</code>  | 环境光颜色  |

<a name="LightsController+addSpotLight"></a>

### lightsController.addSpotLight(opts)

添加聚光灯 手电筒，锥形从亮到暗

**Kind**: instance method of [<code>LightsController</code>](#LightsController)

| Param             | Type                 | Description                                                                     |
| ----------------- | -------------------- | ------------------------------------------------------------------------------- |
| opts              | <code>object</code>  | 聚光灯                                                                          |
| opts.name         | <code>string</code>  | 灯名称                                                                          |
| opts.color        | <code>string</code>  | 颜色                                                                            |
| opts.intensity    | <code>number</code>  | 强度                                                                            |
| opts.position     | <code>Array</code>   | 位置                                                                            |
| opts.isCastShadow | <code>boolean</code> | 是否接受阴影                                                                    |
| opts.distance     | <code>number</code>  | 光线从亮到暗的范围                                                              |
| opts.isHelper     | <code>boolean</code> | 是否开启灯光辅助                                                                |
| opts.normalBias   | <code>number</code>  | 圆形表面，缩小受影响的网格，使其不会在自身上投射阴影 0.00 <---> 0.05 最好的区间 |
| opts.bias         | <code>number</code>  | 平面，0.00 <---> 0.05 最好的区间                                                |
| opts.angle        | <code>number</code>  | 平面，光锥末端的宽度，以弧度为单位                                              |

<a name="LightsController+addPointLight"></a>

### lightsController.addPointLight(opts)

添加点光源 无限小灯笼，从其位置向各个方向照明

**Kind**: instance method of [<code>LightsController</code>](#LightsController)

| Param             | Type                 | Description        |
| ----------------- | -------------------- | ------------------ |
| opts              | <code>object</code>  | 点光源参数         |
| opts.name         | <code>string</code>  | 灯名称             |
| opts.color        | <code>string</code>  | 颜色               |
| opts.intensity    | <code>number</code>  | 强度               |
| opts.position     | <code>Array</code>   | 位置               |
| opts.isCastShadow | <code>boolean</code> | 是否接受阴影       |
| opts.distance     | <code>number</code>  | 光线从亮到暗的范围 |
| opts.isLensFlare  |                      |                    |
| opts.isHelper     | <code>boolean</code> | 是否开启灯光辅助   |

<a name="LightsController+addDirectionalLight"></a>

### lightsController.addDirectionalLight(opts)

添加平行光

**Kind**: instance method of [<code>LightsController</code>](#LightsController)

| Param             | Type                 | Description        |
| ----------------- | -------------------- | ------------------ |
| opts              | <code>object</code>  | 平行光参数         |
| opts.name         | <code>string</code>  | 灯名称             |
| opts.color        | <code>string</code>  | 颜色               |
| opts.intensity    | <code>number</code>  | 强度               |
| opts.position     | <code>Array</code>   | 位置               |
| opts.isCastShadow | <code>boolean</code> | 是否接受阴影       |
| opts.distance     | <code>number</code>  | 光线从亮到暗的范围 |
| opts.isHelper     | <code>boolean</code> | 是否开启灯光辅助   |
