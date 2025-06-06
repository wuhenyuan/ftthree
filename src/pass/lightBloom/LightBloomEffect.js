/* eslint-disable max-classes-per-file */
import {
  AdditiveBlending,
  Color,
  HalfFloatType,
  MeshBasicMaterial,
  ShaderMaterial,
  UniformsUtils,
  Vector2,
  Vector3,
  WebGLRenderTarget
} from 'three';
import { Pass } from 'postprocessing';
import { FullScreenQuad } from 'three/examples/jsm/postprocessing/Pass';
import { CopyShader } from 'three/examples/jsm/shaders/CopyShader';
import { LuminosityHighPassShader } from 'three/examples/jsm/shaders/LuminosityHighPassShader';
// import EffectRenderer from '../utils/sky/EffectRenderer';
import EffectRenderer from '../../utils/Renderer/EffectRenderer';

const vertexShader = ` 
        varying vec2 vUV;
        void main() {
            gl_Position = vec4( position.xy, 1.0, 1.0 );  
            vUV = uv;
        }
        `;

const shaderStore = {
  luminance: {
    fragmentShader: `
          varying vec2 vUV;
          uniform sampler2D textureSampler;
          uniform float threshold;

         const vec3 LuminanceEncodeApprox = vec3(0.2126, 0.7152, 0.0722);
          void main() {
          gl_FragColor = texture(textureSampler, vUV);
          float luma = dot(LuminanceEncodeApprox, gl_FragColor.rgb);
          gl_FragColor.rgb = step(threshold, luma)*gl_FragColor.rgb;
          }
            `,
    uniforms: {
      threshold: { value: null },
      textureSampler: { value: null }
    }
  },
  downSample: {
    fragmentShader: `
          varying vec2 vUV;
          uniform vec2 lastLevelExtent;
          uniform sampler2D textureSampler;

          void main() {
            vec2 uvs[4] = vec2[4]( vec2( -1., -1. ), vec2( -1.,  1. ), vec2(  1., -1. ), vec2(  1.,  1. ) );

            vec3 color = vec3( 0. );
            vec2 invLastLevelExtent = vec2( 1. ) / lastLevelExtent;
            for ( int i = 0; i < 4; i = i + 1 ) {
              vec2 uv = vUV + invLastLevelExtent * uvs[i];
              uv = clamp( uv, invLastLevelExtent, vec2( 1.0 ) - invLastLevelExtent );
              color += texture2D( textureSampler, uv ).rgb;
            }
            gl_FragColor = vec4( max( vec3( 0. ), color * 0.25 ), 1.0 ) ;
          }
        `,
    uniforms: {
      lastLevelExtent: { value: null },
      textureSampler: { value: null }
    }
  },
  blur: {
    fragmentShader: `
          // TODO: \u8BA1\u7B97\u62FF\u51FA\u53BB\u66F4\u7701
          varying vec2 vUV;
          uniform sampler2D textureSampler;
          uniform vec2 lastLevelExtent;
          uniform vec2 direction;
          uniform float kernel;
          uniform float intensity;
          uniform float levelCount;
          uniform vec3 tintColor;

          vec4 sampleFilter( vec2 uv, vec2 lastLevelExtent, sampler2D sampler ) {
            vec2 invLastLevelExtent = vec2( 1.0 ) / lastLevelExtent;
            vec2 UVMin = invLastLevelExtent;
            vec2 UVMax = vec2( 1.0 ) - UVMin;

            vec2 clampedUV = clamp( uv, UVMin, UVMax );
            vec4 resultSample = texture2D( sampler, clampedUV );

            vec2 extent = ceil( lastLevelExtent / 2.0 );
            vec2 texelOffset = abs( clampedUV - uv ) * extent;
            vec2 bilinearWeight = clamp( 1.0 - texelOffset, 0.0, 1.0 );
            return bilinearWeight.x * bilinearWeight.y * resultSample;
          }

          void main() {
            vec2 extent = ceil( lastLevelExtent / 2.0 );
            // compute weight sum
            float weightSum = 0.;
            float ceilKernel = ceil( kernel );
            for ( float sampleIndex = -ceilKernel; sampleIndex <= ceilKernel; sampleIndex = sampleIndex + 2. ) {
              float weight0 = exp( -16.7 * pow( abs( sampleIndex ) / kernel, 2. ) );
              float weight1 = 0.;
              if ( sampleIndex != ceilKernel ) {
                weight1 = exp( -16.7 * pow( abs( sampleIndex + 1.  ) / kernel, 2. ) );
              }
              weightSum += weight0 + weight1;
            }

            vec4 color = vec4( 0. );
            vec2 invExtent = vec2( 1.0 ) / extent;
            for ( float sampleIndex = -ceilKernel; sampleIndex <= ceilKernel; sampleIndex = sampleIndex + 2. ) {
              float weight0 = exp( -16.7 * pow( abs( sampleIndex ) / kernel, 2. ) ) / weightSum;
              float weight1 = 0.;
              if ( sampleIndex != ceilKernel ) {
                weight1 = exp( -16.7 * pow( abs( sampleIndex + 1.  ) / kernel, 2. ) ) / weightSum;
              }
              float ttWeight = weight0 + weight1;
              float offset = sampleIndex + weight1 / ttWeight;

              vec2 uv = vUV + invExtent * direction * offset;
              color += sampleFilter( uv, lastLevelExtent, textureSampler ) * ttWeight;
            }

            gl_FragColor = color;    
            // 第二个 blur 需要根据 tint color 调整最后的颜色
            if ( abs( direction.y ) > 0.001 ) {
              float tintScale = intensity / levelCount;
              // float tintScale = 1.0;
              gl_FragColor *= gl_FragColor * vec4( tintColor, 1.0 ) * tintScale;
            }
            gl_FragColor.a = 1.0;
          }
        `,
    uniforms: {
      lastLevelExtent: { value: null },
      textureSampler: { value: null },
      direction: { value: null },
      kernel: { value: 0 },
      intensity: { value: 0 },
      levelCount: { value: 0 },
      tintColor: { value: new Vector3() }
    }
  },

  add: {
    fragmentShader: `
          varying vec2 vUV;
          uniform vec2 extent;
          uniform sampler2D textureSampler;
          uniform sampler2D downSampleSampler;

          void main() {
            vec2 coord = clamp( vUV * extent, vec2( 0.5 ), extent - vec2( 0.5 ) );
            vec2 newUV = coord / extent;

            vec2 extent_downSample = ceil( extent / 2.0 );
            vec2 coord_downSample = clamp( vUV * extent_downSample, vec2( 0.5 ), extent_downSample - vec2( 0.5 ) );
            vec2 newUV_downSample = coord_downSample / extent_downSample;

            gl_FragColor = texture2D( textureSampler, newUV ) + texture2D( downSampleSampler, newUV_downSample );
          }
        `,
    uniforms: {
      extent: { value: null },
      textureSampler: { value: null },
      downSampleSampler: { value: null }
    }
  },
  copy: {
    fragmentShader: `
          varying vec2 vUV;
          uniform sampler2D textureSampler;

          void main() {
            gl_FragColor = texture2D( textureSampler, vUV );
          }
        `,
    uniforms: {
      textureSampler: { value: null }
    }
  },
  merge: {
    fragmentShader: `
        varying vec2 vUV;
        uniform sampler2D textureSampler;
        uniform sampler2D bloomSampler;

        void main() {
          gl_FragColor = texture2D( textureSampler, vUV ) + texture2D( bloomSampler, vUV );
        }
        `,
    uniforms: {
      textureSampler: { value: null }
    }
  }
};

