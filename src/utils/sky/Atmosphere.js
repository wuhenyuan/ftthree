import { FullScreenQuad } from 'three/examples/jsm/postprocessing/Pass';

import {
  Vector3,
  Data3DTexture,
  Color,
  WebGLRenderTarget,
  ShaderMaterial,
  FloatType,
  Vector2,
  MathUtils,
  EventDispatcher,
  WebGLArrayRenderTarget,
  WebGL3DRenderTarget,
  WebGLMultipleRenderTargets,
  RGBAFormat,
  LinearFilter,
  GLSL3,
  HalfFloatType
} from 'three';
// import { aerialPerspectiveWrapper } from './shaderChunk';
import {
  transmittance,
  multiScattering,
  distantSky,
  skyView,
  aerialPerspectiveWrapper
} from './shader/atmosphere';
import MultiRenderTarget3D from './renderTarget/MultiRenderTarget3D';

export default class Atmosphere extends EventDispatcher {
  static APPassNum = 4;

  constructor(sky) {
    super();

    this._aerialPerspectiveEnabled = false;
    this._rayleighExponentialDistribution = 8; // 瑞利指数分布
    this._rayleighScatteringScale = 0.0331; // 瑞利散射标度
    this._mieExponentialDistribution = 1.2; // 米式指数分布
    this._mieScatteringScale = 0.003996; // 米氏散射尺度
    this._mieAbsorptionScale = 0.00444; // 米式吸收标度
    this._mieAnisotropy = 0.8; // 米氏各向异性
    this._multiScatteringFactor = 1;
    this._groundTint = new Color('#000');
    this._dirty = true;
    this._aerialPerspectiveLUTs = [];
    // this._aerialPerspectiveWrapper = null;

    this._sky = sky;
    let scene = this._sky.scene;
    let camera = this._sky.camera;

    const samples = 4;
    this._transmittanceLUT = new WebGLRenderTarget(256, 64, {
      type: FloatType, // UnsignedShortType FloatType
      depthBuffer: false
    });
    this._transmittanceLUT.name = 'SkyTransmittanceRTT';
    this._transmittanceWrapper = new FullScreenQuad(
      new ShaderMaterial({
        uniforms: transmittance.uniforms,
        vertexShader: transmittance.vertexShader,
        fragmentShader: transmittance.fragmentShader
      })
    );

    this._transmittanceWrapper.material.onBeforeRender = () => {
      this.updateScatteringUniforms(transmittance.uniforms);
      this._sky.updateCommonUniforms(transmittance.uniforms);
    };

    this._multiScatteringLUT = new WebGLRenderTarget(32, 32, {
      depthBuffer: false,
      type: FloatType
    });
    this._multiScatteringLUT.name = 'SkyMultiScatteringRTT';
    this._multiScatteringWrapper = new FullScreenQuad(
      new ShaderMaterial({
        uniforms: multiScattering.uniforms,
        vertexShader: multiScattering.vertexShader,
        fragmentShader: multiScattering.fragmentShader
      })
    );

    this._multiScatteringWrapper.material.onBeforeRender = () => {
      multiScattering.uniforms.tSampler.value = this.transmittanceLUT.texture;
      // console.log(multiScattering.uniforms);
      this.updateScatteringUniforms(multiScattering.uniforms);
      this._sky.updateCommonUniforms(multiScattering.uniforms);
    };

    this._distantSkyLUT = new WebGLRenderTarget(32, 1, {
      depthBuffer: false,
      type: FloatType, // UnsignedShortType FloatType
      generateMipmaps: true
    });
    this._distantSkyWrapper = new FullScreenQuad(
      new ShaderMaterial({
        uniforms: distantSky.uniforms,
        vertexShader: distantSky.vertexShader,
        fragmentShader: distantSky.fragmentShader
      })
    );

    this._distantSkyWrapper.material.onBeforeRender = () => {
      distantSky.uniforms.tSampler.value = this.transmittanceLUT.texture;
      distantSky.uniforms.msSampler.value = this.multiScatteringLUT.texture;
      this.updateScatteringUniforms(distantSky.uniforms);
      this._sky.updateCommonUniforms(distantSky.uniforms);
    };

    this._skyViewLUT = new WebGLRenderTarget(200, 200, {
      depthBuffer: false,
      type: FloatType, // UnsignedShortType FloatType
      generateMipmaps: true
    });
    this._skyViewWrapper = new FullScreenQuad(
      new ShaderMaterial({
        name: 'SkyviewWrapper',
        uniforms: skyView.uniforms,
        vertexShader: skyView.vertexShader,
        fragmentShader: skyView.fragmentShader
      })
    );
    this._skyViewWrapper.material.onBeforeRender = () => {
      skyView.uniforms.iTime.value = this._sky.frameTime;
      skyView.uniforms.cameraPos.value = camera.position;
      skyView.uniforms.tSampler.value = this.transmittanceLUT.texture;
      skyView.uniforms.msSampler.value = this.multiScatteringLUT.texture;
      skyView.uniforms.sunDirection.value = this._sky.sunDirection;
      skyView.uniforms.GroundTint.value = this.groundTint.clone().multiplyScalar(1 / 5); // 地面色彩顏色 下半球
      this.updateScatteringUniforms(skyView.uniforms);
      this._sky.updateCommonUniforms(skyView.uniforms);
    };

    // const texture3D = new Data3DTexture(new Uint16Array(32 * 32 * 32 * 4), 32, 32, 32); // RGBA
    // texture3D.format = RGBAFormat;
    // texture3D.type = HalfFloatType;
    // texture3D.minFilter = LinearFilter;
    // texture3D.magFilter = LinearFilter;
    // texture3D.unpackAlignment = 1;
    // texture3D.needsUpdate = true;
    // this.testCopyTexture3D = texture3D;

    // for (let i = 0; i < 8 * Atmosphere.APPassNum; i++) {
    //   const rt = new WebGLRenderTarget(32, 32, {
    //     depthBuffer: false,
    //     type: HalfFloatType
    //   });
    //   this._aerialPerspectiveLUTs.push(rt);
    // }

    // Fog
    let sizeMRT = new Vector3(32, 32, 8 * Atmosphere.APPassNum);
    // for (let n = 0; n < Atmosphere.APPassNum; n++) {
    // for (let n = 0; n < Atmosphere.APPassNum; n++) {
    //   let o = n * 8;
    //   const mrt = this.createMultiRenderTarget(
    //     { width: sizeMRT.x, height: sizeMRT.y },
    //     8,
    //     new Array(8).fill(FloatType),
    //     new Array(8).fill(RGBAFormat),
    //     new Array(8).fill('aerialPerspectiveLUTMRT').map((v, i) => `${v}${i}`)
    //   );
    //   this._aerialPerspectiveLUTs.push(mrt);
    // }

    let webglTexture;
    let textureCount = 8;

    this.testRenderTarget = new WebGLArrayRenderTarget(32, 32, 32);
    this.testRenderTarget.texture.format = RGBAFormat;
    this.testRenderTarget.texture.type = FloatType;
    this.testRenderTarget.texture.minFilter = LinearFilter;
    this.testRenderTarget.texture.magFilter = LinearFilter;
    this.testRenderTarget = new WebGL3DRenderTarget(32, 32, 32, {
      format: RGBAFormat,
      type: FloatType,
      minFilter: LinearFilter,
      magFilter: LinearFilter
    });
    window.testRenderTarget = this.testRenderTarget;
    // this.testRenderTarget = new WebGLRenderTarget(32, 32);
    this.texture3D = new Data3DTexture(new Float32Array(32 * 32 * 32 * 4), 32, 32, 32);
    this.texture3D.format = RGBAFormat;
    this.texture3D.type = FloatType;

    for (let n = 0; n < Atmosphere.APPassNum; n++) {
      let o = n * 8;
      const mrt = new MultiRenderTarget3D(sizeMRT.x, sizeMRT.y, sizeMRT.z, n, {
        renderer: this._sky.renderer,
        textureCount,
        webglTexture
      });
      if (!webglTexture) webglTexture = mrt.webglTexture;
      this._aerialPerspectiveLUTs.push(mrt);
    }

    this._aerialPerspectiveWrapper = new FullScreenQuad(
      new ShaderMaterial({
        uniforms: aerialPerspectiveWrapper.uniforms,
        vertexShader: aerialPerspectiveWrapper.vertexShader,
        fragmentShader: aerialPerspectiveWrapper.fragmentShader,
        glslVersion: GLSL3,
        name: 'aerialPerspectiveWrapper',
        depthTest: false
      })
    );

    // const data = new Float32Array(32 * 32 * 32);
    // const texture = new Data3DTexture(data, this.size, this.size, this.size);
    // texture.format = RGBAFormat;
    // texture.type = FloatType;
    // texture.minFilter = LinearFilter;
    // texture.magFilter = LinearFilter;
    // texture.unpackAlignment = 1;
    // texture.needsUpdate = true;
    // this.texture3d = texture;

    this._aerialPerspectiveWrapper.material.onBeforeCompile = parameters => {
      // debugger;
      parameters.isDisableDefaultOutput = true;
    };

    this._aerialPerspectiveWrapper.material.onBeforeRender = () => {
      const { uniforms } = aerialPerspectiveWrapper;
      aerialPerspectiveWrapper.uniforms.uResolution.value = sizeMRT;
      aerialPerspectiveWrapper.uniforms.cameraPos.value = camera.position;
      aerialPerspectiveWrapper.uniforms.mainLightDirection.value = this._sky.mainLightDirection;
      aerialPerspectiveWrapper.uniforms.cameraTarget.value = this._sky.cameraTarget;
      aerialPerspectiveWrapper.uniforms.cameraUp.value = new Vector3(0, 1.0, 0);
      aerialPerspectiveWrapper.uniforms.cameraFov.value = MathUtils.degToRad(camera.fov);
      aerialPerspectiveWrapper.uniforms.cameraClip.value = this._sky.cameraClip;
      aerialPerspectiveWrapper.uniforms.layerOffset.value = this._aerialLayerOffset;
      aerialPerspectiveWrapper.uniforms.tSampler.value = this.transmittanceLUT.texture;
      aerialPerspectiveWrapper.uniforms.msSampler.value = this.multiScatteringLUT.texture;
      this._sky.updateCommonUniforms(uniforms);
      this.updateScatteringUniforms(uniforms);
    };
  }
  get rayleighExponentialDistribution() {
    return this._rayleighExponentialDistribution;
  }
  set rayleighExponentialDistribution(e) {
    this._dirty = true;
    setAtmosphereProperty.updateRayleighExponentialDistribution(e);
    this._rayleighExponentialDistribution = e;
  }
  get rayleighScatteringScale() {
    return this._rayleighScatteringScale;
  }
  set rayleighScatteringScale(e) {
    this._dirty = true;
    setAtmosphereProperty.updateRayleighScatteringScale(e);
    this._rayleighScatteringScale = e;
  }
  get mieExponentialDistribution() {
    return this._mieExponentialDistribution;
  }
  set mieExponentialDistribution(e) {
    this._dirty = true;
    setAtmosphereProperty.updateMieExponentialDistribution(e);
    this._mieExponentialDistribution = e;
  }
  get mieScatteringScale() {
    return this._mieScatteringScale;
  }
  set mieScatteringScale(e) {
    this._dirty = true;
    setAtmosphereProperty.updateMieScatteringScale(e);
    this._mieScatteringScale = e;
  }
  get mieAbsorptionScale() {
    return this._mieAbsorptionScale;
  }
  set mieAbsorptionScale(e) {
    this._dirty = true;
    setAtmosphereProperty.updateMieAbsorptionScale(e);
    this._mieAbsorptionScale = e;
  }
  get mieAnisotropy() {
    return this._mieAnisotropy;
  }
  set mieAnisotropy(e) {
    this._dirty = true;
    setAtmosphereProperty.updateMieAnisotropy(e);
    this._mieAnisotropy = e;
  }
  _multiScatteringFactor = 1; // 大气散射因子
  get multiScatteringFactor() {
    return this._multiScatteringFactor;
  }
  set multiScatteringFactor(e) {
    this._dirty = true;
    setAtmosphereProperty.updateMultiScatteringFactor(e);
    this._multiScatteringFactor = e;
  }
  // _groundTint = new Color('#ff00ff');
  get groundTint() {
    return this._groundTint;
  }
  set groundTint(e) {
    // this._groundTint.copy(e);
    this._groundTint.set(e);
  }

