---
title: backGround
---

# backGround

<a name="BackGround"></a>

## BackGround

**Kind**: global class  
<a name="new_BackGround_new"></a>

### new BackGround(viewer, opts)

场景背景业务类

| Param         | Type                | Description                                  |
| ------------- | ------------------- | -------------------------------------------- |
| viewer        | <code>Viewer</code> | 场景类                                       |
| opts          | <code>object</code> | 参数                                         |
| opts.type     | <code>string</code> | 场景背景类型 skybox,image,color,noBackground |
| opts.skyType  | <code>string</code> | 天空盒类型 sphere,dynamic,cube               |
| opts.texture  | <code>string</code> | 图片路径                                     |
| opts.color    | <code>string</code> | 背景颜色                                     |
| opts.position | <code>Array</code>  | 天空坐标数组                                 |
| opts.rotation | <code>Array</code>  | 天空旋转坐标数组                             |
| opts.radius   | <code>number</code> | 天空盒半径                                   |

## **运行示例**

<iframe
  :src="$withBase('/mapExamples/backGround.html')"
  width="100%"
  height="400"
  frameborder="0"
  scrolling="No"
  leftmargin="0"
  topmargin="0"
/>

::: details 代码示例

```html
dai
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta charset="utf-8" />
    <meta
      name="viewport"
      content="width=device-width, user-scalable=no, minimum-scale=1.0, maximum-scale=1.0"
    />
    <meta http-equiv="X-UA-Compatible" content="ie=edge" />
    <title>背景类</title>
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
    <script src="../lib/jquery-1.12.3.js"></script>
    <script src="../lib/layer.js"></script>
    <script>
      let container = document.getElementById('three-container');
      const Viewer = ftthree.Viewer;
      const GlbLayer = ftthree.GlbLayer;

      layer.load(2, {
        shade: [0.7, '#ccc']
      });
      let viewer = new Viewer(container, {
        center: [-726.1878317097083, -149.3581844695271],
        height: 236.304426254634
      });
      viewer.camera.near = 1;
      viewer.camera.far = 20000;

      viewer.cameraControl.maxDistance = 1000;
      viewer.cameraControl.screenSpacePanning = false;
      viewer.camera.position.set(126.68962, 62.69568, 465.52391);
      viewer.cameraControl.controls.target.set(-32.47254, 0, 208.09159);

      viewer.renderer.shadowMap.enabled = true;
      viewer.renderer.shadowMap.autoUpdate = false;
      viewer.renderer.outputEncoding = 3000;
      viewer.renderer.toneMappingExposure = 1.0;

      const textureLoader = new ftthree.TextureLoader();
      const setMeshShadow = (mesh, castShadow = true, receiveShadow = true) => {
        mesh.castShadow = castShadow;
        mesh.receiveShadow = receiveShadow;
      };

      const groundMap = textureLoader.load('../assets/ground/lawn.png');
      groundMap.wrapS = groundMap.wrapT = ftthree.RepeatWrapping;
      groundMap.repeat.set(1000, 1000);
      const ground = new ftthree.Mesh(
        new ftthree.PlaneGeometry(10000, 10000),
        new ftthree.MeshStandardMaterial({
          color: 0x333333,
          map: groundMap
        })
      );
      ground.rotateX(-Math.PI / 2);
      ground.position.y = -1;
      viewer.scene.add(ground);
      setMeshShadow(ground, false, true);

      // 场景灯光
      const createDirectionalLight = (intensity, position) => {
        const directionalLight = new ftthree.DirectionalLight(0xffffff, intensity);
        directionalLight.castShadow = true;
        directionalLight.position.set(...position);
        const sLight = 2048;
        directionalLight.shadow.camera.left = -sLight;
        directionalLight.shadow.camera.right = sLight;
        directionalLight.shadow.camera.top = sLight;
        directionalLight.shadow.camera.bottom = -sLight;
        directionalLight.shadow.camera.near = 0.0;
        directionalLight.shadow.camera.far = sLight * 4;
        directionalLight.shadow.bias = -0.0005;

        directionalLight.shadow.mapSize.x = 2048;
        directionalLight.shadow.mapSize.y = 2048;
        viewer.scene.add(directionalLight);
      };

      viewer.ambientLight.visible = false;
      createDirectionalLight(3, [500, 3000, 5000]);
      createDirectionalLight(0.1, [-500, 3000, -2000]);

      // 加载测试模型
      const glbLayer = new GlbLayer(viewer.renderer);

      // 加载树
      glbLayer.addGltfModel('../models/shu.glb', '树', null, (model, animation) => {
        model.scale.set(10, 10, 10);
        createInstancedObject(model, 20000);
      });

      function createInstancedObject(model, count) {
        model.updateMatrixWorld(true);
        const meshs = [];
        model.traverse(el => {
          if (el.isMesh) {
            el.geometry.applyMatrix4(el.matrixWorld);
            const mesh = new ftthree.InstancedMesh(el.geometry, el.material, count);
            viewer.scene.add(mesh);
            setMeshShadow(mesh);
            meshs.push(mesh);
          }
        });

        const matrix = new ftthree.Matrix4();
        const position = new ftthree.Vector3();
        const quaternion = new ftthree.Quaternion();
        const scale = new ftthree.Vector3(1, 1, 1);
        let x, y, z, w;
        for (let i = 0; i < count; i++) {
          x = Math.random() * 2 - 1;
          y = -1;
          z = Math.random() * 2 - 1;

          const d = Math.random() * 1000 + 200;

          position.set(x, 0, z).normalize();
          position.multiplyScalar(d);

          x = 0;
          y = Math.random() * (Math.PI * 2);
          z = 0;
          w = 1;

          const s = (Math.random() + 0.5) * 0.1;
          scale.set(s, s, s);

          quaternion.set(x, y, z, w).normalize();

          matrix.compose(position, quaternion, scale);

          meshs.forEach(mesh => {
            mesh.setMatrixAt(i, matrix);
          });
        }
      }

      let glbModel;
      glbLayer.addGltfModel(
        'http://10.0.3.10/ftthree/model/SM_jianzhu.glb',
        'model',
        null,
        (model, animation) => {
          model.scale.set(0.01, 0.01, 0.01);
          model.traverse(el => {
            if (el.isMesh) {
              setMeshShadow(el);
              if (el.name.startsWith('boli')) {
                el.material.envMapIntensity = 1.5;
              }
            }
          });
          viewer.renderer.shadowMap.needsUpdate = true; // 按需更新阴影
          glbModel = model;
          glbModel.position.x = -70;
          glbModel.position.z = 70;
          viewer.scene.add(model);
          layer.closeAll();
        }
      );

      const cubeRenderTarget = new ftthree.WebGLCubeRenderTarget(256, {
        format: ftthree.RGBAFormat
      });
      cubeRenderTarget.texture.type = ftthree.HalfFloatType;
      const cubeCamera = new ftthree.CubeCamera(0.1, 50000, cubeRenderTarget);
      cubeCamera.position.set(50, 45, 9);

      const envMaps = new Map();

      function generateEnvironmentMap(skyKey) {
        if (envMaps.has(skyKey)) {
          return envMaps.get(skyKey);
        }
        if (glbModel) glbModel.visible = false;
        cubeCamera.update(viewer.renderer, viewer.scene);
        if (glbModel) glbModel.visible = true;
        const pmremGenerator = new ftthree.PMREMGenerator(viewer.renderer);
        const t = pmremGenerator.fromCubemap(cubeCamera.renderTarget.texture).texture;

        pmremGenerator.dispose();
        envMaps.set(skyKey, t);
        return t;
      }

      const backGround = new ftthree.BackGround(viewer);
      backGround.addBackGround({
        type: 'skybox',
        skyType: 'sphere',
        texture: 'http://10.0.3.10/ftthree/skybox/4.jpg',
        color: '',
        position: [0, 0, 0],
        rotation: [0, 0, 0],
        radius: 1000
      });

      const switchBackGround = key => {
        switch (key) {
          case '环境光照贴图':
            backGround.addBackGround({
              type: 'skybox',
              skyType: 'sphere',
              texture: 'http://10.0.3.10/ftthree/skybox/4.jpg',
              color: '',
              position: [0, 0, 0],
              rotation: [0, 0, 0],
              radius: 1000
            });
            break;
          case '图片':
            backGround.addBackGround({
              type: 'image',
              skyType: '',
              texture: 'http://10.0.3.10/ftthree/skybox/test.jpg',
              color: '',
              position: [0, 0, 0],
              rotation: [0, 0, 0],
              radius: 0
            });
            break;

          case '颜色':
            backGround.addBackGround({
              type: 'color',
              skyType: '',
              texture: '',
              color: '#3070A0',
              position: [0, 0, 0],
              rotation: [0, 0, 0],
              radius: 0
            });
            break;
          case '无背景':
            backGround.addBackGround({
              type: 'noBackGround',
              skyType: '',
              texture: '',
              color: '',
              position: [0, 0, 0],
              rotation: [0, 0, 0],
              radius: 0
            });
            break;
          default:
            break;
        }
      };

      const params = {
        type: '环境光照贴图'
      };
      const gui = new dat.GUI();
      gui
        .add(params, 'type', ['环境光照贴图', '图片', '颜色', '无背景'])
        .onChange(switchBackGround);
    </script>
  </body>
</html>
```

:::
