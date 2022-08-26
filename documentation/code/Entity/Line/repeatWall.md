---
title: repeatWall
---

# repeatWall

<a name="RepeatWall"></a>

## RepeatWall

**Kind**: global class  
<a name="new_RepeatWall_new"></a>

### new RepeatWall(options)

重复贴图围墙

| Param          | Type                | Description |
| -------------- | ------------------- | ----------- |
| options        | <code>object</code> |             |
| options.name   | <code>string</code> | 围墙名称    |
| options.color  | <code>string</code> | 围墙颜色    |
| options.path   | <code>Array</code>  | 围墙路径    |
| options.map    | <code>string</code> | 围墙贴图    |
| options.speed  | <code>number</code> | 围墙速度    |
| options.height | <code>number</code> | 围墙高度    |

**运行示例**

<iframe
  :src="$withBase('/mapExamples/repeatWall.html')"
  width="100%"
  height="400"
  frameborder="0"
  scrolling="No"
  leftmargin="0"
  topmargin="0"
/>

::: details 示例代码

```html
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <meta http-equiv="X-UA-Compatible" content="ie=edge" />
    <title>创建场景</title>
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
      const gui = new dat.GUI();
      const container = document.getElementById('three-container');
      const viewer = new ftthree.Viewer(container, {
        center: [0, 0],
        height: 5000
      });
      window.viewer = viewer;
      let path = [];
      path.push(new ftthree.Vector3(700, 0, 700));
      path.push(new ftthree.Vector3(700, 0, -700));
      path.push(new ftthree.Vector3(-700, 0, -700));
      path.push(new ftthree.Vector3(-700, 0, 700));
      path.push(new ftthree.Vector3(700, 0, 700));
      const wall = new ftthree.RepeatWall({
        name: 'repeatWall',
        color: '#9999FF',
        path: path,
        map: 'http://10.0.3.10/three_simple_studio/assets/images/arrow_colorful.png',
        speed: 0.05,
        height: 500
      });
      const group = new ftthree.Group();
      group.name = 'effect';
      viewer.addEntityLayer([wall], group);

      const image = new Image();
      image.src = wall.map;
      image.onload = () => {
        const repeatX = wall.trailLength / ((wall.height / image.height) * image.width);
        gui
          .add(
            {
              平铺数量: repeatX
            },
            '平铺数量',
            0,
            100.0
          )
          .onChange(function (value) {
            //设置平铺数量
            wall.entities[0].material.uniforms.repeatX.value = value;
          });
      };

      gui
        .add(
          {
            速度: 0.05
          },
          '速度',
          0,
          0.1
        )
        .onChange(function (value) {
          //设置速度
          wall.speed = value;
        });

      gui
        .addColor(
          {
            颜色: '#9999FF'
          },
          '颜色'
        )
        .onChange(function (value) {
          //设置颜色
          wall.entities[0].material.uniforms.color.value.setStyle(value);
        });

      gui
        .add(
          {
            透明度: 1.0
          },
          '透明度',
          0,
          1
        )
        .onChange(function (value) {
          //设置透明度
          wall.entities[0].material.transparent = true;
          wall.entities[0].material.uniforms.opacity.value = value;
        });
    </script>
  </body>
</html>
```

:::
