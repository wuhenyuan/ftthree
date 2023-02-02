---
title: collisionController
---

# collisionController

<a name="CollisionController"></a>

## CollisionController

**Kind**: global class

- [CollisionController](#CollisionController)
  - [new CollisionController(camera, domElement, capsuleParam, collisionGroup, moveSpeed, lookSpeed, position)](#new_CollisionController_new)
  - [.enabled](#CollisionController+enabled)
  - [.enabled](#CollisionController+enabled)
  - [.position](#CollisionController+position)
  - [.initWorld()](#CollisionController+initWorld) ⇒ <code>\*</code>
  - [.addEventListener()](#CollisionController+addEventListener) ⇒ <code>\*</code>
  - [.playerCollisions()](#CollisionController+playerCollisions) ⇒ <code>\*</code>
  - [.updatePlayer(deltaTime)](#CollisionController+updatePlayer) ⇒ <code>\*</code>
  - [.getForwardVector()](#CollisionController+getForwardVector) ⇒ <code>\*</code>
  - [.getSideVector()](#CollisionController+getSideVector) ⇒ <code>\*</code>
  - [.controls(deltaTime)](#CollisionController+controls) ⇒ <code>\*</code>
  - [.update()](#CollisionController+update) ⇒ <code>\*</code>

<a name="new_CollisionController_new"></a>

### new CollisionController(camera, domElement, capsuleParam, collisionGroup, moveSpeed, lookSpeed, position)

基于八叉树的碰撞检测控制器

| Param          | Type                           | Description      |
| -------------- | ------------------------------ | ---------------- |
| camera         | <code>PerspectiveCamera</code> | 相机             |
| domElement     | <code>HTMLCanvasElement</code> | 画布             |
| capsuleParam   | <code>iCapsule</code>          | 碰撞体积         |
| collisionGroup | <code>Object3D</code>          | 需要检测碰撞的组 |
| moveSpeed      | <code>number</code>            | 移动速度         |
| lookSpeed      | <code>number</code>            | 转向速度         |
| position       | <code>Vector3</code>           | 位置             |

<a name="CollisionController+enabled"></a>

### collisionController.enabled

**Kind**: instance property of [<code>CollisionController</code>](#CollisionController)

| Param     | Type                 | Description                           |
| --------- | -------------------- | ------------------------------------- |
| isEnabled | <code>boolean</code> | set if this camera control is enabled |

<a name="CollisionController+enabled"></a>

### collisionController.enabled

**Kind**: instance property of [<code>CollisionController</code>](#CollisionController)  
**Description:**: getter if current camera control is enabled.  
<a name="CollisionController+position"></a>

### collisionController.position

getter & setter

**Kind**: instance property of [<code>CollisionController</code>](#CollisionController)  
<a name="CollisionController+initWorld"></a>

### collisionController.initWorld() ⇒ <code>\*</code>

**Kind**: instance method of [<code>CollisionController</code>](#CollisionController)  
**Description:**: 初始化碰撞  
**Msg:**:  
<a name="CollisionController+addEventListener"></a>

### collisionController.addEventListener() ⇒ <code>\*</code>

**Kind**: instance method of [<code>CollisionController</code>](#CollisionController)  
**Description:**: 初始化按键侦听  
**Msg:**:  
<a name="CollisionController+playerCollisions"></a>

### collisionController.playerCollisions() ⇒ <code>\*</code>

**Kind**: instance method of [<code>CollisionController</code>](#CollisionController)  
**Description:**: 玩家碰撞  
**Msg:**:  
<a name="CollisionController+updatePlayer"></a>

### collisionController.updatePlayer(deltaTime) ⇒ <code>\*</code>

**Kind**: instance method of [<code>CollisionController</code>](#CollisionController)  
**Descripttion:**: 更新玩家  
**Msg:**:

| Param     |
| --------- |
| deltaTime |

<a name="CollisionController+getForwardVector"></a>

### collisionController.getForwardVector() ⇒ <code>\*</code>

**Kind**: instance method of [<code>CollisionController</code>](#CollisionController)  
**Descripttion:**: 获得前后方向  
**Msg:**:  
<a name="CollisionController+getSideVector"></a>

### collisionController.getSideVector() ⇒ <code>\*</code>

**Kind**: instance method of [<code>CollisionController</code>](#CollisionController)  
**Descripttion:**: 获得左右方向  
**Msg:**:  
<a name="CollisionController+controls"></a>

### collisionController.controls(deltaTime) ⇒ <code>\*</code>

**Kind**: instance method of [<code>CollisionController</code>](#CollisionController)  
**Description:**: 控制器  
**Msg:**:

| Param     | Type                |
| --------- | ------------------- |
| deltaTime | <code>number</code> |

<a name="CollisionController+update"></a>

### collisionController.update() ⇒ <code>\*</code>

**Kind**: instance method of [<code>CollisionController</code>](#CollisionController)  
**Description:**: 更新控制器  
**Msg:**:
