/*
 * @Description:
 * @Autor: xjh
 * @Date: 2021-09-17 11:45:18
 * @LastEditors: wenrongz 2920356983@qq.com
 * @LastEditTime: 2024-01-12 10:25:56
 */
import { Color, TextureLoader, RepeatWrapping } from 'three';
import BaseWall from './baseWall';
import { extend } from '../../Util/common';
import baseMap from '../../assets/map/arrow_colorful.png';
import alphaImg from '../../assets/map/alphaMap.jpg';

class RepeatWall extends BaseWall {
  /**
   * @description 重复贴图围墙
   * @param {object} options - 参数
   * @param {string} options.name - 围墙名称
   * @param {string} options.color - 围墙颜色
   * @param {Array} options.path - 围墙路径
   * @param {string} options.map - 围墙贴图
   * @param {number} options.speed - 围墙速度
   * @param {number} options.height - 围墙高度
   * @param {number} options.alphaMap - 透明贴图
   * @param {number} options.direction - 围墙方向 0-向上 1-向左 2-向右 3-向下
   * @param {number} options.faceType - 围墙顶面或者底面，或者无   top 1 bottom -1 none 0
   * @param {string} options.texture - 围墙顶部或者顶面的颜色
   * @param {number} options.topOpacity - 围墙顶面透明度
   * @param {number} options.repeat - 贴图重复次数
   */
  constructor(options) {
    const baseOpt = {
      name: 'repeatWall',
      speed: 0.01,
      map: baseMap,
      alphaMap: alphaImg,
      transparent: true,
      repeat: 4,
      faceType: 0,
      topOpacity: 0.5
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
    this.viewer.animationManager.regist(
      ''.concat(this.name, 'Update_').concat(this.id),
      this.update.bind(this)
    );
    const map = new TextureLoader().load(this.map);
    map.wrapS = RepeatWrapping;
    map.wrapT = RepeatWrapping;

    const alphaMap = new TextureLoader().load(this.alphaMap);
    alphaMap.wrapS = RepeatWrapping;
    alphaMap.wrapT = RepeatWrapping;
    const uniforms = {
      time: { type: 'f', value: 0 },
      color: {
        type: 'c',
        value: new Color(this.color)
      },
      opacity: { type: 'f', value: this.opacity },
      map: { type: 't', value: map },
      repeatX: { type: 'f', value: 1 },
      direction: { type: 'f', value: this.direction },
      alphaMap: { type: 't', value: alphaMap },
      transparent: { type: 'b', value: this.transparent }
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
        #include <fog_pars_fragment>
        uniform float time;
        uniform sampler2D map;
        uniform sampler2D alphaMap;
        uniform float opacity;
        uniform float repeatX;
        uniform float direction;
        uniform vec3 color;
        uniform bool transparent;
        varying vec2 vUv;
        void main() {
          vec2 uv = vUv;
          uv.x *= repeatX;
          if(direction == 0.){gl_FragColor=texture2D(map, vec2(uv.x, (uv.y - time)));}
          else if(direction==1.){gl_FragColor = texture2D(map, vec2((uv.x + time), uv.y));}
          else if(direction==2.){gl_FragColor = texture2D(map, vec2((uv.x - time), uv.y));}
          else if(direction==3.){gl_FragColor = texture2D(map, vec2(uv.x, (uv.y + time)));}
          gl_FragColor.rgb *= color;
          // gl_FragColor.a *= opacity;
          vec3 tex1Color = vec3(texture2D(alphaMap, vUv));
          if(transparent){gl_FragColor.a *= (tex1Color.x*0.2126+tex1Color.y*0.7152+tex1Color.z*0.0722);}
          #include <fog_fragment>
        }`,
      faceType: this.faceType,
      texture: this.texture,
      repeat: this.repeat
    });
    const image = new Image();
    image.src = this.map;
    image.onload = () => {
      this.entities[0].material.uniforms.repeatX.value =
        this.trailLength / ((this.height / image.height) * image.width);
    };
  }

  update() {
    this.entities[0].material.uniforms.time.value += this.speed * 0.01;
  }

  remove() {
    this.disposeHierarchy(this.entities[0], this.dispose);
    this.group.remove(this.entities[0]);
    this.viewer.animationManager.unload(''.concat(this.name, 'Update_').concat(this.id));
  }
}

export default RepeatWall;
