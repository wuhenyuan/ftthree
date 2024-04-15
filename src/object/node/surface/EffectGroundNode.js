import {
  Vector3,
  Group,
  Mesh,
  PlaneGeometry,
  ShaderMaterial,
  UniformsLib,
  UniformsUtils
} from 'three';
import Box3Mixin from '../../box/Box3Mixin';
import BaseNode from '../BaseNode';

const vertexShaderObj = {
  normal:
    '\n\t\t#include <common>\n\t\t#include <logdepthbuf_pars_vertex>\n\t\tvarying vec2 vUv;\n\t\tvarying vec2 mapUv;\n\t\t\n\t\tuniform vec2 repeatFactor;\n\n\t\tvoid main() {\n\t\t\tgl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.);\n\n\t\t\tvUv=uv;\n\t\t\tmapUv=uv*repeatFactor;\n\t\t\t#include <logdepthbuf_vertex>\n\t\t}\n\t    ',
  groundReflect:
    '\n\t\t#include <common>\n\t\t#include <logdepthbuf_pars_vertex>\n\t\tvoid main() {\n\t\t\tgl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.);\n\t\t\t#include <logdepthbuf_vertex>\n\t\t}\n\t    '
};

const fragmentShaderObj = {
  normal:
    '\n\t\t#include <logdepthbuf_pars_fragment>\n\t\tvarying vec2 vUv; \n\t\tvarying vec2 mapUv; \n\t\tuniform sampler2D map; \n\t\tuniform sampler2D maskMap; \n\t\tuniform float time; \n\t\tuniform float opacity;\n\t\tuniform float alpha; \n\t\tuniform vec3 color; \n\t\tuniform vec3 flowColor; \n\t\tuniform float glowFactor; \n\t\tuniform float speed;\n\t\tvec2 newUV(vec2 coord,float c,float s) \n\t\t{ \n\t\t\tmat2 m=mat2(c,-s,s,c); \n\t\t\treturn m*coord;\n\t\t}\n\t\tvoid main() {\t \n\t\t\tfloat t=speed*time;       \n\t\t\tvec2 pivot=vec2(0.5,0.5); \n\t\t\tvec2 uv=newUV((vUv-pivot),cos(t),sin(t))+pivot; \n\t\t\tvec4 finalCol;\n\t\t\tif(uv.x>0.&&uv.x<1.&&uv.y>0.&&uv.y<1.) \n\t\t\t{ \n\t\t\t\tfinalCol=vec4(color,opacity*alpha*texture2D( map, uv ).a);\n\t\t\t}\n\t\t\tgl_FragColor= clamp(finalCol,0.,1.); \n\t\t\t#include <logdepthbuf_fragment>\n\t\t}\n',
  flowGround:
    '\n\t\t#include <logdepthbuf_pars_fragment>\n\t\tvarying vec2 vUv;\n\t\tvarying vec2 mapUv;  \n\t\tuniform sampler2D map; \n\t\tuniform sampler2D maskMap; \n\t\tuniform float time; \n\t\tuniform float opacity;\n\t\tuniform float alpha; \n\t\tuniform vec3 color; \n\t\tuniform vec3 flowColor; \n\t\tuniform float glowFactor; \n\t\tuniform float speed;  \n\t\tvoid main() {\t \n\t\t\tfloat t=mod(time/5.*speed,0.8);       \n\t\t\tvec2 uv=abs((vUv-vec2(0.5))*1.0); \n\t\t\tfloat dis = length(uv); \n\t\t\tfloat r = mod(t-dis,0.8); \n\t\t\tif(r>0.5)r=0.5; \n\t\t\tvec4 col=texture2D( map, mapUv ); \n\t\t\tvec3 finalCol; \n\t\t\tvec4 mask = texture2D(maskMap, vec2(0.5,r)); \n\t\t\tfinalCol = mix(color,flowColor,clamp(0.,1.,mask.a*glowFactor)); \n\t\t\tgl_FragColor= vec4(finalCol.rgb,(alpha+mask.a*glowFactor)*col.a*(0.5-dis)*opacity);\n\t\t\t#include <logdepthbuf_fragment>\n\t\t}\n\t',
  groundReflect:
    '\n\t\t#include <logdepthbuf_pars_fragment>\t\n\t\tvoid main() {\t\n\t\t\tgl_FragColor= vec4(1.,1.,1.,0.); \n\t\t\t#include <logdepthbuf_fragment>\t                   \n\t\t}\n\t    '
};

const _tempBox3 = new Box3Mixin();
const _tempSize = new Vector3();

export default class EffectGroundNode extends BaseNode {
  static type = 'EffectGround';

  constructor(...args) {
    super(...args);
    this.isEffectGroundNode = true;
    this.isEntityNode = true;
    this._effectGround = null;
  }

  get effectGround() {
    return this._effectGround;
  }

  set effectGround(value) {
    this._effectGround = value;
    if (value) {
      this.add(value);
      this._isReady = true;
    }
  }

  createEffectGround({ groundReflect = !1, animationType = 'flow', uniforms, path, radius = 1 }) {
    const vertexShader = vertexShaderObj[groundReflect ? 'groundReflect' : 'normal'];
    const fragmentShader =
      fragmentShaderObj[
        // eslint-disable-next-line no-nested-ternary
        groundReflect ? 'groundReflect' : animationType === 'flow' ? 'flowGround' : 'normal'
      ];
    const material = this.createMaterial({ vertexShader, uniforms, fragmentShader });
    const geometry = new PlaneGeometry(radius, radius);
    const mesh = new Mesh(geometry, material);
    mesh.rotateX(-Math.PI / 2);
    _tempBox3.setFromPoints([new Vector3().fromArray(path, 0), new Vector3().fromArray(path, 3)]);
    _tempBox3.getSize(_tempSize);
    mesh.scale.set(_tempSize.x, _tempSize.z, 1);
    if (!this.effectGround) this.effectGround = new Group();
    this.effectGround.add(mesh);
  }

  createMaterial({ uniforms, vertexShader, fragmentShader }) {
    const material = new ShaderMaterial({
      uniforms: UniformsUtils.merge([UniformsLib.fog, uniforms]),
      vertexShader,
      fragmentShader,
      transparent: !0,
      depthWrite: !1,
      fog: true
    });
    return material;
  }

  updateGeometry(path) {
    this.effectGround.traverse(el => {
      if (el.isMesh) {
        _tempBox3.setFromPoints([
          new Vector3().fromArray(path, 0),
          new Vector3().fromArray(path, 3)
        ]);
        _tempBox3.getSize(_tempSize);
        el.scale.set(_tempSize.x, _tempSize.z, 1);
      }
    });
  }

  /**
   *  序列化方法
   */
  serialize() {} //

  /**
   * 反序列化方法
   *
   * @param data
   */
  deserialize(data) {
    super.deserialize(data);
  }
}
