/*
 * @Description:
 * @Autor: xjh
 * @Date: 2021-10-18 18:06:14
 * @LastEditors: wenrongz 2920356983@qq.com
 * @LastEditTime: 2022-09-19 17:36:39
 */
import {
  Group,
  Mesh,
  PlaneGeometry,
  RepeatWrapping,
  ShaderMaterial,
  TextureLoader,
  Color
} from 'three';
import icon1Image from '../../assets/texture/ground/icon_20211111180118557_689703.png';
import icon2Image from '../../assets/texture/ground/icon_20211208112842284_782756.png';
import icon3Image from '../../assets/texture/ground/icon_20211208113649396_976985.png';
import icon5Image from '../../assets/texture/ground/icon_20211111175621067_925651.png';
import icon6Image from '../../assets/texture/ground/icon_20210407163008223_378401.png';
import mask1Image from '../../assets/texture/ground/light.png';

import Entity from '../entity';
import { extend } from '../../Util/common';

class EffectGround extends Entity {
  /**
   * @description 扩散特效地面
   * @param {object} options -参数
   * @param {string} options.name -要素名称
   * @param {number} options.radius - 地面半径
   * @param {number} options.speed - 扩散速度
   * @param {Array}  options.position - 地面位置坐标
   * @param {object}  options.baseImageOpts - 基础颜色贴图配置
   */
  constructor(options) {
    const baseOpt = {
      name: 'effectGround',
      radius: 5000,
      speed: 0.02,
      position: [0, 0, 0]
    };

    const curOpt = { ...baseOpt, ...options };
    super('effectGround', curOpt);
    extend(this, curOpt);
    this.groundGroup = new Group();
    this.groundGroup.name = 'effectGround';
    // 地面贴图参数组合
    const imageOpts = [
      {
        name: '小框框',
        url: icon1Image,
        color: 0x328acf,
        opacity: 0.26,
        maskUrl: mask1Image,
        flowColor: 0x79ffd9,
        glowFactor: 10,
        animationSpeed: 1,
        groundClearance: -1,
        repeatFactorX: 3,
        repeatFactorY: 3
      },
      {
        name: '格子',
        url: icon2Image,
        color: 0x328acf,
        opacity: 0.2,
        maskUrl: icon2Image,
        flowColor: 0x85ffff,
        glowFactor: 5.2,
        animationSpeed: 0.5,
        groundClearance: 1,
        repeatFactorX: 10,
        repeatFactorY: 10
      },
      {
        name: '条纹',
        url: icon3Image,
        color: 0x2b4c91,
        opacity: 0.5,
        maskUrl: mask1Image,
        flowColor: 0x86ffec,
        glowFactor: 0,
        animationSpeed: 1,
        groundClearance: 1,
        repeatFactorX: 5,
        repeatFactorY: 5
      },
      {
        name: '格子2',
        url: icon2Image,
        color: 0x3378b7,
        opacity: 0.2,
        maskUrl: mask1Image,
        flowColor: new Color(0xffffff),
        glowFactor: 0,
        animationSpeed: 1,
        groundClearance: -2,
        repeatFactorX: 10,
        repeatFactorY: 10
      },
      {
        name: '小点点',
        url: icon5Image,
        color: new Color(0x181818),
        opacity: 0,
        maskUrl: mask1Image,
        flowColor: new Color(0xffffff),
        glowFactor: 10,
        animationSpeed: 0.5,
        groundClearance: -2,
        repeatFactorX: 3,
        repeatFactorY: 3
      },
      {
        name: '特效地面1645158710563',
        url: icon6Image,
        color: new Color(0x080d16),
        opacity: 1,
        repeatFactor: 30,
        repeatFactorX: 30,
        repeatFactorY: 30,
        maskUrl: mask1Image,
        flowColor: new Color(0xffffff),
        glowFactor: 0,
        animationSpeed: 1,
        groundClearance: -4
      }
    ];
    const defaultImageOpts = this.baseImageOpts || imageOpts;
    this.addEventListener('entity_add', info => {
      this.group = info.group;
      this.group.add(this.groundGroup);
      this.add(defaultImageOpts);
    });
    this.addEventListener('entity_remove', () => {
      this.remove();
    });
  }

