/*
 * @Description:
 * @Autor: xjh
 * @Date: 2021-09-15 15:48:38
 * @LastEditors: wenrongz 2920356983@qq.com
 * @LastEditTime: 2024-01-12 10:24:23
 */
import { Color } from 'three';
import BaseWall from './baseWall';
import { extend } from '../../Util/common';

class RippleWall extends BaseWall {
  /**
   * @description 上升围墙
   * @param {object} options
   * @param {string} options.name - 围墙名称
   * @param {string} options.color - 围墙颜色
   * @param {Array} options.path - 围墙路径
   * @param {number} options.hiz - 延伸速度
   * @param {number} options.num - 围墙重复次数
   * @param {number} options.height - 围墙高度
   * @param {number} options.speed - 围墙上升速度
   * @param {number} options.topOpacity - 围墙顶面透明度
   * @param {number} options.faceType - 围墙顶面或者底面，或者无   top 1 bottom -1 none 0
   * @param {string} options.texture - 围墙顶部或者顶面的颜色
   * @param {number} options.repeat - 贴图重复次数
   */
  constructor(options) {
    const baseOpt = {
      name: 'rippleWall',
      num: 5,
      hiz: 0.15,
      speed: 1.5,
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
    const uniforms = {
      time: { type: 'f', value: 0 },
      color: {
        type: 'c',
        value: new Color(this.color)
      },
      opacity: { type: 'f', value: this.opacity },
      num: { type: 'f', value: this.num },
      hiz: { type: 'f', value: this.hiz },
      exponent: { type: 'f', value: 0.6 }
    };
    this.createEntity({
      uniforms,
      vertexShader: '\n  precision lowp float;\n  precision lowp int;\n '
        .concat(
          // THREE.ShaderChunk.fog_pars_vertex,
          '\n  varying vec2 vUv;\n  void main() {\n    vec4 mvPosition = modelViewMatrix * vec4( position, 1.0 );\n    vUv = uv;\n    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);\n    '
        )
        .concat('\n  }\n'),
      fragmentShader:
        '\n  precision lowp float;\n  precision lowp int;\n  uniform float time;\n  uniform float opacity;\n  uniform vec3 color;\n  uniform float num;\n  uniform float hiz;\n\n  varying vec2 vUv;\n\n  void main() {\n    vec4 fragColor = vec4(0.);\n    float sin = sin((vUv.y - time * hiz) * 10. * num);\n    float high = 0.92;\n    float medium = 0.4;\n    if (sin > high) {\n      fragColor = vec4(mix(vec3(.8, 1., 1.), color, (1. - sin) / (1. - high)), 1.);\n    } else if(sin > medium) {\n      fragColor = vec4(color, mix(1., 0., 1.-(sin - medium) / (high - medium)));\n    } else {\n      fragColor = vec4(color, 0.);\n    }\n\n    vec3 fade = mix(color, vec3(0., 0., 0.), vUv.y);\n    fragColor = mix(fragColor, vec4(fade, 1.), 0.85);\n    gl_FragColor = vec4(fragColor.rgb, fragColor.a * opacity * (1. - vUv.y));\n  }\n',
      color: this.color,
      faceType: this.faceType,
      texture: this.texture,
      repeat: this.repeat
    });
  }

  remove() {
    this.disposeHierarchy(this.entities[0], this.dispose);
    this.group.remove(this.entities[0]);
    this.viewer.animationManager.unload(''.concat(this.name, 'Update_').concat(this.id));
  }

  update() {
    this.entities[0].material.uniforms.time.value += this.speed / 100;
  }
}

export default RippleWall;
