---
title: skyUtils
---

# skyUtils

<a name="SkyUtils"></a>

## SkyUtils

**Kind**: global class

- [SkyUtils](#SkyUtils)
  - [new SkyUtils()](#new_SkyUtils_new)
  - [.createSky(radius, widthSegments, heightSegments, skyCenter)](#SkyUtils.createSky) ⇒ <code>fthree.Mesh</code>
  - [.createSkyFromTextures(url)](#SkyUtils.createSkyFromTextures) ⇒ <code>THREE.Texture</code>
  - [.createSphereSkyBox(radius, map, positions)](#SkyUtils.createSphereSkyBox) ⇒ <code>THREE.Mesh</code>
  - [.updateSphereSkybox(scene, opts)](#SkyUtils.updateSphereSkybox)
  - [.createDynamicSky(opts, animationManager)](#SkyUtils.createDynamicSky)

<a name="new_SkyUtils_new"></a>

### new SkyUtils()

天空盒

<a name="SkyUtils.createSky"></a>

### SkyUtils.createSky(radius, widthSegments, heightSegments, skyCenter) ⇒ <code>fthree.Mesh</code>

创建带地平线渐变的天空

**Kind**: static method of [<code>SkyUtils</code>](#SkyUtils)  
**Returns**: <code>fthree.Mesh</code> - sky

| Param          | Type                        | Description                                    |
| -------------- | --------------------------- | ---------------------------------------------- |
| radius         | <code>number</code>         | 半径 推荐 radius 最小值为 4000，最大值为 20000 |
| widthSegments  | <code>number</code>         | - 宽度段                                       |
| heightSegments | <code>number</code>         | 高度段                                         |
| skyCenter      | <code>fthree.Vector3</code> | 天空中心                                       |

<a name="SkyUtils.createSkyFromTextures"></a>

### SkyUtils.createSkyFromTextures(url) ⇒ <code>THREE.Texture</code>

贴图天空盒

**Kind**: static method of [<code>SkyUtils</code>](#SkyUtils)  
**Returns**: <code>THREE.Texture</code> - 天空纹理

| Param | Type                | Description |
| ----- | ------------------- | ----------- |
| url   | <code>string</code> | 贴图路径    |

<a name="SkyUtils.createSphereSkyBox"></a>

### SkyUtils.createSphereSkyBox(radius, map, positions) ⇒ <code>THREE.Mesh</code>

球形贴图天空

**Kind**: static method of [<code>SkyUtils</code>](#SkyUtils)  
**Returns**: <code>THREE.Mesh</code> - sky

| Param     | Type                | Description  |
| --------- | ------------------- | ------------ |
| radius    | <code>number</code> | 半径         |
| map       | <code>string</code> | 贴图路径     |
| positions | <code>Array</code>  | 天空盒中心点 |

<a name="SkyUtils.updateSphereSkybox"></a>

### SkyUtils.updateSphereSkybox(scene, opts)

更新球形天空盒

**Kind**: static method of [<code>SkyUtils</code>](#SkyUtils)

| Param          | Type                     | Description |
| -------------- | ------------------------ | ----------- |
| scene          | <code>THREE.Scene</code> | 场景        |
| opts           | <code>object</code>      | 参数        |
| opts.radius    | <code>number</code>      | 半径        |
| opts.map       | <code>string</code>      | 纹理        |
| opts.positions | <code>Array</code>       | 数组        |

<a name="SkyUtils.createDynamicSky"></a>

### SkyUtils.createDynamicSky(opts, animationManager)

动态天空

**Kind**: static method of [<code>SkyUtils</code>](#SkyUtils)

| Param            | Type                | Description    |
| ---------------- | ------------------- | -------------- |
| opts             | <code>object</code> | 动态天空参数   |
| opts.cloudSpeed  | <code>number</code> | 云层流动速度   |
| opts.cloudScale  | <code>number</code> | 云朵大小       |
| opts.cloudInt    | <code>number</code> | 云层色彩       |
| opts.skycolor1   | <code>string</code> | 西方天空颜色   |
| opts.skycolor2   | <code>string</code> | 东方天空颜色   |
| opts.radius      | <code>number</code> | 半径           |
| opts.position    | <code>Array</code>  | 位置数组       |
| opts.rotation    | <code>Array</code>  | 旋转数组       |
| animationManager | <code>\*</code>     | 全局动画管理器 |

## **运行示例**

<iframe
  :src="$withBase('/mapExamples/skyBox.html')"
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
  <meta name="viewport" content="width=device-width, user-scalable=no, minimum-scale=1.0, maximum-scale=1.0" />
  <meta http-equiv="X-UA-Compatible" content="ie=edge" />
  <title>渐变天空</title>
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
    const SkyUtils = ftthree.SkyUtils;
    const Viewer = ftthree.Viewer;
    const GlbLayer = ftthree.GlbLayer;

    layer.load( 2, {
      shade: [ 0.7, '#ccc' ],
    } );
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

    viewer.scene.background = new ftthree.Color(0xffffff); // 场景背景

    viewer.renderer.shadowMap.enabled = true;
    viewer.renderer.shadowMap.autoUpdate = false;
    viewer.renderer.outputEncoding = 3000;
    viewer.renderer.toneMappingExposure = 1.0;

    const textureLoader = new ftthree.TextureLoader();
    const setMeshShadow = (mesh, castShadow = true, receiveShadow = true) => {
      mesh.castShadow = castShadow;
      mesh.receiveShadow = receiveShadow;
    }

    const groundMap = textureLoader.load('../assets/ground/lawn.png');
    groundMap.wrapS = groundMap.wrapT = ftthree.RepeatWrapping;
    groundMap.repeat.set(1000,1000);
    const ground = new ftthree.Mesh(new ftthree.PlaneGeometry( 10000, 10000 ), new ftthree.MeshStandardMaterial({
      color: 0x333333,
      map: groundMap,
    }));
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
      directionalLight.shadow.camera.left = - sLight;
      directionalLight.shadow.camera.right = sLight;
      directionalLight.shadow.camera.top = sLight;
      directionalLight.shadow.camera.bottom = - sLight;
      directionalLight.shadow.camera.near = 0.0;
      directionalLight.shadow.camera.far = sLight * 4;
      directionalLight.shadow.bias = -0.0005;
      
      directionalLight.shadow.mapSize.x = 2048;
      directionalLight.shadow.mapSize.y = 2048;
      viewer.scene.add( directionalLight );
    }

    viewer.ambientLight.visible = false;
    createDirectionalLight(3, [500, 3000, 5000]);
    createDirectionalLight(0.1, [-500, 3000, -2000]);


    // 加载测试模型
    const glbLayer = new GlbLayer(viewer.renderer);

    // 加载树
    glbLayer.addGltfModel('../models/shu.glb', '树', null, (model, animation) => {
      model.scale.set(10, 10, 10);
      createInstancedObject(model, 20000);

      switchSky('白天');
    });


    function createInstancedObject(model, count) {
      model.updateMatrixWorld(true);
      const meshs = [];
      model.traverse(el => {
        if (el.isMesh) {
          el.geometry.applyMatrix4(el.matrixWorld);
          const mesh = new ftthree.InstancedMesh( el.geometry, el.material, count );
          viewer.scene.add(mesh);
          setMeshShadow(mesh);
          meshs.push(mesh);
        }
      });


      const matrix = new ftthree.Matrix4();
      const position = new ftthree.Vector3();
      const quaternion = new ftthree.Quaternion();
      const scale = new ftthree.Vector3( 1, 1, 1 );
      let x, y, z, w;
      for ( let i = 0; i < count; i ++ ) {

        x = Math.random() * 2 - 1;
        y = -1;
        z = Math.random() * 2 - 1;

        const d =  (Math.random() * 1000) + 200;

        position.set( x, 0, z ).normalize();
        position.multiplyScalar( d );

        x = 0;
        y = Math.random() * (Math.PI * 2);
        z = 0;
        w = 1;

        const s = (Math.random() + 0.5) * 0.1;
        scale.set(s, s, s);

        quaternion.set( x, y, z, w ).normalize();

        matrix.compose( position, quaternion, scale );

        meshs.forEach(mesh => {
          mesh.setMatrixAt( i, matrix );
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
        viewer.renderer.shadowMap.needsUpdate = true;  // 按需更新阴影
        glbModel = model;
        glbModel.position.x = -70;
        glbModel.position.z = 70;
        viewer.scene.add(model);
        layer.closeAll();
      }
    );


    const cubeRenderTarget = new ftthree.WebGLCubeRenderTarget( 256, {
      format: ftthree.RGBAFormat
    });
    cubeRenderTarget.texture.type = ftthree.HalfFloatType;
    const cubeCamera = new ftthree.CubeCamera( 0.1, 50000, cubeRenderTarget );
    cubeCamera.position.set(50, 45, 9);

    const envMaps = new Map();

    function generateEnvironmentMap(skyKey) {
      if (envMaps.has(skyKey)) {
        return envMaps.get(skyKey);
      }
      if (glbModel) glbModel.visible = false;
      cubeCamera.update(viewer.renderer, viewer.scene);
      if (glbModel) glbModel.visible = true;
      const pmremGenerator = new ftthree.PMREMGenerator( viewer.renderer );
      const t = pmremGenerator.fromCubemap( cubeCamera.renderTarget.texture ).texture;

      pmremGenerator.dispose();
      envMaps.set(skyKey, t);
      return t;
    }

    const gui = new dat.GUI();
    const params = {
      type: '白天'
    };


    const addSkybox = url => {
      return SkyUtils.createSkyFromTextures(url).then(texture => {
        viewer.scene.background = texture;
      });
    };


    // 加载渐变天空  radius最小值为4000，最大值为20000
    const sky = SkyUtils.createSky(4000, 64, 64, new ftthree.Vector3(0, 0, 0));
    sky.name = 'skybox';
    sky.visible = false;
    viewer.scene.add(sky);

    const dynamicsky = SkyUtils.createDynamicSky({
      cloudSpeed: 0.02,
      cloudScale: 2.1,
      cloudInt: 0.5,
      skycolor1: '#336699',
      skycolor2: '#66b2ff',
      radius: 5000,
      position: [0, -100, 0],
      rotation: [0, 0, 0]
    }, viewer.animationManager);
    dynamicsky.position.y = -400;
    dynamicsky.visible = false;
    viewer.scene.add(dynamicsky);

    let skySphere;
    SkyUtils.createSphereSkyBox(
      1000,
      'http://10.0.3.10/ftthree/skybox/4.jpg',
    ).then(skySphereBox => {
      skySphereBox.name = 'skybox2';
      viewer.scene.add(skySphereBox);
      skySphere = skySphereBox;
      skySphere.visible = false;
    });


    async function switchSky(value) {
      //切换天空盒类型
      viewer.scene.background = null;
      dynamicsky.visible = false;
      sky.visible = false;
      if (skySphere) skySphere.visible = false;
      let skyCubeTexturePath = null;
      switch (value) {
        case '渐变天空':
          sky.visible = true;
          break;
        case '蓝天':
          skyCubeTexturePath = 'http://10.0.3.10/ftthree/skybox/day/';
          break;
        case '白天':
          skyCubeTexturePath = 'http://10.0.3.10/ftthree/skybox/217/';
          break;
        case '清晨':
          skyCubeTexturePath = 'http://10.0.3.10/ftthree/skybox/218/';
          break;
        case '黄昏':
          skyCubeTexturePath = 'http://10.0.3.10/ftthree/skybox/219/';
          break;
        case '阴雨':
          skyCubeTexturePath = 'http://10.0.3.10/ftthree/skybox/220/';
          break;
        case '球形天空':
          skySphere.visible = true;
          break;
        case '黄昏2':
          skyCubeTexturePath = 'http://10.0.3.10/ftthree/skybox/afternoon/';
          break;
        case '动态天空':
          dynamicsky.visible = true;
          break;
        default:
          break;
      }

      if ( skyCubeTexturePath ) {
        await addSkybox(skyCubeTexturePath);
      } 
      const envMap = generateEnvironmentMap(value);
      viewer.renderer.render(viewer.scene, viewer.camera);
      viewer.scene.environment = envMap;
    
    }

    gui.add(params, 'type', [
        '渐变天空',
        '蓝天',
        '白天',
        '黄昏',
        '阴雨',
        '清晨',
        '黄昏2',
        '球形天空',
        '动态天空'
      ])
      .onChange(switchSky); 

  </script>
</body>

</html>

```

:::
