---
title: dayNightConvert
---

# dayNightConvert

<a name="DayNightConvert"></a>

## DayNightConvert

**Kind**: global class

- [DayNightConvert](#DayNightConvert)
  - [new DayNightConvert(viewer, opts)](#new_DayNightConvert_new)
  - [.changeDay(isDay, time, callback)](#DayNightConvert+changeDay)

<a name="new_DayNightConvert_new"></a>

### new DayNightConvert(viewer, opts)

多种场景风格之间互相平滑转换

| Param  | Type                | Description |
| ------ | ------------------- | ----------- |
| viewer | <code>Viewer</code> | 场景类      |
| opts   | <code>object</code> | 参数        |

<a name="DayNightConvert+changeDay"></a>

### dayNightConvert.changeDay(isDay, time, callback)

动画开启

**Kind**: instance method of [<code>DayNightConvert</code>](#DayNightConvert)

| Param    | Type                  | Description |
| -------- | --------------------- | ----------- |
| isDay    | <code>boolean</code>  | 是否白天    |
| time     | <code>number</code>   | 动画时长    |
| callback | <code>function</code> | 动画时长    |

## **运行示例**

<iframe
  :src="$withBase('/mapExamples/dayNightConvert.html')"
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
    <title>昼夜切换</title>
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
      const precision = 'lowp';

      const basisPath = 'http://10.0.3.10/smart_factory';

      // 昼夜切换的环境json配置
      const effectJson = {
        basisPath,
        data: [
          {
            CHS_NAME: '厂区',
            name: 'changqu',
            switchTimeMode: true,
            modelPath: null,
            dayTexturesPath: ``,
            nightTexturesPath: ``,
            isFlip: false,
            isTraverse: true, // 是否遍历子节点的mesh
            childList: [
              {
                childName: 'Alou_',
                dayTexturesPath: `${basisPath}/texture/day/Alou_bai.jpg`,
                nightTexturesPath: `${basisPath}/texture/night/Alou_hei.jpg`,
                isFlip: false
              },
              {
                childName: 'Blou',
                dayTexturesPath: `${basisPath}/texture/day/Blou_bai.jpg`,
                nightTexturesPath: `${basisPath}/texture/night/Blou_hei.jpg`,
                isFlip: false
              },
              {
                childName: 'boli',
                dayTexturesPath: `${basisPath}/texture/day/boli_bai.jpg`,
                nightTexturesPath: `${basisPath}/texture/night/boli_hei.jpg`,
                isFlip: false
              },
              {
                childName: 'caodi',
                dayTexturesPath: `${basisPath}/texture/day/caodi_bai.jpg`,
                nightTexturesPath: `${basisPath}/texture/night/caodi_hei.jpg`,
                isFlip: false
              },
              {
                childName: 'Clou',
                dayTexturesPath: `${basisPath}/texture/day/Clou_Base_Color.jpg`,
                nightTexturesPath: `${basisPath}/texture/night/Clou_hei.jpg`,
                isFlip: false
              },
              {
                childName: 'damen',
                dayTexturesPath: `${basisPath}/texture/day/damen_bai.jpg`,
                nightTexturesPath: `${basisPath}/texture/night/damen_hei.jpg`,
                isFlip: false
              },
              {
                childName: 'dengdai_01',
                dayTexturesPath: `${basisPath}/texture/day/dengdai_01_bai.jpg`,
                nightTexturesPath: `${basisPath}/texture/night/dengdai_01_hei.jpg`,
                isFlip: false
              },
              {
                childName: 'dengdai_02',
                dayTexturesPath: `${basisPath}/texture/day/dengdai_02_bai.jpg`,
                nightTexturesPath: `${basisPath}/texture/night/dengdai_02_hei.jpg`,
                isFlip: false
              },
              {
                childName: 'dengdai_03',
                dayTexturesPath: `${basisPath}/texture/day/dengdai_03_bai.jpg`,
                nightTexturesPath: `${basisPath}/texture/night/dengdai_03_hei.jpg`,
                isFlip: false
              },
              {
                childName: 'feixian_01',
                dayTexturesPath: `${basisPath}/texture/day/feixian_01.jpg`,
                nightTexturesPath: `${basisPath}/texture/day/feixian_01.jpg`,
                isFlip: false
              },
              {
                childName: 'feixian_02',
                dayTexturesPath: `${basisPath}/texture/day/feixian_02.jpg`,
                nightTexturesPath: `${basisPath}/texture/day/feixian_02.jpg`,
                isFlip: false
              },
              {
                childName: 'guoqi_01',
                dayTexturesPath: `${basisPath}/texture/day/guoqi_01_bai.jpg`,
                nightTexturesPath: `${basisPath}/texture/day/guoqi_01_bai.jpg`,
                isFlip: false
              },
              {
                childName: 'guoqi_02',
                dayTexturesPath: `${basisPath}/texture/day/guoqi_02_bai.jpg`,
                nightTexturesPath: `${basisPath}/texture/day/guoqi_02_bai.jpg`,
                isFlip: false
              },
              {
                childName: 'PL_01',
                dayTexturesPath: `${basisPath}/texture/day/PL_01_bai.jpg`,
                nightTexturesPath: `${basisPath}/texture/night/PL_01_hei.jpg`,
                isFlip: false
              },
              {
                childName: 'PL_02',
                dayTexturesPath: `${basisPath}/texture/day/PL_02_bai.jpg`,
                nightTexturesPath: `${basisPath}/texture/night/PL_02_hei.jpg`,
                isFlip: false
              },
              {
                childName: 'PL_03',
                dayTexturesPath: `${basisPath}/texture/day/PL_03_bai.jpg`,
                nightTexturesPath: `${basisPath}/texture/night/PL_03_hei.jpg`,
                isFlip: false
              },
              {
                childName: 'qiao',
                dayTexturesPath: `${basisPath}/texture/day/qiao_bai.jpg`,
                nightTexturesPath: `${basisPath}/texture/night/qiao_hei.jpg`,
                isFlip: false
              },
              {
                childName: 'tm_01',
                dayTexturesPath: `${basisPath}/texture/day/tm_01.jpg`,
                nightTexturesPath: `${basisPath}/texture/day/tm_01.jpg`,
                isFlip: false
              },
              {
                childName: 'tm_02',
                dayTexturesPath: `${basisPath}/texture/day/tm_02.jpg`,
                nightTexturesPath: `${basisPath}/texture/day/tm_02.jpg`,
                isFlip: false
              },
              {
                childName: 'wang',
                dayTexturesPath: `${basisPath}/texture/day/wang.jpg`,
                nightTexturesPath: `${basisPath}/texture/day/wang.jpg`,
                isFlip: false
              },
              {
                childName: 'weilan',
                dayTexturesPath: `${basisPath}/texture/day/weilan_bai.jpg`,
                nightTexturesPath: `${basisPath}/texture/night/weilan_hei.jpg`,
                isFlip: false
              },
              {
                childName: 'wufeng_01',
                dayTexturesPath: `${basisPath}/texture/day/wufeng_01_bai.jpg`,
                nightTexturesPath: `${basisPath}/texture/night/wufeng_01_hei.jpg`,
                isFlip: false
              },
              {
                childName: 'wufeng_02',
                dayTexturesPath: `${basisPath}/texture/day/wufeng_02_bai.jpg`,
                nightTexturesPath: `${basisPath}/texture/day/wufeng_02_bai.jpg`,
                isFlip: false
              },
              {
                childName: 'wufeng_03',
                dayTexturesPath: `${basisPath}/texture/day/wufeng_03_bai.jpg`,
                nightTexturesPath: `${basisPath}/texture/day/wufeng_03_bai.jpg`,
                isFlip: false
              },
              {
                childName: 'wufeng_04',
                dayTexturesPath: `${basisPath}/texture/day/wufeng_04.jpg`,
                nightTexturesPath: `${basisPath}/texture/day/wufeng_04.jpg`,
                isFlip: false
              },
              {
                childName: 'wufeng_05',
                dayTexturesPath: `${basisPath}/texture/day/wufeng_05.jpg`,
                nightTexturesPath: `${basisPath}/texture/night/wufeng_05_hei.jpg`,
                isFlip: false
              },
              {
                childName: 'wufeng_06',
                dayTexturesPath: `${basisPath}/texture/day/wufeng_06_bai.jpg`,
                nightTexturesPath: `${basisPath}/texture/night/wufeng_06_hei.jpg`,
                isFlip: false
              },
              {
                childName: 'wufeng_07',
                dayTexturesPath: `${basisPath}/texture/day/wufeng_07_bai.jpg`,
                nightTexturesPath: `${basisPath}/texture/night/wufeng_07_hei.jpg`,
                isFlip: false
              },
              {
                childName: 'wufeng_08',
                dayTexturesPath: `${basisPath}/texture/day/wufeng_08_bai.jpg`,
                nightTexturesPath: `${basisPath}/texture/night/wufeng_08_hei.jpg`,
                isFlip: false
              },
              {
                childName: 'wufeng_09',
                dayTexturesPath: `${basisPath}/texture/day/wufeng_09_bai.jpg`,
                nightTexturesPath: `${basisPath}/texture/night/wufeng_09_hei.jpg`,
                isFlip: false
              },
              {
                childName: 'wufeng_10',
                dayTexturesPath: `${basisPath}/texture/day/wufeng_10_bai.jpg`,
                nightTexturesPath: `${basisPath}/texture/night/wufeng_10_hei.jpg`,
                isFlip: false
              },
              {
                childName: 'xdm',
                dayTexturesPath: `${basisPath}/texture/day/xdm_bai.jpg`,
                nightTexturesPath: `${basisPath}/texture/night/xdm_hei.jpg`,
                isFlip: false
              }
            ]
          }
        ],
        day: {
          directionLight: [],
          ambientLight: {
            color: '#777777'
          },
          skybox: {
            path: `${basisPath}/images/sky/`,
            names: [
              'posx.png', // 右(-1,0,0)
              'negx.png', // 左(1,0,0)
              'posy.png', // 上(0,1,0)
              'negy.png', // 下(0,-1,0)
              'posz.png', // 前(0,0,1)
              'negz.png' // 后(0,0,-1)
            ],
            textures: [],
            size: 10000,
            offsetY: 0,
            resolution: 1024,
            name: 'day',
            type: 'box'
          },
          envTexture: {
            intensity: 0.7,
            name: 'day',
            imgPaths: ['px.png', 'nx.png', 'py.png', 'ny.png', 'pz.png', 'nz.png']
          }
        },
        night: {
          directionLight: [],
          ambientLight: {
            color: '#777777'
          },
          skybox: {
            path: `${basisPath}image/skybox/sky`,
            names: [
              'px.png', // 右(-1,0,0)
              'nx.png', // 左(1,0,0)
              'py.png', // 上(0,1,0)
              'ny.png', // 下(0,-1,0)
              'pz.png', // 前(0,0,1)
              'nz.png' // 后(0,0,-1)
            ],
            textures: [],
            size: 10000,
            offsetY: 0,
            resolution: 1024,
            name: 'night',
            type: 'box'
          },
          envTexture: {
            intensity: 0.3,
            name: 'night',
            path: `${basisPath}image/env/hdr4/`,
            imgPaths: ['px.png', 'nx.png', 'py.png', 'ny.png', 'pz.png', 'nz.png']
          }
        }
      };

      let container = document.getElementById('three-container');
      let viewer = new ftthree.Viewer(container, {
        center: [116.18212362009315, 372.16556132308267],
        height: 132.9638716605331,
        composer: {
          enabled: false, // 是否开启后处理
          outlineEnabled: false, // 是否开启外轮廓高亮
          bloomRadius: 0, // 泛光半径
          bloomStrength: 2, // 泛光强度
          dofEnabled: false, // 景深
          unrealBloomEnabled: false, // 是否开启泛光
          saoEnabled: false,
          ssaoEnabled: false, // 环境光遮蔽
          ssrDistance: 0,
          ssrThickness: 0,
          ssrEnabled: false, // 是否开启环境反射
          gammaEnabled: false,
          smaaEnabled: false
        },
        backColor: '#001326'
      });
      window.viewer = viewer;
      viewer.camera.far = 100000;
      viewer.ambientLight.intensity = 2;

      const glbLayer = new ftthree.GlbLayer(viewer.renderer);
      glbLayer.addGltfModel(
        `http://10.0.3.10/smart_factory/glb/A5.glb`,
        'changqu',
        null,
        model => {
          console.log(model);
          viewer.scene.add(model);
        },
        false
      );

      setTimeout(() => {
        const dayNightConvert = new ftthree.DayNightConvert(viewer, effectJson);

        const gui = new dat.GUI();
        const params = {
          白天: true
        };
        gui.add(params, '白天').onChange(value => {
          dayNightConvert.changeDay(value, 2000);
        });
      }, 5000);
    </script>
  </body>
</html>
```

:::
