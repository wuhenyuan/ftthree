import {
  Mesh,
  UniformsUtils,
  Color,
  Matrix4,
  UniformsLib,
  ShaderMaterial,
  Vector4,
  TextureLoader,
  RepeatWrapping
} from 'three';
import { ObjectUtils, MathTool, BaseUtils } from '../../../utils';
import BaseNode from '../BaseNode';
import sampler0 from '../../../assets/texture/smog/VysuLJxkIb0sbtTe9NAFt.png';
import sampler1 from '../../../assets/texture/smog/HwPVFfTmM4zUOLDc0gtK1.jpeg';
import sampler2 from '../../../assets/texture/smog/O_8COytB-O-Sgg5AUMJpp.png';
import sampler3 from '../../../assets/texture/smog/7DkHYOSO1DwkmHrOonRpt.png';
import sampler4 from '../../../assets/texture/smog/HXX9ivSymwWQbEOxzObxN.png';

export const vertex = `
#include <common>
#include <color_pars_vertex>
varying vec2 vUv;
void main() {
    vUv = uv;
	#include <begin_vertex>
	#include <project_vertex>
	#include <worldpos_vertex>
	#include <fog_vertex>
}
`;

export const fragment = `
precision highp float;
uniform vec3 diffuse;
uniform float opacity;
#ifndef FLAT_SHADED
	varying vec3 vNormal;
#endif
#include <common>
#include <fog_pars_fragment>
varying vec2 vUv;
uniform sampler2D sampler_0;
uniform sampler2D sampler_1;
uniform sampler2D sampler_2;
uniform sampler2D sampler_3;
uniform sampler2D sampler_4;
uniform mat4 m_0;
uniform mat4 m_1;
uniform mat4 m_2;
uniform mat4 m_3;
uniform mat4 m_4;
uniform float i_0;
uniform float i_1;
uniform float i_2;
uniform float i_3;
uniform float i_4;
uniform vec4 gradc[2];
uniform vec4 grad2c[4];
uniform vec4 grad2p[4];

vec4 gradient2L0E(vec4 c[2], float u) {
u=clamp(u, 0., 1.);
int a = 0;
int b = 1;
return mix(c[a], c[b], u);
}
vec4 gradient2L0EAA(vec4 c[2], float u) {
//RGSS
float dx = dFdx(u) * 0.125 + 0.000013;
float dy = dFdy(u) * 0.125 + 0.000011;
return 0.25*(gradient2L0E(c, u-dx*3.+dy)+gradient2L0E(c, u+dx+dy*3.)+gradient2L0E(c, u+dx*3.-dy)+gradient2L0E(c, u-dx-dy*3.));
}

vec4 gradient4L0(vec4 c[4], vec4 p[4], float u) {
if (p[0].x>=u) {
return c[0];
}
if (p[3].x<=u) {
return c[3];
}
int b = 1;
while(b< 3&&p[b].x<u)b++;
int a = b-1;
u=(u-p[a].x)*p[a].y;
return mix(c[a], c[b], u);
}
vec4 gradient4L0AA(vec4 c[4], vec4 p[4], float u) {
//RGSS
float dx = dFdx(u) * 0.125 + 0.000013;
float dy = dFdy(u) * 0.125 + 0.000011;
return 0.25*(gradient4L0(c, p, u-dx*3.+dy)+gradient4L0(c, p, u+dx+dy*3.)+gradient4L0(c, p, u+dx*3.-dy)+gradient4L0(c, p, u-dx-dy*3.));
}

void main() {

    float outAlpha = opacity;

    vec2 uv = vUv;
    vec2 t_uv;
    vec4 t1;
    vec3 tmp0;
    vec3 tmp1;
    vec4 t0;
    float t_alpha;
    vec4 t2;
    vec4 t3;
    vec4 t4;
    float cf_1Alpha;
    float c_1opacity;

    t_uv = vec2(m_1 * vec4(uv, 0., 1.0));
    t1 = texture2D(sampler_1, t_uv);
    t1 = vec4(t1.rgb * i_1, mix(1., t1.a, i_1));

    tmp0 = t1.rgb;
    t_uv = vec2(m_0 * vec4(tmp0,1.0));
    t0 = texture2D(sampler_0, t_uv);
    t0 = vec4(t0.rgb * i_0, mix(1., t0.a, i_0));
    t_alpha = t0.a;

    t_uv = vec2(m_2 * vec4(uv,0.,1));
    t2 = texture2D(sampler_2, t_uv);
    t2 = vec4(t2.rgb*t2.a, t2.a);
    t2 = mix(vec4(1.,1.,1.,1.), t2, i_2);
    t_alpha = t_alpha * (t2.x*0.2126+t2.y*0.7152+t2.z*0.0722);

    vec4 texg = gradient2L0EAA(gradc, 1.-uv.y);
    tmp1 = texg.rgb;

    t_uv = vec2(m_4*vec4(uv,0.,1.));
    t4 = texture(sampler_4, t_uv);
    t4 = vec4(t4.rgb*t4.a, t4.a);
    t4 = vec4(t4.rgb*i_4, mix(1., t4.a, i_4));

    tmp1 = tmp1 + t4.rgb;
    vec4 texg2 = gradient4L0AA(grad2c, grad2p, 1.-vec2(tmp1).y);
    t_alpha = t_alpha * (texg2.x*0.2126+texg2.y*0.7152+texg2.z*0.0722);
    t_alpha = t_alpha * texg.a;

    t_uv = vec2(m_3 * vec4(uv,0.,1));
    t3 = texture2D(sampler_3, t_uv);
    t3 = vec4(t3.rgb*t3.a, t3.a);
    t_alpha = t_alpha * (t3.x*0.2126+t3.y*0.7152+t3.z*0.0722);

    cf_1Alpha = t_alpha;
    c_1opacity = opacity;
    cf_1Alpha *= c_1opacity;

    outAlpha = cf_1Alpha;

    if(cf_1Alpha < 0.02) discard;

    outAlpha = saturate(outAlpha);
    t_alpha = saturate(t_alpha);

    vec4 diffuseColor = vec4(0.);
    if (t_alpha > 0.002) {
        diffuseColor = vec4(diffuse, outAlpha);
        diffuseColor.rgb *= t0.rgb;
        //diffuseColor.rgb *= outAlpha;
    }


	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );

  reflectedLight.indirectDiffuse += vec3( 1.0 );

	reflectedLight.indirectDiffuse *= diffuseColor.rgb;

	vec3 outgoingLight = reflectedLight.indirectDiffuse;

  if ( outAlpha < 0.00001 ) discard;
	gl_FragColor = vec4( outgoingLight, outAlpha );

	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}
`;