  get transmittanceLUT() {
    return this._transmittanceLUT;
  }
  get multiScatteringLUT() {
    return this._multiScatteringLUT;
  }
  get distantSkyLUT() {
    return this._distantSkyLUT;
  }
  get skyViewLUT() {
    return this._skyViewLUT;
  }
  get aerialPerspectiveLUT() {
    // return this._aerialPerspectiveLUTs[0].texture[0];
    return this._aerialPerspectiveLUTs[0].texture;
    // return this.testRenderTarget.texture;
    // return this.texture3D.texture;
  }

  set aerialPerspectiveEnabled(val) {
    this._aerialPerspectiveEnabled = val;
  }

  get aerialPerspectiveEnabled() {
    return this._aerialPerspectiveEnabled;
  }
  _transmittanceWrapper;
  _multiScatteringWrapper;
  _distantSkyWrapper;
  _skyViewWrapper;
  _aerialPerspectiveWrapper;
  _aerialLayerOffset = 0;

  createMultiRenderTarget(size, count, types, formats, names, generateDepthBuffer = false) {
    const renderTarget = new WebGLMultipleRenderTargets(size.width, size.height, count);

    renderTarget.depthBuffer = generateDepthBuffer;

    return renderTarget;
  }
  // 大气散射参数
  updateScatteringUniforms(u) {
    u.gEarthRayleighScaleHeight.value = this.rayleighExponentialDistribution;
    u.gRayleighScatteringScale.value = this.rayleighScatteringScale;
    u.gEarthMieScaleHeight.value = this.mieExponentialDistribution;
    u.gMieScatteringScale.value = this.mieScatteringScale;
    u.gMieAbsorptionScale.value = this.mieAbsorptionScale;
    u.gMieAnisotropy.value = this.mieAnisotropy;
    u.gMultiScatteringFactor.value = this.multiScatteringFactor;
  }
  updateUniforms() {}
}

