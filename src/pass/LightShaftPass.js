import {
  Color,
  FloatType,
  ShaderMaterial,
  Vector2,
  Vector3,
  WebGLRenderTarget,
  Matrix4,
  SRGBColorSpace,
  AdditiveBlending,
  NoBlending
} from 'three';

import { CopyMaterial, Pass } from 'postprocessing';
import { FullScreenQuad } from 'three/examples/jsm/postprocessing/Pass';
import EffectRenderer from '../utils/Renderer/EffectRenderer';

const LightShaftFragShader = `
  varying vec2 vUV;
  uniform sampler2D textureSampler;
  uniform sampler2D lightShaftSampler;
  uniform sampler2D exposureSampler;

  void main() {
    gl_FragColor = texture2D( textureSampler, vUV);
    // float exposure = texture2D( exposureSampler, vec2( 0.5 ) ).r;
    // gl_FragColor.rgb += texture2D( lightShaftSampler, vUV ).rgb * exposure;
    // gl_FragColor.rgb = vec3(1.0, 1.0, 1.0, 1.0);
    // gl_FragColor = vec4(1.0);
    //  gl_FragColor = vec4(1.0, 0.0, 0.0, 1.0); // 纯红色测试
    gl_FragColor.rgb += texture2D( lightShaftSampler, vUV ).rgb * 1.0;
  }
`;

export default class LightShaftPass extends Pass {
  static blurPassCount = 3;

  static blurNumSamples = 12;

  static firstPassDistance = 0.1;

  static occlusionDepthRange = 1e5;