const SmogLib = {
  uniforms: UniformsUtils.merge([
    {
      diffuse: { value: new Color(0xffffff) },
      opacity: { value: 1.0 },
      m_0: { value: new Matrix4() },
      m_1: { value: new Matrix4() },
      m_2: { value: new Matrix4() },
      m_3: { value: new Matrix4() },
      m_4: { value: new Matrix4() },
      sampler_0: { value: null },
      sampler_1: { value: null },
      sampler_2: { value: null },
      sampler_3: { value: null },
      sampler_4: { value: null },
      i_0: { value: 1.0 },
      i_1: { value: 1.0 },
      i_2: { value: 1.0 },
      i_3: { value: 1.0 },
      i_4: { value: 1.0 },
      gradc: {
        value: []
      },
      grad2c: {
        value: []
      },
      grad2p: {
        value: []
      }
    },
    UniformsLib.fog
  ]),
  vertexShader: vertex,
  fragmentShader: fragment
};

/**
 * 烟雾
 *
 */
export default class SmogNode extends BaseNode {
  static type = 'Smog';

  /**
   * @description 工厂烟雾
   */
  constructor() {
    super();
    this.isEntityNode = true; // 标识
    this.speed = 1.0;
    this.geometry = undefined;

    this.material = new ShaderMaterial({
      uniforms: UniformsUtils.clone(SmogLib.uniforms),
      vertexShader: SmogLib.vertexShader,
      fragmentShader: SmogLib.fragmentShader,
      transparent: true,
      depthWrite: false,
      premultipliedAlpha: true,
      side: 2
    });

    this.material.getCurrentMaterial = () => {
      return this.material;
    };

    this.createGradientsData(
      [
        {
          color: new Vector4(1, 1, 1, 1),
          step: 0
        },
        {
          color: new Vector4(0, 0, 0, 1),
          step: 1
        }
      ],
      'grad'
    );

    this.createGradientsData(
      [
        {
          color: new Vector4(1, 1, 1, 1),
          step: 0
        },
        {
          color: new Vector4(0.8, 0.8, 0.8, 1),
          step: 0.265
        },
        {
          color: new Vector4(0.17254901960784313, 0.17254901960784313, 0.17254901960784313, 1),
          step: 0.6729999999999999
        },
        {
          color: new Vector4(0, 0, 0, 1),
          step: 1
        }
      ],
      'grad2'
    );

    this.textureLoader = new TextureLoader();
    this.loadTexture();
  }

  setPath(path, size, rotationY) {
    if (!this.geometry) {
      this._cacheParams = [path, size, rotationY];
      return;
    }
    // delete this._cacheParams;
    this._cacheParams = undefined;
    this.remove(...this.children.filter(el => el._isSmogMesh));
    for (let i = 0; i < path.length; i += 3) {
      const target = new Mesh(this.geometry, this.material);
      target._isSmogMesh = true;
      target.position.fromArray(path, i);
      this.add(target);
    }

    if (BaseUtils.isValid(size)) {
      this.setSize(size);
    }

    if (BaseUtils.isValid(rotationY)) {
      this.setRotationY(rotationY);
    }
  }

