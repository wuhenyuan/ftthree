---
title: buildingSplit
---

# buildingSplit

<a name="buildingSplit"></a>

## buildingSplit(viewer, childName, position, time)

**Kind**: global function

| Param     | Type                | Description              |
| --------- | ------------------- | ------------------------ |
| viewer    | <code>Viewer</code> | 场景类                   |
| childName | <code>string</code> | 需要拆分的网格名字       |
| position  | <code>Array</code>  | 偏移量数组[x,y,z]        |
| time      | <code>number</code> | 动画持续时间，单位：毫秒 |

## **运行示例**

<iframe
  :src="$withBase('/mapExamples/buildingSpilt.html')"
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
    <title>楼层动画</title>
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
      const params = {
        theme: 0
      };
      const sceneConfig = {
        staticSourceUrl: `http://10.0.3.10/xingyebank`,
        themeConfig: [
          {
            // 相机配置以及相机控制器配置
            cameraConfig: {
              from: {
                position: [37.71340485088234, 105.79795697520578, 258.1628871066096],
                target: [-81.39487243815051, -156.1543710123099, -488.2915295479908]
              },
              to: {
                position: [37.71340485088234, 105.79795697520578, 258.1628871066096],
                target: [-81.39487243815051, -156.1543710123099, -488.2915295479908]
              },
              maxDistance: 60469,
              minDistance: 800,
              dollySpeed: 0.4,
              truckSpeed: 0.6,
              polarRotateSpeed: 0.4,
              azimuthRotateSpeed: 0.4,
              dampingFactor: 0.4,
              draggingDampingFactor: 0.25,
              // dollySpeed: 0.8,
              // truckSpeed: 0.8,
              // polarRotateSpeed: 0.6,
              // azimuthRotateSpeed: 0.6,
              // dampingFactor: 0.3,
              // draggingDampingFactor: 0.1,
              near: 100,
              far: 5000000
            },
            // 场景基础环境（渲染器，灯光，天空盒，雾化，后处理配置）
            environment: {
              renderer: {
                isAmientLight: true,
                intensity: 1.5,
                exposure: 0.3,
                shadowEnabled: true // 是否开启阴影
              },
              lights: [
                {
                  type: 'ambientLight',
                  intensity: 5,
                  color: 0xffffff,
                  visible: true
                }
              ],
              skybox: {
                isVisible: true,
                radius: 10000,
                texture: '../assets/images/earthSource/1.jpg',
                isUpdate: true,
                type: 'sphere',
                position: [0, 0, 0],
                rotation: [0, 0, 0]
              },
              fog: {
                isOpen: false,
                color: 0xc1dbfe,
                near: 20,
                far: 5000
                // density: 0.00002
              },
              postProcessing: {
                enabled: false, // 是否开启后处理
                outlineEnabled: false, // 是否开启外轮廓高亮
                bloomRadius: 0.01, // 泛光半径
                bloomStrength: 0.05, // 泛光强度
                bloomThreshold: 0.1,
                dofEnabled: false, // 景深
                unrealBloomEnabled: true, // 是否开启泛光
                saoEnabled: false,
                ssaoEnabled: false, // 环境光遮蔽
                ssrDistance: 0,
                ssrThickness: 0,
                ssrEnabled: false, // 是否开启环境反射
                gammaEnabled: true,
                smaaEnabled: true
              }
            },
            // 该主题需要加载的模型
            models: [
              {
                key: 'L01',
                url: `/model/shinei_01.glb`,
                depthTestState: true,
                depthWrite: true,
                isBloom: false,
                bloomList: [], // 泛光模型列表
                castShadow: false,
                receiveShadow: false,
                transparent: true,
                position: [0, 0, 0],
                opacity: 1.0,
                renderOrder: 13,
                scale: [0.1, 0.1, 0.1],
                rotate: [0, 0, 0],
                envmapUrl: []
              },
              {
                key: 'L02',
                url: `/model/shinei_02.glb`,
                depthTestState: true,
                depthWrite: true,
                isBloom: false,
                bloomList: [], // 泛光模型列表
                castShadow: false,
                receiveShadow: true,
                transparent: true,
                position: [0, 5, 0],
                opacity: 1.0,
                scale: [0.1, 0.1, 0.1],
                rotate: [0, 0, 0],
                envmapUrl: []
              },
              {
                key: 'L03',
                url: `/model/shinei_03.glb`,
                depthTestState: true,
                depthWrite: true,
                isBloom: false,
                bloomList: [], // 泛光模型列表
                castShadow: false,
                receiveShadow: true,
                transparent: true,
                position: [0, 10, 0],
                opacity: 1.0,
                scale: [0.1, 0.1, 0.1],
                rotate: [0, 0, 0],
                envmapUrl: []
              }
            ],
            // 精灵图，镜面等，持续扩展中
            effects: []
          }
        ],
        reloadModel: true
      };
      let container = document.getElementById('three-container');
      let viewer = new ftthree.Viewer(container, {
        config: sceneConfig
      });

      const textureLoader = new ftthree.TextureLoader();
      const groundMap = textureLoader.load('../assets/ground/lawn.png');
      groundMap.wrapS = groundMap.wrapT = ftthree.RepeatWrapping;
      groundMap.repeat.set(10000, 10000);
      const ground = new ftthree.Mesh(
        new ftthree.PlaneGeometry(10000, 10000),
        new ftthree.MeshStandardMaterial({
          color: 0x333333,
          map: groundMap
        })
      );
      ground.rotateX(-Math.PI / 2);
      ground.position.y = -100;
      viewer.scene.add(ground);

      const list = ['L01', 'L02', 'L03']; // 楼层数组
      const initClickEvent = () => {
        const { canvas, camera, scene } = viewer;
        const raycaster = new ftthree.Raycaster();
        const mouse = new ftthree.Vector2();
        canvas.addEventListener(
          'click',
          event => {
            mouse.x = (event.offsetX / canvas.clientWidth) * 2 - 1;
            mouse.y = -(event.offsetY / canvas.clientHeight) * 2 + 1;
            raycaster.setFromCamera(mouse, camera);
            const intersects = raycaster.intersectObjects(scene.children, true);
            if (intersects[0]) {
              console.log(intersects[0]);
              for (let i = 0; i < list.length; i++) {
                if (
                  intersects[0].object.userData.config &&
                  intersects[0].object.userData.config.key.indexOf(list[i]) === 0
                ) {
                  ftthree.buildingSplit(viewer, list[i], [30, 0, 0], 500); // 点击楼层抽出该楼层
                } else {
                  ftthree.buildingSplit(viewer, list[i], [0, 0, 0], 300); // 点击楼层抽出该楼层
                }
              }
            }
          },
          false
        );
      };

      initClickEvent();

      const gui = new dat.GUI();
      gui
        .add(
          {
            楼层动画: '点击拉出楼层'
          },
          '楼层动画',
          ['点击拉出楼层', '楼层抽出', '楼层全部展开', '展示一楼', '复位动画']
        )
        .onChange(function (value) {
          switch (value) {
            case '楼层抽出':
              const allFloor = ['L01', 'L02', 'L03']; // 楼层数组
              let num = 0;
              const interval = setInterval(() => {
                for (let i = 0; i < allFloor.length; i++) {
                  if (i == list) {
                    continue;
                  }
                  ftthree.buildingSplit(viewer, allFloor[i], [0, 0, 0], 300); //其它楼层复位
                }
                ftthree.buildingSplit(viewer, allFloor[num], [30, 0, 0], 500); //楼层名, xyz偏移坐标, 动画持续时间
                num++;
                if (num == allFloor.length + 1) {
                  clearInterval(interval);
                }
              }, 500);
              break;
            case '楼层全部展开':
              ftthree.buildingSplit(viewer, 'L01', [0, 0, 0], 500); //楼层名, xyz偏移坐标, 动画持续时间
              ftthree.buildingSplit(viewer, 'L02', [0, 10, 0], 500);
              ftthree.buildingSplit(viewer, 'L03', [0, 20, 0], 500);
              break;
            case '展示一楼':
              // 展示一楼
              ftthree.buildingSplit(viewer, 'L01', [0, 0, 0], 500); //楼层名, xyz偏移坐标, 动画持续时间
              ftthree.buildingSplit(viewer, 'L02', [0, 10, 0], 500);
              ftthree.buildingSplit(viewer, 'L03', [0, 10.5, 0], 500);
              break;
            case '复位动画':
              ftthree.buildingSplit(viewer, 'L01', [0, 0, 0], 500); //楼层名, xyz偏移坐标, 动画持续时间
              ftthree.buildingSplit(viewer, 'L02', [0, 0, 0], 500);
              ftthree.buildingSplit(viewer, 'L03', [0, 0, 0], 500);
              break;
            default:
              break;
          }
        });
    </script>
  </body>
</html>
```

:::
