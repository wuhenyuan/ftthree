---
title: ftCameraControls
---

# ftCameraControls

<a name="FTCameraControls"></a>

## FTCameraControls

**Kind**: global class

- [FTCameraControls](#FTCameraControls)
  - [new FTCameraControls(camera, canvas)](#new_FTCameraControls_new)
  - [.controls](#FTCameraControls+controls) : <code>OrbitControls</code>
  - [.camera](#FTCameraControls+camera) : <code>THREE.Camera</code>
  - [.setLookAt(px, py, pz, tx, ty, yz, flytime, callback)](#FTCameraControls+setLookAt)
  - [.getCameraState()](#FTCameraControls+getCameraState) ⇒ <code>Array</code>
  - [.update()](#FTCameraControls+update)

<a name="new_FTCameraControls_new"></a>

### new FTCameraControls(camera, canvas)

相机控制器

| Param  | Type                      | Description          |
| ------ | ------------------------- | -------------------- |
| camera | <code>THREE.Camera</code> | 三维场景摄像机对象   |
| canvas | <code>canvas</code>       | 三维场景 Canvas 对象 |

<a name="FTCameraControls+controls"></a>

### ftCameraControls.controls : <code>OrbitControls</code>

three.js 原生相机控制 此控制器任何原生属性 都可由 FTCameraControl 修改

**Kind**: instance property of [<code>FTCameraControls</code>](#FTCameraControls)  
<a name="FTCameraControls+camera"></a>

### ftCameraControls.camera : <code>THREE.Camera</code>

传入的 Camera 对象

**Kind**: instance property of [<code>FTCameraControls</code>](#FTCameraControls)  
<a name="FTCameraControls+setLookAt"></a>

### ftCameraControls.setLookAt(px, py, pz, tx, ty, yz, flytime, callback)

相机定位,参数可通过 getCameraState 获取

**Kind**: instance method of [<code>FTCameraControls</code>](#FTCameraControls)

| Param    | Type                  | Description                  |
| -------- | --------------------- | ---------------------------- |
| px       | <code>Number</code>   | 相机位置点 X                 |
| py       | <code>Number</code>   | 相机位置点 Y                 |
| pz       | <code>Number</code>   | 相机位置点 Z                 |
| tx       | <code>Number</code>   | 相机目标点 X                 |
| ty       | <code>Number</code>   | 相机目标点 Y                 |
| yz       | <code>Number</code>   | 相机目标点 Z                 |
| flytime  | <code>Number</code>   | 飞行时间，单位（秒)          |
| callback | <code>function</code> | 回调函数，视角切换完成后执行 |

<a name="FTCameraControls+getCameraState"></a>

### ftCameraControls.getCameraState() ⇒ <code>Array</code>

相机刷新，应在 render 函数中调用

**Kind**: instance method of [<code>FTCameraControls</code>](#FTCameraControls)  
**Returns**: <code>Array</code> - 返回摄像机位置点和目标点  
<a name="FTCameraControls+update"></a>

### ftCameraControls.update()

相机刷新，应在 render 函数中调用

**Kind**: instance method of [<code>FTCameraControls</code>](#FTCameraControls)

## **运行示例**

<iframe
  :src="$withBase('/mapExamples/cameraControls.html')"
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
 * @Autor: cy
 * @Date: 2021-09-13 16:49:43
 * @LastEditors: cy
 * @LastEditTime: 2022-05-30 16:46:28
-->
<html lang="en">

<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <meta http-equiv="X-UA-Compatible" content="ie=edge" />
  <title>相机控制器</title>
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

    .btns {
        display: -webkit-box;
        display: flex;
        height: auto;
        width: auto;
        -webkit-box-align: center;
        align-items: center;
        -webkit-box-pack: center;
        justify-content: center;
        -webkit-box-orient: vertical;
        -webkit-box-direction: normal;
        flex-flow: column;
        position: fixed;
        top: 50%;
        margin-top: -50px;
        left: 20px;
    }

    .btns a {
        width: 80px;
        height: 20px;
        padding: 6px;
        font-size: 0.5rem;
        color: #fff;
        text-align: center;
        text-transform: uppercase;
        text-decoration: none;
        box-shadow: 0 0 0 1px inset rgba(158, 158, 158, 0.8);
        position: relative;
        margin: 10px 0;
    }

    .btns a:after,
    .btns a:before {
        content: "";
        width: 1px;
        position: absolute;
        height: 4px;
        background: #0f1923;
        left: 0;
        top: 50%;
        -webkit-transform: translateY(-50%);
        transform: translateY(-50%);
    }

    .btns a:before {
        right: 0;
        left: initial;
    }

    .btns a p {
        margin: 0;
        height: 20px;
        line-height: 20px;
        box-sizing: border-box;
        z-index: 1;
        left: 0;
        width: 100%;
        position: relative;
        overflow: hidden;
    }

    .btns a p span.base {
        box-sizing: border-box;
        position: absolute;
        z-index: 2;
        width: 100%;
        height: 100%;
        left: 0;
        border: 1px solid #43f2f8;
    }

    .btns a p span.base:before {
        content: "";
        width: 2px;
        height: 2px;
        left: -1px;
        top: -1px;
        background: #0f1923;
        position: absolute;
        -webkit-transition: 0.3s ease-out all;
        transition: 0.3s ease-out all;
    }

    .btns a p span.bg {
        left: -5%;
        position: absolute;
        background: #43f2f8;
        width: 0;
        height: 100%;
        z-index: 3;
        -webkit-transition: 0.3s ease-out all;
        transition: 0.3s ease-out all;
        -webkit-transform: skewX(-10deg);
        transform: skewX(-10deg);
    }

    .btns a p span.text {
        z-index: 4;
        width: 100%;
        height: 100%;
        position: absolute;
        left: 0;
        top: 0;
    }

    .btns a p span.text:after {
        content: "";
        width: 4px;
        height: 4px;
        right: 0;
        bottom: 0;
        background: #0f1923;
        position: absolute;
        -webkit-transition: 0.3s ease-out all;
        transition: 0.3s ease-out all;
        z-index: 5;
    }

    .btns .selected-a {
        color: #363605;
    }

    .btns a span.bg2 {
        width: 110% !important;
    }

    .btns a span.text2:after {
        background: #ffffff !important;
    }

  </style>
</head>

<body>
  <div id="three-container"></div>
  <div class="btns">
    <a class="btns-a selected-a" href="#">
      <p class="btn"><span class="bg bg2"></span><span class="base"></span><span class="text text2">开关相机聚焦</span></p>
    </a>
  </div>
  <script src="../lib/ftthree.js"></script>
  <script>
   
    const Viewer = ftthree.Viewer, GlbLayer = ftthree.GlbLayer, SkyUtils = ftthree.SkyUtils;
    let container = document.getElementById('three-container');
    let viewer = new Viewer(container, {
      center: [-376.0790, 133.4514],
      height: 27.48267
    });

    // 加载天空盒子
    const skySphereBox = SkyUtils.createSphereSkyBox(
      10000,
      'http://10.0.3.10/ftthree//skybox/night.jpg'
    ).then(skySphereBox => {
      skySphereBox.name = 'skybox';
      viewer.scene.add(skySphereBox);
    });

    // 加载模型图层
    const glbLayer = new GlbLayer( viewer.renderer);

    let anchor;
    const params = {
      ftCameraControlsEnable: true,
    };

    const creatAnchor = () => {
      const group = new ftthree.Group();
      const textureLoader = new ftthree.TextureLoader();
      const t = textureLoader.load('../assets/images/light.png');
      const planeGeometry = new ftthree.PlaneBufferGeometry(4, 20);
      planeGeometry.translate(0,10,0);
      const planeMaterial = new ftthree.MeshBasicMaterial({
        map: t,
        transparent: true,
        blending: ftthree.AdditiveBlending,
        depthWrite: false,
        depthTest: false,
        side: ftthree.DoubleSide,
        color: '#DF78FF'
      });
      const plane = new ftthree.Mesh(planeGeometry, planeMaterial);
      const radius = ftthree.MathUtils.degToRad(45);
      for (let i = radius; i < Math.PI; i += radius) {
        plane.add(plane.clone().rotateY(i));
      }
      
      const planeGeometry2 = new ftthree.PlaneBufferGeometry(30, 30);
      planeGeometry2.rotateX(Math.PI / 2);
      const plane2 = new ftthree.Mesh(planeGeometry2, new ftthree.MeshBasicMaterial({
        map: textureLoader.load('../assets/images/light-chassis.png'),
        transparent: true,
        blending: ftthree.AdditiveBlending,
        depthWrite: false,
        depthTest: false,
        side: ftthree.DoubleSide,
        color: '#DF78FF'
      }));

      let delta = 0.0;
      let speed = 0.025;
      plane2.onBeforeRender = function() {
        delta += speed;
        this.scale.set(delta%1, delta%1, delta%1);
      }

      group.add(plane);
      group.add(plane2);
      group.position.y = 7;
      viewer.scene.add(group);
      anchor = group;
    }



    const meshClickEvent = (mesh, intersects) => {
      if (!params.ftCameraControlsEnable) {
        return;
      }
      anchor.visible = true;
      const state = viewer.cameraControl.getCameraState();
      const target = intersects[0].point;
      const offset = target.clone().sub(state[1]);
      const distance = offset.length()
      const time = distance / 250;
      const pos = state[0].clone().add(offset);
      const normal = intersects[0].face.normal;
      mesh.localToWorld(normal);
      viewer.cameraControl.setLookAt(pos.x, pos.y, pos.z, target.x, target.y, target.z, time, function() {
        if (anchor) {
          normal.normalize();
          anchor.position.copy(target);
          anchor.position.add(normal.clone().multiplyScalar(0.15));
          anchor.quaternion.setFromUnitVectors(
            new ftthree.Vector3(0, 1, 0),
            normal
          );
        }
      });

    }

    const btnDom = document.getElementsByClassName('btn')[0];
    btnDom.onclick = function(e) {
      params.ftCameraControlsEnable = !params.ftCameraControlsEnable;
      const aDom = document.getElementsByClassName('btns-a')[0];
      const bgDom = document.getElementsByClassName('bg')[0];
      const textDom = document.getElementsByClassName('text')[0];
      if (params.ftCameraControlsEnable) {
        aDom.classList.add('selected-a'); 
        bgDom.classList.add('bg2'); 
        textDom.classList.add('text2'); 
      } else {
        aDom.classList.remove('selected-a'); 
        bgDom.classList.remove('bg2'); 
        textDom.classList.remove('text2'); 
      }
      anchor.visible = params.ftCameraControlsEnable;
    }


    glbLayer.addGltfModel(
      'http://10.0.3.10/ftthree/jingzhou/jz.glb',
      'zhongzhuanzhan',
      null,
      (model) => {
        console.log(1233);
        viewer.scene.add(model);
        const anchor = creatAnchor();
        model.traverse(el => {
          if (el.isMesh) {
            el.click = meshClickEvent;
          }
        });
      }
    );

  </script>
</body>

</html>

```

:::