class BloomEffect extends Pass {
  constructor(app, scene, camera, width, height, parameters) {
    super();
    this.threshold = BloomEffect.defaultThreshold;
    this.level = BloomEffect.defaultLevel;
    this.kernelPercents = BloomEffect.defaultKernelPercents;
    this.tintColors = BloomEffect.defaultTintColors;
    this.mainTextureRatio = BloomEffect.defaultMainTextureRatio;
    this.intensity = BloomEffect.defaultIntensity;
    this._effectRenderer = new EffectRenderer(app.renderer);

    this._luminanceEffectWrapper = new FullScreenQuad(
      new ShaderMaterial({
        ...shaderStore.luminance,
        vertexShader
      })
    );

    this._blurEffectWrapper = new FullScreenQuad(
      new ShaderMaterial({
        ...shaderStore.blur,
        vertexShader
      })
    );
    this._addEffectWrapper = new FullScreenQuad(
      new ShaderMaterial({
        ...shaderStore.add,
        vertexShader
      })
    );
    this._copyEffectWrapper = new FullScreenQuad(
      new ShaderMaterial({
        ...shaderStore.copy,
        vertexShader
      })
    );
    this._downSampleEffectWrapper = new FullScreenQuad(
      new ShaderMaterial({
        ...shaderStore.downSample,
        vertexShader
      })
    );
    this.createTexture(width, height);
  }

