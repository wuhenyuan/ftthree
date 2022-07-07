---
title: groundMirror
---

# groundMirror

## Functions

<dl>
<dt><a href="#GroundMirror">GroundMirror(name, position, boundary)</a></dt>
<dd><p>光滑地面，例如地砖的镜面反射</p>
</dd>
</dl>

<a name="GroundMirror"></a>

## GroundMirror(name, boundary, position)

光滑地面，例如地砖的镜面反射

**Kind**: global function

| Param    | Type                | Description |
| -------- | ------------------- | ----------- |
| name     | <code>string</code> | 名称        |
| boundary | <code>Array</code>  | 长宽        |
| position | <code>Array</code>  | 位置        |

## **运行示例**

<iframe
  :src="$withBase('/mapExamples/GroundMirror.html')"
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
 * @Autor: zwr
 * @Date: 2021-09-15 16:09:45
 * @LastEditors: wenrongz 2920356983@qq.com
 * @LastEditTime: 2022-07-06 16:55:46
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
    <title>镜面反射</title>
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
          enabled: false, // 是否开启后处理
          outlineEnabled: false, // 是否开启外轮廓高亮
          bloomRadius: 0, // 泛光半径
          bloomStrength: 0, // 泛光强度
          dofEnabled: false, // 景深
          unrealBloomEnabled: false, // 是否开启泛光
          saoEnabled: false,
          fxaaEnabled: false, // 是否开启抗锯齿
          ssaoEnabled: false, // 环境光遮蔽
          ssrDistance: 0.1,
          ssrThickness: 0.018,
          ssrEnabled: false, // 是否开启环境反射
          gammaEnabled: false
        }
      });
      window.viewer = viewer;

      viewer.camera.near = 0.01;
      viewer.camera.far = 50000;

      viewer.scene.background = new ftthree.Color(0x443333);

      viewer.ambientLight.visible = false; // 隐藏基础灯光
      // viewer.scene.fog = new ftthree.Fog(0x443333, 300, 10000);

      // ground
      const plane = new ftthree.Mesh(
        new ftthree.PlaneGeometry(6000, 6000),
        new ftthree.MeshPhongMaterial({
          color: 0x999999,
          specular: 0x101010
        })
      );
      window.plane = plane;
      plane.rotation.x = -Math.PI / 2;
      plane.position.y = -1;
      // viewer.scene.add(plane);

      // 场景灯光
      const hemiLight = new ftthree.HemisphereLight(0xffffff, 0xffffff);
      viewer.scene.add(hemiLight);

      const spotLight = new ftthree.SpotLight(0xffffff);
      spotLight.angle = Math.PI;
      spotLight.penumbra = 0.5;
      spotLight.position.set(0, 9000, 1000);
      viewer.scene.add(spotLight);

      let geometry, material, mesh;
      let selects = [];

      // 需要反射的物体
      geometry = new ftthree.BoxGeometry(500, 500, 500);
      material = new ftthree.MeshStandardMaterial({
        color: 'green'
      });
      mesh = new ftthree.Mesh(geometry, material);
      mesh.position.set(50, 280, 400);
      viewer.scene.add(mesh);
      // selects.push(mesh);

      geometry = new ftthree.IcosahedronGeometry(250, 400);
      material = new ftthree.MeshStandardMaterial({
        color: 'cyan'
      });
      mesh = new ftthree.Mesh(geometry, material);
      mesh.position.set(-600, 300, 100);
      viewer.scene.add(mesh);
      // selects.push(mesh);

      geometry = new ftthree.ConeGeometry(250, 500, 640);
      material = new ftthree.MeshStandardMaterial({
        color: 'yellow'
      });
      mesh = new ftthree.Mesh(geometry, material);
      mesh.position.set(800, 280, 300);
      viewer.scene.add(mesh);
      selects.push(mesh);

      const mirror = ftthree.GroundMirror('mirror', [20000, 20000], [0, 0, 0]);
      viewer.scene.add(mirror);
    </script>
  </body>
</html>
```

:::
