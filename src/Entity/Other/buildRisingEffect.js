/*
 * @Author: wenrongz 2920356983@qq.com
 * @Date: 2022-05-23 17:25:04
 * @LastEditors: wenrongz 2920356983@qq.com
 * @LastEditTime: 2022-09-19 15:19:42
 * @FilePath: \ftthree\src\Entity\Polygon\water.js
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
 */

import { Vector3, Color, Clock, Mesh } from 'three';
import { bloom } from '../../Postprocessing/bloom';

class BuildRisingEffect {
  constructor(viewer, opts) {
    const baseOpt = {
      name: 'buildRisingEffect',
      outBoxMaterial: []
    };
    const curOpt = { ...baseOpt, ...opts };
    Object.assign(this, curOpt);
    this.time = {
      value: 0.0
    };
    this.viewer = viewer;
    this.startTime = { value: 0.0 };
    this.start = false;
    this.add();
  }

  // eslint-disable-next-line consistent-return
  forMaterial(material, callback) {
    if (!callback || !material) return false;

    if (Array.isArray(material)) {
      material.forEach(mat => {
        callback(mat);
      });
    } else {
      callback(material);
    }
  }

  setCityMaterial(object, type = false) {
    if (object instanceof Mesh) {
      const color = type ? 0x1f2aff : 0x0946f2;
      const topcolor = type ? 0x1f2aff : 0x0946f2;
      const upColor = type ? 0x1f2aff : 0x0062cc;
      const opai = type ? 0.6 : 0.2; // 确定oject的geometry的box size
      // 计算当前几何体的的边界矩形，该操作会更新已有 [param:.boundingBox]。
      // 边界矩形不会默认计算，需要调用该接口指定计算边界矩形，否则保持默认值 null。

      object.geometry.computeBoundingBox();
      object.geometry.computeBoundingSphere();
      const { geometry } = object; // 获取geometry的长宽高 中心点

      const { center, radius } = geometry.boundingSphere;
      const { max, min } = geometry.boundingBox;
      const size = new Vector3(max.x - min.x, max.y - min.y, max.z - min.z);
      this.forMaterial(object.material, materials => {
        const material = materials.clone();
        // eslint-disable-next-line no-param-reassign
        object.material = material;
        material.transparent = true;
        material.opacity = opai;
        material.color.set(color); // 在编译shader程序之前立即执行的可选回调。此函数使用shader源码作为参数。用于修改内置材质。

        material.onBeforeCompile = shaders => {
          const shader = shaders;
          shader.uniforms.time = this.time;
          shader.uniforms.uStartTime = this.startTime;
          shader.uniforms.dicurs = {
            value: !!type
          }; // 中心点

          shader.uniforms.uCenter = {
            value: center
          }; // geometry大小

          shader.uniforms.uSize = {
            value: size
          };
          shader.uniforms.uMax = {
            value: max
          };
          shader.uniforms.uMin = {
            value: min
          }; //  顶部颜色

          shader.uniforms.uTopColor = {
            // value: new Bol3D.Color("#3b8686"),
            value: new Color(topcolor)
          }; // 效果开关

          shader.uniforms.uSwitch = {
            value: new Vector3(
              0, // 扩散
              0, // 左右横扫
              0 // 向上扫描
            )
          }; // 扩散

          shader.uniforms.uDiffusion = {
            value: new Vector3(
              1, // 0 1开关
              10, // 范围
              300 // 速度
            )
          }; // 扩散中心点

          shader.uniforms.uDiffusionCenter = {
            value: new Vector3(0, 0, 0)
          }; // 扩散中心点

          shader.uniforms.uFlow = {
            value: new Vector3(
              1, // 0 1开关
              10, // 范围
              100 // 速度
            )
          }; // 效果颜色  辐射扩散圈

          shader.uniforms.uColor = {
            // value: new Bol3D.Color("#79bd9a"),
            value: new Color('#FFFFFF')
          }; // 效果颜色 间隔上升颜色

          shader.uniforms.uFlowColor = {
            value: new Color(upColor)
          }; // 效果透明度

          shader.uniforms.uOpacity = {
            value: 1
          }; // 效果透明度

          shader.uniforms.uRadius = {
            value: radius
          };
          /**
           * 对片元着色器进行修改
           */

          const fragment =
            /* glsl */
            `
      float distanceTo(vec2 src, vec2 dst) {
          float dx = src.x - dst.x;
          float dy = src.y - dst.y;
          float dv = dx * dx + dy * dy;
          return sqrt(dv);
      }

      float lerp(float x, float y, float t) {
          return (1.0 - t) * x + t * y;
      }

      vec3 getGradientColor(vec3 color1, vec3 color2, float index) {
          float r = lerp(color1.r, color2.r, index);
          float g = lerp(color1.g, color2.g, index);
          float b = lerp(color1.b, color2.b, index);
          return vec3(r, g, b);
      }

      varying vec4 vPositionMatrix;
      varying vec3 vPosition;

      uniform float time;
      // 扩散参数
      uniform float uRadius;
      uniform float uOpacity;
      // 初始动画参数
      uniform float uStartTime; 

      uniform vec3 uMin;
      uniform vec3 uMax;
      uniform vec3 uSize;
      uniform vec3 uFlow;
      uniform vec3 uColor;
      uniform vec3 uCenter;
      uniform vec3 uSwitch;
      uniform vec3 uTopColor;
      uniform vec3 uFlowColor;
      uniform vec3 uDiffusion; 
      uniform vec3 uDiffusionCenter;
      uniform bool dicurs;

      void main() {
  `;
          const fragmentColor =
            /* glsl */
            `
    float cITime;
    if(dicurs){
      cITime = time;
    }else {
      cITime = time * 0.05;
    }

    vec3 distColor = outgoingLight;
    float dstOpacity = diffuseColor.a;
    
    float indexMix = vPosition.y / (uSize.z * 0.6);
    distColor = mix(distColor, uTopColor, indexMix);
    
    // 开启扩散波
    vec2 position2D = vec2(vPosition.x, vPosition.z);
    if (uDiffusion.x > 0.5 && dicurs) {
        // 扩散速度
        float dTime = mod(time * uDiffusion.z, uRadius * 2.0);
        // 当前的离中心点距离
        float uLen = distanceTo(position2D, vec2(uCenter.x, uCenter.z));

        // 扩散范围
        if (uLen < dTime && uLen > dTime - uDiffusion.y) {
            // 颜色渐变
            float dIndex = sin((dTime - uLen) / uDiffusion.y * PI);
            distColor = mix(uColor, distColor, 1.0 - dIndex);
        }
    }

    // 流动效果
    if (uFlow.x > 0.5) {
        // 扩散速度
        float dTime = mod(cITime * uFlow.z, uSize.z); 
        // 流动范围
        float topY = vPosition.y + uFlow.y;
        if (dTime > vPosition.y && dTime < topY) {
            // 颜色渐变 
            float dIndex = sin((topY - dTime) / uFlow.y * PI);

            distColor = mix(distColor, uFlowColor,  dIndex); 
        }
    }
  

    gl_FragColor = vec4(distColor, dstOpacity * uStartTime);
  `;
          shader.fragmentShader = shader.fragmentShader.replace('void main() {', fragment);
          shader.fragmentShader = shader.fragmentShader.replace(
            'gl_FragColor = vec4( outgoingLight, diffuseColor.a );',
            fragmentColor
          );
          /**
           * 对顶点着色器进行修改
           */

          const vertex =
            /* glsl */
            `
      varying vec4 vPositionMatrix;
      varying vec3 vPosition;
      uniform float uStartTime;
      void main() {
              vPositionMatrix = projectionMatrix * vec4(position, 1.0);
              vPosition = position;
      `;
          const vertexPosition =
            /* glsl */
            `
      vec3 transformed = vec3(position.x, position.y* uStartTime, position.z );
      `;
          shader.vertexShader = shader.vertexShader.replace('void main() {', vertex);
          shader.vertexShader = shader.vertexShader.replace(
            '#include <begin_vertex>',
            vertexPosition
          );
        };
      });
    }
  }

  add() {
    this.id = this.createUuid();
    this.clockL = new Clock();
    this.outBoxMaterial.forEach(items => {
      const item = items;
      item.visible = true;
      bloom(this.viewer.scene, item.name);
      this.setCityMaterial(item, false);
    });
    this.start = true;
    this.viewer.animationManager.regist(
      ''.concat(this.name, 'Update_').concat(this.id),
      this.update.bind(this)
    );
  }

  // eslint-disable-next-line consistent-return
  update() {
    const dt = this.clockL.getDelta();
    if (dt > 1) return false;
    this.time.value += dt;
    if (this.start) {
      this.startTime.value += dt * 0.1;
      if (this.startTime.value >= 1) {
        this.startTime.value = 1;
        this.start = false;
      }
    }
  }

  createUuid() {
    const S4 = () => {
      return ((1 + Math.random()) * 0x10000 || 0).toString(16).substring(1);
    };
    return `${S4() + S4()}-${S4()}-${S4()}-${S4()}-${S4()}${S4()}${S4()}`;
  }

  remove() {
    this.viewer.animationManager.unload(''.concat(this.name, 'Update_').concat(this.id));
  }
}

export default BuildRisingEffect;