  constructor(app, scene, camera, opts) {
    super();
    this._downSampleAndPreExposureEffectWrapper = null;
    this._getBlurPartEffectWrapper = null;
    this._lightShaftEffectWrapper = null;
    this._fillBlackEffectWrapper = null;
    this._downSampleTexture = null;
    this._blurPartTexture = null;
    this._blurTextures = null;
    this._effectRenderer = null;
    this._isDisposed = false;
    this.bloomMaxBrightness = opts.bloomMaxBrightness;
    // this.bloomTint = re.White();
    // this._bloomTint = new Color('#ffffff');
    this._bloomTint = new Color(opts.bloomTint);
    this.bloomScale = opts.bloomScale;
    this._app = app;
    this._scene = scene;
    this._camera = camera;
    // const engine = scene.getEngine();
    this.cameraDir = new Vector3();

    const vertexShader = ` 
        varying vec2 vUV;
        void main() {
            gl_Position = vec4( position.xy, 1.0, 1.0 );  
            vUV = uv;
        }
        `;

    this.fsQuad = new FullScreenQuad(
      new ShaderMaterial({
        uniforms: {
          textureSampler: { value: null },
          lightShaftSampler: { value: null },
          exposureSampler: { value: null }
        },
        depthTest: false,
        depthWrite: false,
        // transparent: true,/
        blending: NoBlending,
        vertexShader,
        fragmentShader: LightShaftFragShader
      })
    );
    this.copyQuad = new FullScreenQuad(new CopyMaterial());
    this.tempTexture = new WebGLRenderTarget(1, 1, {
      type: FloatType,
      // internalFormat: 'SRGB8_ALPHA8',
      colorSpace: SRGBColorSpace
      // encoding:
    });
    this._effectRenderer = new EffectRenderer(app.renderer);

    this._downSampleAndPreExposureEffectWrapper = new FullScreenQuad(
      new ShaderMaterial({
        uniforms: {
          textureSampler: { value: null },
          exposureSampler: { value: null }
        },
        vertexShader,
        fragmentShader: `
        varying vec2 vUV;
        uniform sampler2D textureSampler;
        uniform sampler2D exposureSampler;

        void main() {
          gl_FragColor = texture2D( textureSampler, vUV );
          float exposure = texture2D( exposureSampler, vec2( 0.5 ) ).r;
          // float exposure = 1.0;
          gl_FragColor.rgb *= exposure;
        }
      `
      })
    );

    this._getBlurPartEffectWrapper = new FullScreenQuad(
      new ShaderMaterial({
        name: '_getBlurPartEffectWrapper',
        vertexShader,
        fragmentShader: `
        varying vec2 vUV;

        uniform sampler2D textureSampler;
        uniform sampler2D depthSampler;
        uniform sampler2D cloudLightingSampler;
        uniform vec3 bloomTint;
        uniform float bloomScale;
        uniform float bloomMaxLuminance;

        void main() {
          vec3 sceneColor = texture2D(textureSampler, vUV).rgb;
          float luminance = max(dot(sceneColor, vec3(0.3, 0.59, 0.11)), 6.10352e-5);
          float adjustedLuminance = clamp(luminance, 0.0, bloomMaxLuminance);
          // adjustedLuminance = adjustedLuminance < 0.16 ? 1e-6 : adjustedLuminance;
          vec3 bloomColor = bloomScale * sceneColor / luminance * adjustedLuminance;

          float depth = texture2D(depthSampler, vUV).r;
          float cloudTransmittance = texture2D(cloudLightingSampler, vUV).a;

          float edgeMask = 1.0 - vUV.x * ( 1.0 - vUV.x ) * vUV.y * ( 1.0 - vUV.y ) * 8.0;
          edgeMask = edgeMask * edgeMask * edgeMask * edgeMask;

          gl_FragColor.a = 1.0;

          gl_FragColor.rgb = 
            // depth == 10000.0 ?
            // depth > 0.9999 ?
            depth == 1.0 ?
            bloomColor * cloudTransmittance * bloomScale * (1.0 - edgeMask) :
            vec3(0.0);
        }
      `,
        uniforms: {
          bloomScale: { value: null },
          bloomTint: { value: null },
          bloomMaxLuminance: { value: null },
          textureSampler: { value: null },
          depthSampler: { value: null },
          cloudLightingSampler: { value: null }
        }
      })
    );

    this._lightShaftEffectWrapper = new FullScreenQuad(
      new ShaderMaterial({
        vertexShader,
        fragmentShader: `
        varying vec2 vUV;

        uniform vec2 sunUV;
        uniform vec3 lightShaftParameters; // x for blur num samples, y for first pass distance, z for pass index

        uniform sampler2D textureSampler;

        void main() {
          float passScale = pow( 0.4 * lightShaftParameters.x, lightShaftParameters.z );
          vec2 blurVector = ( sunUV - vUV ) * min( lightShaftParameters.y * passScale, 1.0 );

          vec3 result = vec3( 0.0 );
          for ( float sampleIndex = 0.0; sampleIndex < lightShaftParameters.x; sampleIndex += 1.0 ) {
            vec2 sampleUVs = clamp( vUV + blurVector * sampleIndex / lightShaftParameters.x, vec2( 0.0 ), vec2( 1.0 ) );

            vec3 sampleValue = max( vec3( 0.0 ), texture2D( textureSampler, sampleUVs ).rgb );
            result += sampleValue;
          }
          gl_FragColor = vec4( result / lightShaftParameters.x, 1.0 );
        }
      `,
        uniforms: {
          sunUV: { value: null },
          lightShaftParameters: { value: null },
          bloomMaxLuminance: { value: null },
          textureSampler: { value: null }
        }
      })
    );

    this._fillBlackEffectWrapper = new FullScreenQuad(
      new ShaderMaterial({
        name: 'fillBlackEffectWrapper',
        vertexShader,
        fragmentShader: `
        void main() {
          gl_FragColor = vec4( 0.0, 0.0, 0.0, 1.0 );
        }
      `
      })
    );

    this.size = new Vector2();

    this._downSampleTexture = new WebGLRenderTarget(1, 1, {
      name: 'lightShaft_downSampleTexture',
      type: FloatType,
      colorSpace: SRGBColorSpace
    });
    this._blurPartTexture = new WebGLRenderTarget(1, 1, {
      name: 'lightShaft_downSampleTexture',
      type: FloatType,
      colorSpace: SRGBColorSpace
    });
    this._blurTextures = [];
    for (let t = 0; t < LightShaftPass.blurPassCount; t++) {
      const texture = new WebGLRenderTarget(1, 1, {
        name: `lightShaft_blurTexture${t}`,
        type: FloatType,
        colorSpace: SRGBColorSpace
      });
      this._blurTextures.push(texture);
    }

    this._colorFillWrapper = new FullScreenQuad(
      new ShaderMaterial({
        uniforms: { color: { value: null } },
        fragmentShader: `
        uniform vec3 color;
        void main() {
          gl_FragColor = vec4( color, 1.0 );
        }`
      })
    );

    // this._blackTexture = new DataTexture(new Uint8Array(1), 1, 1, RGBAFormat);
    this._blackTextureTarget = new WebGLRenderTarget(1, 1, {
      type: FloatType,
      colorSpace: SRGBColorSpace
    });

    this._whiteTextureTarget = new WebGLRenderTarget(1, 1, {
      type: FloatType,
      colorSpace: SRGBColorSpace
    });
  }

