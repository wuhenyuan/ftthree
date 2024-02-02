import { Matrix4, MeshBasicMaterial, UniformsUtils, TextureLoader, RepeatWrapping } from 'three';
import { updateUvTransform } from '../../Util/biPlatform';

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
    mapIntensity1: { value: 0.8 }, // 副图强度
    speed: { value: 1 }, // 旋转速度 [0,5]
    density: { value: 4 } // 发光密度  [0,10]
  }
};

export default class RoadNet {
  /**
   * @param data - {Object} - biData
   *
   */
  constructor(data) {
    const material = new MeshBasicMaterial({
      color: 0xffe400,
      transparent: true
    });
    let uniforms;

    this.material = material;
    this.textureLoader = new TextureLoader();

    material.onBeforeRender = () => {
      if (uniforms) {
        if (material.alphaMap1 !== undefined) uniforms.alphaMap1.value = material.alphaMap1;
        if (material.intensity !== undefined) uniforms.intensity.value = material.intensity;
        if (material.speed !== undefined) uniforms.speed.value = material.speed;
        if (material.density !== undefined) uniforms.density.value = material.density;

        if (uniforms.alphaMap1.value) {
          uniforms.alphaMap1.value.rotation += (0.016 / 5) * uniforms.speed.value;

          uniforms.alphaMap1.value.center.set(0.5, 0.5);
          uniforms.alphaMap1.value.repeat.set(uniforms.density.value, uniforms.density.value);
          const m4 = updateUvTransform(uniforms.alphaMap1.value);
          uniforms.m_4.value.copy(m4);
        }
      }
    };

    material.onBeforeCompile = shaderData => {
      const shader = shaderData;
      Object.keys(chunk.vs).forEach(key => {
        console.log(key);
        shader.vertexShader = shader.vertexShader.replace(key, chunk.vs[key]);
      });
      Object.keys(chunk.fs).forEach(key => {
        console.log(key);
        shader.fragmentShader = shader.fragmentShader.replace(key, chunk.fs[key]);
      });

      shader.uniforms = UniformsUtils.merge([shader.uniforms, chunk.uniforms]);

      uniforms = shader.uniforms;
    };

    this.setup(data);

    return material;
  }

  setup(data) {
    this.material.color.set(data.roadNetColor || chunk.uniforms.color.value);
    if (data.roadNetAlphaMap) {
      const t = this.textureLoader.load(data.roadNetAlphaMap);
      t.wrapS = RepeatWrapping;
      t.wrapT = RepeatWrapping;
      this.material.alphaMap = t;
    }
    if (data.roadNetAlphaMap1) {
      const t = this.textureLoader.load(data.roadNetAlphaMap1);
      t.wrapS = RepeatWrapping;
      t.wrapT = RepeatWrapping;
      this.material.alphaMap1 = t;
    }

    this.material.intensity = data.roadNetIntensity || chunk.uniforms.intensity.value;
    this.material.speed = data.roadNetSpeed || chunk.uniforms.speed.value;
    this.material.density = data.roadNetDensity || chunk.uniforms.density.value;
  }
}
