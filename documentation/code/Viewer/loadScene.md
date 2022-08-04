---
title: viewer
---

# viewer

<a name="Viewer"></a>

## Viewer

**Kind**: global class

- [Viewer](#Viewer)
  - [new Viewer(dom, options)](#new_Viewer_new)

<a name="new_Viewer_new"></a>

### new Viewer(dom, {config:sceneConfigs})

通过传入场景配置 json,渲染所配置场景

**Returns**: [<code>Viewer</code>](#Viewer) - 返回场景 viewer

| Param   | Description        |
| ------- | ------------------ |
| dom     | dom 元素或者 domid |
| options | 场景初始化参数     |

## **运行示例**

<iframe
  :src="$withBase('/mapExamples/loadConfig.html')"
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
 * @Autor: xjh
 * @Date: 2022-05-27 17:58:13
 * @LastEditors: wenrongz 2920356983@qq.com
 * @LastEditTime: 2022-08-04 11:02:49
-->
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
      const params = {
        theme: 0
      };
      const sceneConfig = {
        staticSourceUrl: `http://10.0.3.10/fte_api_assets`,
        themeConfig: [
          {
            // 相机配置
            cameraConfig: {
              from: {
                position: [-1721.2224181328459, 1895.346571165229, 45412.592934952685],
                target: [-514.3766076196107, -1358.8031542044607, 39317.66189111879]
              },
              to: {
                position: [-1342.55364603493, 980.3668148296898, 42926.2581690728],
                target: [-514.260610555416, -984.1802301969516, 39554.24929623448]
              },
              maxDistance: 3000,
              dollySpeed: 0.05,
              truckSpeed: 1,
              polarRotateSpeed: 1,
              azimuthRotateSpeed: 1,
              dampingFactor: 0.5,
              draggingDampingFactor: 0.25,
              near: 1,
              far: 50000
            },
            environment: {
              renderer: {
                isAmientLight: true,
                intensity: 1.5,
                exposure: 1,
                shadowEnabled: true // 是否开启阴影
              },
              lights: [
                {
                  type: 'amientLight',
                  intensity: 0.2,
                  color: 0xffffff,
                  visible: true
                },
                {
                  name: 'directionalLight1',
                  type: 'directionalLight',
                  color: 0xffffff,
                  intensity: 10,
                  position: {
                    x: 7000,
                    y: 40000,
                    z: 10000
                  },
                  isCastShadow: false,
                  isHelper: false
                }
              ],
              skybox: {
                isVisible: true,
                radius: 6000,
                texture: '../assets/images/earthSource/night6.jpg',
                isUpdate: true,
                position: {
                  x: 0,
                  y: 0,
                  z: 40000
                }
              },
              fog: {
                isOpen: true,
                color: 0x4a90e2,
                near: 100,
                far: 10000
                // density: 0.00002
              },
              postProcessing: {
                enabled: true, // 是否开启后处理
                outlineEnabled: false, // 是否开启外轮廓高亮
                bloomRadius: 0.01, // 泛光半径
                bloomStrength: 0.05, // 泛光强度
                dofEnabled: false, // 景深
                unrealBloomEnabled: true, // 是否开启泛光
                saoEnabled: false,
                fxaaEnabled: false, // 是否开启抗锯齿
                ssaoEnabled: false, // 环境光遮蔽
                ssrDistance: 0,
                ssrThickness: 0,
                ssrEnabled: false, // 是否开启环境反射
                gammaEnabled: false,
                smaaEnabled: true
              }
            },
            models: [
              {
                key: 'peilou',
                url: `/model/dachangjing.glb`,
                depthTestState: true,
                depthWrite: true,
                isBloom: false,
                castShadow: false,
                receiveShadow: false,
                transparent: true,
                position: [0, 0, 40000],
                opacity: 1.0,
                scale: [1, 1, 1],
                rotate: [0, 0, 0],
                envmapUrl: [],
                envMapIntensity: 1,
                bloomList: []
              },
              {
                key: 'daolu_feixian',
                url: `/model/daolu_feixian.glb`,
                depthTestState: true,
                depthWrite: true,
                isBloom: true,
                castShadow: false,
                receiveShadow: true,
                transparent: true,
                alphaTest: 0.2,
                position: [0, 30, 40000],
                opacity: 1.0,
                uvMap: [
                  {
                    name: `SM_daolul_feixian_H_4`,
                    offset: {
                      x: 0,
                      y: -0.007
                    }
                  },
                  {
                    name: `SM_daolul_feixian_L_4`,
                    offset: {
                      x: 0,
                      y: -0.007
                    }
                  }
                ],
                scale: [1, 1, 1],
                rotate: [0, 0, 0],
                envmapUrl: [],
                envMapIntensity: 1,
                bloomList: []
              },
              {
                key: 'daolu_feixian_lu',
                url: `/model/daolu_feixian_lu.glb`,
                depthTestState: true,
                depthWrite: true,
                isBloom: false,
                castShadow: false,
                receiveShadow: false,
                transparent: true,
                position: [0, 0, 40000],
                opacity: 1.0,
                scale: [1, 1, 1],
                rotate: [0, 0, 0],
                envmapUrl: [],
                envMapIntensity: 1,
                bloomList: []
              },
              {
                key: '1haogongdi',
                url: `/model/1haogongdi.glb`,
                depthTestState: true,
                depthWrite: true,
                isBloom: true,
                castShadow: false,
                receiveShadow: false,
                transparent: true,
                position: [0, 0, 40000],
                opacity: 1.0,
                scale: [1, 1, 1],
                rotate: [0, 0, 0],
                envmapUrl: [],
                envMapIntensity: 1,
                bloomList: []
              },
              {
                key: '2haogongdi',
                url: `/model/2haogongdi.glb`,
                depthTestState: true,
                depthWrite: true,
                isBloom: true,
                castShadow: false,
                receiveShadow: false,
                transparent: true,
                position: [0, 0, 40000],
                opacity: 1.0,
                alphaTest: 0.2,
                scale: [1, 1, 1],
                rotate: [0, 0, 0],
                envmapUrl: [],
                envMapIntensity: 1,
                bloomList: []
              },
              {
                key: '3haogongdi',
                url: `/model/3haogongdi.glb`,
                depthTestState: true,
                depthWrite: true,
                isBloom: true,
                castShadow: false,
                receiveShadow: false,
                transparent: true,
                position: [0, 0, 40000],
                alphaTest: 0.2,
                opacity: 1.0,
                scale: [1, 1, 1],
                rotate: [0, 0, 0],
                envmapUrl: [],
                envMapIntensity: 1,
                bloomList: []
              },
              {
                key: 'dachangjing_dm',
                url: `/model/dachangjing_dm.glb`,
                depthTestState: true,
                depthWrite: true,
                isBloom: false,
                castShadow: false,
                receiveShadow: false,
                transparent: false,
                position: [0, 0, 40000],
                opacity: 0,
                scale: [1, 1, 1],
                rotate: [0, 0, 0],
                envmapUrl: [],
                envMapIntensity: 1,
                bloomList: []
              }
            ],
            effects: [
              {
                type: 'reflector',
                options: {
                  name: 'mirrorPlane',
                  position: [0, -0.1, 40000],
                  radius: 6000
                }
              },
              {
                type: 'sprites',
                options: {
                  name: 'oneSiteLabel',
                  img: `http://10.0.3.10/fc_gongdiIOC/source/1号工地-2.png`,
                  position: [-978.8652483189078, 300, 41059.12084409611],
                  scale: [200, 100, 100],
                  isClick: true,
                  isBloom: true
                }
              },
              {
                type: 'sprites',
                options: {
                  name: 'twoSiteLabel',
                  img: `http://10.0.3.10/fc_gongdiIOC/source/twoSite.png`,
                  position: [-1071.619987805638, 350, 40018.67400782682],
                  scale: [200, 100, 100],
                  isClick: false,
                  isBloom: true
                }
              },
              {
                type: 'sprites',
                options: {
                  name: 'threeSiteLabel',
                  img: `http://10.0.3.10/fc_gongdiIOC/source/threeSite.png`,
                  position: [183.95970143096554, 300, 40755.94624341792],
                  scale: [200, 100, 100],
                  isClick: false,
                  isBloom: true
                }
              }
            ]
          },
          {
            // 相机配置
            cameraConfig: {
              from: {
                position: [70.7177845460827, 358.4189538540448, 507.27946570796786],
                target: [61.12420692909177, -5.7323381878088995, 5.118838819096918]
              },
              to: {
                position: [64.96275768090192, 239.87799452858323, 309.31305478256184],
                target: [61.124206929091784, -5.7323381878088995, 5.118838819096918]
              },
              maxDistance: 23000, // 相机最远距离
              dollySpeed: 0.2, // 滚轮速度
              truckSpeed: 0.3, // 拖动速度
              polarRotateSpeed: 0.1, // 极转速度
              azimuthRotateSpeed: 0.1, // 方位角旋转速度
              dampingFactor: 0.8, // 阻力系数
              draggingDampingFactor: 0.25, // 拖动阻尼系数
              near: 1,
              far: 50000
            },
            // 场景基础环境
            environment: {
              renderer: {
                isAmientLight: true,
                intensity: 1.5,
                exposure: 0.5,
                shadowEnabled: true // 是否开启阴影
              },
              // 灯光
              lights: [
                {
                  type: 'amientLight',
                  intensity: 0.2,
                  color: 0xffffff,
                  visible: true
                },
                {
                  name: 'spotLight1',
                  type: 'spotLight',
                  color: 0x96a69c,
                  intensity: 4,
                  position: {
                    x: -350,
                    y: 500,
                    z: 300
                  },
                  isCastShadow: true,
                  distance: 30000,
                  isHelper: false
                },
                {
                  name: 'spotLight2',
                  type: 'spotLight',
                  color: 0xd9edff,
                  intensity: 0.5,
                  position: {
                    x: -350,
                    y: 400,
                    z: 200
                  },
                  isCastShadow: false,
                  distance: 8000,
                  isHelper: false
                }
              ],
              // 天空盒子
              skybox: {
                isVisible: true,
                radius: 5000,
                texture: '../assets/images/earthSource/night6.jpg',
                isUpdate: true,
                startPolarAngle: 0,
                polarAngle: Math.PI,
                color: '#ffffff',
                position: {
                  x: 0,
                  y: 0,
                  z: 0
                }
              },
              // 雾化
              fog: {
                isOpen: false,
                color: 0x0b1550,
                near: 1,
                far: 10000
              },
              postProcessing: {
                enabled: false, // 是否开启后处理
                outlineEnabled: false, // 是否开启外轮廓高亮
                bloomRadius: 0, // 泛光半径
                bloomStrength: 5, // 泛光强度
                dofEnabled: false, // 景深
                unrealBloomEnabled: false, // 是否开启泛光
                saoEnabled: false,
                fxaaEnabled: false, // 是否开启抗锯齿
                ssaoEnabled: false, // 环境光遮蔽
                ssrDistance: 0,
                ssrThickness: 0,
                ssrEnabled: false, // 是否开启环境反射
                gammaEnabled: false,
                smaaEnabled: false
              }
            },
            models: [
              {
                key: 'cS_car',
                url: `/model/gongdi/che.glb`,
                depthTestState: true,
                depthWrite: true,
                isBloom: false,
                castShadow: true,
                receiveShadow: false,
                transparent: false,
                uvMap: [
                  {
                    name: `che_UV`,
                    offset: {
                      x: -0.003,
                      y: 0
                    }
                  }
                ],
                opacity: 0,
                scale: [1, 1, 1],
                rotate: [0, 0, 0],
                envmapUrl: [],
                envMapIntensity: 1,
                bloomList: []
              },
              {
                key: 'cS_diaota',
                url: `/model/gongdi/diaota.glb`,
                depthTestState: true,
                depthWrite: true,
                isBloom: true,
                castShadow: true,
                receiveShadow: false,
                transparent: false,
                opacity: 0,
                scale: [1, 1, 1],
                rotate: [0, 0, 0],
                envmapUrl: [],
                envMapIntensity: 1,
                bloomList: []
              },
              {
                key: 'cS_lvwang',
                url: `/model/gongdi/lvwang.glb`,
                depthTestState: true,
                depthWrite: true,
                isBloom: false,
                castShadow: true,
                receiveShadow: true,
                transparent: true,
                opacity: 1.0,
                scale: [1, 1, 1],
                rotate: [0, 0, 0],
                envmapUrl: [],
                envMapIntensity: 1,
                bloomList: []
              },
              {
                key: 'cS_jzbox',
                url: `/model/gongdi/JZ_box.glb`,
                depthTestState: true,
                depthWrite: true,
                isBloom: false,
                castShadow: true,
                receiveShadow: true,
                transparent: true,
                opacity: 0,
                envmapUrl: [],
                envMapIntensity: 1,
                bloomList: []
              },
              {
                key: 'cS_peilou',
                url: `/model/gongdi/peilou.glb`,
                depthTestState: true,
                depthWrite: true,
                isBloom: false,
                castShadow: false,
                receiveShadow: false,
                transparent: true,
                opacity: 1.0,
                envmapUrl: [],
                envMapIntensity: 1,
                bloomList: []
              },
              {
                key: 'cS_shengjiangji',
                url: `/model/gongdi/shengjiangji.glb`,
                depthTestState: true,
                depthWrite: true,
                isBloom: true,
                castShadow: true,
                receiveShadow: false,
                transparent: false,
                opacity: 0,
                scale: [1, 1, 1],
                rotate: [0, 0, 0],
                envmapUrl: [
                  '/source/right.jpg',
                  '/source/left.jpg',
                  '/source/back.jpg',
                  '/source/front.jpg',
                  '/source/top.jpg',
                  '/source/bottom.jpg'
                ],
                envMapIntensity: 1,
                bloomList: []
              },
              {
                key: 'cS_shu',
                url: `/model/gongdi/shu.glb`,
                depthTestState: true,
                depthWrite: false,
                isBloom: false,
                castShadow: true,
                receiveShadow: false,
                transparent: true,
                opacity: 1.0,
                scale: [1, 1, 1],
                rotate: [0, 0, 0],
                envmapUrl: [],
                envMapIntensity: 1,
                bloomList: []
              },
              {
                key: 'cS_zhenghe',
                url: `/model/gongdi/zhenghe.glb`,
                depthTestState: true,
                depthWrite: true,
                isBloom: true,
                castShadow: true,
                receiveShadow: true,
                transparent: false,
                opacity: 0,
                scale: [1, 1, 1],
                rotate: [0, 0, 0],
                envmapUrl: [],
                envMapIntensity: 1,
                bloomList: []
              },
              {
                key: 'cS_zhuzi',
                url: `/model/gongdi/zhuzi.glb`,
                depthTestState: true,
                depthWrite: true,
                isBloom: true,
                castShadow: true,
                receiveShadow: true,
                transparent: false,
                opacity: 0,
                scale: [1, 1, 1],
                rotate: [0, 0, 0],
                envmapUrl: [],
                envMapIntensity: 1,
                bloomList: []
              },
              {
                key: 'cS_dimian',
                url: `/model/gongdi/dimian.glb`,
                depthTestState: true,
                depthWrite: true,
                isBloom: false,
                castShadow: false,
                receiveShadow: true,
                transparent: false,
                opacity: 0,
                scale: [1, 1, 1],
                rotate: [0, 0, 0],
                envmapUrl: [],
                envMapIntensity: 1,
                bloomList: []
              },
              {
                key: 'cS_dimian_da',
                url: `/model/gongdi/dimian_da.glb`,
                depthTestState: true,
                depthWrite: true,
                isBloom: false,
                castShadow: false,
                receiveShadow: true,
                transparent: false,
                opacity: 0,
                scale: [1, 1, 1],
                rotate: [0, 0, 0],
                envmapUrl: [],
                envMapIntensity: 1,
                bloomList: []
              },
              {
                key: 'cS_di_houdu',
                url: `/model/gongdi/GD_di_houdu.glb`,
                depthTestState: true,
                depthWrite: true,
                isBloom: false,
                castShadow: true,
                receiveShadow: true,
                transparent: false,
                opacity: 0,
                scale: [1, 1, 1],
                rotate: [0, 0, 0],
                envmapUrl: [],
                envMapIntensity: 1,
                bloomList: []
              },
              {
                key: 'cS_di_jt',
                url: `/model/gongdi/GD_di_jt.glb`,
                depthTestState: true,
                depthWrite: true,
                isBloom: false,
                castShadow: true,
                receiveShadow: true,
                transparent: true,
                alphaTest: 0.2,
                uvMap: [
                  {
                    name: `pPlane33`,
                    offset: {
                      x: -0.003,
                      y: 0
                    }
                  }
                ],
                opacity: 1.0,
                scale: [1, 1, 1],
                rotate: [0, 0, 0],
                envmapUrl: [],
                envMapIntensity: 1,
                bloomList: []
              },
              {
                key: 'cS_di_tx',
                url: `/model/gongdi/GD_di_tx.glb`,
                depthTestState: true,
                depthWrite: true,
                isBloom: false,
                castShadow: true,
                receiveShadow: true,
                transparent: true,
                opacity: 1.0,
                scale: [1, 1, 1],
                rotate: [0, 0, 0],
                envmapUrl: [],
                envMapIntensity: 1,
                bloomList: []
              },
              {
                key: 'cS_FX',
                url: `/model/gongdi/GD_FX.glb`,
                depthTestState: true,
                depthWrite: true,
                isBloom: true,
                castShadow: false,
                receiveShadow: true,
                transparent: true,
                alphaTest: 0.1,
                uvMap: [
                  {
                    name: `GD_FX_H_4`,
                    offset: {
                      x: 0,
                      y: -0.003
                    }
                  },
                  {
                    name: `GD_FX_L_4`,
                    offset: {
                      x: 0,
                      y: -0.003
                    }
                  }
                ],
                opacity: 1.0,
                scale: [1, 1, 1],
                rotate: [0, 0, 0],
                envmapUrl: [],
                envMapIntensity: 1,
                bloomList: []
              },
              {
                key: 'cS_LVDI',
                url: `/model/gongdi/GD_LVDI.glb`,
                depthTestState: true,
                depthWrite: true,
                isBloom: false,
                castShadow: false,
                receiveShadow: true,
                transparent: false,
                opacity: 0,
                scale: [1, 1, 1],
                rotate: [0, 0, 0],
                envmapUrl: [],
                envMapIntensity: 1,
                bloomList: []
              },
              {
                key: 'cS_weilan',
                url: `/model/gongdi/weilan_01.glb`,
                depthTestState: true,
                depthWrite: true,
                isBloom: false,
                castShadow: true,
                receiveShadow: true,
                transparent: true,
                opacity: 1.0,
                scale: [1, 1, 1],
                rotate: [0, 0, 0],
                envmapUrl: [],
                envMapIntensity: 1,
                bloomList: []
              }
            ],
            effects: [],
            effectComposers: [],
            animations: []
          },
          {
            // 相机配置
            cameraConfig: {
              from: {
                position: [70.7177845460827, 358.4189538540448, 507.27946570796786],
                target: [61.12420692909177, -5.7323381878088995, 5.118838819096918]
              },
              to: {
                position: [72.32936429506137, 138.02271210707696, 192.33310987606234],
                target: [72.62453675174822, 59.09934082355482, -15.369025670538313]
              },
              maxDistance: 23000, // 相机最远距离
              dollySpeed: 0.3, // 拖动速度
              truckSpeed: 1, // 滚轮速度
              polarRotateSpeed: 0.1, // 极转速度
              azimuthRotateSpeed: 0.1, // 方位角旋转速度
              dampingFactor: 0.8, // 阻力系数
              draggingDampingFactor: 0.25, // 拖动阻尼系数
              near: 1,
              far: 50000
            },
            // 场景基础环境
            environment: {
              renderer: {
                isAmientLight: true,
                intensity: 1.5,
                exposure: 0.5,
                shadowEnabled: true // 是否开启阴影
              },
              // 灯光
              lights: [
                {
                  type: 'amientLight',
                  intensity: 0.2,
                  color: 0xffffff,
                  visible: true
                },
                {
                  name: 'spotLight1',
                  type: 'spotLight',
                  color: 0x96a69c,
                  intensity: 4,
                  position: {
                    x: -350,
                    y: 500,
                    z: 300
                  },
                  isCastShadow: true,
                  distance: 30000,
                  isHelper: false
                },
                {
                  name: 'spotLight2',
                  type: 'spotLight',
                  color: 0xd9edff,
                  intensity: 0.5,
                  position: {
                    x: -350,
                    y: 400,
                    z: 200
                  },
                  isCastShadow: false,
                  distance: 8000,
                  isHelper: false
                }
              ],
              // 天空盒子
              skybox: {
                isVisible: true,
                radius: 5000,
                texture: '../assets/images/earthSource/night6.jpg',
                isUpdate: true,
                startPolarAngle: 0,
                polarAngle: Math.PI,
                color: '#ffffff',
                position: {
                  x: 0,
                  y: 0,
                  z: 0
                }
              },
              // 雾化
              fog: {
                isOpen: false,
                color: 0x0b1550,
                near: 1,
                far: 10000
              },
              postProcessing: {
                enabled: false, // 是否开启后处理
                outlineEnabled: false, // 是否开启外轮廓高亮
                bloomRadius: 0, // 泛光半径
                bloomStrength: 5, // 泛光强度
                dofEnabled: false, // 景深
                unrealBloomEnabled: false, // 是否开启泛光
                saoEnabled: false,
                fxaaEnabled: false, // 是否开启抗锯齿
                ssaoEnabled: false, // 环境光遮蔽
                ssrDistance: 0,
                ssrThickness: 0,
                ssrEnabled: false, // 是否开启环境反射
                gammaEnabled: false,
                smaaEnabled: false
              }
            },
            models: [
              {
                key: 'cS_yanshi',
                url: `/model/yanshi.glb`,
                depthTestState: true,
                depthWrite: true,
                isBloom: false,
                castShadow: false,
                receiveShadow: false,
                transparent: false,
                opacity: 0,
                scale: [1, 1, 1],
                position: [59.51, 0, -285],
                rotate: [0, 1.571, 0],
                envmapUrl: [],
                envMapIntensity: 1,
                bloomList: []
              },
              {
                key: 'cS_yanshi_houdu',
                url: `/model/yanshi_houdu.glb`,
                depthTestState: true,
                depthWrite: true,
                isBloom: false,
                castShadow: true,
                receiveShadow: true,
                transparent: true,
                uvMap: [],
                opacity: 0,
                scale: [1, 1, 1],
                rotate: [0, 1.571, 0],
                position: [59.51, 0, -285],
                envmapUrl: [],
                envMapIntensity: 1,
                bloomList: []
              },
              {
                key: 'cS_SM_GC_lcx_01',
                url: `/model/SM_GC_lcx_01.glb`,
                depthTestState: true,
                depthWrite: true,
                isBloom: false,
                castShadow: false,
                receiveShadow: false,
                transparent: true,
                uvMap: [],
                // uvMap: [{ name: `SM_lcx_01_01`, offset: { x: 0, y: -0.003 } }],
                opacity: 0,
                scale: [1, 1, 1],
                rotate: [0, 1.571, 0],
                position: [59.51, 0, -285],
                envmapUrl: [],
                envMapIntensity: 1,
                bloomList: []
              },
              {
                key: 'cS_SM_GC_lcx',
                url: `/model/SM_GC_lcx.glb`,
                depthTestState: true,
                depthWrite: true,
                isBloom: false,
                castShadow: false,
                receiveShadow: false,
                transparent: true,
                uvMap: [],
                // uvMap: [{ name: `SM_lcx_01_01`, offset: { x: 0, y: -0.003 } }],
                opacity: 0,
                scale: [1, 1, 1],
                rotate: [0, 1.571, 0],
                position: [59.51, 0, -285],
                envmapUrl: [],
                envMapIntensity: 1,
                bloomList: []
              }
            ],
            effects: [],
            effectComposers: [],
            animations: []
          }
        ],
        reloadModel: true
      };
      let container = document.getElementById('three-container');
      let viewer = new ftthree.Viewer(container, {
        config: sceneConfig
      });

      const gui = new dat.GUI();
      gui.add(params, 'theme', [0, 1, 2]).onChange(function (value) {
        viewer.sceneConfig.changeTheme(value);
      });
    </script>
  </body>
</html>
```

:::