Object.defineProperties(Atmosphere.prototype, {
  update: {
    value: function () {
      this.updateUniforms?.();
    },
    writable: false
  },
  render: {
    value: function () {
      if (this._dirty) {
        this._sky.effectRenderer.render(this._transmittanceWrapper, this._transmittanceLUT);
        this._sky.effectRenderer.render(this._multiScatteringWrapper, this._multiScatteringLUT);
        this._sky.effectRenderer.render(this._distantSkyWrapper, this._distantSkyLUT);
        this._dirty = false;
      }

      this._sky.isDynamic() &&
        this._sky.effectRenderer.render(this._skyViewWrapper, this._skyViewLUT);

      // this._sky._fsQuad.material.map = this._transmittanceLUT.texture;

      // this._sky.isDynamic() && this._sky.effectRenderer.render(this._skyViewWrapper);

      // const render = this._sky.renderer;
      // const gl = render.getContext();

      // 模型透视
      if (!this.modelAerialPerspectiveEnable) return;

      // this._sky.effectRenderer.render(this._aerialPerspectiveWrapper, this.testRenderTarget);
      // this._sky.effectRenderer.render(this._aerialPerspectiveWrapper, this.testRenderTarget);
      // this._sky.effectRenderer.render(this._aerialPerspectiveWrapper, this.testRenderTarget);
      // this._sky.effectRenderer.render(this._aerialPerspectiveWrapper, this.testRenderTarget);
      // this._sky.effectRenderer.render(this._aerialPerspectiveWrapper, this.testRenderTarget);

      // const lastAlpha = this._sky.effectRenderer.renderer.getClearAlpha();
      // this._sky.effectRenderer.renderer.setClearAlpha(0);

      // for (let i = 0; i < 32; i++) {
      //   this._aerialLayerOffset = i;

      //   this._sky.effectRenderer.renderToLayer(
      //     this._aerialPerspectiveWrapper,
      //     this.testRenderTarget,
      //     i
      //   );
      // }

      // this._sky.effectRenderer.renderer.setClearAlpha(lastAlpha);

      // this._sky.effectRenderer.copyTexture(this.testRenderTarget.texture, this.texture3D);
      // this._sky.effectRenderer.renderToMultiRenderTarget3D(
      //   this._aerialPerspectiveWrapper,
      //   this._aerialPerspectiveLUTs[0]
      // );

      // this._aerialPerspectiveLUTs[0].logLayerFirst();
      for (let i = 0; i < Atmosphere.APPassNum; i++) {
        this._aerialLayerOffset = i;
        this._sky.effectRenderer.renderToMultiRenderTarget3D(
          this._aerialPerspectiveWrapper,
          this._aerialPerspectiveLUTs[i]
        );
      }
    },
    writable: false
  }
});