  getOutputTexture() {
    return this.textureRTs[0].texture;
  }

  getKernelPercent(e) {
    return this.kernelPercents[e];
  }

  setKernelPercent(e, t) {
    this.kernelPercents[e] = t;
  }

  getTintColor(e) {
    return this.tintColors[e];
  }

  setTintColor(e, t) {
    this.tintColors[e] = t;
  }

  setSize(width, height) {
    let dw = width;
    let dh = height;
    for (let i = 0; i < this.level; i++) {
      dw = Math.ceil(dw / 2);
      dh = Math.ceil(dh / 2);
      //   第一个贴图开始尺寸减半
      this.downSampleTextureRTs[i].setSize(dw, dh);
      this.getTempTextureRT[i].setSize(dw, dh);
      this.textureRTs[i].setSize(dw, dh);
    }
  }

  createTexture(width, height) {
    this.luminanceRT = new WebGLRenderTarget(width, height, { type: HalfFloatType });
    this.downSampleTextureRTs = [];
    this.getTempTextureRT = [];
    this.textureRTs = [];
    let dw = width;
    let dh = height;
    for (let i = 0; i < this.level; i++) {
      dw = Math.ceil(dw / 2);
      dh = Math.ceil(dh / 2);
      this.downSampleTextureRTs[i] = new WebGLRenderTarget(dw, dh, { type: HalfFloatType });
      this.getTempTextureRT[i] = new WebGLRenderTarget(dw, dh, { type: HalfFloatType });
      this.textureRTs[i] = new WebGLRenderTarget(dw, dh, { type: HalfFloatType });
    }
  }

