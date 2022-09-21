---
title: walkman
---

# walkman

<a name="WalkMan"></a>

## WalkMan

**Kind**: global class  
**Descriptopm**: 行走模式

- [WalkMan](#WalkMan)
  - [new WalkMan(opts)](#new_WalkMan_new)
  - _instance_
    - [.addWalkMan(opts)](#WalkMan+addWalkMan)
    - [.removeWalkMan()](#WalkMan+removeWalkMan)
  - _static_
    - [.manOnRender(mixerList)](#WalkMan.manOnRender)

<a name="new_WalkMan_new"></a>

### new WalkMan(opts)

| Param            | Type                | Description  |
| ---------------- | ------------------- | ------------ |
| opts             | <code>object</code> | 参数         |
| opts.viewer      | <code>viewer</code> | 场景类       |
| opts.updateValue | <code>number</code> | 更新值       |
| opts.turnTime    | <code>number</code> | 转弯时间     |
| opts.interval    | <code>number</code> | 路径总体耗时 |

<a name="WalkMan+addWalkMan"></a>

### walkMan.addWalkMan(opts)

添加行走小人图层

**Kind**: instance method of [<code>WalkMan</code>](#WalkMan)

| Param         | Type                | Description    |
| ------------- | ------------------- | -------------- |
| opts          | <code>\*</code>     | 参数           |
| opts.url      | <code>string</code> | 模型路径       |
| opts.scale    | <code>number</code> | 模型比例       |
| opts.paths    | <code>Array</code>  | 人行走路径数组 |
| opts.callback | <code>Array</code>  | 回调函数       |

<a name="WalkMan+removeWalkMan"></a>

### walkMan.removeWalkMan()

清除行走模式以及移除行走模型

**Kind**: instance method of [<code>WalkMan</code>](#WalkMan)  
<a name="WalkMan.manOnRender"></a>

### WalkMan.manOnRender(mixerList)

小人动画渲染

**Kind**: static method of [<code>WalkMan</code>](#WalkMan)

| Param     | Type            |
| --------- | --------------- |
| mixerList | <code>\*</code> |

## **运行示例**

<iframe
  :src="$withBase('/mapExamples/walkman.html')"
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
    <title>行走模式</title>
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
        center: [0, 0],
        height: 400
      });
      window.viewer = viewer;
      viewer.cameraControl.controls.target.set(0, 100, 0);
      // 加载天空盒子
      const skySphereBox = ftthree.SkyUtils.createSphereSkyBox(
        10000,
        'http://10.0.3.10/ftthree//skybox/night.jpg',
        '#ffffff'
      ).then(skySphereBox => {
        skySphereBox.name = 'skybox';
        viewer.scene.add(skySphereBox);
      });

      // 人行走模式的回调函数
      const callback = (man, mesh) => {
        console.log(man, mesh);
      };
      // 人行走路径
      const paths = [
        {
          name: '廖华',
          ID: '0828',
          phone: '134****4320',
          department: '商务部',
          job: '商务总监',
          online: '离岗',
          picture: 'json/picture/0828.jpg',
          path: [
            [-354.35844895790547, 5.915823036682923, 356.66982270014705],
            [-356.92788276139635, 5.915671060060959, 721.281699832909]
          ]
        },
        {
          name: '张童川',
          ID: '0834',
          phone: '136****2799',
          department: '安保部',
          job: '前门保安',
          online: '在岗',
          picture: 'json/picture/0828.jpg',
          path: [
            [-330.47937040001733, 4.450217499828447, 284.30350502124634],
            [76.33878987891056, 4.450216685938689, 290.74352311963236]
          ]
        },
        {
          name: '李娟',
          ID: '4522',
          phone: '184****9341',
          department: '策划部',
          job: '运营总监',
          online: '在岗',
          picture: 'json/picture/0828.jpg',
          path: [
            [64.01158023609554, 4.450253632290733, -564.548509945038],
            [-490.6987676150655, 4.450253708021303, -566.2810234554]
          ]
        },
        {
          name: '刘文彬',
          ID: '0011',
          phone: '189****0157',
          department: '策划部',
          job: '副总经理',
          online: '在岗',
          picture: 'json/picture/0828.jpg',
          path: [
            [231.17835255748173, 5.914964591565877, -590.1795524623831],
            [512.7121517407461, 5.91482073104089, -338.34745379623746]
          ]
        },
        {
          name: '刘文彬1',
          ID: '0011',
          phone: '189****0157',
          department: '策划部',
          job: '副总经理',
          online: '在岗',
          picture: 'json/picture/0828.jpg',
          path: [
            [-577.4574451816989, 4.450248790702103, -417.78625389169383],
            [-590.7987978583553, 4.450227152939006, 55.7980839705139]
          ]
        }
      ];

      // 加载模型图层
      let list = [];
      const glbLayer = new ftthree.GlbLayer(viewer.renderer);
      const walkMan = new ftthree.WalkMan({
        viewer,
        updateValue: 0.04,
        turnTime: 500,
        interval: 10000
      });
      glbLayer.addGltfModel(
        'http://10.0.3.10/ftthree/model/zhongzhuanzhan.glb',
        'zhongzhuanzhan',
        null,
        (model, animation) => {
          viewer.scene.add(model);
          model.scale.set(10, 10, 10);
          list.push(model);

          walkMan.addWalkMan({
            url: 'http://10.0.3.10/ftthree/model/walk/walk.gltf',
            scale: [0.1, 0.1, 0.1],
            paths,
            callback
          });
        }
      );

      // 透视模式
      const perspectiveMode = new ftthree.PerspectiveMode({
        viewer,
        scene: viewer.scene,
        camera: viewer.camera,
        renderer: viewer.renderer,
        canvas: viewer.canvas
      });

      // 材质
      const material = new ftthree.MeshLambertMaterial({
        opacity: 0.1,
        transparent: true,
        color: 0x009dff,
        depthWrite: false,
        side: ftthree.DoubleSide
      });
      const plmaterial = new ftthree.MeshLambertMaterial({
        opacity: 0.1,
        transparent: true,
        color: 0x024fa4,
        depthWrite: false,
        side: ftthree.DoubleSide
      });

      const gui = new dat.GUI();
      const params = {
        实景模式: true,
        行走模式: true
      };
      gui.add(params, '实景模式').onChange(value => {
        perspectiveMode.switchMaterial(
          list,
          [],
          {
            default: material,
            peilou: plmaterial
          },
          () => {},
          null,
          value,
          300,
          300
        );
      });

      gui.add(params, '行走模式').onChange(value => {
        if (!value) {
          walkMan.removeWalkMan();
        } else {
          walkMan.addWalkMan({
            url: 'http://10.0.3.10/ftthree/model/walk/walk.gltf',
            scale: [0.1, 0.1, 0.1],
            paths,
            callback
          });
        }
      });
    </script>
  </body>
</html>
```

:::
