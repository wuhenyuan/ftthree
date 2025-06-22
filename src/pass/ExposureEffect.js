import { FloatType, RedFormat, ShaderMaterial, Vector2, WebGLRenderTarget } from 'three';
import { FullScreenQuad } from 'three/examples/jsm/postprocessing/Pass';
import EffectRenderer from '../utils/Renderer/EffectRenderer';

export default class ExposureEffect {
  static MANUAL = 0;

  static AUTO_EXPOSURE_BASIC = 1;

  static AUTO_EXPOSURE_HISTOGRAM = 2;

  static MIN_EV100 = -10;

  static MAX_EV100 = 20;

  constructor(scene) {
    this.useConstantKeyValue = false;
    this.speedUp = 3;
    this.speedDown = 1;
    this.lowPercent = 10;
    this.highPercent = 90;
    this._isDisposed = false;
    this._effectRenderer = null;
    this._computeExposureEffectWrapper = null;
    this._computeHistogramExposureEffectWrapper = null;
    this._interpolateExposureEffectWrapper = null;
    this._copyEffectWrapper = null;
    this._exposureTexture = null;
    this._tempExposureTexture = null;
    this._scene = scene;
    //   let engine = scene.getEngine();
    //   this._effectRenderer = new ti(engine);
    this._effectRenderer = new EffectRenderer();

    const slice = `
      float log10( float val ) {
        return log2( val ) / log2( 10. );
      }

      float GetExposureMultiplier( float avgLuminance ) {
        avgLuminance = max( EPSILON, avgLuminance );
        float keyValue = 1.03 - ( 8.0 / ( 8.0 + log10( avgLuminance + 1.0 ) ) );
        if ( useConstanceKeyValue ) {
          keyValue = 0.18;
        }
        float exposure = keyValue / avgLuminance;
        return exposure;
      }
    `;
    this._computeExposureEffectWrapper = new FullScreenQuad(
      new ShaderMaterial({
        fragmentShader: `
        const float EPSILON = 0.0000001;
        const vec3 RGB_TO_LUM = vec3( 0.2126, 0.7152, 0.0722 );

        varying vec2 vUV;
        uniform vec2 textureSize;
        uniform vec2 minMaxLogLuminance;
        uniform bool useConstanceKeyValue;
        uniform sampler2D textureSampler;
        uniform sampler2D sumExposureSampler;

        ${slice}

        void main() {
          float texturePixelCount = textureSize.x * textureSize.y;
          float minLuminance = pow( 2., minMaxLogLuminance.x );
          float maxLuminance = pow( 2., minMaxLogLuminance.y );

          float luminanceSum = 0.0;
          for ( float i = 0.5; i < textureSize.x; i = i + 1. ) {
            for ( float j = 0.5; j < textureSize.y; j = j + 1. ) {
              vec2 uv = vec2( i, j ) / textureSize;
              float luminance = dot( texture2D( textureSampler, uv ).rgb, RGB_TO_LUM );
              luminanceSum += clamp( minLuminance, maxLuminance, luminance );
            }
          }

          float lastFrameExposure = texture2D( sumExposureSampler, vec2( 0.5 ) ).r;
          gl_FragColor.r = GetExposureMultiplier( luminanceSum / texturePixelCount / lastFrameExposure ) / lastFrameExposure;
        }
      `,
        uniforms: {
          textureSize: { value: null },
          minMaxLogLuminance: { value: null },
          useConstanceKeyValue: { value: null },
          textureSampler: { value: null },
          sumExposureSampler: { value: null }
        }
      })
    );
    this._computeHistogramExposureEffectWrapper = new FullScreenQuad(
      new ShaderMaterial({
        fragmentShader: `
        const float EPSILON = 0.0000001;
        const int histogramSize = 128;
        const float f_histogramSize = 128.;
        const vec3 RGB_TO_LUM = vec3( 0.2126, 0.7152, 0.0722 );

        varying vec2 vUV;
        uniform sampler2D textureSampler;
        uniform sampler2D sumExposureSampler;
        uniform vec2 textureSamplerSize;
        uniform vec2 minMaxLogLuminance;
        uniform bool useConstanceKeyValue;
        uniform float lowPercent;
        uniform float highPercent;

        float colorToBin( vec3 hdrColor ) {
          float logLuminance = clamp( minMaxLogLuminance.x, minMaxLogLuminance.y, log2( dot( hdrColor, RGB_TO_LUM ) ) );
          float logLuminanceRange = minMaxLogLuminance.y - minMaxLogLuminance.x;
          float logLuminancePercent = clamp( ( logLuminance - minMaxLogLuminance.x ) / logLuminanceRange, 0.0, 1.0 );
          // remap [0, 1] to [0, f_histogramSize - 1.0]
          return logLuminancePercent * ( f_histogramSize - 2.0 ) + 1.;
        }

        float binToLuminance( int intBin ) {
          float bin = float( intBin );
          if ( bin == 0.0 ) {
            return 0.0;
          }
          float logLuminanceRange = minMaxLogLuminance.y - minMaxLogLuminance.x;
          return exp2( ( ( bin - 1.0 ) * logLuminanceRange / ( f_histogramSize - 1.0 ) ) + minMaxLogLuminance.x );
        }

        ${slice}

        void main() {
          float histogram[histogramSize];
          for ( int i = 0; i < histogramSize; i += 1 ) {
            histogram[i] = 0.0;
          }

          for ( float i = 0.5; i < textureSamplerSize.x; i += 1.0 ) {
            for ( float j = 0.5; j < textureSamplerSize.y; j += 1.0 ) {
              vec2 uv = vec2( i, j ) / textureSamplerSize;
              vec4 textureColor = texture2D( textureSampler, uv );
              float bin = colorToBin( textureColor.rgb );

              int bucket = int( floor( bin ) );
              float weight = 1.0 - fract( bin );
              histogram[bucket] += weight;
              if ( bucket < histogramSize - 1 ) {
                histogram[bucket + 1] += 1.0 - weight;
              }
            }
          }

          float luminanceSum = 0.0;
          float lowPercentSum = lowPercent;
          float highPercentSum = highPercent;
          float texturePixelCount = textureSamplerSize.x * textureSamplerSize.y;
          for ( int i = 0; i < histogramSize; i += 1 ) {
            float localVal = histogram[i] / texturePixelCount;
            float sub = min( localVal, lowPercentSum );
            localVal -= sub;
            lowPercentSum -= sub;
            highPercentSum -= sub;

            localVal = min( localVal, highPercentSum );
            highPercentSum -= localVal;

            float luminance = binToLuminance( i );
            luminanceSum += luminance * localVal;
          }

          float lastFrameExposure = texture2D( sumExposureSampler, vec2( 0.5 ) ).r;
          gl_FragColor.r = GetExposureMultiplier( luminanceSum / lastFrameExposure ) / lastFrameExposure;
        }
      `,
        uniforms: {
          textureSamplerSize: { value: null },
          minMaxLogLuminance: { value: null },
          useConstanceKeyValue: { value: null },
          lowPercent: { value: null },
          highPercent: { value: null },
          textureSampler: { value: null },
          sumExposureSampler: { value: null }
        }
      })
    );
    this._interpolateExposureEffectWrapper = new FullScreenQuad(
      new ShaderMaterial({
        fragmentShader: `
        const float fps = 60.0;
        uniform float speedUp;
        uniform float speedDown;
        uniform sampler2D exposureSampler;
        uniform sampler2D sumExposureSampler;

        float InterpolateExposure( float newExposure, float oldExposure ) {
          float delta = newExposure - oldExposure;
          float speed = delta > 0.0 ? speedUp / fps : speedDown / fps;
          float exposure = oldExposure + delta * speed;
          return exposure;
        }

        void main() {
          float exposure = texture2D( exposureSampler, vec2( 0.5 ) ).r;
          float lastFrameExposure = 1.0;
          gl_FragColor.r = InterpolateExposure( exposure, lastFrameExposure );
          float sumExposure = texture2D( sumExposureSampler, vec2( 0.5 ) ).r;
          gl_FragColor.r *= sumExposure;
          // electron \u7AEF\u7B2C\u4E00\u5E27 sumExposure \u4F3C\u4E4E\u4E3A 0   \u6240\u4EE5\u8FD9\u91CC\u9650\u5B9A\u4E00\u4E2A\u6700\u5C0F\u503C
          gl_FragColor.r = max( gl_FragColor.r, 0.0000001 );
        }
      `,
        uniforms: {
          speedUp: { value: null },
          speedDown: { value: null },
          exposureSampler: { value: null },
          sumExposureSampler: { value: null }
        }
      })
    );
    this._copyEffectWrapper = new FullScreenQuad(
      new ShaderMaterial({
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
      })
    );
    this._createRenderTargets();
  }

