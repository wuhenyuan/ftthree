/*
 * @Description:
 * @Autor: xjh
 * @Date: 2021-09-17 11:45:18
 * @LastEditors: wenrongz 2920356983@qq.com
 * @LastEditTime: 2022-08-23 18:11:53
 */
import { Color, TextureLoader, RepeatWrapping } from 'three';
import BaseWall from './baseWall';
import { extend } from '../../Util/common';
import baseMap from '../../assets/map/arrow_colorful.png';

class RepeatWall extends BaseWall {
  /**
   * @description 重复贴图围墙
   * @param {object} options
   * @param {string} options.name - 围墙名称
   * @param {string} options.color - 围墙颜色
   * @param {Array} options.path - 围墙路径
   * @param {string} options.map - 围墙贴图
   * @param {number} options.speed - 围墙速度
   * @param {number} options.height - 围墙高度
   */
  constructor(options) {
    const baseOpt = {
      name: 'repeatWall',
      speed: 0.01,
      map: baseMap
    };
    const curOpt = { ...baseOpt, ...options };
    super('123322', curOpt);
    extend(this, curOpt);
    this.addEventListener('entity_add', info => {
      this.group = info.group;
      this.add();
    });
    this.addEventListener('entity_remove', () => {
      this.remove();
    });
  }

  add() {
    this.id = this.createUuid();
    // this.sname = this.name + this.createUuid();
    this.viewer.animationManager.regist(
      ''.concat(this.sname, 'Update_').concat(this.id),
      this.update.bind(this)
    );
    const map = new TextureLoader().load(this.map);
    map.wrapS = RepeatWrapping;
    map.wrapT = RepeatWrapping;
    const uniforms = {
      time: { type: 'f', value: 0 },
      color: {
        type: 'c',
        value: new Color(this.color)
      },
      opacity: { type: 'f', value: this.opacity },
      map: { type: 't', value: map },
      repeatX: { type: 'f', value: 1 }
    };
    this.createEntity({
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
      fragmentShader: `precision lowp float;
        precision lowp int;
        uniform float time;
        uniform sampler2D map;
        uniform float opacity;
        uniform float repeatX;
        uniform vec3 color;
        varying vec2 vUv;
        void main() {
            vec2 uv = vUv;
            uv.x *= repeatX;
            gl_FragColor = texture2D(map, vec2(fract(uv.x - time), uv.y));
            gl_FragColor.rgb *= color;
            gl_FragColor.a *= opacity;
          }`
    });
    const image = new Image();
    image.src = this.map;
    image.onload = () => {
      this.entities[0].material.uniforms.repeatX.value =
        this.trailLength / ((this.height / image.height) * image.width);
    };
  }

  update() {
    this.entities[0].material.uniforms.time.value += this.speed;
  }

  remove() {
    this.disposeHierarchy(this.entities[0], this.dispose);
    this.group.remove(this.entities[0]);
    this.viewer.animationManager.unload(''.concat(this.name, 'Update_').concat(this.id));
  }
}

export default RepeatWall;
