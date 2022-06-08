## setSsaoParams(composer, root0)

设置环境光遮蔽参数

**Kind**: global function

| Param              | Type                  | Description |
| ------------------ | --------------------- | ----------- |
| composer           | <code>Composer</code> | 后处理类    |
| root0              | <code>object</code>   | 参数        |
| root0.kernelRadius | <code>number</code>   | 半径        |
| root0.maxDistance  | <code>number</code>   | 最大距离    |
| root0.minDistance  | <code>number</code>   | 最小距离    |

## **运行示例**

<iframe
  :src="$withBase('/mapExamples/ssao.html')"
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
    <title>环境光遮蔽</title>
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
        center: [579.7108959850567, 708.1672429354804],
        height: 339.7765130499533,
        composer: {
          enabled: true, // 是否开启后处理
          outlineEnabled: false, // 是否开启外轮廓高亮
          bloomRadius: 0, // 泛光半径
          bloomStrength: 5, // 泛光强度
          dofEnabled: false, // 景深
          unrealBloomEnabled: false, // 是否开启泛光
          saoEnabled: false,
          fxaaEnabled: true, // 是否开启抗锯齿
          ssaoEnabled: true, // 环境光遮蔽
          ssrDistance: 0,
          ssrThickness: 0,
          ssrEnabled: false, // 是否开启环境反射
          gammaEnabled: false
        }
      });
      window.viewer = viewer;

      viewer.camera.near = 0.1;
      viewer.camera.far = 10000;

      viewer.scene.fog = new ftthree.Fog(0x443333, 4000, 10000);
      viewer.scene.background = new ftthree.Color(0x443333);

      viewer.ambientLight.visible = false; // 隐藏基础灯光

      viewer.scene.add(new ftthree.DirectionalLight());
      viewer.scene.add(new ftthree.HemisphereLight());

      const group = new ftthree.Group();
      viewer.scene.add(group);

      const geometry = new ftthree.BoxGeometry(10, 10, 10);

      for (let i = 0; i < 100; i++) {
        const material = new ftthree.MeshLambertMaterial({
          color: Math.random() * 0xffffff
        });

        const mesh = new ftthree.Mesh(geometry, material);
        mesh.position.x = Math.random() * 400 - 200;
        mesh.position.y = Math.random() * 400 - 200;
        mesh.position.z = Math.random() * 400 - 200;
        mesh.rotation.x = Math.random();
        mesh.rotation.y = Math.random();
        mesh.rotation.z = Math.random();

        mesh.scale.setScalar(Math.random() * 10 + 2);
        group.add(mesh);
      }

      ftthree.setSsaoParams(viewer.composer, {
        kernelRadius: 12.32,
        minDistance: 0.001,
        maxDistance: 0.3
      });

      const ssaoPass = viewer.composer.ssaoPass;
      console.log(ssaoPass);
      const gui = new dat.GUI();
      gui.add(ssaoPass, 'kernelRadius').min(0).max(32);
      gui.add(ssaoPass, 'minDistance').min(0.001).max(0.02);
      gui.add(ssaoPass, 'maxDistance').min(0.01).max(0.5);
    </script>
  </body>
</html>
```

:::
