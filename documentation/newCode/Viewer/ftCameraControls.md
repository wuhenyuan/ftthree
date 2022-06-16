---
title: ftCameraControls
---

# ftCameraControls

<a name="FTCameraControls"></a>

## FTCameraControls
**Kind**: global class  

* [FTCameraControls](#FTCameraControls)
    * [new FTCameraControls(camera, canvas)](#new_FTCameraControls_new)
    * [.controls](#FTCameraControls+controls) : <code>THREE.OrbitControls</code>
    * [.camera](#FTCameraControls+camera) : <code>THREE.Camera</code>
    * [.setLookAt(px, py, pz, tx, ty, yz, flytime, callback)](#FTCameraControls+setLookAt)
    * [.getCameraState()](#FTCameraControls+getCameraState) ⇒ <code>Array</code>
    * [.update()](#FTCameraControls+update)

<a name="new_FTCameraControls_new"></a>

### new FTCameraControls(camera, canvas)
相机控制器(viewer内置)


| Param | Type | Description |
| --- | --- | --- |
| camera | <code>THREE.Camera</code> | 三维场景摄像机对象 |
| canvas | <code>canvas</code> | 三维场景Canvas对象 |

<a name="FTCameraControls+controls"></a>

### ftCameraControls.controls : <code>THREE.OrbitControls</code>
three.js原生相机控制  此控制器任何原生属性 都可由FTCameraControl修改(不可读，读可通过Controls读取)

**Kind**: instance property of [<code>FTCameraControls</code>](#FTCameraControls)  
<a name="FTCameraControls+camera"></a>

### ftCameraControls.camera : <code>THREE.Camera</code>
传入的Camera对象

**Kind**: instance property of [<code>FTCameraControls</code>](#FTCameraControls)  
<a name="FTCameraControls+setLookAt"></a>

### ftCameraControls.setLookAt(px, py, pz, tx, ty, yz, flytime, callback)
相机定位,参数可通过getCameraState获取

**Kind**: instance method of [<code>FTCameraControls</code>](#FTCameraControls)  

| Param | Type | Description |
| --- | --- | --- |
| px | <code>number</code> | 相机位置点X |
| py | <code>number</code> | 相机位置点Y |
| pz | <code>number</code> | 相机位置点Z |
| tx | <code>number</code> | 相机目标点X |
| ty | <code>number</code> | 相机目标点Y |
| yz | <code>number</code> | 相机目标点Z |
| flytime | <code>number</code> | 飞行时间，单位（秒) |
| callback | <code>function</code> | 回调函数，视角切换完成后执行 |

<a name="FTCameraControls+getCameraState"></a>

### ftCameraControls.getCameraState() ⇒ <code>Array</code>
获取摄像机位置点和目标点

**Kind**: instance method of [<code>FTCameraControls</code>](#FTCameraControls)  
**Returns**: <code>Array</code> - 返回摄像机位置点和目标点  
<a name="FTCameraControls+update"></a>

### ftCameraControls.update()
相机刷新，应在render函数中调用

**Kind**: instance method of [<code>FTCameraControls</code>](#FTCameraControls)  