  render(renderer, inputTexture) {
    const { width, height } = inputTexture;
    const size = new Vector2(width, height);
    const lastSize = new Vector2(width, height);
    this._luminanceEffectWrapper.material.uniforms.threshold.value = this.threshold;
    this._luminanceEffectWrapper.material.uniforms.textureSampler.value = inputTexture.texture;

    this._effectRenderer.render(this._luminanceEffectWrapper, this.luminanceRT);

    for (let i = 0; i < this.level; i++) {
      if (i === 0) {
        // this._downSampleEffectWrapper.material.uniforms.textureSampler.value =
        //   this.luminanceRT.texture;
        this._downSampleEffectWrapper.material.uniforms.textureSampler.value = inputTexture.texture;

        this._downSampleEffectWrapper.material.uniforms.lastLevelExtent.value = size;
      } else {
        const preExposureTextureRT = this.downSampleTextureRTs[i - 1];
        this._downSampleEffectWrapper.material.uniforms.textureSampler.value =
          preExposureTextureRT.texture;
        size.set(preExposureTextureRT.width, preExposureTextureRT.height);
        this._downSampleEffectWrapper.material.uniforms.lastLevelExtent.value = size;
      }
      this._effectRenderer.render(this._downSampleEffectWrapper, this.downSampleTextureRTs[i]);
    }

    // reset size
    size.set(width, height);
    for (let i = 1; i <= this.level; i++) {
      const preDownSampleRT = this.downSampleTextureRTs[i - 1];
      size.set(preDownSampleRT.width, preDownSampleRT.height);
      if (i === 1) {
        lastSize.set(width, height);
      } else {
        lastSize.set(
          this.downSampleTextureRTs[i - 2].width,
          this.downSampleTextureRTs[i - 2].height
        );
      }
      this._blurEffectWrapper.material.uniforms.lastLevelExtent.value = lastSize;
      this._blurEffectWrapper.material.uniforms.direction.value = new Vector2(1, 0);
      // todo getExposure width
      this._blurEffectWrapper.material.uniforms.kernel.value =
        (this.kernelPercents[i - 1] * BloomEffect.defaultBloomSizeScale * size.width) / 200;

      this._blurEffectWrapper.material.uniforms.intensity.value = this.intensity;
      this._blurEffectWrapper.material.uniforms.levelCount.value = this.level;
      this._blurEffectWrapper.material.uniforms.tintColor.value = this.tintColors[i - 1];
      // todo preExposure
      this._blurEffectWrapper.material.uniforms.textureSampler.value = preDownSampleRT.texture;
      // render To TempTextuer[i]
      this._effectRenderer.render(this._blurEffectWrapper, this.getTempTextureRT[i - 1]);

      // this._blurEffectWrapper.material.uniforms.lastLevelExtent.value = size;
      this._blurEffectWrapper.material.uniforms.direction.value = new Vector2(0, 1);
      this._blurEffectWrapper.material.uniforms.kernel.value =
        (this.kernelPercents[i - 1] * BloomEffect.defaultBloomSizeScale * size.width) / 200;
      // this._blurEffectWrapper.material.uniforms.intensity.value = this.intensity;
      // this._blurEffectWrapper.material.uniforms.levelCount.value = this.level;
      // this._blurEffectWrapper.material.uniforms.tintColor.value = this.tintColors[i - 1];
      this._blurEffectWrapper.material.uniforms.textureSampler.value =
        this.getTempTextureRT[i - 1].texture;
      // render to texture[i]
      this._effectRenderer.render(this._blurEffectWrapper, this.textureRTs[i - 1]);
    }

    for (let i = this.level - 1; i >= 1; i--) {
      const rt = this.textureRTs[i - 1];
      size.set(rt.width, rt.height);
      // const size = new Vector2(width, height);
      this._addEffectWrapper.material.uniforms.extent.value = size;
      this._addEffectWrapper.material.uniforms.textureSampler.value = rt.texture;
      this._addEffectWrapper.material.uniforms.downSampleSampler.value = this.textureRTs[i].texture;
      this._effectRenderer.render(this._addEffectWrapper, this.getTempTextureRT[i - 1]);
      this._copyEffectWrapper.material.uniforms.textureSampler.value =
        this.getTempTextureRT[i - 1].texture;
      this._effectRenderer.render(this._copyEffectWrapper, rt);
    }
  }

  dispose() {
    // eslint-disable-next-line no-restricted-syntax
    for (const r of this._downSampleTextures) r.dispose();
    // eslint-disable-next-line no-restricted-syntax
    for (const r of this.getTempTextureRT) r.dispose();
    // eslint-disable-next-line no-restricted-syntax
    for (const r of this.textureRTs) r.dispose();

    this._blurEffectWrapper.dispose();
    this._addEffectWrapper.dispose();
    this._copyEffectWrapper.dispose();
  }
}

BloomEffect.defaultThreshold = 0.1;
BloomEffect.defaultLevel = 6;
BloomEffect.defaultKernelPercents = [0.3, 1, 2, 10, 30, 64];
BloomEffect.defaultTintColors = [
  new Vector3(0.3465, 0.3465, 0.3465),
  new Vector3(0.138, 0.138, 0.138),
  new Vector3(0.1176, 0.1176, 0.1176),
  new Vector3(0.066, 0.066, 0.066),
  new Vector3(0.066, 0.066, 0.066),
  new Vector3(0.061, 0.061, 0.061)
];
BloomEffect.defaultBloomSizeScale = 4;
BloomEffect.defaultMainTextureRatio = 1;
BloomEffect.defaultIntensity = 0.675;

export default BloomEffect;
