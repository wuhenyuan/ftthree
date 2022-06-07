---
title: reflector
---

# reflector

## Functions

<dl>
<dt><a href="#addReflectorObject">addReflectorObject(composer, selects)</a></dt>
<dd><p>加入场景反射对象</p>
</dd>
<dt><a href="#setSsrDistance">setSsrDistance(composer, distance)</a></dt>
<dd><p>环境反射距离</p>
</dd>
<dt><a href="#setSsrThickness">setSsrThickness(composer, ssrThickness)</a></dt>
<dd><p>环境反射强度</p>
</dd>
</dl>

<a name="addReflectorObject"></a>

## addReflectorObject(composer, selects)

加入场景反射对象

**Kind**: global function

| Param    | Type                  | Description              |
| -------- | --------------------- | ------------------------ |
| composer | <code>Composer</code> | 后处理效果类             |
| selects  | <code>Array</code>    | 网格数组，指定反射的网格 |

<a name="setSsrDistance"></a>

## setSsrDistance(composer, distance)

环境反射距离

**Kind**: global function

| Param    | Type                  | Description  |
| -------- | --------------------- | ------------ |
| composer | <code>Composer</code> | 后处理效果类 |
| distance | <code>Float</code>    | 环境反射距离 |

<a name="setSsrThickness"></a>

## setSsrThickness(composer, ssrThickness)

环境反射强度

**Kind**: global function

| Param        | Type                  | Description  |
| ------------ | --------------------- | ------------ |
| composer     | <code>Composer</code> | 后处理效果类 |
| ssrThickness | <code>Float</code>    | 环境反射强度 |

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
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta charset="utf-8" />
    <meta
      name="viewport"
      content="width=device-width, user-scalable=no, minimum-scale=1.0, maximum-scale=1.0"
    />
    <meta http-equiv="X-UA-Compatible" content="ie=edge" />
    <title>环境反射</title>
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
    <script src="../lib/dat.gui.min.js"></script>
    <script>
      let container = document.getElementById('three-container');
      let viewer = new ftthree.Viewer(container, {
        center: [-432.2158948074132, -3636.962874656804],
        height: 2696.66269005516,
        composer: {
          enabled: true, // 是否开启后处理
          outlineEnabled: false, // 是否开启外轮廓高亮
          bloomRadius: 0, // 泛光半径
          bloomStrength: 0, // 泛光强度
          dofEnabled: false, // 景深
          unrealBloomEnabled: false, // 是否开启泛光
          saoEnabled: false,
          smaaEnabled: true, // 是否开启抗锯齿
          ssaoEnabled: false, // 环境光遮蔽
          ssrDistance: 0.5,
          ssrThickness: 0.018,
          ssrEnabled: true, // 是否开启环境反射
          gammaEnabled: false
        }
      });
      window.viewer = viewer;

      viewer.camera.near = 0.01;
      viewer.camera.far = 10000;

      viewer.scene.background = new ftthree.Color(0x443333);

      viewer.ambientLight.visible = false; // 隐藏基础灯光

      // ground
      const plane = new ftthree.Mesh(
        new ftthree.PlaneGeometry(6000, 6000),
        new ftthree.MeshPhongMaterial({
          color: 0x999999,
          specular: 0x101010
        })
      );
      plane.rotation.x = -Math.PI / 2;
      plane.position.y = -0.0001;
      viewer.scene.add(plane);

      // 场景灯光
      const hemiLight = new ftthree.HemisphereLight(0x443333, 0x111122);
      viewer.scene.add(hemiLight);

      const spotLight = new ftthree.SpotLight(0xffffff);
      spotLight.angle = Math.PI / 16;
      spotLight.penumbra = 0.5;
      spotLight.position.set(0, 8000, 1000);
      viewer.scene.add(spotLight);

      let geometry, material, mesh;
      let selects = [];

      // 需要反射的物体
      geometry = new ftthree.BoxGeometry(500, 500, 500);
      material = new ftthree.MeshStandardMaterial({
        color: 'green'
      });
      mesh = new ftthree.Mesh(geometry, material);
      mesh.position.set(50, 300, 400);
      viewer.scene.add(mesh);
      selects.push(mesh);

      geometry = new ftthree.IcosahedronGeometry(250, 400);
      material = new ftthree.MeshStandardMaterial({
        color: 'cyan'
      });
      mesh = new ftthree.Mesh(geometry, material);
      mesh.position.set(-600, 400, 100);
      viewer.scene.add(mesh);
      // selects.push(mesh);

      geometry = new ftthree.ConeGeometry(250, 500, 640);
      material = new ftthree.MeshStandardMaterial({
        color: 'yellow'
      });
      mesh = new ftthree.Mesh(geometry, material);
      mesh.position.set(800, 400, 300);
      viewer.scene.add(mesh);
      selects.push(mesh);

      // const reflector = new ftthree.Reflector(viewer);
      // const reflectorPass = reflector.initReflector(selects, 0.7, 0.5, 6000, true);
      // this.viewer.composer.addPass(reflectorPass);
      ftthree.addReflectorObject(viewer.composer, [selects]);
    </script>
  </body>
</html>
```

:::
