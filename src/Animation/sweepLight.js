/*
 * @Author: wenrongz 2920356983@qq.com
 * @Date: 2023-03-10 15:22:32
 * @LastEditors: wenrongz 2920356983@qq.com
 * @LastEditTime: 2023-06-15 18:41:58
 * @FilePath: \ftthreev3\ftthree\src\Animation\explodeLight.js
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
 */
import { Clock, ShaderMaterial, Color, AdditiveBlending, DoubleSide } from 'three';

class SweepLight {
  /**
   * @description 白膜扫光
   * @param viewer
   * @param {object} options - 参数
   * @param {Array} options.meshs - 需要爆炸光特效的模型数组
   * @param {object} options.diameter - 光环的最大直径
   * @param {number} options.thickness - 数字，光环粗细
   * @param {number} options.speed - 数字，光环动画速度
   * @param {number} options.uColor - RGB颜色，默认颜色
   * @param {number} options.tColor - RGB颜色，光环的颜色
   */
  constructor(viewer, options) {
    this.exSpeed = null;
    this.name = 'explodeLight';
    this.clock = new Clock();
    this.viewer = viewer;
    // let time = 0;
    Object.assign(this, options);
  }

  setCityMaterial() {
    this.savedMaterial = {};
    const shader = {
      uniform: {
        u_color: { value: new Color(this.uColor) },
        u_tcolor: { value: new Color(this.tColor) },
        u_r: { value: 20 },
        u_length: { value: this.thickness }, // 扫过区域
        u_height: { value: this.height }
      },
      vertexShader: `
        varying vec3 vp;
        void main(){
           vp = position;
           gl_Position	= projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
    `,
      fragmentShader: `
        varying vec3 vp;
        uniform vec3 u_color;
        uniform vec3 u_tcolor;
        uniform float u_r;
        uniform float u_length;
        uniform float u_height;

        //求圆半径
        float getLeng(float x, float y){
            return  sqrt((x-0.0)*(x-0.0)+(y-0.0)*(y-0.0));
        }
        void main(){
            vec3 vColor = u_color;
            float uLength = getLeng(vp.x,vp.z);
            //建筑物渐变
            vColor=mix(vec3(0.0,0.1,0.1),vec3(0.0,1.0,1.0),sqrt(vp.y/u_height));
            //光环扫光
            if ( uLength <= u_r && uLength > u_r - u_length ) {
                if( vp.y>0.0){
                    vColor = u_tcolor;
                }
            }


             gl_FragColor = vec4(vColor,1.0);
        }
    `
    };
    this.shaderMaterial = new ShaderMaterial({
      vertexShader: shader.vertexShader,
      fragmentShader: shader.fragmentShader,
      side: DoubleSide,
      uniforms: shader.uniform,
      blending: AdditiveBlending,
      transparent: true,
      depthWrite: false
    });
    return this.shaderMaterial;
  }

  update() {
    const delta = this.clock.getDelta();
    if (this.shaderMaterial) {
      // 光波
      this.shaderMaterial.uniforms.u_r.value += delta * this.speed;
      if (this.shaderMaterial.uniforms.u_r.value >= this.diameter) {
        this.shaderMaterial.uniforms.u_r.value = this.thickness;
      }
    }
  }

  /**
   * @description  开启或关闭，布尔值，true开启科技风格和扫光，false恢复原材质和关闭扫光。
   * @param {boolean} bool - 是否开启
   */
  enabled(bool) {
    this.shaderMaterial.uniforms.u_r.value = this.thickness;
    if (bool === true) {
      // 开启动画
      this.viewer.animationManager.regist(
        this.name.concat('Update_', this.id),
        this.update.bind(this)
      );
    } else {
      this.viewer.animationManager.unload(''.concat(this.name, 'Update_').concat(this.id));
    }
  }

  /**
   * @description 销毁动效
   */
  destroy() {
    this.shaderMaterial.dispose();
    this.savedMaterial = {};
    this.viewer.animationManager.unload(''.concat(this.name, 'Update_').concat(this.id));
  }
}

export default SweepLight;