let __rayleighExponentialDistribution = -0.125,
  __mieExponentialDistribution = -0.8333333333333334,
  __gRayleighScatteringScale = new Vector3(0.005802, 0.013558, 0.0331),
  __rayleighScatteringScale = new Vector3(0.005802, 0.013558, 0.0331),
  __gMieScatteringScale = new Vector3(0.008436, 0.008436, 0.008436),
  atmosphereColor = new Vector3(1, 1, 1),
  atmosphereColor2 = new Vector3(1, 1, 1),
  __mieAbsorptionScale = 0.00444,
  __mieScatteringScale = 0.003996,
  globalScalar = 1,
  __mieAnisotropy = 0.8,
  __multiScatteringFactor = 1;
let setAtmosphereProperty = {
  updateRayleighExponentialDistribution(e) {
    // 瑞利指数分布
    __rayleighExponentialDistribution = -1 / e;
  },
  updateMieExponentialDistribution(e) {
    __mieExponentialDistribution = -1 / e;
  },
  updateRayleighScatteringScale(e) {
    // 米氏散射系数
    __gRayleighScatteringScale = __rayleighScatteringScale.clone().multiplyScalar(e / 0.0331);
  },
  updateMieScatteringScale(e) {
    // 米氏散射系数
    __mieScatteringScale = e;
    __gMieScatteringScale = atmosphereColor
      .clone()
      .multiplyScalar(__mieScatteringScale)
      .add(atmosphereColor2.clone().multiplyScalar(globalScalar * __mieAbsorptionScale));
  },
  updateMieAbsorptionScale(e) {
    // 米氏吸收系数
    __mieAbsorptionScale = e;
    __gMieScatteringScale = atmosphereColor
      .clone()
      .multiplyScalar(__mieScatteringScale)
      .add(atmosphereColor2.clone().multiplyScalar(globalScalar * __mieAbsorptionScale));
  },
  updateMieAnisotropy(e) {
    __mieAnisotropy = e;
  },
  updateMultiScatteringFactor(e) {
    __multiScatteringFactor = e;
  }
};

