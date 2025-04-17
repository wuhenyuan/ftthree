import { Vector2, Vector3, Matrix4 } from 'three';
import { Pass } from 'postprocessing';

export default class LensflarePass extends Pass {
  constructor(app, scene, camera, opts) {
    super();
    this.app = app;
    this.scene = scene;
    this.camera = camera;
    const { enable, intensity } = opts;
    this.enabled = enable;
    this.intensity = intensity;
  }

  set lensflareSystem(system) {
    this._lensflareSystem = system;
  }

  get lensflareSystem() {
    return this._lensflareSystem;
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

  render(renderer, readBuffer, writeBuffer, deltaTime, maskActive) {
    // common logic
    // renderer.getClearColor(this._oldClearColor);
    // this.oldClearAlpha = renderer.getClearAlpha();
    // const oldAutoClear = renderer.autoClear;
    // // eslint-disable-next-line no-param-reassign
    // renderer.autoClear = false;
    // renderer.setClearColor(this.clearColor, 0);
    // if (maskActive) renderer.state.buffers.stencil.setTest(false);

    if (this.renderToScreen) renderer.setRenderTarget(null);
    else renderer.setRenderTarget(readBuffer);
    this.lensflareSystem.render(renderer);

    // common reset
    // renderer.setClearColor(this._oldClearColor, this.oldClearAlpha);
    // eslint-disable-next-line no-param-reassign
    // renderer.autoClear = oldAutoClear;
  }

  apply(sourceTexture, renderer) {
    if (this._isDisposed) return;
    // const camera = scene.activeCamera;
    const camera = this._camera;
    const { sky } = this._app.sky;
    // const sunDirection = scene.skySunDirection || Vector3(0, 1.0, 0);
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
      const sunPos = sunDirection.multiplyScalar(1e7);
      const screenPos = sunPos.clone().project(camera);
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
        sky._depthRenderer.getDepthMap().texture;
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
}
