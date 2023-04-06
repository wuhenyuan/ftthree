---
title: dayNightConvert
---

# dayNightConvert

<a name="DayNightConvert"></a>

## DayNightConvert

**Kind**: global class

- [DayNightConvert](#DayNightConvert)
  - [new DayNightConvert(viewer, opts)](#new_DayNightConvert_new)
  - [.changeDay(isDay, time)](#DayNightConvert+changeDay)

<a name="new_DayNightConvert_new"></a>

### new DayNightConvert(viewer, opts)

多种场景风格之间互相平滑转换

| Param  | Type                | Description |
| ------ | ------------------- | ----------- |
| viewer | <code>Viewer</code> | 场景类      |
| opts   | <code>object</code> | 参数        |

<a name="DayNightConvert+changeDay"></a>

### dayNightConvert.changeDay(isDay, time)

动画开启

**Kind**: instance method of [<code>DayNightConvert</code>](#DayNightConvert)

| Param | Type                 | Description |
| ----- | -------------------- | ----------- |
| isDay | <code>boolean</code> | 是否白天    |
| time  | <code>number</code>  | 动画时长    |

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
      const basisPath = 'http://10.0.3.10/ftthree/daynightConvert';
      const precision = 'lowp';

      // 昼夜切换的环境json配置
      const effectJson = {
        basisPath: 'http://10.0.3.10/ftthree/daynightConvert',
        data: [
          {
            CHS_NAME: '图书馆',
            name: 'library',
            switchTimeMode: true,
            modelPath: `${basisPath}/glb/library.glb`,
            dayTexturesPath: `${basisPath}/images/textures/${precision}/day/library.jpg`,
            nightTexturesPath: `${basisPath}/images/textures/${precision}/night/library.jpg`,
            isFlip: false,
            isTraverse: false, // 是否遍历子节点的mesh
            childList: [
              {
                childName: '',
                dayTexturesPath: ``,
                nightTexturesPath: ``,
                isFlip: false
              }
            ]
          },
          {
            switchTimeMode: true,
            CHS_NAME: '体育馆',
            name: 'stadium',
            modelPath: `${basisPath}/glb/stadium.glb`,
            dayTexturesPath: `${basisPath}/images/textures/${precision}/day/stadium.jpg`,
            nightTexturesPath: `${basisPath}/images/textures/${precision}/night/stadium.jpg`,
            isFlip: false
          },
          {
            switchTimeMode: true,
            CHS_NAME: '食堂',
            name: 'dining',
            modelPath: `${basisPath}/glb/dining.glb`,
            dayTexturesPath: `${basisPath}/images/textures/${precision}/day/dining.jpg`,
            nightTexturesPath: `${basisPath}/images/textures/${precision}/night/dining.jpg`,
            isFlip: false
          },
          {
            switchTimeMode: true,
            CHS_NAME: '围栏',
            name: 'fence',
            modelPath: `${basisPath}/glb/fence.glb`,
            dayTexturesPath: `${basisPath}/images/textures/${precision}/day/fence.jpg`,
            nightTexturesPath: `${basisPath}/images/textures/${precision}/night/fence.jpg`,
            isFlip: false
          },
          {
            switchTimeMode: true,
            CHS_NAME: '钟表',
            name: 'clock',
            modelPath: `${basisPath}/glb/clock.glb`,
            dayTexturesPath: `${basisPath}/images/textures/${precision}/day/clock.jpg`,
            nightTexturesPath: `${basisPath}/images/textures/${precision}/night/clock.jpg`,
            isFlip: false
          },
          {
            switchTimeMode: true,
            CHS_NAME: '操场',
            name: 'playground',
            modelPath: `${basisPath}/glb/playground.glb`,
            dayTexturesPath: `${basisPath}/images/textures/${precision}/day/playground.jpg`,
            nightTexturesPath: `${basisPath}/images/textures/${precision}/night/playground.jpg`,
            isFlip: false
          },
          {
            CHS_NAME: '宿舍',
            switchTimeMode: true,
            name: 'dorm',
            modelPath: `${basisPath}/glb/dorm.glb`,
            dayTexturesPath: `${basisPath}/images/textures/${precision}/day/dorm.jpg`,
            nightTexturesPath: `${basisPath}/images/textures/${precision}/night/dorm.jpg`,
            isFlip: false
          },
          {
            switchTimeMode: true,
            CHS_NAME: '地面',
            name: 'ground',
            modelPath: `${basisPath}/glb/ground.glb`,
            dayTexturesPath: `${basisPath}/images/textures/${precision}/day/ground.jpg`,
            nightTexturesPath: `${basisPath}/images/textures/${precision}/night/ground.jpg`,
            isFlip: false
          },
          {
            CHS_NAME: '教学楼A1',
            switchTimeMode: true,
            group: 'teaching',
            name: 'teaching_A1',
            modelPath: `${basisPath}/glb/teaching_A1.glb`,
            dayTexturesPath: `${basisPath}/images/textures/${precision}/day/teaching_A1.jpg`,
            nightTexturesPath: `${basisPath}/images/textures/${precision}/night/teaching_A1.jpg`,
            isFlip: false
          },
          {
            CHS_NAME: '教学楼A2',
            switchTimeMode: true,
            group: 'teaching',
            name: 'teaching_A2',
            modelPath: `${basisPath}/glb/teaching_A2.glb`,
            dayTexturesPath: `${basisPath}/images/textures/${precision}/day/teaching_A2.jpg`,
            nightTexturesPath: `${basisPath}/images/textures/${precision}/night/teaching_A2.jpg`,
            isFlip: false
          },
          {
            CHS_NAME: '教学楼A3',
            switchTimeMode: true,
            group: 'teaching',
            name: 'teaching_A3',
            modelPath: `${basisPath}/glb/teaching_A3.glb`,
            dayTexturesPath: `${basisPath}/images/textures/${precision}/day/teaching_A3.jpg`,
            nightTexturesPath: `${basisPath}/images/textures/${precision}/night/teaching_A3.jpg`,
            isFlip: false
          },
          {
            CHS_NAME: '教学楼A4',
            switchTimeMode: true,
            group: 'teaching',
            name: 'teaching_A4',
            modelPath: `${basisPath}/glb/teaching_A4.glb`,
            dayTexturesPath: `${basisPath}/images/textures/${precision}/day/teaching_A4.jpg`,
            nightTexturesPath: `${basisPath}/images/textures/${precision}/night/teaching_A4.jpg`,
            isFlip: false
          },
          {
            CHS_NAME: '教学楼B1',
            switchTimeMode: true,
            group: 'teaching',
            name: 'teaching_B1',
            modelPath: `${basisPath}/glb/teaching_B1.glb`,
            dayTexturesPath: `${basisPath}/images/textures/${precision}/day/teaching_A1.jpg`,
            nightTexturesPath: `${basisPath}/images/textures/${precision}/night/teaching_A1.jpg`,
            isFlip: false
          },
          {
            CHS_NAME: '教学楼B2',
            switchTimeMode: true,
            group: 'teaching',
            name: 'teaching_B2',
            modelPath: `${basisPath}/glb/teaching_B2.glb`,
            dayTexturesPath: `${basisPath}/images/textures/${precision}/day/teaching_A2.jpg`,
            nightTexturesPath: `${basisPath}/images/textures/${precision}/night/teaching_A2.jpg`,
            isFlip: false
          },
          {
            CHS_NAME: '教学楼B3',
            switchTimeMode: true,
            group: 'teaching',
            name: 'teaching_B3',
            modelPath: `${basisPath}/glb/teaching_B3.glb`,
            dayTexturesPath: `${basisPath}/images/textures/${precision}/day/teaching_A3.jpg`,
            nightTexturesPath: `${basisPath}/images/textures/${precision}/night/teaching_A3.jpg`,
            isFlip: false
          },
          {
            CHS_NAME: '教学楼B4',
            switchTimeMode: true,
            group: 'teaching',
            name: 'teaching_B4',
            modelPath: `${basisPath}/glb/teaching_B4.glb`,
            dayTexturesPath: `${basisPath}/images/textures/${precision}/day/teaching_A4.jpg`,
            nightTexturesPath: `${basisPath}/images/textures/${precision}/night/teaching_A4.jpg`,
            isFlip: false
          },
          {
            switchTimeMode: true,
            CHS_NAME: '校门',
            name: 'gate',
            modelPath: `${basisPath}/glb/gate.glb`,
            dayTexturesPath: `${basisPath}/images/textures/${precision}/day/gate.jpg`,
            nightTexturesPath: `${basisPath}/images/textures/${precision}/night/gate.jpg`,
            isFlip: false
          },

          {
            CHS_NAME: '行政楼A1',
            switchTimeMode: true,
            group: 'office',
            name: 'office_A1',
            modelPath: `${basisPath}/glb/office_A1.glb`,
            dayTexturesPath: `${basisPath}/images/textures/${precision}/day/office_A1.jpg`,
            nightTexturesPath: `${basisPath}/images/textures/${precision}/night/office_A1.jpg`,
            isFlip: false
          },
          {
            CHS_NAME: '行政楼A2',
            switchTimeMode: true,
            group: 'office',
            name: 'office_A2',
            modelPath: `${basisPath}/glb/office_A2.glb`,
            dayTexturesPath: `${basisPath}/images/textures/${precision}/day/teaching_A1.jpg`,
            nightTexturesPath: `${basisPath}/images/textures/${precision}/night/teaching_A1.jpg`,
            isFlip: false
          },
          {
            CHS_NAME: '行政楼A3',
            switchTimeMode: true,
            group: 'office',
            name: 'office_A3',
            modelPath: `${basisPath}/glb/office_A3.glb`,
            dayTexturesPath: `${basisPath}/images/textures/${precision}/day/office_A3.jpg`,
            nightTexturesPath: `${basisPath}/images/textures/${precision}/night/office_A3.jpg`,
            isFlip: false
          },
          {
            switchTimeMode: true,
            CHS_NAME: '智能设备',
            name: 'equipment',
            modelPath: `${basisPath}/glb/device.glb`,
            dayTexturesPath: `${basisPath}/images/textures/${precision}/day/device.jpg`,
            nightTexturesPath: `${basisPath}/images/textures/${precision}/night/device.jpg`,
            isFlip: false
          }
        ],
        day: {
          directionLight: [],
          ambientLight: {
            color: '#777777'
          },
          skybox: {
            names: [
              'posx.png', // 右(-1,0,0)
              'negx.png', // 左(1,0,0)
              'posy.png', // 上(0,1,0)
              'negy.png', // 下(0,-1,0)
              'posz.png', // 前(0,0,1)
              'negz.png' // 后(0,0,-1)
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
            path: basisPath + 'images/sky/',
            names: [
              'px.png', // 右(-1,0,0)
              'nx.png', // 左(1,0,0)
              'py.png', // 上(0,1,0)
              'ny.png', // 下(0,-1,0)
              'pz.png', // 前(0,0,1)
              'nz.png' // 后(0,0,-1)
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
            path: basisPath + 'images/env/hdr4/',
            imgPaths: ['px.png', 'nx.png', 'py.png', 'ny.png', 'pz.png', 'nz.png']
          }
        }
      };

      this.time = {
        value: 0.0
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

      const dayNightConvert = new ftthree.DayNightConvert(viewer, effectJson);

      const gui = new dat.GUI();
      const params = {
        白天: true
      };
      gui.add(params, '白天').onChange(value => {
        dayNightConvert.changeDay(value, 2000);
      });
    </script>
  </body>
</html>
```

:::
