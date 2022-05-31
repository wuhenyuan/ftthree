---
title: ftCameraControls
---

# ftCameraControls

<a name="FTCameraControls"></a>

## FTCameraControls

**Kind**: global class

- [FTCameraControls](#FTCameraControls)
  - [new FTCameraControls(camera, canvas)](#new_FTCameraControls_new)
  - [.controls](#FTCameraControls+controls) : <code>OrbitControls</code>
  - [.camera](#FTCameraControls+camera) : <code>THREE.Camera</code>
  - [.setLookAt(px, py, pz, tx, ty, yz, flytime, callback)](#FTCameraControls+setLookAt)
  - [.getCameraState()](#FTCameraControls+getCameraState) ⇒ <code>Array</code>
  - [.update()](#FTCameraControls+update)

<a name="new_FTCameraControls_new"></a>

### new FTCameraControls(camera, canvas)

相机控制器

| Param  | Type                      | Description          |
| ------ | ------------------------- | -------------------- |
| camera | <code>THREE.Camera</code> | 三维场景摄像机对象   |
| canvas | <code>canvas</code>       | 三维场景 Canvas 对象 |

<a name="FTCameraControls+controls"></a>

### ftCameraControls.controls : <code>OrbitControls</code>

three.js 原生相机控制 此控制器任何原生属性 都可由 FTCameraControl 修改

**Kind**: instance property of [<code>FTCameraControls</code>](#FTCameraControls)  
<a name="FTCameraControls+camera"></a>

### ftCameraControls.camera : <code>THREE.Camera</code>

传入的 Camera 对象

**Kind**: instance property of [<code>FTCameraControls</code>](#FTCameraControls)  
<a name="FTCameraControls+setLookAt"></a>

### ftCameraControls.setLookAt(px, py, pz, tx, ty, yz, flytime, callback)

相机定位,参数可通过 getCameraState 获取

**Kind**: instance method of [<code>FTCameraControls</code>](#FTCameraControls)

| Param    | Type                  | Description                  |
| -------- | --------------------- | ---------------------------- |
| px       | <code>Number</code>   | 相机位置点 X                 |
| py       | <code>Number</code>   | 相机位置点 Y                 |
| pz       | <code>Number</code>   | 相机位置点 Z                 |
| tx       | <code>Number</code>   | 相机目标点 X                 |
| ty       | <code>Number</code>   | 相机目标点 Y                 |
| yz       | <code>Number</code>   | 相机目标点 Z                 |
| flytime  | <code>Number</code>   | 飞行时间，单位（秒)          |
| callback | <code>function</code> | 回调函数，视角切换完成后执行 |

<a name="FTCameraControls+getCameraState"></a>

### ftCameraControls.getCameraState() ⇒ <code>Array</code>

相机刷新，应在 render 函数中调用

**Kind**: instance method of [<code>FTCameraControls</code>](#FTCameraControls)  
**Returns**: <code>Array</code> - 返回摄像机位置点和目标点  
<a name="FTCameraControls+update"></a>

### ftCameraControls.update()

相机刷新，应在 render 函数中调用

**Kind**: instance method of [<code>FTCameraControls</code>](#FTCameraControls)

## **运行示例**

<iframe
  :src="$withBase('/mapExamples/cameraControls.html')"
  width="100%"
  height="400"
  frameborder="0"
  scrolling="No"
  leftmargin="0"
  topmargin="0"
/>

::: details 代码示例

```html
<script>
  let container = document.getElementById('three-container');
  let viewer = new ftthree.Viewer(container, {
    center: [0, 0],
    height: 40,
    pitch: 0,
    bearing: 45
  });
  window.viewer = viewer;
  const geometry = new THREE.BoxGeometry(2, 2, 2);
  const material = new THREE.MeshBasicMaterial({ color: 0xff0000 });
  const cube = new THREE.Mesh(geometry, material);
  cube.position.set(0, 0, 2);
  viewer.scene.add(cube);
  const geometry1 = new THREE.BoxGeometry(2, 2, 2);
  const cube1 = new THREE.Mesh(geometry, material);
  cube1.position.set(10, 10, 2);
  viewer.scene.add(cube1);
  const planegeometry = new THREE.PlaneGeometry(100, 100);
  const planematerial = new THREE.MeshBasicMaterial({
    color: 0xffffff,
    side: THREE.DoubleSide
  });
  const plane = new THREE.Mesh(planegeometry, planematerial);
  viewer.scene.add(plane);
  function gotobox1() {
    viewer.cameraControl.setLookAt(5, 24, 10, 12, 6, 0.4, 1);
  }
  function gotobox2() {
    viewer.cameraControl.setLookAt(-11, 13, 10, 3, 1, 0.5, 1);
  }
</script>
```

:::
