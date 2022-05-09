---
title: reflector
---

# reflector

<a name="Reflector"></a>

## Reflector

**Kind**: global class

- [Reflector](#Reflector)
  - [new Reflector(selects, opacity, maxDistance, enabled)](#new_Reflector_new)
  - [.initReflector(selects, opacity, maxDistance, enabled)](#Reflector.initReflector) ⇒

<a name="new_Reflector_new"></a>

### new Reflector(selects, opacity, maxDistance, enabled)

指定物体对周边环境的镜面反射

| Param       | Type                 | Description              |
| ----------- | -------------------- | ------------------------ |
| selects     | <code>Array</code>   | 网格数组，指定反射的网格 |
| opacity     | <code>number</code>  | 反射通透率 0-1           |
| maxDistance | <code>number</code>  | 反射周边物体的距离       |
| enabled     | <code>boolean</code> | 反射功能是否开启         |

<a name="Reflector.initReflector"></a>

### Reflector.initReflector(selects, opacity, maxDistance, enabled) ⇒

开启反射

**Kind**: static method of [<code>Reflector</code>](#Reflector)  
**Returns**: reflector

| Param       | Type                 | Description              |
| ----------- | -------------------- | ------------------------ |
| selects     | <code>Array</code>   | 网格数组，指定反射的网格 |
| opacity     | <code>number</code>  | 反射通透率 0-1           |
| maxDistance | <code>number</code>  | 反射周边物体的距离       |
| enabled     | <code>boolean</code> | 反射功能是否开启         |
