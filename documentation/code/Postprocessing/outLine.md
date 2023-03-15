---
title: outLine
---

# outLine

## Functions

<dl>
<dt><a href="#outLineObject">outLineObject(viewer, object)</a></dt>
<dd><p>对指定的“子模型元素”，外轮廓高亮显示</p>
</dd>
<dt><a href="#setOutlineStyle">setOutlineStyle(composer, options)</a></dt>
<dd><p>设置外轮廓高亮的样式</p>
</dd>
</dl>

<a name="outLineObject"></a>

## outLineObject(viewer, object)

对指定的“子模型元素”，外轮廓高亮显示

**Kind**: global function

| Param  | Type                | Description                                            |
| ------ | ------------------- | ------------------------------------------------------ |
| viewer | <code>Viewer</code> | - 场景类                                               |
| object | <code>string</code> | 字符串，“子模型元素”的名称。或者为包含该字符串的数组。 |

<a name="setOutlineStyle"></a>

## setOutlineStyle(composer, options)

设置外轮廓高亮的样式

**Kind**: global function

| Param                    | Type                | Description                  |
| ------------------------ | ------------------- | ---------------------------- |
| composer                 |                     | 后处理效果类                 |
| options                  | <code>\*</code>     | 样式参数                     |
| options.edgeStrength     | <code>number</code> | 外轮廓高亮的强度             |
| options.edgeGlow         | <code>number</code> | 光晕                         |
| options.edgeThickness    | <code>number</code> | 粗细                         |
| options.pulsePeriod      | <code>number</code> | 闪烁（0 为不闪烁，一直常显） |
| options.visibleEdgeColor | <code>\*</code>     | 外轮廓颜色                   |
| options.hiddenEdgeColor- | <code>\*</code>     | 被挡住的颜色                 |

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
    <script src="../lib/dat.gui.min.js"></script>
    <script>
      let container = document.getElementById('three-container');
      let viewer = new ftthree.Viewer(container, {
        center: [-432.2158948074132, -3636.962874656804],
        height: 2696.66269005516,
        composer: {
          enabled: true, // 是否开启后处理
          outlineEnabled: true, // 是否开启外轮廓高亮
          bloomRadius: 0, // 泛光半径
          bloomStrength: 0, // 泛光强度
          dofEnabled: false, // 景深
          unrealBloomEnabled: false, // 是否开启泛光
          saoEnabled: false,
          ssaoEnabled: false, // 环境光遮蔽
          ssrDistance: 0,
          ssrThickness: 0,
          ssrEnabled: false, // 是否开启环境反射
          gammaEnabled: false,
          smaaEnabled: false
        }
      });

      viewer.camera.near = 0.1;
      viewer.camera.far = 10000;

      viewer.scene.fog = new ftthree.Fog(0x443333, 4000, 10000);
      viewer.scene.background = new ftthree.Color(0x443333);

      viewer.ambientLight.visible = false; // 隐藏基础灯光

      // 场景灯光
      const hemiLight = new ftthree.HemisphereLight(0x443333, 0x111122);
      viewer.scene.add(hemiLight);

      const spotLight = new ftthree.SpotLight(0xffffff);
      spotLight.angle = Math.PI / 16;
      spotLight.penumbra = 0.5;
      spotLight.position.set(0, 8000, 1000);
      viewer.scene.add(spotLight);

      let geometry, material;

      // 需要轮廓高亮的物体
      geometry = new ftthree.BoxGeometry(500, 500, 500);
      material = new ftthree.MeshStandardMaterial({
        color: 'green'
      });
      const mesh2 = new ftthree.Mesh(geometry, material);
      mesh2.position.set(50, 300, 400);
      mesh2.name = 'Box1';
      viewer.scene.add(mesh2);

      geometry = new ftthree.IcosahedronGeometry(250, 400);
      material = new ftthree.MeshStandardMaterial({
        color: 'cyan'
      });
      const mesh = new ftthree.Mesh(geometry, material);
      mesh.name = 'Icos1';
      mesh.position.set(-600, 400, 100);
      viewer.scene.add(mesh);
      // selects.push(mesh);

      geometry = new ftthree.ConeGeometry(250, 500, 640);
      material = new ftthree.MeshStandardMaterial({
        color: 'yellow'
      });
      const mesh1 = new ftthree.Mesh(geometry, material);
      mesh1.name = 'test1';
      mesh1.position.set(800, 400, 300);
      viewer.scene.add(mesh1);
      ftthree.setOutlineStyle(viewer.composer, {
        edgeStrength: 8, //沟边深浅
        edgeGlow: 0.5, //光晕
        edgeThickness: 1.5, //粗细
        pulsePeriod: 5, //闪烁 （1、2、3、4、5...闪烁，数字越大频率越慢）
        visibleEdgeColor: 0x0042ff, //沟边颜色
        hiddenEdgeColor: 0x000000 //被挡住的颜色
      });
      ftthree.outLineObject(viewer, ['test1', 'Icos1']);
    </script>
  </body>
</html>
```

:::
