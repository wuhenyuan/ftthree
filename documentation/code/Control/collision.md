---
title: collision
---

# collision

<a name="Collision"></a>

## Collision

**Kind**: global class  
<a name="new_Collision_new"></a>

### new Collision(viewer, options)

碰撞检测，在第一人称漫游中，与地面、周边建筑的碰撞检测，用于楼梯上下，山坡，不穿透墙等。

| Param            | Type                 | Description                                                        |
| ---------------- | -------------------- | ------------------------------------------------------------------ |
| viewer           | <code>Viewer</code>  | 场景类                                                             |
| options          | <code>object</code>  | 参数                                                               |
| options.ground   | <code>Array</code>   | 碰撞检测物                                                         |
| options.distance | <code>number</code>  | 前后左右检测的距离                                                 |
| options.height   | <code>number</code>  | 碰撞点高度（前后左右的监测点），需小于人的高度，过高很容易跨越障碍 |
| options.stature  | <code>number</code>  | 人的高度                                                           |
| options.gravity  | <code>number</code>  | 重力                                                               |
| options.enabled  | <code>boolean</code> | 是否开启碰撞检测                                                   |
