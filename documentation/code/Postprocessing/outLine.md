---
title: outLine
---

# outLine

<a name="OutLine"></a>

## OutLine

**Kind**: global class

- [OutLine](#OutLine)
  - [new OutLine(viewer)](#new_OutLine_new)
  - [.edgeStrength](#OutLine+edgeStrength) : <code>number</code>
  - [.edgeGlow](#OutLine+edgeGlow) : <code>number</code>
  - [.edgeThickness](#OutLine+edgeThickness) : <code>number</code>
  - [.pulsePeriod](#OutLine+pulsePeriod) : <code>number</code>
  - [.visibleEdgeColor](#OutLine+visibleEdgeColor) : <code>\*</code>
  - [.hiddenEdgeColor](#OutLine+hiddenEdgeColor) : <code>\*</code>

<a name="new_OutLine_new"></a>

### new OutLine(viewer)

轮廓高亮效果设置

| Param  | Type                        | Description |
| ------ | --------------------------- | ----------- |
| viewer | <code>ftthree.Viewer</code> | 场景类      |

<a name="OutLine+edgeStrength"></a>

### outLine.edgeStrength : <code>number</code>

轮廓边强度

**Kind**: instance property of [<code>OutLine</code>](#OutLine)  
<a name="OutLine+edgeGlow"></a>

### outLine.edgeGlow : <code>number</code>

光晕

**Kind**: instance property of [<code>OutLine</code>](#OutLine)  
<a name="OutLine+edgeThickness"></a>

### outLine.edgeThickness : <code>number</code>

粗细

**Kind**: instance property of [<code>OutLine</code>](#OutLine)  
<a name="OutLine+pulsePeriod"></a>

### outLine.pulsePeriod : <code>number</code>

闪烁

**Kind**: instance property of [<code>OutLine</code>](#OutLine)  
<a name="OutLine+visibleEdgeColor"></a>

### outLine.visibleEdgeColor : <code>\*</code>

轮廓颜色

**Kind**: instance property of [<code>OutLine</code>](#OutLine)  
<a name="OutLine+hiddenEdgeColor"></a>

### outLine.hiddenEdgeColor : <code>\*</code>

被挡住的颜色

**Kind**: instance property of [<code>OutLine</code>](#OutLine)

## **运行示例**

<iframe
  :src="$withBase('/mapExamples/outline.html')"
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
    <title>轮廓高亮效果设置</title>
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
        up: 'z'
      });
      window.viewer = viewer;

      viewer.camera.near = 0.1;
      viewer.camera.far = 10000;

      viewer.scene.fog = new THREE.Fog(0x443333, 4000, 10000);
      viewer.scene.background = new THREE.Color(0x443333);

      viewer.ambientLight.visible = false; // 隐藏基础灯光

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

      // 需要轮廓高亮的物体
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
      // selects.push(mesh);

      geometry = new THREE.ConeGeometry(250, 500, 640);
      material = new THREE.MeshStandardMaterial({
        color: 'yellow'
      });
      mesh = new THREE.Mesh(geometry, material);
      mesh.position.set(800, 400, 300);
      viewer.scene.add(mesh);
      selects.push(mesh);

      const outline = new ftthree.OutLine(viewer);
      this.viewer.composer.addPass(outline);
      outline.selectedObjects = selects;
    </script>
  </body>
</html>
```

:::
