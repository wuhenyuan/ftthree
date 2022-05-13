---
title: reflector
---

# reflector

<a name="Reflector"></a>

## Reflector

**Kind**: global class

- [Reflector](#Reflector)
  - [new Reflector(viewer)](#new_Reflector_new)
  - [.initReflector(selects, opacity, maxDistance, width, enabled)](#Reflector+initReflector) ⇒

<a name="new_Reflector_new"></a>

### new Reflector(viewer)

指定物体对周边环境的镜面反射

| Param  | Type                | Description |
| ------ | ------------------- | ----------- |
| viewer | <code>object</code> | 场景类      |

<a name="Reflector+initReflector"></a>

### reflector.initReflector(selects, opacity, maxDistance, width, enabled) ⇒

开启反射

**Kind**: instance method of [<code>Reflector</code>](#Reflector)  
**Returns**: reflector

| Param       | Type                 | Description              |
| ----------- | -------------------- | ------------------------ |
| selects     | <code>Array</code>   | 网格数组，指定反射的网格 |
| opacity     | <code>number</code>  | 反射通透率 0-1           |
| maxDistance | <code>number</code>  | 反射周边物体的距离       |
| width       | <code>number</code>  | 反射平面宽度             |
| enabled     | <code>boolean</code> | 反射功能是否开启         |

## **运行示例**

<iframe
  :src="$withBase('/mapExamples/reflector.html')"
  width="100%"
  height="400"
  frameborder="0"
  scrolling="No"
  leftmargin="0"
  topmargin="0"
/>

::: details 代码示例

```html
<!--
 * @Description:
 * @Autor: xjh
 * @Date: 2021-09-15 16:09:45
 * @LastEditors: wenrongz 2920356983@qq.com
 * @LastEditTime: 2022-05-13 12:37:54
-->
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta charset="utf-8" />
    <meta
      name="viewport"
      content="width=device-width, user-scalable=no, minimum-scale=1.0, maximum-scale=1.0"
    />
    <meta http-equiv="X-UA-Compatible" content="ie=edge" />
    <title>环境反射- y轴向上</title>
    <style>
      * {
        margin: 0;
        padding: 0;
      }

      html,
      body {
        width: 100%;
        height: 100%;
      }

      #three-container {
        width: 100%;
        height: 100%;
        position: absolute;
        left: 0;
        top: 0;
      }
    </style>
  </head>

  <body>
    <div id="three-container"></div>

    <script src="../lib/ftthree.js"></script>
    <script src="../lib/three.js"></script>
    <script src="../lib/dat.gui.min.js"></script>
    <script>
      let container = document.getElementById('three-container');
      let viewer = new ftthree.Viewer(container, {
        center: [-432.2158948074132, -3636.962874656804],
        height: 2696.66269005516,
        up: 'y'
      });
      window.viewer = viewer;

      viewer.camera.near = 0.1;
      viewer.camera.far = 10000;

      viewer.scene.fog = new THREE.Fog(0x443333, 4000, 10000);
      viewer.scene.background = new THREE.Color(0x443333);

      viewer.ambientLight.visible = false; // 隐藏基础灯光

      // ground
      const plane = new THREE.Mesh(
        new THREE.PlaneGeometry(6000, 6000),
        new THREE.MeshPhongMaterial({
          color: 0x999999,
          specular: 0x101010
        })
      );
      plane.rotation.x = -Math.PI / 2;
      plane.position.y = -0.0001;
      viewer.scene.add(plane);

      // 场景灯光
      const hemiLight = new THREE.HemisphereLight(0x443333, 0x111122);
      viewer.scene.add(hemiLight);

      const spotLight = new THREE.SpotLight(0xffffff);
      spotLight.angle = Math.PI / 16;
      spotLight.penumbra = 0.5;
      spotLight.position.set(0, 8000, 1000);
      viewer.scene.add(spotLight);

      let geometry, material, mesh;
      let selects = [];
      const otherMeshes = [];

      // 需要反射的物体
      geometry = new THREE.BoxGeometry(500, 500, 500);
      material = new THREE.MeshStandardMaterial({
        color: 'green'
      });
      mesh = new THREE.Mesh(geometry, material);
      mesh.position.set(50, 300, 400);
      viewer.scene.add(mesh);
      otherMeshes.push(mesh);
      selects.push(mesh);

      geometry = new THREE.IcosahedronGeometry(250, 400);
      material = new THREE.MeshStandardMaterial({
        color: 'cyan'
      });
      mesh = new THREE.Mesh(geometry, material);
      mesh.position.set(-600, 400, 100);
      viewer.scene.add(mesh);
      selects.push(mesh);

      geometry = new THREE.ConeGeometry(250, 500, 640);
      material = new THREE.MeshStandardMaterial({
        color: 'yellow'
      });
      mesh = new THREE.Mesh(geometry, material);
      mesh.position.set(800, 400, 300);
      viewer.scene.add(mesh);
      selects.push(mesh);

      const reflector = new ftthree.Reflector(viewer);
      const ssrPass = reflector.initReflector(selects, 0.7, 0.5, 6000, true);
      this.viewer.composer.addPass(ssrPass);
    </script>
  </body>
</html>
```

:::
