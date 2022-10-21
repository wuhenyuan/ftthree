<!--
 * @Author: wenrongz 2920356983@qq.com
 * @Date: 2022-06-07 15:18:45
 * @LastEditors: wenrongz 2920356983@qq.com
 * @LastEditTime: 2022-10-19 11:44:05
 * @FilePath: \ftthree\documentation\code\Postprocessing\bloom.md
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
-->

---

## title: bloom

# bloom

<a name="bloom"></a>

## bloom(scene, name)

对指定的图标或者子模型元素发辉光显示

**Kind**: global function

| Param | Type                     | Description                              |
| ----- | ------------------------ | ---------------------------------------- |
| scene | <code>THREE.Scene</code> | 场景                                     |
| name  | <code>string</code>      | 字符串，图标的 id 号或者子模型元素的名称 |

## **运行示例**

<iframe
  :src="$withBase('/mapExamples/bloom.html')"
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
 * @Author: wenrongz 2920356983@qq.com
 * @Date: 2022-06-07 21:11:16
 * @LastEditors: wenrongz 2920356983@qq.com
 * @LastEditTime: 2022-10-19 11:43:43
 * @FilePath: \ftthree\documentation\.vuepress\public\mapExamples\bloom.html
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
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
    <title>泛光</title>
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
        center: [663.6422548413522, -57.93389600209175],
        height: 7893.160693794147,
        composer: {
          enabled: true, // 是否开启后处理
          outlineEnabled: false, // 是否开启外轮廓高亮
          bloomRadius: 0, // 泛光半径
          bloomStrength: 5, // 泛光强度
          dofEnabled: false, // 景深
          unrealBloomEnabled: true, // 是否开启泛光
          saoEnabled: false,
          ssaoEnabled: false, // 环境光遮蔽
          ssrDistance: 0,
          ssrThickness: 0,
          ssrEnabled: false, // 是否开启环境反射
          gammaEnabled: false,
          smaaEnabled: true
        }
      });
      window.viewer = viewer;

      viewer.camera.near = 0.1;
      viewer.camera.far = 10000;
      viewer.scene.fog = new ftthree.Fog(0xc1dbfe, 5000, 10000);
      viewer.fogExp.isOpen = true;
      viewer.ambientLight.visible = false; // 隐藏基础灯光

      // // 场景灯光
      const hemiLight = new ftthree.HemisphereLight(0x443333, 0x111122);
      viewer.scene.add(hemiLight);
      let geometry, material, mesh;
      let selects = [];

      geometry = new ftthree.BoxGeometry(500, 500, 500);
      material = new ftthree.MeshStandardMaterial({
        color: 'green',
        transparent: true,
        opacity: 0.9
      });
      mesh = new ftthree.Mesh(geometry, material);
      mesh.position.set(50, 280, 400);
      viewer.scene.add(mesh);

      geometry = new ftthree.IcosahedronGeometry(250, 400);
      material = new ftthree.MeshStandardMaterial({
        color: 'cyan'
      });
      mesh = new ftthree.Mesh(geometry, material);
      mesh.position.set(-600, 300, 100);
      viewer.scene.add(mesh);

      geometry = new ftthree.ConeGeometry(250, 500, 640);
      material = new ftthree.MeshStandardMaterial({
        color: 'yellow'
      });
      mesh = new ftthree.Mesh(geometry, material);
      mesh.name = 'bloom';
      mesh.position.set(800, 280, 300);
      viewer.scene.add(mesh);

      ftthree.bloom(viewer.scene, 'bloom');
    </script>
  </body>
</html>
```

:::