  createMaterial({
    url,
    maskUrl,
    opacity = 0,
    repeatFactor = 1,
    color = null,
    glowFactor = 1,
    speed = 1,
    flowColor = null,
    groundReflect = !1,
    animationType = 'flow',
    repeatFactorX = 1,
    repeatFactorY = 1
  }) {
    const loader = new TextureLoader();
    let texture = null;
    let maskTexture = null;
    if (!groundReflect) {
      texture = loader.load(url);
      texture.wrapS = RepeatWrapping;
      texture.wrapT = RepeatWrapping;
      maskTexture = loader.load(maskUrl);
      maskTexture.wrapS = RepeatWrapping;
      maskTexture.wrapT = RepeatWrapping;
    }

    const uniforms = {
      map: { value: texture },
      time: { value: 0 },
      opacity: { value: 1 },
      alpha: { value: opacity },
      repeatFactor: { value: [repeatFactorX || repeatFactor, repeatFactorY || repeatFactor] },
      maskMap: { value: maskTexture },
      color: { value: new Color(color) },
      glowFactor: { value: glowFactor },
      speed: { value: speed },
      flowColor: { value: new Color(flowColor) },
      fogColor: { type: 'c', value: this.viewer.scene.fog.color },
      fogNear: { type: 'f', value: this.viewer.scene.fog.near },
      fogFar: { type: 'f', value: this.viewer.scene.fog.far }
    };
    const vertexShader = groundReflect
      ? '\n\t\t#include <common>\n\t\t#include <logdepthbuf_pars_vertex>\n\t\tvoid main() {\n\t\t\tgl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.);\n\t\t\t#include <logdepthbuf_vertex>\n\t\t}\n\t    '
      : '\n\t\t#include <common>\n\t\t#include <logdepthbuf_pars_vertex>\n\t\tvarying vec2 vUv;\n\t\tvarying vec2 mapUv;\n\t\t\n\t\tuniform vec2 repeatFactor;\n\n\t\tvoid main() {\n\t\t\tgl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.);\n\n\t\t\tvUv=uv;\n\t\t\tmapUv=uv*repeatFactor;\n\t\t\t#include <logdepthbuf_vertex>\n\t\t}\n\t    ';
    // eslint-disable-next-line no-nested-ternary
    const fragmentShader = groundReflect
      ? '\n\t\t#include <logdepthbuf_pars_fragment>\t\n\t\tvoid main() {\t\n\t\t\tgl_FragColor= vec4(1.,1.,1.,0.); \n\t\t\t#include <logdepthbuf_fragment>\t                   \n\t\t}\n\t    '
      : animationType === 'flow'
      ? '\n\t\t#include <logdepthbuf_pars_fragment>\n\t\tvarying vec2 vUv;\n\t\tvarying vec2 mapUv;  \n\t\tuniform sampler2D map; \n\t\tuniform sampler2D maskMap; \n\t\tuniform float time; \n\t\tuniform float opacity;\n\t\tuniform float alpha; \n\t\tuniform vec3 color; \n\t\tuniform vec3 flowColor; \n\t\tuniform float glowFactor; \n\t\tuniform float speed;  \n\t\tvoid main() {\t \n\t\t\tfloat t=mod(time/5.*speed,1.);       \n\t\t\tvec2 uv=abs((vUv-vec2(0.5))*2.0); \n\t\t\tfloat dis = length(uv); \n\t\t\tfloat r = t-dis;  \n\t\t\tvec4 col=texture2D( map, mapUv ); \n\t\t\tvec3 finalCol; \n\t\t\tvec4 mask = texture2D(maskMap, vec2(0.5,r)); \n\t\t\tfinalCol = mix(color,flowColor,clamp(0.,1.,mask.a*glowFactor)); \n\t\t\tgl_FragColor= vec4(finalCol.rgb,(alpha+mask.a*glowFactor)*col.a*(1.-dis)*opacity);\n\t\t\t#include <logdepthbuf_fragment>\n\t\t}\n\t'
      : '\n\t\t#include <logdepthbuf_pars_fragment>\n\t\tvarying vec2 vUv; \n\t\tvarying vec2 mapUv; \n\t\tuniform sampler2D map; \n\t\tuniform sampler2D maskMap; \n\t\tuniform float time; \n\t\tuniform float opacity;\n\t\tuniform float alpha; \n\t\tuniform vec3 color; \n\t\tuniform vec3 flowColor; \n\t\tuniform float glowFactor; \n\t\tuniform float speed;\n\t\tvec2 newUV(vec2 coord,float c,float s) \n\t\t{ \n\t\t\tmat2 m=mat2(c,-s,s,c); \n\t\t\treturn m*coord;\n\t\t}\n\t\tvoid main() {\t \n\t\t\tfloat t=speed*time;       \n\t\t\tvec2 pivot=vec2(0.5,0.5); \n\t\t\tvec2 uv=newUV((vUv-pivot),cos(t),sin(t))+pivot; \n\t\t\tvec4 finalCol;\n\t\t\tif(uv.x>0.&&uv.x<1.&&uv.y>0.&&uv.y<1.) \n\t\t\t{ \n\t\t\t\tfinalCol=vec4(color,opacity*alpha*texture2D( map, uv ).a);\n\t\t\t}\n\t\t\tgl_FragColor= clamp(finalCol,0.,1.); \n\t\t\t#include <logdepthbuf_fragment>\n\t\t}\n';
    const material = new ShaderMaterial({
      uniforms,
      vertexShader,
      fragmentShader,
      transparent: !0,
      depthWrite: !1,
      fog: true
    });
    return material;
  }

  add(baseImageOpts) {
    this.id = this.createUuid();
    this.viewer.animationManager.regist(
      ''.concat(this.name, 'Update_').concat(this.id),
      this.update.bind(this)
    );
    for (let i = 0; i < baseImageOpts.length; i++) {
      this.createEntity(baseImageOpts[i], this.radius);
    }
  }

  createEntity(opts, radius) {
    const material = this.createMaterial(opts);
    const geometry = new PlaneGeometry(radius, radius);
    const mesh = new Mesh(geometry, material);
    mesh.rotateX(-Math.PI / 2);
    mesh.position.set(...this.position);
    this.groundGroup.add(mesh);
    this.entities.push(mesh);
  }

  update() {
    for (let i = 0; i < this.entities.length; i++) {
      if (this.entities[i].material.type === 'ShaderMaterial')
        this.entities[i].material.uniforms.time.value += this.speed;
    }
  }

  remove() {
    for (let i = 0; i < this.entities.length; i++) {
      this.disposeHierarchy(this.entities[i], this.dispose);
    }
    this.group.remove(this.groundGroup);
    this.viewer.animationManager.unload(''.concat(this.name, 'Update_').concat(this.id));
  }
}

export default EffectGround;