  set bloomTint(value) {
    this._bloomTint.set(value);
  }

  get bloomTint() {
    return this._bloomTint;
  }

  get resultTexture() {
    const blurTextures = this._blurTextures;
    const length = blurTextures == null ? undefined : blurTextures.length;
    return length ? this._blurTextures[length - 1] : null;
  }

  getExposureTexture(width, height) {
    if (this._whiteTextureTarget.width !== width || this._whiteTextureTarget.height !== height) {
      this._whiteTextureTarget.setSize(width, height);

      this._colorFillWrapper.material.uniforms.color.value = new Color('#ffffff');
      this._effectRenderer.render(this._colorFillWrapper, this._whiteTextureTarget);
    }
    return this._whiteTextureTarget.texture;
  }

  getBlackTexture(width, height) {
    // if (this._blackTexture.width !== width || this._blackTexture.height !== height) {
    //   this._blackTexture.dispose();

    //   const newData = new Uint8Array(width * height * 4); // RGBA 格式
    //   for (let i = 0; i < newData.length; i += 4) {
    //     newData[i] = 255; // R
    //     newData[i + 1] = 255; // G
    //     newData[i + 2] = 255; // B
    //     newData[i + 3] = 255; // A
    //   }

    //   // this._blackTexture = new DataTexture(newData, width, height, RGBAFormat);
    //   // this._blackTexture = new DataTexture(newData, width, height, RGBAFormat);
    // }
    if (this._blackTextureTarget.width !== width || this._blackTextureTarget.height !== height) {
      this._blackTextureTarget.setSize(width, height);

      this._colorFillWrapper.material.uniforms.color.value = new Color('#000000');
      this._effectRenderer.render(this._colorFillWrapper, this._blackTextureTarget);
    }
    return this._blackTextureTarget.texture;
  }

  render(renderer, readBuffer, writeBuffer, deltaTime, maskActive) {
    this.apply(readBuffer.texture, renderer);
    const width = Math.ceil(readBuffer.texture.image.width / 2);
    const height = Math.ceil(readBuffer.texture.image.height / 2);
    this.fsQuad.material.uniforms.exposureSampler.value = this.getExposureTexture(width, height);

    this.fsQuad.material.uniforms.textureSampler.value = readBuffer.texture;
    this.fsQuad.material.uniforms.lightShaftSampler.value = this.resultTexture.texture;
    renderer.setRenderTarget(this.needsSwap ? writeBuffer : readBuffer);
    this.fsQuad.render(renderer);
  }

