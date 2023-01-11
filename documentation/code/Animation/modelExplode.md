<!--
 * @Author: wenrongz 2920356983@qq.com
 * @Date: 2023-01-11 14:18:00
 * @LastEditors: wenrongz 2920356983@qq.com
 * @LastEditTime: 2023-01-11 14:42:10
 * @FilePath: \ftthree\documentation\code\Animation\modelExplode.md
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
-->

---

## title: modelExplode

# modelExplode

<a name="ModelExplode"></a>

## ModelExplode

**Kind**: global class

- [ModelExplode](#ModelExplode)
  - [new ModelExplode(viewer, model)](#new_ModelExplode_new)
  - [.explodeCenter(scalar, time, isRecover)](#ModelExplode+explodeCenter)

<a name="new_ModelExplode_new"></a>

### new ModelExplode(viewer, model)

模型爆炸动画类

| Param  | Type                | Description        |
| ------ | ------------------- | ------------------ |
| viewer | <code>Viewer</code> | 场景类             |
| model  | <code>Group</code>  | 需要爆炸动画的模型 |

<a name="ModelExplode+explodeCenter"></a>

### modelExplode.explodeCenter(scalar, time, isRecover)

模型中心炸开

**Kind**: instance method of [<code>ModelExplode</code>](#ModelExplode)

| Param     | Type                 | Default            | Description   |
| --------- | -------------------- | ------------------ | ------------- |
| scalar    | <code>number</code>  |                    | 爆炸系数      |
| time      | <code>number</code>  |                    | 动画时间（s） |
| isRecover | <code>boolean</code> | <code>false</code> | 是否重置模型  |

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
                  position: [288.69858433978555, 24.166233812739655, -28.33793483034146],
                  target: [10.328215295740744, 0, 4.042643814842877]
                },
                to: {
                  position: [288.69858433978555, 24.166233812739655, -28.33793483034146],
                  target: [10.328215295740744, 0, 4.042643814842877]
                },
                dollySpeed: 0.05,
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
                  scale: [100, 100, 100],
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

      const params = {
        动画开始: false
      };

      setTimeout(() => {
        const modelExplode = new ftthree.ModelExplode(viewer, viewer.scene.children[4].children[0]);
        const gui = new dat.GUI();
        gui.add(params, '动画开始', false).onChange(function (value) {
          modelExplode.explodeCenter(5, 3, !value);
        });
      }, 3000);
    </script>
  </body>
</html>
```

:::
