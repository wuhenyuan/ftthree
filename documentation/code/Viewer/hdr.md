---
title: hdr
---

# hdr

<a name="EnvironmentHDR"></a>

## EnvironmentHDR

**Kind**: global class

- [EnvironmentHDR](#EnvironmentHDR)
  - [new EnvironmentHDR(opts)](#new_EnvironmentHDR_new)
  - [.getEquirectangularMapTexture(pmremGenerator, path, callback, type)](#EnvironmentHDR+getEquirectangularMapTexture) ⇒
  - [.getCubeMapTexture(pmremGenerator, paths, callback)](#EnvironmentHDR+getCubeMapTexture) ⇒

<a name="new_EnvironmentHDR_new"></a>

### new EnvironmentHDR(opts)

环境 hdr

| Param | Type            |
| ----- | --------------- |
| opts  | <code>\*</code> |

<a name="EnvironmentHDR+getEquirectangularMapTexture"></a>

### environmentHDR.getEquirectangularMapTexture(pmremGenerator, path, callback, type) ⇒

创建场景环境 hdr 图- 圆柱体 hdr

**Kind**: instance method of [<code>EnvironmentHDR</code>](#EnvironmentHDR)  
**Returns**: hdr

| Param          | Type                        | Default                      | Description                    |
| -------------- | --------------------------- | ---------------------------- | ------------------------------ |
| pmremGenerator | <code>pmremGenerator</code> |                              |                                |
| path           | <code>string</code>         |                              | hdr 路径                       |
| callback       | <code>function</code>       |                              | 回调函数                       |
| type           | <code>string</code>         | <code>&quot;hdr&quot;</code> | Hdr 类型(hdr,exr,none,neutral) |

<a name="EnvironmentHDR+getCubeMapTexture"></a>

### environmentHDR.getCubeMapTexture(pmremGenerator, paths, callback) ⇒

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
        height: 10
      });
      window.viewer = viewer;
      viewer.ambientLight.visible = false; // 隐藏基础灯光
      // 天空盒子
      ftthree.SkyUtils.createSkyFromTextures('http://10.0.3.10/ftthree/skybox/218/').then(
        texture => {
          viewer.scene.background = texture;
        }
      );
      const glbLayer = new ftthree.GlbLayer(viewer.renderer);
      glbLayer.addGltfModel(
        'http://10.0.3.10/lizhenIOC/glb/jigui.glb',
        'zhongzhuanzhan',
        null,
        (model, animation) => {
          viewer.scene.add(model);
        }
      );

      console.log(viewer.environmentHDR.pmremGenerator);

      const addHdr = (hdrURL, type) => {
        viewer.environmentHDR.getEquirectangularMapTexture(
          viewer.environmentHDR.pmremGenerator,
          hdrURL,
          envmap => {
            viewer.scene.environment = envmap;
          },
          type
        );
      };

      addHdr('http://10.0.3.10/ftthree/020.hdr', 'hdr');

      const params = {
        envMap: 'EquirectangularHDR'
      };

      const gui = new dat.GUI();
      gui
        .add(params, 'envMap', ['EquirectangularHDR', 'CUBEHDR', 'Neutral', 'footprint-court'])
        .onChange(value => {
          switch (value) {
            case 'EquirectangularHDR':
              addHdr('http://10.0.3.10/ftthree/020.hdr', 'hdr');
              break;
            case 'CUBEHDR':
              // cube hdr
              const url = 'http://10.0.3.10/lizhenIOC/hd/';
              const paths = [
                url + 'px.png',
                url + 'nx.png',
                url + 'py.png',
                url + 'ny.png',
                url + 'pz.png',
                url + 'nz.png'
              ];
              viewer.environmentHDR.getCubeMapTexture(
                viewer.environmentHDR.pmremGenerator,
                paths,
                envmap => {
                  console.log(envmap);
                  viewer.scene.environment = envmap;
                }
              );
              break;
            case 'Neutral':
              addHdr('', 'neutral');
              break;
            case 'footprint-court':
              addHdr('http://10.0.3.10/ftthree/footprint_court_2k.exr', 'exr');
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