  apply(sourceTexture, renderer) {
    if (!this._app.sky.sky) return;
    // const camera = scene.activeCamera;
    const camera = this._camera;
    const { sky } = this._app.sky;
    // const sunDirection = scene.skySunDirection || Vector3(0, 1.0, 0);
    // const sunDirection = sky.sunDirection || Vector3(0, 1.0, 0);
    const { sunDirection } = sky;
    const cameraDirection = this.cameraDir.subVectors(
      this._app.camera.orbit.target,
      this._app.activeCamera.position
    );

    if (sunDirection.dot(cameraDirection) < 0)
      this._effectRenderer.render(
        this._fillBlackEffectWrapper,
        this._blurTextures[LightShaftPass.blurPassCount - 1]
      );
    else {
      const sunPos = new Vector3();
      sunPos.copy(sunDirection).multiplyScalar(1e7);
      const screenPos = sunPos.project(camera);
      const { size } = this;
      renderer.getSize(size);

      // 计算是否使用NDC的半Z范围
      // const isNDCHalfZRange = false; // 在Three.js中，NDC Z范围为[-1, 1]
      // const zScale = isNDCHalfZRange ? 1 : 0.5;
      // const zOffset = isNDCHalfZRange ? 0 : 0.5;
      // const matrix = new Matrix4(
      //   ...[
      //     size.width / 2.0,
      //     0,
      //     0,
      //     0,
      //     0,
      //     -size.height / 2.0,
      //     0,
      //     0,
      //     0,
      //     0,
      //     zScale,
      //     0,
      //     0 + size.width / 2.0,
      //     size.height / 2.0 + 0,
      //     zOffset,
      //     1
      //   ]
      // );
      // screenPos.applyMatrix4(matrix);
      const w1 = ((screenPos.x + 1) / 2) * size.x;
      const h1 = ((screenPos.y + 1) / 2) * size.y;
      // const size = renderer.getSize();

      // console.log(screenPos);
      const h = w1 / size.x;
      const f = h1 / size.y;
      // const h = screenPos.x / size.x;
      // const f = screenPos.y / size.y;
      // const h = (screenPos.x + 1) / 2;
      // const f = 1 - (screenPos.y + 1) / 2;

      // console.log('Sun screen position:', h, f);/
      const width = Math.ceil(sourceTexture.image.width / 2);
      const height = Math.ceil(sourceTexture.image.height / 2);
      const downSamplerTExture = this._downSampleTexture;
      if (width !== downSamplerTExture.width || height !== downSamplerTExture.height) {
        this._downSampleTexture.setSize(width, height);
      }

      this._downSampleAndPreExposureEffectWrapper.material.uniforms.textureSampler.value =
        sourceTexture;
      this._downSampleAndPreExposureEffectWrapper.material.uniforms.exposureSampler.value =
        this.getExposureTexture(width, height);
      //   scene.exposureTexture || this._defaultWhiteTexture;
      this._effectRenderer.render(
        this._downSampleAndPreExposureEffectWrapper,
        this._downSampleTexture
      );

      const blurPartTexture = this._blurPartTexture;
      const downSampleTexture = this._downSampleTexture;
      if (
        blurPartTexture.width !== downSampleTexture.width ||
        blurPartTexture.height !== downSampleTexture.height
      )
        this._blurPartTexture.setSize(downSampleTexture.width, downSampleTexture.height);

      this._getBlurPartEffectWrapper.material.uniforms.textureSampler.value =
        this._downSampleTexture.texture;
      this._getBlurPartEffectWrapper.material.uniforms.bloomTint.value = this.bloomTint;
      this._getBlurPartEffectWrapper.material.uniforms.bloomScale.value = this.bloomScale;
      this._getBlurPartEffectWrapper.material.uniforms.bloomMaxLuminance.value =
        this.bloomMaxBrightness;
      // todo get depthRender
      this._getBlurPartEffectWrapper.material.uniforms.depthSampler.value =
        sky._depthRenderer.getLinearDepthTexture();
      // 获取云纹理,todo not blackTexture
      // const cloudTexture = scene.sky?.cloud?.isEnabled()
      //   ? scene.sky.cloud.cloudTexture
      //   : this._blackTexture;
      const cloudTexture = sky.cloud.isEnabled()
        ? sky.cloud.cloudTexture
        : this.getBlackTexture(width, height);
      this._getBlurPartEffectWrapper.material.uniforms.cloudLightingSampler.value = cloudTexture;

      this._effectRenderer.render(this._getBlurPartEffectWrapper, this._blurPartTexture);

      for (let i = 0; i < LightShaftPass.blurPassCount; i++) {
        const blurTexture = this._blurTextures[i];
        if (
          blurTexture.width !== downSampleTexture.width ||
          blurPartTexture.height !== downSampleTexture.height
        )
          blurTexture.setSize(downSampleTexture.width, downSampleTexture.height);
        this._lightShaftEffectWrapper.material.uniforms.sunUV.value = new Vector2(h, f);
        this._lightShaftEffectWrapper.material.uniforms.lightShaftParameters.value = new Vector3(
          LightShaftPass.blurNumSamples,
          LightShaftPass.firstPassDistance,
          i + 1
        );
        this._lightShaftEffectWrapper.material.uniforms.bloomMaxLuminance.value =
          this.bloomMaxBrightness;
        this._lightShaftEffectWrapper.material.uniforms.textureSampler.value =
          i === 0 ? this._blurPartTexture.texture : this._blurTextures[i - 1].texture;
        this._effectRenderer.render(this._lightShaftEffectWrapper, this._blurTextures[i]);
      }
    }
  }

  dispose() {
    this._isDisposed = !0;
    this._getBlurPartEffectWrapper.dispose();
    this._lightShaftEffectWrapper.dispose();
    this._blurPartTexture.dispose();
    for (let r = 0; r < LightShaftPass.blurPassCount; r++) this._blurTextures[r].dispose();
    this._blurTextures = null;
    // this._effectRenderer.dispose();
  }
}
