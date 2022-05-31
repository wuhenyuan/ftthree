/*
 * @Description:
 * @Autor: xjh
 * @Date: 2021-09-15 15:48:38
 * @LastEditors: xjh
 * @LastEditTime: 2021-09-16 17:18:09
 */
import { Color } from 'three';
import BaseWall from './baseWall';
import { extend } from '../../Util/common';

class RippleWall extends BaseWall {
  constructor(options) {
    const baseOpt = {
      name: 'rippleWall',
      num: 5,
      hiz: 0.15
    };
    const curOpt = { ...baseOpt, ...options };
    super('123322', curOpt);
    extend(this, curOpt);
    this.addEventListener('entity_add', () => {
      this.add();
    });
    this.addEventListener('entity_remove', () => {
      this.remove();
    });
  }

  add() {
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
      hiz: { type: 'f', value: this.hiz }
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
        '\n  precision lowp float;\n  precision lowp int;\n  uniform float time;\n  uniform float opacity;\n  uniform vec3 color;\n  uniform float num;\n  uniform float hiz;\n\n  varying vec2 vUv;\n\n  void main() {\n    vec4 fragColor = vec4(0.);\n    float sin = sin((vUv.y - time * hiz) * 10. * num);\n    float high = 0.92;\n    float medium = 0.4;\n    if (sin > high) {\n      fragColor = vec4(mix(vec3(.8, 1., 1.), color, (1. - sin) / (1. - high)), 1.);\n    } else if(sin > medium) {\n      fragColor = vec4(color, mix(1., 0., 1.-(sin - medium) / (high - medium)));\n    } else {\n      fragColor = vec4(color, 0.);\n    }\n\n    vec3 fade = mix(color, vec3(0., 0., 0.), vUv.y);\n    fragColor = mix(fragColor, vec4(fade, 1.), 0.85);\n    gl_FragColor = vec4(fragColor.rgb, fragColor.a * opacity * (1. - vUv.y));\n  }\n'
    });
  }

  remove() {
    this.disposeHierarchy(this.entities[0], this.dispose);
    this.viewer.scene.remove(this.entities[0]);
    this.viewer.animationManager.unload(''.concat(this.name, 'Update_').concat(this.id));
  }

  update() {
    this.entities[0].material.uniforms.time.value += 0.015;
  }
}

export default RippleWall;