  _createRenderTargets() {
    this._exposureTexture = new WebGLRenderTarget(1, 1, {
      type: FloatType,
      format: RedFormat,
      name: 'autoExposure_exposureTexture'
    });
    this._tempExposureTexture = new WebGLRenderTarget(1, 1, {
      type: FloatType,
      format: RedFormat,
      name: 'autoExposure_tempExposureTexture'
    });
  }

  apply(exposureType) {
    if (this._isDisposed) return;
    const exposureTexture = this._scene.genericTextureManager.getExposureTexture();
    const preExposuredDownSamplerTexture =
      this._scene.genericTextureManager.getPreExposuredDownSampleTextureBeforeAutoExposure(6);

    if (exposureType === ExposureEffect.AUTO_EXPOSURE_BASIC) {
      this._computeExposureEffectWrapper.material.uniforms.textureSize.value = new Vector2(
        preExposuredDownSamplerTexture.width,
        preExposuredDownSamplerTexture.height
      );
      this._computeExposureEffectWrapper.material.uniforms.minMaxLogLuminance.value = new Vector2(
        ExposureEffect.MIN_EV100,
        ExposureEffect.MAX_EV100
      );
      this._computeExposureEffectWrapper.material.uniforms.textureSampler.value =
        preExposuredDownSamplerTexture;
      this._computeExposureEffectWrapper.material.uniforms.sumExposureSampler.value =
        exposureTexture;
      this._computeExposureEffectWrapper.material.uniforms.useConstanceKeyValue.value =
        this.useConstantKeyValue;

      this._effectRenderer.render(this._computeExposureEffectWrapper, this._exposureTexture);
    } else if (exposureType === ExposureEffect.AUTO_EXPOSURE_HISTOGRAM) {
      this._computeHistogramExposureEffectWrapper.material.uniforms.textureSampler.value =
        preExposuredDownSamplerTexture;
      this._computeHistogramExposureEffectWrapper.material.uniforms.sumExposureSampler.value =
        exposureTexture;
      this._computeHistogramExposureEffectWrapper.material.uniforms.textureSamplerSize.value =
        new Vector2(preExposuredDownSamplerTexture.width, preExposuredDownSamplerTexture.height);
      this._computeHistogramExposureEffectWrapper.material.uniforms.minMaxLogLuminance.value =
        new Vector2(ExposureEffect.MIN_EV100, ExposureEffect.MAX_EV100);
      this._computeHistogramExposureEffectWrapper.material.uniforms.useConstanceKeyValue.value =
        this.useConstantKeyValue;
      this._computeHistogramExposureEffectWrapper.material.uniforms.lowPercent.value =
        this.lowPercent / 100;
      this._computeHistogramExposureEffectWrapper.material.uniforms.highPercent.value =
        this.highPercent / 100;

      this._effectRenderer.render(
        this._computeHistogramExposureEffectWrapper,
        this._exposureTexture
      );
    }
    this._interpolateExposureEffectWrapper.material.uniforms.speedUp.value = this.speedUp;
    this._interpolateExposureEffectWrapper.material.uniforms.speedDown.value = this.speedDown;
    this._interpolateExposureEffectWrapper.material.uniforms.exposureSampler.value =
      this._exposureTexture;
    this._interpolateExposureEffectWrapper.material.uniforms.speedUp.sumExposureSampler =
      exposureTexture;

    this._effectRenderer.render(this._interpolateExposureEffectWrapper, this._tempExposureTexture);
    this._copyEffectWrapper.material.uniforms.textureSampler.value = this._tempExposureTexture;
    this._effectRenderer.render(this._copyEffectWrapper, exposureTexture);
  }

  dispose() {
    this._isDisposed = !0;
    // this._effectRenderer.dispose();
    this._computeExposureEffectWrapper.dispose();
    this._computeHistogramExposureEffectWrapper.dispose();
    this._interpolateExposureEffectWrapper.dispose();
    this._copyEffectWrapper.dispose();
    this._exposureTexture.dispose();
    this._tempExposureTexture.dispose();
  }
}
