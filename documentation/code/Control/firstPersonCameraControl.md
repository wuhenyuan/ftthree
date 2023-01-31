---
title: firstPersonCameraControl
---

# firstPersonCameraControl

<a name="FirstPersonCameraControl"></a>

## FirstPersonCameraControl

**Kind**: global class

- [FirstPersonCameraControl](#FirstPersonCameraControl)
  - [new FirstPersonCameraControl(opts)](#new_FirstPersonCameraControl_new)
  - [.colliders](#FirstPersonCameraControl+colliders)
  - [.enabled](#FirstPersonCameraControl+enabled)
  - [.enabled](#FirstPersonCameraControl+enabled)
  - [.rotateX(value)](#FirstPersonCameraControl+rotateX)
  - [.rotateY(value)](#FirstPersonCameraControl+rotateY)
  - [.update()](#FirstPersonCameraControl+update)

<a name="new_FirstPersonCameraControl_new"></a>

### new FirstPersonCameraControl(opts)

第一人称相机控制

| Param                | Type                 | Description          |
| -------------------- | -------------------- | -------------------- |
| opts                 | <code>object</code>  | 参数                 |
| opts.initialPosition | <code>Array</code>   | 是否鼠标选择初始位置 |
| opts.collision       | <code>boolean</code> | 是否开启碰撞         |
| opts.colliders       | <code>Array</code>   | 碰撞检测模型数组     |
| opts.viewer          | <code>Viewer</code>  | 场景类               |
| opts.grounds         | <code>Array</code>   | 重力检测模型数组     |
| opts.playerHeight    | <code>number</code>  | 落地高度             |
| opts.moveSpeed       | <code>number</code>  | 移动速度             |

<a name="FirstPersonCameraControl+colliders"></a>

### firstPersonCameraControl.colliders

**Kind**: instance property of [<code>FirstPersonCameraControl</code>](#FirstPersonCameraControl)

| Param     | Type                | Description                         |
| --------- | ------------------- | ----------------------------------- |
| colliders | <code>object</code> | set objects for collision detection |

<a name="FirstPersonCameraControl+enabled"></a>

### firstPersonCameraControl.enabled

**Kind**: instance property of [<code>FirstPersonCameraControl</code>](#FirstPersonCameraControl)

| Param     | Type                 | Description                           |
| --------- | -------------------- | ------------------------------------- |
| isEnabled | <code>boolean</code> | set if this camera control is enabled |

<a name="FirstPersonCameraControl+enabled"></a>

### firstPersonCameraControl.enabled

**Kind**: instance property of [<code>FirstPersonCameraControl</code>](#FirstPersonCameraControl)  
**Description:**: getter if current camera control is enabled.  
<a name="FirstPersonCameraControl+rotateX"></a>

### firstPersonCameraControl.rotateX(value)

**Kind**: instance method of [<code>FirstPersonCameraControl</code>](#FirstPersonCameraControl)  
**Description:**: rotate camera by left/right  
**Return:**: null

| Param | Type                |
| ----- | ------------------- |
| value | <code>number</code> |

<a name="FirstPersonCameraControl+rotateY"></a>

### firstPersonCameraControl.rotateY(value)

**Kind**: instance method of [<code>FirstPersonCameraControl</code>](#FirstPersonCameraControl)  
**Description:**: rotate camera by up/down  
**Return:**: null

| Param | Type                |
| ----- | ------------------- |
| value | <code>number</code> |

<a name="FirstPersonCameraControl+update"></a>

### firstPersonCameraControl.update()

**Kind**: instance method of [<code>FirstPersonCameraControl</code>](#FirstPersonCameraControl)  
**Description:**: update current calcuate each frame.

## **运行示例**

<iframe
  :src="$withBase('/mapExamples/firstControl.html')"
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
    <title>使用配置初始化场景</title>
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
      const viewer = new ftthree.Viewer(container, {
        config: {
          staticSourceUrl: `http://10.0.3.10/ftthree/model`,
          themeConfig: [
            {
              // 相机配置
              cameraConfig: {
                from: {
                  position: [288.69858433978555, 24, -28.33793483034146],
                  target: [10.328215295740744, 0, 4.042643814842877]
                },
                to: {
                  position: [288.69858433978555, 24, -28.33793483034146],
                  target: [10.328215295740744, 0, 4.042643814842877]
                },
                dollySpeed: 0.05,
                truckSpeed: 1,
                polarRotateSpeed: 1, // 极性旋转速度w
                azimuthRotateSpeed: 1, // 水平角旋转速度
                dampingFactor: 0.1, // 阻尼因子
                draggingDampingFactor: 0.25, // 拖拽阻尼因子
                fov: 45, // 视场角
                viewDistanceMin: 1, // 最小可视距离 near
                viewDistanceMax: 50000, // 最大可视距离 far
                distanceMin: 1, // 裁剪面最小距离 mindistance
                distanceMax: 3000, // 裁剪面最大距离  maxdistance
                inclinationAngleMin: -90, // 最小俯仰角
                inclinationAngleMax: 90, // 最大俯仰角
                flyTime: 1
              },
              environment: {
                renderer: {
                  exposure: 1,
                  shadowEnabled: true // 是否开启阴影
                },
                lights: [
                  {
                    type: 'ambientLight',
                    intensity: 0.2,
                    color: 0xffffff,
                    visible: true
                  },
                  {
                    name: 'sunLight1',
                    type: 'sunLight',
                    isCastShadow: false,
                    isHelper: false,
                    color: 0xffffff,
                    intensity: 1,
                    high: 30,
                    angle: 180,
                    bias: 75,
                    definition: 2048,
                    scope: 50
                  },
                  {
                    name: 'lensFlare',
                    type: 'lensFlare',
                    isLensflare: false,
                    lensDistance: 1
                  }
                ],
                skyBox: {
                  type: 'skyBox',
                  skyType: 'sphere',
                  texture: 'http://10.0.3.10/ftthree/skybox/23.jpg',
                  color: '',
                  position: [0, 0, 0],
                  rotation: [0, 0, 0],
                  radius: 6000
                },
                fog: {
                  isOpen: true,
                  color: '#4a90e2',
                  near: 10,
                  far: 10000
                },
                postProcessing: {
                  enabled: false, // 是否开启后处理

                  ssrEnabled: false, // 是否开启环境反射
                  ssrDistance: 0, // 最大距离
                  ssrThickness: 0, // 环境反射厚度

                  ssaoEnabled: false, //  全局投影
                  ssaoRadius: 12.32, // 全局投影半径
                  ssaoMinDistance: 0.001, // 全局投影最小距离
                  ssaoMaxDistance: 0.3, // 全局投影最大距离

                  dofEnabled: false, // 开启景深模糊
                  dofFocus: 50.0, // 景深焦距
                  dofAperture: 0.025, // 景深孔径
                  dofMaxblur: 0.01, // 景深最大模糊程度我

                  unrealBloomEnabled: true, // 是否开启泛光
                  bloomStrength: 0.3, // 泛光强度
                  bloomRadius: 0.01, // 泛光半径
                  bloomThreshold: 0.3, // 泛光线性衰减

                  lutEnabled: false, // lut滤镜是否开启
                  lutIntensity: 1, // lut强度
                  lutType: 'Lenox 340', // lut滤镜类型
                  lutUrl: '../assets/lut',

                  outlineEnabled: false, // 是否开启外轮廓高亮
                  gammaEnabled: false // 是否开启颜色校正
                }
              },
              models: [
                {
                  key: 'peilou',
                  url: `factory.gltf`,
                  depthTestState: true,
                  depthWrite: true,
                  isBloom: false,
                  castShadow: false,
                  receiveShadow: false,
                  transparent: true,
                  position: [0, 0, 0],
                  opacity: 1.0,
                  scale: [0.1, 0.1, 0.1],
                  rotate: [0, 0, 0],
                  envmapUrl: [],
                  envMapIntensity: 1,
                  bloomList: [],
                  renderOrder: 0,
                  meshs: []
                }
              ],
              effects: []
            }
          ],
          reloadModel: true
        }
      });

      window.viewer = viewer;
      // viewer.ambientLight.intensity = 0.4;

      const grounds = [];
      const list = [];
      const childs = ['ck011', 'ck012', 'ck037', 'ck082', 'ck255', 'ck002']; // 地面、墙
      // 模型再次设置

      setTimeout(() => {
        viewer.scene.traverse(child => {
          if (child.isMesh) {
            console.log(child);
            for (let i = 0; i < childs.length; i++) {
              if (child.name === childs[i]) {
                grounds.push(child); // 归集需要碰撞检测的模型
              }
            }
          }
        });
      }, 3000);

      setTimeout(() => {
        const firstperson = new ftthree.FirstPersonCameraControl({
          viewer,
          collision: true,
          grounds: grounds,
          colliders: grounds,
          playerHeight: 10,
          moveSpeed: 2
        });
        firstperson.enabled = true;
      }, 5000);
    </script>
  </body>
</html>
```

:::
