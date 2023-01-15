---
title: effectGround
---

# effectGround

<a name="EffectGround"></a>

## EffectGround

**Kind**: global class  
<a name="new_EffectGround_new"></a>

### new EffectGround(options)

扩散特效地面

| Param                 | Type                | Description      |
| --------------------- | ------------------- | ---------------- |
| options               | <code>object</code> | 参数             |
| options.name          | <code>string</code> | 要素名称         |
| options.radius        | <code>number</code> | 地面半径         |
| options.speed         | <code>number</code> | 扩散速度         |
| options.position      | <code>Array</code>  | 地面位置坐标     |
| options.baseImageOpts | <code>object</code> | 基础颜色贴图配置 |

**运行示例**

<iframe
  :src="$withBase('/mapExamples/effectGround.html')"
  width="100%"
  height="400"
  frameborder="0"
  scrolling="No"
  leftmargin="0"
  topmargin="0"
/>

::: details 示例代码

```html
<!--
 * @Description:
 * @Autor: zwr
 * @Date: 2021-09-15 16:09:45
 * @LastEditors: wenrongz 2920356983@qq.com
 * @LastEditTime: 2023-01-15 18:59:36
-->
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta charset="utf-8" />
    <meta
      name="viewport"
      content="width=device-width, user-scalable=no, minimum-scale=1.0, maximum-scale=1.0"
    />
    <meta http-equiv="X-UA-Compatible" content="ie=edge" />
    <title>扩散地面</title>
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
        height: 500,
        composer: {
          enabled: false, // 是否开启后处理
          outlineEnabled: false, // 是否开启外轮廓高亮
          bloomRadius: 0, // 泛光半径
          bloomStrength: 0, // 泛光强度
          dofEnabled: false, // 景深
          unrealBloomEnabled: false, // 是否开启泛光
          saoEnabled: false,
          ssaoEnabled: false, // 环境光遮蔽
          ssrDistance: 0.1,
          ssrThickness: 0.018,
          ssrEnabled: false, // 是否开启环境反射
          gammaEnabled: false,
          smaaEnabled: true
        }
      });
      window.viewer = viewer;

      viewer.camera.near = 0.01;
      viewer.camera.far = 50000;

      viewer.ambientLight.visible = false; // 隐藏基础灯光

      // 场景灯光
      const hemiLight = new ftthree.HemisphereLight(0xffffff, 0xffffff);
      viewer.scene.add(hemiLight);
      const skySphereBox = ftthree.SkyUtils.createSphereSkyBox(
        3000,
        'http://10.0.3.10/ftthree/skybox/27.jpg'
      ).then(skySphereBox => {
        skySphereBox.name = 'skybox';
        viewer.scene.add(skySphereBox);
      });

      //
      const lightBlue = [
        {
          code: 'g1648710934744',
          name: '特效地面1620697703762',
          url: 'http://10.0.3.10/ftthree/ground/lightBlue/icon_20210625174703331_294105.png',
          color: 'rgba(50,138,207,1)',
          opacity: 1,
          maskUrl: 'http://10.0.3.10/ftthree/ground/lightBlue/systemIcons/光1.png',
          flowColor: 'rgba(121,255,217,1)',
          glowFactor: 8.7,
          animationSpeed: 1,
          groundClearance: -1,
          repeatFactorX: 10,
          repeatFactorY: 10
        },
        {
          code: 'g1648710934744',
          name: '特效地面1624614663498',
          url: 'http://10.0.3.10/ftthree/ground/lightBlue/icon_20210625175116741_958937.png',
          color: 'rgba(43,76,145,1)',
          opacity: 0,
          maskUrl: 'http://10.0.3.10/ftthree/ground/lightBlue/systemIcons/光1.png',
          flowColor: 'rgba(134,255,236,1)',
          glowFactor: 7.9,
          animationSpeed: 0.5,
          groundClearance: -1,
          repeatFactorX: 20,
          repeatFactorY: 20
        },
        {
          code: 'g1648710934744',
          name: '特效地面1624614711238',
          url: 'http://10.0.3.10/ftthree/ground/lightBlue/icon_20210418125256801_956034.png',
          color: 'rgba(139,255,255,1)',
          opacity: 0.54,
          maskUrl: 'http://10.0.3.10/ftthree/ground/lightBlue/systemIcons/光1.png',
          flowColor: 'rgba(110,255,255,1)',
          glowFactor: 7.6,
          animationSpeed: 1,
          groundClearance: -1,
          repeatFactorX: 3,
          repeatFactorY: 3
        },
        {
          code: 'g1648782522384',
          name: '特效地面1648782522384',
          url: 'http://10.0.3.10/ftthree/ground/lightBlue/systemIcons/地板面02.png',
          color: '#ffffff',
          opacity: 0.04,
          repeatFactor: 30,
          repeatFactorX: 20,
          repeatFactorY: 20,
          maskUrl: 'http://10.0.3.10/ftthree/ground/lightBlue/systemIcons/光1.png',
          flowColor: '#ffffff',
          glowFactor: 0,
          animationSpeed: 1,
          groundClearance: -1
        }
      ];

      const blackGold = [
        {
          code: 'g1648710934744',
          name: '特效地面1620697703762',
          url: 'http://10.0.3.10/ftthree/ground/blackGold/icon_20210625174703331_294105.png',
          color: 'rgba(50,138,207,1)',
          opacity: 1,
          maskUrl: 'http://10.0.3.10/ftthree/ground/blackGold/systemIcons/光1.png',
          flowColor: 'rgba(121,255,217,1)',
          glowFactor: 8.7,
          animationSpeed: 1,
          groundClearance: -1,
          repeatFactorX: 10,
          repeatFactorY: 10
        },
        {
          code: 'g1648710934744',
          name: '特效地面1624614479485',
          url: 'http://10.0.3.10/ftthree/ground/blackGold/icon_20210625174822322_937383.png',
          color: 'rgba(50,138,207,1)',
          opacity: 0,
          maskUrl: 'http://10.0.3.10/ftthree/ground/blackGold/systemIcons/光1.png',
          flowColor: 'rgba(133,255,255,1)',
          glowFactor: 3.9,
          animationSpeed: 0.5,
          groundClearance: 0,
          repeatFactorX: 10,
          repeatFactorY: 10
        },
        {
          code: 'g1648710934744',
          name: '特效地面1624614663498',
          url: 'http://10.0.3.10/ftthree/ground/blackGold/icon_20210625175116741_958937.png',
          color: 'rgba(43,76,145,1)',
          opacity: 0,
          maskUrl: 'http://10.0.3.10/ftthree/ground/blackGold/systemIcons/光1.png',
          flowColor: 'rgba(134,255,236,1)',
          glowFactor: 7.9,
          animationSpeed: 0.5,
          groundClearance: -1,
          repeatFactorX: 20,
          repeatFactorY: 20
        },
        {
          code: 'g1648710934744',
          name: '特效地面1624614711238',
          url: 'http://10.0.3.10/ftthree/ground/blackGold/icon_20210625175205515_73731.png',
          color: 'rgba(51,120,183,1)',
          opacity: 1,
          maskUrl: 'http://10.0.3.10/ftthree/ground/blackGold/systemIcons/光1.png',
          flowColor: '#ffffff',
          glowFactor: 0,
          animationSpeed: 1,
          groundClearance: -1,
          repeatFactorX: 20,
          repeatFactorY: 20
        },
        {
          code: 'g1648710934744',
          name: '特效地面1642833955417',
          url: 'http://10.0.3.10/ftthree/ground/blackGold/icon_20210407163008223_378401.png',
          color: 'rgba(24,24,24,1)',
          opacity: 0.97,
          repeatFactorX: 10,
          repeatFactorY: 10,
          maskUrl: 'http://10.0.3.10/ftthree/ground/blackGold/systemIcons/光1.png',
          flowColor: '#ffffff',
          glowFactor: 0,
          animationSpeed: 1,
          groundClearance: -3
        },
        {
          code: 'g1648710934744',
          name: '特效地面1642834096513',
          url: 'http://10.0.3.10/ftthree/ground/blackGold/systemIcons/地板面02.png',
          color: 'rgba(8,13,22,1)',
          opacity: 0.6,
          repeatFactorX: 10,
          repeatFactorY: 10,
          maskUrl: 'http://10.0.3.10/ftthree/ground/blackGold/systemIcons/光1.png',
          flowColor: '#ffffff',
          glowFactor: 0,
          animationSpeed: 1,
          groundClearance: -3
        }
      ];

      const blue = [
        {
          code: 'g1648710052168',
          name: '小框框',
          url: 'http://10.0.3.10/ftthree/ground/blue/icon_20220311102510983_318887.png',
          color: 'rgba(54,215,255,1)',
          opacity: 0.26,
          maskUrl: 'http://10.0.3.10/ftthree/ground/blue/systemIcons/光1.png',
          flowColor: 'rgba(18,208,255,1)',
          glowFactor: 6.4,
          animationSpeed: 0.5,
          groundClearance: -1,
          repeatFactorX: 5,
          repeatFactorY: 5
        },
        {
          code: 'g1648710052168',
          name: '格子',
          url: 'http://10.0.3.10/ftthree/ground/blue/icon_20211208112842284_782756.png',
          color: '#ffffff',
          opacity: 0.2,
          maskUrl: 'http://10.0.3.10/ftthree/ground/blue/systemIcons/光1.png',
          flowColor: 'rgba(196,149,255,1)',
          glowFactor: 5.2,
          animationSpeed: 0.5,
          groundClearance: 1,
          repeatFactorX: 10,
          repeatFactorY: 10
        },
        {
          code: 'g1648710052168',
          name: '条纹',
          url: 'http://10.0.3.10/ftthree/ground/blue/icon_20211208113649396_976985.png',
          color: '#ffffff',
          opacity: 0.5,
          maskUrl: 'http://10.0.3.10/ftthree/ground/blue/systemIcons/光1.png',
          flowColor: 'rgba(117,255,249,1)',
          glowFactor: 0,
          animationSpeed: 1,
          groundClearance: 1,
          repeatFactorX: 5,
          repeatFactorY: 5
        },
        {
          code: 'g1648710052168',
          name: '格子2',
          url: 'http://10.0.3.10/ftthree/ground/blue/icon_20211208112842284_782756.png',
          color: 'rgba(66,113,211,1)',
          opacity: 0.2,
          maskUrl: 'http://10.0.3.10/ftthree/ground/blue/systemIcons/光1.png',
          flowColor: '#ffffff',
          glowFactor: 0,
          animationSpeed: 0.6,
          groundClearance: -2,
          repeatFactorX: 10,
          repeatFactorY: 10
        },
        {
          code: 'g1648710052168',
          name: '小点点',
          url: 'http://10.0.3.10/ftthree/ground/blue/icon_20220311102341689_994426.png',
          color: '#ffffff',
          opacity: 0,
          maskUrl: 'http://10.0.3.10/ftthree/ground/blue/systemIcons/光1.png',
          flowColor: 'rgba(208,253,255,1)',
          glowFactor: 10,
          animationSpeed: 0.5,
          groundClearance: -2,
          repeatFactorX: 5,
          repeatFactorY: 5
        }
      ];
      const honeyCumb = [
        {
          code: 'g1648710052168',
          name: '小框框',
          url: 'http://10.0.3.10/ftthree/ground/blue/icon_20220311102510983_318887.png',
          color: 'rgba(54,215,255,1)',
          opacity: 0.26,
          maskUrl: 'http://10.0.3.10/ftthree/ground/blue/systemIcons/光1.png',
          flowColor: 'rgba(18,208,255,1)',
          glowFactor: 6.4,
          animationSpeed: 0.5,
          groundClearance: -1,
          repeatFactorX: 5,
          repeatFactorY: 5
        },
        {
          code: 'g1648710052168',
          name: '格子',
          url: 'http://10.0.3.10/ftthree/ground/honeycomb/111.png',
          color: '#ffffff',
          opacity: 0.2,
          maskUrl: 'http://10.0.3.10/ftthree/ground/blue/systemIcons/光1.png',
          flowColor: '#8effff',
          glowFactor: 5.2,
          animationSpeed: 0.5,
          groundClearance: 1,
          repeatFactorX: 10,
          repeatFactorY: 10
        },
        {
          code: 'g1648710052168',
          name: '条纹',
          url: 'http://10.0.3.10/ftthree/ground/blue/icon_20211208113649396_976985.png',
          color: '#ffffff',
          opacity: 0.5,
          maskUrl: 'http://10.0.3.10/ftthree/ground/blue/systemIcons/光1.png',
          flowColor: 'rgba(117,255,249,1)',
          glowFactor: 0,
          animationSpeed: 1,
          groundClearance: 1,
          repeatFactorX: 5,
          repeatFactorY: 5
        },
        {
          code: 'g1648710052168',
          name: '格子2',
          url: 'http://10.0.3.10/ftthree/ground/blue/icon_20211208112842284_782756.png',
          color: 'rgba(66,113,211,1)',
          opacity: 0.2,
          maskUrl: 'http://10.0.3.10/ftthree/ground/blue/systemIcons/光1.png',
          flowColor: '#ffffff',
          glowFactor: 0,
          animationSpeed: 0.6,
          groundClearance: -2,
          repeatFactorX: 10,
          repeatFactorY: 10
        },
        {
          code: 'g1648710052168',
          name: '小点点',
          url: 'http://10.0.3.10/ftthree/ground/blue/icon_20220311102341689_994426.png',
          color: '#ffffff',
          opacity: 0,
          maskUrl: 'http://10.0.3.10/ftthree/ground/blue/systemIcons/光1.png',
          flowColor: 'rgba(208,253,255,1)',
          glowFactor: 10,
          animationSpeed: 0.5,
          groundClearance: -2,
          repeatFactorX: 5,
          repeatFactorY: 5
        }
      ];

      const ground = new ftthree.EffectGround({
        name: 'effectGround',
        radius: 500,
        speed: 0.05,
        baseImageOpts: blue
      });
      viewer.addEntityLayer([ground], 'effect1');

      const gui = new dat.GUI();
      const params = {
        type: 'blue'
      };
      const paramsKey = {
        blackGold: blackGold,
        lightBlue: lightBlue,
        blue: blue,
        蜂窝扫光: honeyCumb
      };
      gui.add(params, 'type', ['blackGold', 'lightBlue', 'blue', '蜂窝扫光']).onChange(value => {
        viewer.removeEntityLayer('effect1');
        const ground = new ftthree.EffectGround({
          name: 'effectGround',
          radius: 500,
          speed: 0.05,
          baseImageOpts: paramsKey[value]
        });
        viewer.addEntityLayer([ground], 'effect1');
      });
    </script>
  </body>
</html>
```

:::
