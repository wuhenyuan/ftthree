---
title: 贴图飞线
---

# 贴图飞线(textureLine)

<a name="TextureLine"></a>

## TextureLine

**Kind**: global class  
<a name="new_TextureLine_new"></a>

### new TextureLine(obj)

| Param | Type                | Description |
| ----- | ------------------- | ----------- |
| obj   | <code>object</code> | 参数        |

**Example**

```js
LineText({ path, fontsize, fontcolor, fontscale, fonturl });
```

**运行示例**

<iframe
  :src="$withBase('/mapExamples/textureLine.html')"
  width="100%"
  height="400"
  frameborder="0"
  scrolling="No"
  leftmargin="0"
  topmargin="0"
/>

::: details 示例代码

```html
<html>
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <meta http-equiv="X-UA-Compatible" content="ie=edge" />
    <title>贴图飞线</title>
  </head>
  <body>
    <div id="three-container"></div>
    <script src="http://10.0.9.140:5500/build/ftthree.js"></script>
    <script src="http://10.0.9.140:5500/build/dat.gui.min.js"></script>
    <script>
      let container = document.getElementById('three-container');
      let viewer = new ftthree.Viewer(container, {
        center: [-587.5491406825575, -1063.6509724382145],
        height: 92.1739201278533,
        pitch: 0,
        bearing: 45
      });
      const coordinates = [
        [-1000.008544, 39.010647],
        [-99.865722, 39.00211]
      ];
      const path = [];
      coordinates.forEach(coor => {
        path.push(new ftthree.Vector3(coor[0], coor[1], 0));
      });
      console.log(coordinates);
      let linetext = new ftthree.TextureLine({
        path: path,
        opacity: 1,
        textureUrl: 'http://10.0.3.10/modelTest/image/line11.png',
        textureDistance: 50,
        lineWidth: 20
      });
      console.log(linetext);
      viewer.addEntity(linetext);
      //   const geometry = new THREE.PlaneGeometry(10000, 10000);
      //   const material = new THREE.MeshBasicMaterial({ color: 0xffff00, side: THREE.DoubleSide });
      //   const plane = new THREE.Mesh(geometry, material);
      //   viewer.scene.add(plane);
      setTimeout(() => {
        linetext.entities[0].position.set(0, 0, 0);
        // linetext.entities[0].scale.set(110, 110, 110);
      }, 1000);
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
