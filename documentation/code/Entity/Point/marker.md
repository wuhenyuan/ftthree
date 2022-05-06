---
title: 图标类
---

# 图标类

<a name="Marker"></a>

## 图标类(Marker)

**Kind**: global class  
**Version**: 1.0.0  
<a name="new_Marker_new"></a>

### new Marker()

图标类

**Returns**: [<code>Marker</code>](#Marker) - -返回图标对象

## **运行示例**

<iframe
  :src="$withBase('/mapExamples/marker.html')"
  width="100%"
  height="400"
  frameborder="0"
  scrolling="No"
  leftmargin="0"
  topmargin="0"
/>

::: details 代码示例

```html
<html>
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <meta http-equiv="X-UA-Compatible" content="ie=edge" />
    <title>点标记</title>
  </head>
  <body>
    <div id="three-container"></div>
    <script src="http://10.0.9.140:5500/build/ftthree.js"></script>
    <script>
      let container = document.getElementById('three-container');
      let viewer = new ftthree.Viewer(container, {
        center: [0, 0],
        height: 100,
        pitch: 0,
        bearing: 45
      });
      const geometry = new THREE.PlaneGeometry(50, 50);
      const material = new THREE.MeshBasicMaterial({
        color: new THREE.Color('#0000FF')
      });
      const mesh = new THREE.Mesh(geometry, material);
      viewer.scene.add(mesh);
      const marker = new ftthree.Marker({
        name: 'marker',
        show: true,
        renderOrder: 22,
        position: new THREE.Vector3(0, 0, 10),
        scale: new THREE.Vector3(1, 1, 1),
        click: entity => {
          console.log(entity);
        }
      });
      viewer.addEntity(marker);
    </script>
    <style>
      #three-container {
        width: 100%;
        height: 400px;
      }
    </style>
  </body>
</html>
```

:::
