<!--
 * @Author: wenrongz 2920356983@qq.com
 * @Date: 2022-05-06 10:55:43
 * @LastEditors: wenrongz 2920356983@qq.com
 * @LastEditTime: 2023-03-31 14:23:44
 * @FilePath: \ftthree\documentation\code\README.md
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
-->

# fte 开发文档

- [fte 开发文档](#fte-开发文档)
  - [基础类](#基础类)
  - [环境设置](#环境设置)
  - [图层类](#图层类)
  - [镜头控制类](#镜头控制类)
  - [效果类](#效果类)
  - [天气变化](#天气变化)
  - [信息控制](#信息控制)
  - [动画](#动画)

## 基础类

| 序号 |                                     内容                                     |         说明         |
| ---- | :--------------------------------------------------------------------------: | :------------------: |
| 1    |                   [new ftThree.Viewer](./Viewer/viewer.md)                   |     快速创建场景     |
| 2    | [new ftThree.Viewer(container, {config: sceneConfig)](./Viewer/loadScene.md) | 通过配置文件载入场景 |

## 环境设置

| 序号 |                          内容                          |    说明    |
| ---- | :----------------------------------------------------: | :--------: |
| 1    |      [new ftThree.SkyUtils](./Viewer/skyUtils.md)      |  天空盒子  |
| 2    |  [new ftThree.Composer](./Postprocessing/composer.md)  | 后期处理类 |
| 3    |        [viewer.environmentHDR](./Viewer/hdr.md)        |   hdr 类   |
| 4    | [new ftThree.LightController](./Environment/light.md)  |  光源调节  |
| 5    |    [new ftThree.BackGround](./Viewer/backGround.md)    | 场景背景类 |
| 6    | [new ftThree.FogController](./Viewer/fogController.md) |  雾控制器  |

## 图层类

| 序号 |                          内容                           |      说明      |
| ---- | :-----------------------------------------------------: | :------------: |
| 1    |    [new ftThree.GlbLayer](./LoadService/glbLayer.md)    |   glb 图层类   |
| 2    | [new ftThree.Tile3dLayer](./LoadService/tile3dLayer.md) | tileset 图层类 |

---

## 镜头控制类

| 序号 |                                     内容                                      |            说明            |
| ---- | :---------------------------------------------------------------------------: | :------------------------: |
| 1    |         [new ftThree.FTCameraControls](./Viewer/ftCameraControls.md)          |         相机控制器         |
| 2    |         [new ftThree.AnimationManager](./Viewer/animationManager.md)          |       全局动画管理器       |
| 3    |      [new ftThree.CollisionController](./Control/collisionController.md)      | 基于八叉树的碰撞检测控制器 |
| 5    | [new ftThree.FirstPersonCameraControl](./Control/firstPersonCameraControl.md) |        第一人称控制        |

---

## 效果类

| 序号 |                       内容                       |       说明       |
| ---- | :----------------------------------------------: | :--------------: |
| 1    |    [Reflector](./Postprocessing/reflector.md)    |     环境反射     |
| 2    |      [Outline](./Postprocessing/outLine.md)      | 轮廓高亮效果设置 |
| 3    |        [Bloom](./Postprocessing/bloom.md)        |     泛光设置     |
| 4    |          [Sao](./Postprocessing/sao.md)          |     sao 设置     |
| 5    |         [Ssao](./Postprocessing/ssao.md)         |  环境光遮蔽设置  |
| 6    |       [FocusPass](./Postprocessing/dof.md)       |     景深模糊     |
| 7    | [groundMirror](./Postprocessing/groundMirror.md) |     镜面反射     |
| 7    |        [LutPass](./Postprocessing/lut.md)        |     LUT 滤镜     |

## 天气变化

| 序号 |                         内容                          |     说明      |
| ---- | :---------------------------------------------------: | :-----------: |
| 1    | [DayNightConvert](./WeatherChange/dayNightConvert.md) |   昼夜变换    |
| 2    |         [Weather](./Entity/Point/weather.md)          | 下雨/下雪天气 |

## 信息控制

| 序号 |                    内容                     |      说明      |
| ---- | :-----------------------------------------: | :------------: |
| 1    | [CSS3dBoard](./Entity/Other/CSS3dBoard.md/) | css3d 窗口渲染 |

## 模型动画

| 序号 |                                内容                                |   说明   |
| ---- | :----------------------------------------------------------------: | :------: |
| 1    | [new ftThree.PerspectiveMode](./Postprocessing/perspectiveMode.md) | 透视模式 |
| 2    |          [new ftThree.WalkMan](./LoadService/walkman.md)           | 行走模式 |
| 3    |     [new ftThree.buildingSplit](./Animation/buildingSplit.md)      | 楼层拆分 |
| 4    |      [new ftThree.ModelExplode](./Animation/modelExplode.md)       | 模型爆炸 |

## 触发事件

| 序号 |                      内容                      |      说明      |
| ---- | :--------------------------------------------: | :------------: |
| 1    | [new ftThree.RayHandle](./Handle/rayHandle.md) | 鼠标触发事件类 |

## 特效

| 序号 |                                 内容                                  |       说明       |
| ---- | :-------------------------------------------------------------------: | :--------------: |
| 1    |            [new ftThree.Marker](./Entity/Point/marker.md)             |    精灵图标类    |
| 2    |          [new ftThree.LineText](./Entity/Point/lineText.md)           |     线性文字     |
| 3    |         [new ftThree.SpriteLine](./Entity/Line/spriteLine.md)         |  贴图道路流动线  |
| 4    |        [new ftThree.TextureLine](./Entity/Line/textureLine.md)        |     贴图飞线     |
| 5    |  [new ftThree.FlowGlowPlaneLine](./Entity/Line/flowGlowPlaneLine.md)  |    发光流动线    |
| 6    |         [new ftThree.ftHeatMap](./Entity/Plane/ftHeatMap.md)          |      热力图      |
| 7    |    [new ftThree.GridHeatMap](./Entity/PolyExtruded/gridHeatmap.md)    |    网格热力图    |
| 8    |             [new ftThree.Ocean](./Entity/Plane/ocean.md)              |     海洋材质     |
| 9    |             [new ftThree.River](./Entity/Plane/river.md)              |       河流       |
| 10   |          [new ftThree.SoildLine](./Entity/Line/soildLine.md)          |     道路实线     |
| 11   | [new ftThree.FlowTrailPlaneLine](./Entity/Line/flowTrailPlaneLine.md) |   道路流动线 2   |
| 12   |         [new ftThree.RepeatWall](./Entity/Line/repeatWall.md)         |   重复贴图围墙   |
| 13   |         [new ftThree.RippleWall](./Entity/Line/rippleWall.md)         |     上升围墙     |
| 14   |         [new ftThree.PlaneWebm](./Entity/Plane/planeWebm.md)          |     视频纹理     |
| 15   |         [new ftThree.RiseCloud](./Entity/Point/riseCloud.md)          |     上升粒子     |
| 16   |    [new ftThree.ElectricShield](./Entity/Other/electricShield.md)     |    电流发光罩    |
| 17   |      [new ftThree.EffectGround](./Entity/Plane/effectGround.md)       | 网格地面扩散特效 |
| 18   |         [new ftThree.SkyFlyLine](./Entity/Line/skyFlyLine.md)         |     上升飞线     |
| 19   |        [new ftThree.ExplodeLight](./Animation/explodeLight.md)        |    爆炸光特效    |

## 3d 真实地球组件

| 序号 |                               内容                                |   说明   |
| ---- | :---------------------------------------------------------------: | :------: |
| 1    |       [new ftThree.RealEarth](./Entity/Sphere/realEarth.md)       | 真实地球 |
| 2    | [new ftThree.AtmosphereInner](./Entity/Sphere/atmosphereInner.md) | 大气层内 |
| 3    |      [new ftThree.Atmosphere](./Entity/Sphere/atmosphere.md)      |  大气层  |
| 4    | [new ftThree.TechnologyCloud](./Entity/Sphere/technolgyCloud.md)  | 科技感云 |

## 增值套件

| 序号 |                         内容                          |  说明  |
| ---- | :---------------------------------------------------: | :----: |
| 1    | [new ftThree.DigitalHuman](./Animation/digitalMan.md) | 数字人 |
