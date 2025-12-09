import { MeshBasicMaterial, Matrix4, UniformsUtils, TextureLoader } from 'three';
import { ObjectUtils, BaseUtils } from '../utils';
import { WrapMapping } from '../enum';
import alpha0 from '../assets/texture/alpha0.png';
import alpha1 from '../assets/texture/alpha1.jpg';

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
              tex0Color = texture2D(alphaMap, vAlphaMapUv);
              tex0Color = vec4(tex0Color.rgb*tex0Color.a, tex0Color.a);
              tex0Color = mix(vec4(1.,1.,1.,1.), tex0Color, mapIntensity0);
              a = (tex0Color.x*0.2126+tex0Color.y*0.7152+tex0Color.z*0.0722); 
              // a = tex0Color.g; 
              uv = vec2(m_4*vec4(vAlphaMapUv,0.,1.));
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
    rotationSpeed: { value: 1 }, // [-5,5]
    offsetXSpeed: { value: 0 }, // [-5,5]
    offsetYSpeed: { value: 0 }, // [-5,5]
    density: { value: 1 }, // 通道1密度
    density1: { value: 4 } // 通道2密度
  }
};

export default class MultiAlphaChannelMaterial extends MeshBasicMaterial {
  constructor(parameters) {
    super(parameters);
    this.isMultiAlphaChannelMaterial = true;
    this.transparent = true;
    this.color.set(0xffe400);
    this._uniforms = null;
    this.textureLoader = new TextureLoader();
    this.setup(parameters);
    this.name = 'MultiAlphaChannelMaterial';
    this.depthWrite = false;

    // ObjectUtils.utilsMaterialOnBeforeRender2(this, this._onBeforeRender.bind(this));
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

  _onBeforeRender() {
    if (this._uniforms) {
      if (this.alphaMap1 !== undefined) this._uniforms.alphaMap1.value = this.alphaMap1;
      if (this.intensity !== undefined) this._uniforms.intensity.value = this.intensity;
      if (this.rotationSpeed !== undefined) this._uniforms.rotationSpeed.value = this.rotationSpeed;
      if (this.offsetXSpeed !== undefined) this._uniforms.offsetXSpeed.value = this.offsetXSpeed;
      if (this.offsetYSpeed !== undefined) this._uniforms.offsetYSpeed.value = this.offsetYSpeed;
      if (this.density !== undefined) this._uniforms.density.value = this.density;
      if (this.density1 !== undefined) this._uniforms.density1.value = this.density1;

      if (this._uniforms.alphaMap1.value) {
        if (!this._uniforms.rotationSpeed.value) {
          this._uniforms.alphaMap1.value.rotation = 0;
        } else {
          this._uniforms.alphaMap1.value.rotation +=
            (0.016 / 5) * this._uniforms.rotationSpeed.value;
        }
        if (!this._uniforms.offsetXSpeed.value) {
          this._uniforms.alphaMap1.value.offset.x = 0;
        } else {
          this._uniforms.alphaMap1.value.offset.x +=
            (0.016 / 5) * this._uniforms.offsetXSpeed.value;
        }

        if (!this._uniforms.offsetYSpeed.value) {
          this._uniforms.alphaMap1.value.offset.y = 0;
        } else {
          this._uniforms.alphaMap1.value.offset.y +=
            (0.016 / 5) * this._uniforms.offsetYSpeed.value;
        }

        this._uniforms.alphaMap1.value.center.set(0.5, 0.5);
        // this._uniforms.alphaMap1.value.repeat.set(
        //   this._uniforms.density1.value,
        //   this._uniforms.density1.value
        // );

        const m4 = ObjectUtils.utilsUpdateUvTransform(this._uniforms.alphaMap1.value);
        this._uniforms.m_4.value.copy(m4);
      }

      // if (this._uniforms.alphaMap.value)
      // this._uniforms.alphaMap.value.repeat.set(
      //   this._uniforms.density.value,
      //   this._uniforms.density.value
      // );
    }
  }

  async setup(data = {}) {
    this.color.set(data.color || chunk.uniforms.color.value);
    const alphaUrl = data.alphaMap || alpha0;
    const alpha1url = data.alphaMap1 || alpha1;

    const t = await this.textureLoader.loadAsync(alphaUrl);
    if (!BaseUtils.isValid(this.alphaMap) || data.alphaMap) {
      t.wrapS = WrapMapping.repeat;
      t.wrapT = WrapMapping.repeat;
      t.anisotropy = 16;
      this.alphaMap = t;
    }

    const t1 = await this.textureLoader.load(alpha1url);
    if (!BaseUtils.isValid(this.alphaMap1) || data.alphaMap1) {
      t1.wrapS = WrapMapping.repeat;
      t1.wrapT = WrapMapping.repeat;
      this.alphaMap1 = t1;
      t1.anisotropy = 16;
    }

    this.needsUpdate = true;

    if (!BaseUtils.isValid(this.intensity))
      this.intensity = data.intensity || chunk.uniforms.intensity.value;
    if (!BaseUtils.isValid(this.rotationSpeed))
      this.rotationSpeed = data.rotationSpeed || chunk.uniforms.rotationSpeed.value;
    if (!BaseUtils.isValid(this.offsetXSpeed))
      this.offsetXSpeed = data.offsetXSpeed || chunk.uniforms.offsetXSpeed.value;
    if (!BaseUtils.isValid(this.offsetYSpeed))
      this.offsetYSpeed = data.offsetYSpeed || chunk.uniforms.offsetYSpeed.value;
    if (!BaseUtils.isValid(this.density))
      this.density = data.density || chunk.uniforms.density.value;
    if (!BaseUtils.isValid(this.density1))
      this.density1 = data.density1 || chunk.uniforms.density1.value;
  }
}
