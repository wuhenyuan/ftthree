<!--
 * @Author: wenrongz 2920356983@qq.com
 * @Date: 2022-05-06 10:55:43
 * @LastEditors: wenrongz 2920356983@qq.com
 * @LastEditTime: 2022-08-17 11:51:26
 * @FilePath: \ftthree\documentation\code\Viewer\hdr.md
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
-->

---

## title: hdr

# hdr

<a name="EnvironmentHDR"></a>

## EnvironmentHDR

**Kind**: global class

- [EnvironmentHDR](#EnvironmentHDR)
  - [new EnvironmentHDR(opts)](#new_EnvironmentHDR_new)
  - [.getEquirectangularMapTexture(pmremGenerator, path, callback)](#EnvironmentHDR+getEquirectangularMapTexture) ⇒
  - [.getCubeMapTexture(pmremGenerator, scene, paths, callback)](#EnvironmentHDR+getCubeMapTexture) ⇒

<a name="new_EnvironmentHDR_new"></a>

### new EnvironmentHDR(opts)

环境 hdr

| Param | Type            |
| ----- | --------------- |
| opts  | <code>\*</code> |

<a name="EnvironmentHDR+getEquirectangularMapTexture"></a>

### environmentHDR.getEquirectangularMapTexture(pmremGenerator, path, callback) ⇒

创建场景环境 hdr 图- 圆柱体 hdr

**Kind**: instance method of [<code>EnvironmentHDR</code>](#EnvironmentHDR)  
**Returns**: hdr

| Param          | Type                        | Description |
| -------------- | --------------------------- | ----------- |
| pmremGenerator | <code>pmremGenerator</code> |             |
| path           | <code>string</code>         | hdr 路径    |
| callback       | <code>function</code>       | 回调函数    |

<a name="EnvironmentHDR+getCubeMapTexture"></a>

### environmentHDR.getCubeMapTexture(pmremGenerator, scene, paths, callback) ⇒

创建场景盒子环境 hdr 图

**Kind**: instance method of [<code>EnvironmentHDR</code>](#EnvironmentHDR)  
**Returns**: scene.environment

| Param          | Type                        | Description |
| -------------- | --------------------------- | ----------- |
| pmremGenerator | <code>pmremGenerator</code> |             |
| paths          | <code>string</code>         | hdr 路径    |
| callback       | <code>function</code>       | 回调函数    |

## **运行示例**

<iframe
  :src="$withBase('/mapExamples/hdr.html')"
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
    <title>hdrbox</title>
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
        height: 1000
      });
      window.viewer = viewer;
      // 天空盒子
      ftthree.SkyUtils.createSkyFromTextures('http://10.0.3.10/ftthree/skybox/218/').then(
        texture => {
          viewer.scene.background = texture;
        }
      );
      const url = 'http://10.0.3.10/ftthree/020.hdr';
      const glbLayer = new ftthree.GlbLayer();
      glbLayer.addGltfModel(
        '../assets/model/zhongzhuanzhan.glb',
        'zhongzhuanzhan',
        null,
        (model, animation) => {
          viewer.scene.add(model);
        }
      );

      const addHdr = () => {
        viewer.environmentHDR.getEquirectangularMapTexture(
          viewer.environmentHDR.pmremGenerator,
          url,
          envmap => {
            viewer.scene.environment = envmap;
          }
        );
      };

      addHdr();

      const params = {
        envMap: 'EquirectangularHDR'
      };

      const gui = new dat.GUI();
      gui.add(params, 'envMap', ['EquirectangularHDR', 'CUBEHDR']).onChange(value => {
        if (value === 'EquirectangularHDR') {
          // 环境hdr
          addHdr();
        } else if (value === 'CUBEHDR') {
          // cube hdr
          const paths = [
            '../assets/images/envmap/px.png',
            '../assets/images/envmap/nx.png',
            '../assets/images/envmap/py.png',
            '../assets/images/envmap/ny.png',
            '../assets/images/envmap/pz.png',
            '../assets/images/envmap/nz.png'
          ];
          viewer.environmentHDR.getCubeMapTexture(
            viewer.environmentHDR.pmremGenerator,
            paths,
            envmap => {
              viewer.scene.environment = envmap;
            }
          );
        }
      });
    </script>
  </body>
</html>
```

:::
