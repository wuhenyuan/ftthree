/*
 * @Description:
 * @Autor: xjh
 * @Date: 2021-09-10 17:58:21
 * @LastEditors: wenrongz 2920356983@qq.com
 * @LastEditTime: 2022-08-16 12:00:03
 */
import * as THREE from 'three';
import Entity from '../entity';
import { extend } from '../../Util/common';

class ElectricShield extends Entity {
  /**
   * @description 发光罩
   * @param {object} options -  参数
   * @param {string} options.name -  图层名称
   * @param {boolean} options.show - 是否可见
   * @param {string} options.color - 发光罩颜色
   * @param {number} options.opacity - 发光罩颜色
   * @param {number} options.radius - 半径
   * @param {Array} options.rotation - 旋转数组
   * @param {Array} options.position - 位置坐标数组
   * @param {Array} options.scale - 比例数组
   * @param {number} options.speed - 速度
   */

  constructor(options) {
    const baseOpt = {
      name: 'electricShield',
      show: !0,
      color: '#9999FF',
      opacity: 1,
      radius: 100,
      rotation: [0, 0, 0],
      position: [0, 0, 0],
      scale: [1, 1, 1],
      speed: 0.02
    };
    const curOpt = { ...baseOpt, ...options };
    super('11234422', curOpt);
    extend(this, curOpt);
    this.addEventListener('entity_add', () => {
      this.add();
    });
    this.addEventListener('entity_remove', () => {
      this.remove();
    });
  }

  add() {
    this.name += this.createUuid();
    this.viewer.animationManager.regist(
      ''.concat(this.name, 'Update_').concat(this.id),
      this.update.bind(this)
    );
    console.log('为啥这没反应');
    const geometry = new THREE.SphereBufferGeometry(this.radius, 32, 32);
    const uniforms = {
      time: { type: 'f', value: 0 },
      color: {
        type: 'c',
        value: new THREE.Color(this.color)
      },
      opacity: { type: 'f', value: this.opacity }
    };
    const material = new THREE.ShaderMaterial({
      uniforms,
      vertexShader: `precision lowp float;
      precision lowp int;
      #include <fog_pars_vertex>
      varying vec2 vUv;
      void main() {
        vec4 mvPosition = modelViewMatrix * vec4( position, 1.0 );
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        #include <fog_vertex>
      }`,
      fragmentShader: `uniform vec3 color;
        uniform float opacity;
        uniform float time;
        varying vec2 vUv;
        #define pi 3.1415926535
        #define PI2RAD 0.01745329252
        #define TWO_PI (2. * PI)
        float rands(float p){
            return fract(sin(p) * 10000.0);
          }
        float noise(vec2 p){
          float t = time / 20000.0;
            if(t > 1.0) t -= floor(t);
              return rands(p.x * 14. + p.y * sin(t) * 0.5);
            }
            vec2 sw(vec2 p){
              return vec2(floor(p.x), floor(p.y));
            }
            vec2 se(vec2 p){
              return vec2(ceil(p.x), floor(p.y));
            }
            vec2 nw(vec2 p){
              return vec2(floor(p.x), ceil(p.y));
            }
            vec2 ne(vec2 p){
              return vec2(ceil(p.x), ceil(p.y));
            }
        float smoothNoise(vec2 p){
            vec2 inter = smoothstep(0.0, 1.0, fract(p));
            float s = mix(noise(sw(p)), noise(se(p)), inter.x);
            float n = mix(noise(nw(p)), noise(ne(p)), inter.x);
                return mix(s, n, inter.y);
        }
        float fbm(vec2 p){
            float z = 2.0;
            float rz = 0.0;
            vec2 bp = p;
            for(float i = 1.0; i < 6.0; i++){
              rz += abs((smoothNoise(p) - 0.5)* 2.0) / z;
              z *= 2.0;
              p *= 2.0;
            }
            return rz;
          }
        void main() {
            vec2 uv = vUv;
            vec2 uv2 = vUv;
            if (uv.y < 0.5) {
                  discard;
            }
        uv *= 4.;
        float rz = fbm(uv);
        uv /= exp(mod(time * 2.0, pi));
        rz *= pow(15., 0.9);
        gl_FragColor = mix(vec4(color, opacity) / rz, vec4(color, 0.1), 0.2);
          if (uv2.x < 0.05) {
            gl_FragColor = mix(vec4(color, 0.1), gl_FragColor, uv2.x / 0.05);
          }
          if (uv2.x > 0.95){
            gl_FragColor = mix(gl_FragColor, vec4(color, 0.1), (uv2.x - 0.95) / 0.05);
          }
      }`,
      blending: THREE.AdditiveBlending,
      transparent: true,
      // depthWrite: !1,
      // depthTest: !0,
      side: THREE.DoubleSide
    });

    // const material = new MeshBasicMaterial({
    //   color: new Color(this.color)
    // });
    const mesh = new THREE.Mesh(geometry, material);
    mesh.name = this.name;
    mesh.visible = this.show;
    this.entities.push(mesh);
    // mesh.scale.set(
    //   Math.max(this.scale.x, 0.01),
    //   Math.max(this.scale.y, 0.01),
    //   Math.max(this.scale.z, 0.01)
    // );
    mesh.scale.set(...this.scale);
    mesh.rotation.set(...this.rotation);
    mesh.position.set(...this.position);
    this.viewer.scene.add(mesh);
  }

  remove() {
    this.disposeHierarchy(this.entities[0], this.dispose);
    this.viewer.scene.remove(this.entities[0]);
    this.viewer.animationManager.unload(''.concat(this.name, 'Update_').concat(this.id));
  }

  update() {
    this.entities[0].material.uniforms.time.value += this.speed;
  }
}

export default ElectricShield;
