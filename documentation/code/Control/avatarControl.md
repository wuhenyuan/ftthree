---
title: avatarControl
---

# avatarControl

<a name="AvatarControl"></a>

## AvatarControl

**Kind**: global class  
<a name="new_AvatarControl_new"></a>

### new AvatarControl(viewer, options, url, act, rotation, distance, speed, collision, stature, light, lightIntensity)

在场景中以第一人称的视角控制人物的漫游，包括站立、行走、跑步、跳跃等动作。Tips: 虚拟化身人物模型需绑定动画。Tips: W、S、A、D 键行走方向，空格键跳跃。

| Param          | Type                  | Description                                              |
| -------------- | --------------------- | -------------------------------------------------------- |
| viewer         | <code>Viewer</code>   | 场景 viewer                                              |
| options        | <code>object</code>   | 参数                                                     |
| url            | <code>string</code>   | 人物模型地址                                             |
| act            | <code>Array</code>    | 数组，动画序列下标，顺序分别为[站立、行走、跑步、跳跃]   |
| rotation       | <code>number</code>   | 浮点数，人物旋转弧度                                     |
| distance       | <code>number</code>   | 视线距离虚拟人物的距离                                   |
| speed          | <code>number</code>   | 人物默认移动速度                                         |
| collision      | <code>function</code> | 碰撞检测                                                 |
| stature        | <code>number</code>   | 人物高度矫正，基本与 collision 中的 stature 相同         |
| light          | <code>Array</code>    | 添加光线跟踪，人物在地面产生阴影，光源相对人物的坐标方向 |
| lightIntensity | <code>number</code>   | 跟踪光线的强度，为 0 则关闭                              |