  setSize(size) {
    this.children.forEach(el => {
      if (!el._isSmogMesh) return;
      el.scale.setScalar(size);
    });
  }

  setRotationY(value) {
    this.children.forEach(el => {
      if (!el._isSmogMesh) return;
      el.rotation.set(0, MathTool.angleToRadian(value), 0);
    });
  }

  setSpeed(s) {
    this.speed = s;
  }

  setColor(c) {
    this.uniforms.diffuse.value.copy(c);
  }

  setLuminance(value) {
    this.uniforms.i_0.value = value;
  }

  setOpacity(value) {
    this.uniforms.opacity.value = value;
  }

  setGeometry(geo) {
    if (geo.isBufferGeometry) {
      if (this.geometry) this.geometry.dispose();
      this.geometry = geo;

      if (this._cacheParams) {
        // 兼容没加载完就设置path问题
        this.setPath(...this._cacheParams);
      }
    }
  }

  loadTexture() {
    if (this.material._signLoadTexture) return;
    this.uniforms.sampler_0.value = this.textureLoader.load(sampler0);
    this.uniforms.sampler_1.value = this.textureLoader.load(sampler1);
    this.uniforms.sampler_2.value = this.textureLoader.load(sampler2);
    this.uniforms.sampler_3.value = this.textureLoader.load(sampler3);
    this.uniforms.sampler_4.value = this.textureLoader.load(sampler4);

    this.uniforms.sampler_0.value.center.set(0.5, 0.5);
    this.uniforms.sampler_1.value.center.set(0.5, 0.5);
    this.uniforms.sampler_2.value.center.set(0.5, 0.5);
    this.uniforms.sampler_3.value.center.set(0.5, 0.5);
    this.uniforms.sampler_4.value.center.set(0.5, 0.5);

    this.uniforms.sampler_0.value.repeat.set(1, 4);
    this.uniforms.sampler_2.value.repeat.set(1, 4);
    this.uniforms.sampler_4.value.repeat.set(1, 4);
    this.uniforms.sampler_3.value.rotation = -Math.PI / 2;

    this.uniforms.sampler_0.value.wrapS = RepeatWrapping;
    this.uniforms.sampler_1.value.wrapS = RepeatWrapping;
    this.uniforms.sampler_2.value.wrapS = RepeatWrapping;
    this.uniforms.sampler_3.value.wrapS = RepeatWrapping;
    this.uniforms.sampler_4.value.wrapS = RepeatWrapping;

    this.uniforms.sampler_0.value.wrapT = RepeatWrapping;
    this.uniforms.sampler_1.value.wrapT = RepeatWrapping;
    this.uniforms.sampler_2.value.wrapT = RepeatWrapping;
    this.uniforms.sampler_3.value.wrapT = RepeatWrapping;
    this.uniforms.sampler_4.value.wrapT = RepeatWrapping;

    this.uniforms.sampler_0.value.offset.y = 1;

    this.uniforms.i_2.value = 0.5;
    this.uniforms.i_4.value = 0.2;

    this.updateUvTransform('sampler_1', 'm_1');
    this.updateUvTransform('sampler_3', 'm_3');

    this.material._signLoadTexture = true;
  }

  // onBeforeRender() {
  //   if (material._signUpdate) return;
  //   this.onUpdate();
  //   material._signUpdate = true;
  // }

  // onAfterRender() {
  //   material._signUpdate = false;
  // }

  addSampler() {}

  onUpdate() {
    this.uniforms.sampler_0.value.offset.y += 0.016 * this.speed * 0.5;
    this.uniforms.sampler_2.value.offset.y += 0.016 * this.speed * 0.5;
    this.uniforms.sampler_4.value.offset.y += 0.016 * this.speed * 0.5;

    this.updateUvTransform('sampler_0', 'm_0');
    this.updateUvTransform('sampler_2', 'm_2');
    this.updateUvTransform('sampler_4', 'm_4');
  }

  createGradientsData(data = [], props) {
    data.forEach(el => {
      this.uniforms[`${props}c`].value.push(el.color);
    });
    if (data.length > 2) {
      for (let i = 0; i < data.length; i++) {
        const t0 = data[i].step;
        const t1 = i === data.length - 1 ? 0 : data[i + 1].step;
        const c = new Vector4();
        c.x = t0;
        c.y = t0 < t1 ? 1 / (t1 - t0) : 1;
        this.uniforms[`${props}p`].value.push(c);
      }
    }
  }

  updateUvTransform(sampler, mat) {
    if (this.uniforms[sampler].value) {
      const m = ObjectUtils.utilsUpdateUvTransform(this.uniforms[sampler].value);
      this.uniforms[mat].value.copy(m);
    }
  }

  get uniforms() {
    return this.material.uniforms;
  }
}
