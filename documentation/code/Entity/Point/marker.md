---
title: marker
---

# marker

<a name="Marker"></a>

## Marker

**Kind**: global class  
**Version**: 1.0.0  
<a name="new_Marker_new"></a>

### new Marker(options)

精灵图标类

**Returns**: [<code>Marker</code>](#Marker) - -返回图标对象

| Param               | Type                  | Description          |
| ------------------- | --------------------- | -------------------- |
| options             | <code>object</code>   | -参数                |
| options.name        | <code>string</code>   | 图层类               |
| options.show        | <code>boolean</code>  | 是否显示             |
| options.renderOrder | <code>number</code>   | 渲染层级             |
| options.position    | <code>Array</code>    | 图标位置坐标         |
| options.scale       | <code>Array</code>    | 图标比例             |
| options.path        | <code>string</code>   | 图标路径             |
| options.click       | <code>function</code> | 图标点击后的回调参数 |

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
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <meta http-equiv="X-UA-Compatible" content="ie=edge" />
    <title>标记</title>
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
    <script>
      let container = document.getElementById('three-container');
      let viewer = new ftthree.Viewer(container, {
        center: [0, 0],
        height: 100
      });
      window.viewer = viewer;
      const geometry = new ftthree.PlaneGeometry(50, 50);
      const material = new ftthree.MeshBasicMaterial({
        color: new ftthree.Color('#0000FF')
      });
      const mesh = new ftthree.Mesh(geometry, material);
      mesh.rotation.set(-Math.PI / 2, 0, -Math.PI / 2);
      viewer.scene.add(mesh);
      const marker = new ftthree.Marker({
        name: 'marker',
        show: true,
        renderOrder: 22,
        position: [0, 10, 0],
        scale: [10, 10, 10],
        click: entity => {
          console.log(entity);
        }
      });
      const group = new ftthree.Group();
      group.name = 'effect';
      viewer.addEntityLayer([marker], group);
    </script>
  </body>
</html>
```

:::
