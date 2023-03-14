---
title: explodeLight
---

# explodeLight

<a name="ExplodeLight"></a>

## ExplodeLight

**Kind**: global class

- [ExplodeLight](#ExplodeLight)
  - [new ExplodeLight(options)](#new_ExplodeLight_new)
  - [.enabled(bool)](#ExplodeLight+enabled)
  - [.changeSpeed(value)](#ExplodeLight+changeSpeed)

<a name="new_ExplodeLight_new"></a>

### new ExplodeLight(options)

爆炸光特效

| Param             | Type                | Description              |
| ----------------- | ------------------- | ------------------------ |
| options           | <code>object</code> | 参数                     |
| options.meshs     | <code>Array</code>  | 需要爆炸光特效的模型数组 |
| options.diameter  | <code>object</code> | 光环的最大直径           |
| options.thickness | <code>number</code> | 数字，光环粗细           |
| options.speed     | <code>number</code> | 数字，光环动画速度       |
| options.dColor    | <code>number</code> | RGB 颜色，默认颜色       |
| options.lColor    | <code>number</code> | RGB 颜色，光环的颜色     |
| options.lColor    | <code>number</code> | RGB 颜色，光环的颜色     |

<a name="ExplodeLight+enabled"></a>

### explodeLight.enabled(bool)

开启或关闭，布尔值，true 开启科技风格和扫光，false 恢复原材质和关闭扫光。

**Kind**: instance method of [<code>ExplodeLight</code>](#ExplodeLight)

| Param | Type                 | Description |
| ----- | -------------------- | ----------- |
| bool  | <code>boolean</code> | 是否开启    |

<a name="ExplodeLight+changeSpeed"></a>

### explodeLight.changeSpeed(value)

改变爆炸扫光的速度

**Kind**: instance method of [<code>ExplodeLight</code>](#ExplodeLight)

| Param | Type                | Description |
| ----- | ------------------- | ----------- |
| value | <code>number</code> | 扫光速度    |

### explodeLight.destroy()

销毁动效

**Kind**: instance method of [<code>ExplodeLight</code>](#ExplodeLight)

## **运行示例**

<iframe
  :src="$withBase('/mapExamples/modelExplode.html')"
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
          staticSourceUrl: `http://10.0.3.10/lizhenIOC/glb/`,
          themeConfig: [
            {
              // 相机配置
              cameraConfig: {
                from: {
                  position: [-7.019570830091276, 186.75851192544366, -15.112115180378394],
                  target: [-8.141883765871926, 186.7208679885753, -14.809555714467002]
                },
                to: {
                  position: [-7.019570830091276, 186.75851192544366, -15.112115180378394],
                  target: [-8.141883765871926, 186.7208679885753, -14.809555714467002]
                },
                dollySpeed: 1,
                truckSpeed: 1,
                polarRotateSpeed: 1, // 极性旋转速度
                azimuthRotateSpeed: 1, // 水平角旋转速度
                dampingFactor: 0.5, // 阻尼因子
                draggingDampingFactor: 0.25, // 拖拽阻尼因子
                fov: 45, // 视场角
                viewDistanceMin: 1, // 最小可视距离 near
                viewDistanceMax: 50000, // 最大可视距离 far
                distanceMin: 1, // 裁剪面最小距离 mindistance
                distanceMax: 3000, // 裁剪面最大距离  maxdistance
                inclinationAngleMin: -90, // 最小俯仰角
                inclinationAngleMax: 180, // 最大俯仰角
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
                  key: 'jixiebi',
                  url: `SM01_nb.glb`,
                  depthTestState: true,
                  depthWrite: true,
                  isBloom: false,
                  castShadow: false,
                  receiveShadow: false,
                  transparent: true,
                  position: [0, 0, 0],
                  opacity: 1.0,
                  scale: [300, 300, 300],
                  rotate: [0, 0, 0],
                  envmapUrl: [],
                  envMapIntensity: 1,
                  bloomList: [],
                  renderOrder: 0
                }
              ],
              effects: []
            }
          ],
          reloadModel: true
        }
      });

      const params = {
        动画开始: false
      };

      setTimeout(() => {
        const modelExplode = new ftthree.ModelExplode(viewer, viewer.scene.children[4].children[0]);
        const gui = new dat.GUI();
        gui.add(params, '动画开始', false).onChange(function (value) {
          modelExplode.explodeCenter(5, 3, value);
        });
      }, 3000);
    </script>
  </body>
</html>
```

:::
