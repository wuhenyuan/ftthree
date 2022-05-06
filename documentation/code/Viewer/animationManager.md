---
title: 全局动画管理器
---

# 全局动画管理器

<a name="AnimationManager"></a>

## 全局动画管理器(AnimationManager)

**Kind**: global class

- [全局动画管理器](#全局动画管理器)
  - [全局动画管理器(AnimationManager)](#全局动画管理器animationmanager)
    - [new AnimationManager()](#new-animationmanager)
    - [animationManager.regist(name, func) ⇒ <code>Array</code>](#animationmanagerregistname-func--array)
    - [animationManager.unload(name) ⇒ <code>boolean</code>](#animationmanagerunloadname--boolean)
    - [animationManager.pause(name) ⇒ <code>boolean</code>](#animationmanagerpausename--boolean)
    - [animationManager.resume(name) ⇒ <code>boolean</code>](#animationmanagerresumename--boolean)

<a name="new_AnimationManager_new"></a>

### new AnimationManager()

全局动画管理器

<a name="AnimationManager+regist"></a>

### animationManager.regist(name, func) ⇒ <code>Array</code>

动画注册

**Kind**: instance method of [<code>AnimationManager</code>](#AnimationManager)  
**Returns**: <code>Array</code> - 动画数组

| Param | Type            | Description    |
| ----- | --------------- | -------------- |
| name  | <code>\*</code> | 动画名字       |
| func  | <code>\*</code> | 执行动画的方法 |

**Example**

```js
this.viewer.animationManager.regist(
  ''.concat('electricShield', 'Update_').concat(this.id),
  this.update.bind(this)
);
```

<a name="AnimationManager+unload"></a>

### animationManager.unload(name) ⇒ <code>boolean</code>

取消动画的注册

**Kind**: instance method of [<code>AnimationManager</code>](#AnimationManager)  
**Returns**: <code>boolean</code> - false

| Param | Type            | Description |
| ----- | --------------- | ----------- |
| name  | <code>\*</code> | 动画名称    |

**Example**

```js
this.viewer.animationManager.unload(''.concat('electricShield', 'Update_').concat(this.id));
```

<a name="AnimationManager+pause"></a>

### animationManager.pause(name) ⇒ <code>boolean</code>

暂停动画

**Kind**: instance method of [<code>AnimationManager</code>](#AnimationManager)  
**Returns**: <code>boolean</code> - false

| Param | Type            | Description |
| ----- | --------------- | ----------- |
| name  | <code>\*</code> | 动画名称    |

<a name="AnimationManager+resume"></a>

### animationManager.resume(name) ⇒ <code>boolean</code>

恢复动画

**Kind**: instance method of [<code>AnimationManager</code>](#AnimationManager)  
**Returns**: <code>boolean</code> - true

| Param | Type            | Description |
| ----- | --------------- | ----------- |
| name  | <code>\*</code> | 动画名称    |
