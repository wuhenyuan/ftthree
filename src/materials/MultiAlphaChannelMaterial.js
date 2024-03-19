import { MeshBasicMaterial, Matrix4, UniformsUtils } from 'three';
import { ObjectUtils } from '../utils';
import { WrapMapping } from '../enum';

/**
 * 多透明通道材质
 */

const chunk = {
  vs: {},
  fs: {
    '#include <alphamap_pars_fragment>': `
          #ifdef USE_ALPHAMAP
              uniform sampler2D alphaMap;
              uniform sampler2D alphaMap1;
              uniform mat4 m_4;
              uniform float intensity;  
              uniform float mapIntensity0; 
              uniform float mapIntensity1; 
          #endif
      `,

    '#include <alphamap_fragment>': `
      #ifdef USE_ALPHAMAP
  
          float outAlpha=float(0.);
          vec4 tex0Color;
          float a;
          vec2 uv;
          vec4 tex1Color;
          if (intensity > 0.01) {
              tex0Color = texture2D(alphaMap, vUv); 
              tex0Color = mix(vec4(1.,1.,1.,1.), tex0Color, mapIntensity0);
              a = (tex0Color.x*0.2126+tex0Color.y*0.7152+tex0Color.z*0.0722); 
              // a = tex0Color.g; 
              uv = vec2(m_4*vec4(vUv,0.,1.));
              tex1Color = texture2D(alphaMap1, uv);
              tex1Color = vec4(tex1Color.rgb*tex1Color.a, tex1Color.a);
              tex1Color = mix(vec4(1.,1.,1.,1.), tex1Color, mapIntensity1);
              a *= (tex1Color.x*0.2126+tex1Color.y*0.7152+tex1Color.z*0.0722);
              outAlpha = a * intensity;
          }
          outAlpha = clamp(outAlpha, 0., 1.);
          diffuseColor *= outAlpha;
      #endif
      `
  },
  uniforms: {
    color: { value: 0xffffff }, // baseColor
    alphaMap: { value: null }, // 透明贴图
    alphaMap1: { value: null }, // 副图
    m_4: { value: new Matrix4() }, // 副图矩阵
    intensity: { value: 2.0 }, // 整体强度 [0,10]
    mapIntensity0: { value: 1.0 }, // 主图强度
    mapIntensity1: { value: 1.0 }, // 副图强度
    speed: { value: 1 }, // 旋转速度 [0,5]
    density: { value: 4 } // 发光密度  [0,10]
  }
};

export default class MultiAlphaChannelMaterial extends MeshBasicMaterial {
  constructor(parameters) {
    super(parameters);
    this.isMultiAlphaChannelMaterial = true;
    this.transparent = true;
    this.color.set(0xffe400);
    this._uniforms = null;
    this.setup(parameters);
  }

  onBeforeCompile(shader) {
    Object.keys(chunk.vs).forEach(key => {
      shader.vertexShader = shader.vertexShader.replace(key, chunk.vs[key]);
    });

    Object.keys(chunk.fs).forEach(key => {
      shader.fragmentShader = shader.fragmentShader.replace(key, chunk.fs[key]);
    });

    shader.uniforms = UniformsUtils.merge([shader.uniforms, chunk.uniforms]);

    this._uniforms = shader.uniforms;
  }

  onBeforeRender() {
    if (this._uniforms) {
      if (this.alphaMap1 !== undefined) this._uniforms.alphaMap1.value = this.alphaMap1;
      if (this.intensity !== undefined) this._uniforms.intensity.value = this.intensity;
      if (this.speed !== undefined) this._uniforms.speed.value = this.speed;
      if (this.density !== undefined) this._uniforms.density.value = this.density;

      if (this._uniforms.alphaMap1.value) {
        this._uniforms.alphaMap1.value.rotation += (0.016 / 5) * this._uniforms.speed.value;

        this._uniforms.alphaMap1.value.center.set(0.5, 0.5);
        this._uniforms.alphaMap1.value.repeat.set(
          this._uniforms.density.value,
          this._uniforms.density.value
        );
        // _uniforms.alphaMap.value.repeat.set(_uniforms.density.value, _uniforms.density.value);
        const m4 = ObjectUtils.utilsUpdateUvTransform(this._uniforms.alphaMap1.value);
        this._uniforms.m_4.value.copy(m4);
      }
    }
  }

  setup(data = {}) {
    this.color.set(data.color || chunk.uniforms.color.value);
    if (data.alphaMap) {
      const t = this.textureLoader.load(data.alphaMap);
      t.wrapS = WrapMapping.repeat;
      t.wrapT = WrapMapping.repeat;
      this.alphaMap = t;
    }
    if (data.alphaMap1) {
      const t = this.textureLoader.load(data.alphaMap1);
      t.wrapS = WrapMapping.repeat;
      t.wrapT = WrapMapping.repeat;
      this.alphaMap1 = t;
    }

    this.intensity = data.intensity || chunk.uniforms.intensity.value;
    this.speed = data.speed || chunk.uniforms.speed.value;
    this.density = data.density || chunk.uniforms.density.value;
  }
}