const EarthBottomRadiusKm = 6360;

const EarthTopRadiusKm = 6420;

const OzoneAbsorptionScale = new Vector3(0.00065, 0.001881, 0.000085);

// _sunAffectSky;
// _sun
export function getSunColorScale(dir) {
  let getOffset = function (raduis, dir, origin, earthRadiusKm) {
    let _raduis = raduis.clone().sub(origin),
      _raduisSq = _raduis.dot(_raduis),
      h = new Vector3();
    h.x = dir.dot(dir);
    h.y = 2 * dir.dot(_raduis);
    h.z = _raduisSq - earthRadiusKm * earthRadiusKm;
    let f = h.y * h.y - 4 * h.x * h.z,
      g = new Vector2(-1, -1);
    if (f >= 0) {
      let x = Math.sqrt(f);
      g.x = (-h.y - 1 * x) / (2 * h.x);
      g.y = (-h.y + 1 * x) / (2 * h.x);
    }
    return g;
  };
  // 是否在半球内
  let inclusionRelation = function (raduis, dir, origin, earthRadiusKm) {
    let offset = getOffset(raduis, dir, origin, earthRadiusKm),
      x = offset.x,
      y = offset.y;
    return x < 0 && y < 0
      ? -1
      : x < 0
      ? Math.max(0, y)
      : y < 0
      ? Math.max(0, x)
      : Math.max(0, Math.min(x, y));
  };
  let C = function (raduis, dir) {
    let value = inclusionRelation(raduis, dir, new Vector3(), EarthTopRadiusKm),
      d = new Vector3(),
      origin = new Vector3();
    if (value > 0) {
      let h = 0.06666666666666667,
        f = h * value;
      for (let i = 0; i < 1; i += h) {
        let x = raduis.clone().add(dir.clone().multiplyScalar(value * i)),
          v = x.distanceTo(origin) - EarthBottomRadiusKm,
          V = Math.max(0, Math.exp(__mieExponentialDistribution * v)),
          B = Math.max(0, Math.exp(__rayleighExponentialDistribution * v)),
          b = MathUtils.clamp(
            v < 25
              ? 0.06666666666666667 * v + -0.6666666666666667
              : -0.06666666666666667 * v + 2.666666666666667,
            0,
            1
          ),
          q = __gMieScatteringScale
            .clone()
            .multiplyScalar(V)
            .add(__gRayleighScatteringScale.clone().multiplyScalar(B))
            .add(OzoneAbsorptionScale.clone().multiplyScalar(b));
        d = d.clone().add(q.clone().multiplyScalar(f));
      }
    }
    return d;
  };

  let raduis = new Vector3(0, EarthBottomRadiusKm + 0.5, 0);
  if (inclusionRelation(raduis, dir, new Vector3(), EarthBottomRadiusKm) > 0) {
    return new Color(0x000);
  }
  let n = C(raduis, dir);
  return new Color(Math.exp(-n.x), Math.exp(-n.y), Math.exp(-n.z));
}
