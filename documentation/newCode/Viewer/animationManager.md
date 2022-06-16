---
title: animationManager
---

# animationManager

<a name="AnimationManager"></a>

## AnimationManager

**Kind**: global class

- [AnimationManager](#AnimationManager)
  - [new AnimationManager()](#new_AnimationManager_new)
  - [.regist(name, func)](#AnimationManager+regist) ⇒ <code>Array</code>
  - [.unload(name)](#AnimationManager+unload) ⇒ <code>boolean</code>
  - [.pause(name)](#AnimationManager+pause) ⇒ <code>boolean</code>
  - [.resume(name)](#AnimationManager+resume) ⇒ <code>boolean</code>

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
