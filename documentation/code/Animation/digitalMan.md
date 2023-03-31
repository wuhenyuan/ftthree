<!--
 * @Author: wenrongz 2920356983@qq.com
 * @Date: 2023-03-31 11:37:37
 * @LastEditors: wenrongz 2920356983@qq.com
 * @LastEditTime: 2023-03-31 15:02:02
 * @FilePath: \ftthree\documentation\code\Animation\digitalMan.md
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
-->

---

## title: digitalMan

# digitalMan

<a name="DigitalHuman"></a>

## DigitalHuman

**Kind**: global class  
<a name="new_DigitalHuman_new"></a>

### new DigitalHuman(options)

数字人

| Param          | Type                | Description       |
| -------------- | ------------------- | ----------------- |
| options        | <code>object</code> | 参数              |
| options.src    | <code>string</code> | 数字人视频路径    |
| options.width  | <code>object</code> | 数字人显示宽度    |
| options.height | <code>object</code> | 数字人显示高度    |
| options.loop   | <code>object</code> | 是否循环播放      |
| options.canvas | <code>object</code> | 数字人的 dom 元素 |

## **运行示例**

<iframe
  :src="$withBase('/mapExamples/digitalTest.html')"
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
    <title>数字人</title>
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

      .video_demo {
        position: absolute;
        z-index: 10;
        top: 111px;
        left: 0;
        width: 470px;
        background-color: rgba(0, 0, 0, 0);
        pointer-events: none;
      }

      .open__cover.static {
        width: 0.375rem;
        height: 0.31rem;
        left: 50%;
        margin-left: -0.1825rem;
        top: -0.015rem;
      }

      .video_canvas {
        width: 100%;
        height: 100%;
      }
    </style>
  </head>

  <body>
    <div id="three-container"></div>
    <div class="video_demo" style="visibility: visible;">
      <canvas class="video_canvas" id="js_output_2" width="1680" height="2368"></canvas>
    </div>
    <script src="../lib/ftthree.js"></script>
    <script src="../lib/dat.gui.min.js"></script>
    <script>
      let container = document.getElementById('three-container');
      let viewer = new ftthree.Viewer(container, {
        center: [0, 0],
        height: 400
      });
      window.viewer = viewer;
      viewer.cameraControl.controls.target.set(0, 100, 0);
      const skySphereBox = ftthree.SkyUtils.createSphereSkyBox(
        1000,
        'http://10.0.3.10/ftthree//skybox/1.jpg'
      ).then(skySphereBox => {
        skySphereBox.name = 'skybox';
        viewer.scene.add(skySphereBox);
      });

      const list = []; //需要切换的模型数组
      const glbLayer = new ftthree.GlbLayer(viewer.renderer);
      glbLayer.addGltfModel(
        'http://10.0.3.10/ftthree/model/zhongzhuanzhan.glb',
        'zhongzhuanzhan',
        null,
        (model, animation) => {
          viewer.scene.add(model);
          list.push(model);
        }
      );
      const perspectiveMode = new ftthree.PerspectiveMode(viewer);

      // 材质
      const material = new ftthree.MeshLambertMaterial({
        opacity: 0.1,
        transparent: true,
        color: 0x009dff,
        depthWrite: false,
        side: ftthree.DoubleSide
      });

      const gui = new dat.GUI();
      const params = {
        实景模式: true
      };
      gui.add(params, '实景模式').onChange(value => {
        perspectiveMode.switchMaterial(
          list,
          material,
          () => {
            console.log('切换成功');
          },
          null,
          value,
          300,
          300
        );
      });

      // 数字人
      class AlphaVideo {
        constructor(option) {
          const defaultOption = {
            src: '',
            autoplay: true,
            loop: true,
            canvas: null,
            // 默认透明视频展示大小
            width: 470,
            height: 710,
            onError: function () {},
            onPlay: function () {}
          };
          this.options = {
            ...defaultOption,
            ...option
          };
          this.radio = window.devicePixelRatio;

          this.initVideo();
          this.initWebgl();

          if (this.options.autoplay) {
            this.video.play();
          }
        }

        initVideo() {
          const { onPlay, onError, loop, src } = this.options;

          const video = document.createElement('video');
          video.autoplay = false;
          video.mute = true;
          video.volume = 0;
          video.muted = true;
          video.loop = loop;
          video.setAttribute('x-webkit-airplay', 'true');
          video.setAttribute('webkit-playsinline', 'true');
          video.setAttribute('playsinline', 'true');
          video.style.display = 'none';
          video.src = src;
          video.crossOrigin = 'anonymous';
          video.addEventListener('canplay', () => {
            this.playing = true;
            onPlay && onPlay();
          });
          video.addEventListener('error', () => {
            onError && onError();
          });
          video.addEventListener('play', () => {
            window.requestAnimationFrame(() => {
              this.drawFrame();
            });
          });
          document.body.appendChild(video);
          this.video = video;
        }

        drawFrame() {
          if (this.playing) {
            this.drawWebglFrame();
          }
          window.requestAnimationFrame(() => {
            this.drawFrame();
          });
        }

        drawWebglFrame() {
          const gl = this.gl;
          // 配置纹理图像
          gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, this.video);
          // 绘制
          gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
        }

        play() {
          this.playing = true;
          this.video.play();
        }

        pause() {
          this.playing = false;
          this.video.pause();
        }

        initWebgl() {
          this.canvas = this.options.canvas;
          this.canvas.width = this.options.width * this.radio;
          this.canvas.height = this.options.height * this.radio;
          this.canvas.addEventListener('click', () => {
            this.play();
          });
          if (!this.canvas) {
            this.canvas = document.createElement('canvas');
            document.body.appendChild(this.canvas);
          }

          const gl = this.canvas.getContext('webgl');
          gl.viewport(0, 0, this.options.width * this.radio, this.options.height * this.radio);

          const program = this._initShaderProgram(gl);
          gl.linkProgram(program);
          gl.useProgram(program);

          const buffer = this._initBuffer(gl);

          // 绑定缓冲
          gl.bindBuffer(gl.ARRAY_BUFFER, buffer.position);
          const aPosition = gl.getAttribLocation(program, 'a_position');
          // 允许属性读取，将缓冲区的值分配给特定的属性
          gl.enableVertexAttribArray(aPosition);

          gl.vertexAttribPointer(aPosition, 2, gl.FLOAT, false, 0, 0);
          gl.bindBuffer(gl.ARRAY_BUFFER, buffer.texture);
          const aTexCoord = gl.getAttribLocation(program, 'a_texCoord');
          gl.enableVertexAttribArray(aTexCoord);
          gl.vertexAttribPointer(aTexCoord, 2, gl.FLOAT, false, 0, 0);

          // 绑定纹理
          const texture = this._initTexture(gl);
          gl.bindTexture(gl.TEXTURE_2D, texture);

          const scaleLocation = gl.getUniformLocation(program, 'u_scale');
          gl.uniform2fv(scaleLocation, [this.radio, this.radio]);

          this.gl = gl;
        }

        _createShader(gl, type, source) {
          const shader = gl.createShader(type);
          gl.shaderSource(shader, source);
          gl.compileShader(shader);
          if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
            console.error(gl.getShaderInfoLog(shader));
          }

          return shader;
        }

        _initShaderProgram(gl) {
          // 顶点着色器glsl代码
          const vsSource = `
        attribute vec2 a_position;
        attribute vec2 a_texCoord;
        varying vec2 v_texCoord;
        uniform vec2 u_scale;
        void main(void) {
            gl_Position = vec4(a_position, 0.0, 1.0);
            v_texCoord = a_texCoord;
        }
        `;
          // 片元着色器 glsl 代码
          const fsSource = `
        precision lowp float;
        varying vec2 v_texCoord;
        uniform sampler2D u_sampler;
        void main(void) {
            gl_FragColor = vec4(texture2D(u_sampler, v_texCoord).rgb, texture2D(u_sampler, v_texCoord+vec2(-0.5, 0)).r);
        }
        `;
          const vsShader = this._createShader(gl, gl.VERTEX_SHADER, vsSource);
          const fsShader = this._createShader(gl, gl.FRAGMENT_SHADER, fsSource);
          const program = gl.createProgram();
          gl.attachShader(program, vsShader);
          gl.attachShader(program, fsShader);
          gl.linkProgram(program);

          return program;
        }

        _initBuffer(gl) {
          const positionVertice = new Float32Array([-1.0, 1.0, 1.0, 1.0, -1.0, -1.0, 1.0, -1.0]);
          const positionBuffer = gl.createBuffer(); // 创建buffer
          gl.bindBuffer(gl.ARRAY_BUFFER, positionBuffer); // 把缓冲区对象绑定到目标
          gl.bufferData(gl.ARRAY_BUFFER, positionVertice, gl.STATIC_DRAW); // 向缓冲区对象写入刚定义的顶点数据

          const textureBuffer = gl.createBuffer();
          const textureVertice = new Float32Array([0.5, 1.0, 1.0, 1.0, 0.5, 0.0, 1.0, 0.0]); // 这里将纹理左半部分映射到整个画布上
          gl.bindBuffer(gl.ARRAY_BUFFER, textureBuffer);
          gl.bufferData(gl.ARRAY_BUFFER, textureVertice, gl.STATIC_DRAW);

          return {
            position: positionBuffer,
            texture: textureBuffer
          };
        }

        _initTexture(gl) {
          const texture = gl.createTexture();

          gl.bindTexture(gl.TEXTURE_2D, texture);
          // 对纹理图像进行y轴反转，因为WebGL纹理坐标系统的t轴（分为t轴和s轴）的方向和图片的坐标系统Y轴方向相反。因此将Y轴进行反转。
          gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, 1);
          // 配置纹理参数
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);

          return texture;
        }
      }

      this.headMv = new ftthree.DigitalHuman({
        src: 'http://10.0.3.10/ftthree/video/video1.mp4',
        width: 470,
        height: 700,
        loop: true, // 是否循环播放
        canvas: document.getElementById('js_output_2')
      });
      this.headMv.play();
    </script>
  </body>
</html>
```

:::
