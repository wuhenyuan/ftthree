---
title: reflector
---

# reflector

<a name="Reflector"></a>

## Reflector

**Kind**: global class

- [Reflector](#Reflector)
  - [new Reflector(viewer)](#new_Reflector_new)
  - [.addSelectObject(composer, selects)](#Reflector.addSelectObject)
  - [.ssrDistance(composer, distance)](#Reflector.ssrDistance)
  - [.ssrThickness(composer, ssrThickness)](#Reflector.ssrThickness)

<a name="new_Reflector_new"></a>

### new Reflector(viewer)

指定物体对周边环境的镜面反射

| Param  | Type                | Description |
| ------ | ------------------- | ----------- |
| viewer | <code>object</code> | 场景类      |

<a name="Reflector.addSelectObject"></a>

### Reflector.addSelectObject(composer, selects)

加入场景反射对象

**Kind**: static method of [<code>Reflector</code>](#Reflector)

| Param    | Type                  | Description              |
| -------- | --------------------- | ------------------------ |
| composer | <code>Composer</code> | 后处理效果类             |
| selects  | <code>Array</code>    | 网格数组，指定反射的网格 |

<a name="Reflector.ssrDistance"></a>

### Reflector.ssrDistance(composer, distance)

环境反射距离

**Kind**: static method of [<code>Reflector</code>](#Reflector)

| Param    | Type                  | Description  |
| -------- | --------------------- | ------------ |
| composer | <code>Composer</code> | 后处理效果类 |
| distance | <code>Float</code>    | 环境反射距离 |

<a name="Reflector.ssrThickness"></a>

### Reflector.ssrThickness(composer, ssrThickness)

环境反射强度

**Kind**: static method of [<code>Reflector</code>](#Reflector)

| Param        | Type                  | Description  |
| ------------ | --------------------- | ------------ |
| composer     | <code>Composer</code> | 后处理效果类 |
| ssrThickness | <code>Float</code>    | 环境反射强度 |
