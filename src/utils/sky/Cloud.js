import { TGALoader } from 'three/examples/jsm/loaders/TGALoader';

import { FullScreenQuad } from 'three/examples/jsm/postprocessing/Pass';

import {
  DirectionalLight,
  Mesh,
  Vector3,
  Matrix4,
  Data3DTexture,
  TextureLoader,
  Color,
  WebGLRenderTarget,
  MeshBasicMaterial,
  ShaderMaterial,
  FloatType,
  Clock,
  Vector2,
  Vector4,
  Float32BufferAttribute,
  BufferGeometry,
  CubeTextureLoader,
  MathUtils,
  EventDispatcher,
  WebGLMultipleRenderTargets,
  RGBAFormat,
  RedFormat,
  AlwaysDepth,
  UnsignedIntType,
  LinearFilter,
  RepeatWrapping,
  LinearMipmapLinearFilter,
  Spherical,
  NearestFilter,
  WebGLCubeRenderTarget,
  LinearSRGBColorSpace,
  CubeCamera,
  OrthographicCamera,
  MeshStandardMaterial,
  IcosahedronGeometry,
  DoubleSide,
  SRGBColorSpace,
  LinearEncoding
} from 'three';
import { cloudTrace, cloudShadow, cloudReprojection, cloudUpscale, clouds } from './shaderChunk';
import { _onAfterRender, _skyTypeChanged } from './const';
import { getFSGeometry } from './utils';

var CloudState = {
  densityMultiplier: 0.4,
  shapeFactor: 1 - Math.pow(0.5, 2.5) * 0.6,
  shapeScale: 3,
  shapeOffset: new Vector3(),
  erosionFactor: 0.56, // 0.9
  erosionScale: 75
};

export default class Cloud extends EventDispatcher {
  static TRACE_QUARTER = 0;
  static TRACE_HALF = 1;
  static TRACE_FULL = 2;

  _sky;
  _perlinNoise;
  _worleyNoise;
  _owenScrambledNoise;
  _rankingTile8SPP;
  _scramblingTile8SPP;
  _cloudy = 0.5;
  set cloudy(density) {
    this._cloudy = density;
  }
  get cloudy() {
    return this._cloudy;
  }
  _cloudMesh;
  get cloudMesh() {
    return this._cloudMesh;
  }
  _enabled = true;
  setEnabled(state) {
    // 设置动态云启动状态
    this._enabled = !!state;
    this._cloudMesh.visible = !!state;
  }
  isEnabled() {
    const radius = this._sky.camera.position.distanceTo(this._sky.cameraTarget); // 避免云彩出现其他颜色硬块
    return this._enabled && this._worleyNoise && this._sky.isDynamic() && radius < 300000;
  }
  fullResolution = new Vector2();
  halfResolution = new Vector2();
  quaterResolution = new Vector2();
  traceResolution = new Vector2();
  cloudReprojectionResolution = new Vector2();
  _traceQuality = Cloud.TRACE_QUARTER;
  _cloudCastShadow = true;
  _previousViewProjection = new Matrix4();
  _currentViewProjection = new Matrix4();
  get traceQuality() {
    return this._traceQuality;
  }
  set traceQuality(quality) {
    // 渲染分辨率质量
    if (this._traceQuality !== quality) {
      this._traceQuality = quality;
      this.resize();
    }
  }
  get cloudCastShadow() {
    return this._cloudCastShadow;
  }
  set cloudCastShadow(flag) {
    this._cloudCastShadow = flag;
  }
  _cloudTraceMRT;
  _cloudReprojectionMRTA;
  _cloudReprojectionMRTB;
  _cloudFinalMRT;
  get cloudTexture() {
    return this._cloudFinalMRT.texture?.[0];
  }
  get cloudDepthTexture() {
    return this._cloudFinalMRT.texture?.[1];
  }
  _cloudShadowResolution = new Vector2(512, 512);
  _cloudShadowScale = new Vector2(1e4, 1e4);
  get cloudShadowResolution() {
    return this._cloudShadowResolution;
  }
  set cloudShadowResolution(res) {
    this._cloudShadowResolution = res;
  }
  get cloudShadowScale() {
    return this._cloudShadowScale;
  }
  _cloudShadowTexture;
  get cloudShadowTexture() {
    return this._cloudShadowTexture;
  }
  _cloudTraceWrapper;
  _cloudReprojectionWrapper;
  _cloudUpscaleWrapper;
  _cloudShadowWrapper;
  _cloudReflectionMaterial;
  cloudType = 0;
  useAdvancedProperties = true;
  densityMultiplier = CloudState.densityMultiplier;
  _shapeFactor = CloudState.shapeFactor;
  get shapeFactor() {
    return this._shapeFactor;
  }
  set shapeFactor(e) {
    this.useAdvancedProperties && (this._shapeFactor = e);
  }
  shapeScale = CloudState.shapeScale;
  shapeOffset = CloudState.shapeOffset;
  erosionFactor = CloudState.erosionFactor;
  erosionScale = CloudState.erosionScale;
  lowestCloudAltitude = 1500;
  cloudThickness = 8e3;
  globalWindSpeed = 1e3;
  verticalShapeWindSpeed = 0.5 * 10;
  verticalErosionWindSpeed = 0.1 * 10;
  windDirection = new Vector2(1, 0);
  scatteringTint = new Vector4(0, 0, 0, 1);
  numPrimarySteps = 64;
  numLightSteps = 8;

  constructor(sky) {
    super();
    this._sky = sky;
    this.loadTextures();

    this._sky.addEventListener(_skyTypeChanged.type, () => {
      this.setEnabled(this.isEnabled());
    });
    let scene = this._sky.scene;
    let camera = this._sky.camera;

    this.updateViewProjection();

    this._cloudTraceMRT = this.createMultiRenderTarget(
      {
        width: this.traceResolution.x,
        height: this.traceResolution.y
      },
      2,
      [FloatType, FloatType],
      [RGBAFormat, RedFormat],
      ['_CloudHalfTextureRW', '_CloudDepthTextureRW']
    );
    this._cloudTraceWrapper = new FullScreenQuad(
      new ShaderMaterial({
        name: 'cloudTraceWrapper',
        uniforms: cloudTrace.uniforms,
        fragmentShader: cloudTrace.fragmentShader
      })
    );
    this._cloudTraceWrapper.material.defines._RENDER_FOR_SKY = '';
    this._cloudTraceWrapper.material.onBeforeRender = () => {
      cloudTrace.uniforms.iTime.value = this._sky.frameTime;
      cloudTrace.uniforms.renderForReflection.value = false;
      cloudTrace.uniforms.needReprojection.value = this.traceQuality < Cloud.TRACE_FULL;
      cloudTrace.uniforms.iResolution.value = this.traceResolution;
      cloudTrace.uniforms.cameraPos.value = camera.position;
      cloudTrace.uniforms.cameraTarget.value = this._sky.cameraTarget;
      cloudTrace.uniforms.cameraFov.value = MathUtils.degToRad(this._sky.camera.fov);
      cloudTrace.uniforms.cameraUp.value = this._sky._cameraUp;
      cloudTrace.uniforms._AccumulationFrameIndex.value = this._accumulationFrameIndex;
      cloudTrace.uniforms._SubPixelIndex.value = this._subPixelIndex;
      cloudTrace.uniforms.cameraClip.value = this._sky.cameraClip;
      cloudTrace.uniforms.sunDirection.value = this._sky.sunDirection;
      cloudTrace.uniforms.sunColor.value = this._sky.sunColor;

      cloudTrace.uniforms.skyExposure.value = this._sky.skyExposure;
      cloudTrace.uniforms.SunOnGroundColor.value = this._sky.sunLight.color;
      cloudTrace.uniforms._Worley128RGBA.value = this._worleyNoise;
      cloudTrace.uniforms._ErosionNoise.value = this._perlinNoise;
      cloudTrace.uniforms._OwenScrambledTexture.value = this._owenScrambledNoise;
      cloudTrace.uniforms._RankingTileXSPP.value = this._rankingTile8SPP;
      cloudTrace.uniforms._ScramblingTileXSPP.value = this._scramblingTile8SPP;
      cloudTrace.uniforms._DistantSkyLut.value = this._sky.atmosphere.distantSkyLUT.texture;
      cloudTrace.uniforms.tSampler.value = this._sky.atmosphere.transmittanceLUT.texture;
      cloudTrace.uniforms.msSampler.value = this._sky.atmosphere.multiScatteringLUT.texture;
      cloudTrace.uniforms.aerialPerspectiveEnabled.value =
        this._sky.atmosphere.aerialPerspectiveEnabled;
      cloudTrace.uniforms.useRightHandedSystem.value = this._sky.useRightHandedSystem ? -1 : 1;

      this.updateCloudOptionUniforms(cloudTrace.uniforms);
      this._sky.atmosphere.updateScatteringUniforms(cloudTrace.uniforms);
      if (this._sky.fog) this._sky.fog.updateEffect(cloudTrace.uniforms);
    };
    // this._cloudTraceWrapper.material.__id = 123;
    // shadow
    this._cloudShadowTexture = new WebGLRenderTarget(
      this.cloudShadowResolution.x,
      this.cloudShadowResolution.y,
      {
        type: FloatType, // UnsignedShortType FloatType
        depthBuffer: false,
        generateMipmaps: true
      }
    );
    this._cloudShadowWrapper = new FullScreenQuad(
      new ShaderMaterial({
        name: 'cloudShadow',
        uniforms: cloudShadow.uniforms,
        fragmentShader: cloudShadow.fragmentShader
      })
    );
    this._cloudShadowWrapper.material.onBeforeRender = () => {
      cloudShadow.uniforms.iTime.value = this._sky.frameTime;
      cloudShadow.uniforms._ShadowResolution.value = this.cloudShadowResolution;
      cloudShadow.uniforms._CloudsShadowScale.value = this.cloudShadowScale;
      cloudShadow.uniforms._CloudShadowSunOrigin.value = this._sky.sunLight.position;
      cloudShadow.uniforms._CloudShadowSunForward.value = this._sky.sunDirection;
      cloudShadow.uniforms.cameraPos.value = camera.position;
      cloudShadow.uniforms.cameraClip.value = this._sky.cameraClip;
      cloudShadow.uniforms._Worley128RGBA.value = this._worleyNoise;
      cloudShadow.uniforms._ErosionNoise.value = this._perlinNoise;
      cloudShadow.uniforms.sunDirection.value = this._sky.sunDirection;
      cloudShadow.uniforms.sunColor.value = this._sky.sunColor;
      cloudShadow.uniforms.SunOnGroundColor.value = this._sky.sunLight.color;

      this.updateCloudOptionUniforms(cloudShadow.uniforms);
    };

    this._cloudReprojectionMRTA = this.createMultiRenderTarget(
      {
        width: this.cloudReprojectionResolution.x,
        height: this.cloudReprojectionResolution.y
      },
      2,
      [FloatType, FloatType],
      [RGBAFormat, RGBAFormat],
      ['_CloudsLightingTextureRW', '_CloudsAdditionalTextureRW']
    );
    this._cloudReprojectionMRTB = this.createMultiRenderTarget(
      {
        width: this.cloudReprojectionResolution.x,
        height: this.cloudReprojectionResolution.y
      },
      2,
      [FloatType, FloatType],
      [RGBAFormat, RGBAFormat],
      ['_CloudsLightingTextureRW', '_CloudsAdditionalTextureRW']
    );
    this._cloudReprojectionWrapper = new FullScreenQuad(
      new ShaderMaterial({
        name: 'cloudReprojection',
        uniforms: cloudReprojection.uniforms,
        fragmentShader: cloudReprojection.fragmentShader
      })
    );
    this._cloudReprojectionWrapper.material.onBeforeRender = () => {
      cloudReprojection.uniforms.iResolution.value = this.cloudReprojectionResolution;
      cloudReprojection.uniforms.iTime.value = this._sky.frameTime;
      cloudReprojection.uniforms._AccumulationFrameIndex.value = this._accumulationFrameIndex;
      cloudReprojection.uniforms._SubPixelIndex.value = this._subPixelIndex;
      cloudReprojection.uniforms.cameraPos.value = camera.position;
      cloudReprojection.uniforms.cameraTarget.value = this._sky.cameraTarget;
      cloudReprojection.uniforms.cameraFov.value = MathUtils.degToRad(this._sky.camera.fov);
      cloudReprojection.uniforms.viewProjection.value = this._currentViewProjection;
      cloudReprojection.uniforms.previousViewProjection.value = this._previousViewProjection;
      cloudReprojection.uniforms.cameraClip.value = this._sky.cameraClip;
      cloudReprojection.uniforms.shouldReproject.value = this._traceQuality < Cloud.TRACE_FULL;
      cloudReprojection.uniforms.useRightHandedSystem.value = this._sky.useRightHandedSystem
        ? -1
        : 1;

      cloudReprojection.uniforms._CloudsLightingTexture.value = this._cloudTraceMRT.texture[0];
      cloudReprojection.uniforms._CloudsDepthTexture.value = this._cloudTraceMRT.texture[1];

      const mrt = this._pingpong ? this._cloudReprojectionMRTA : this._cloudReprojectionMRTB;
      cloudReprojection.uniforms._HistoryVolumetricClouds0Texture.value = mrt.texture[0];
      cloudReprojection.uniforms._HistoryVolumetricClouds1Texture.value = mrt.texture[1];
    };

    // 最终输出
    this._cloudFinalMRT = this.createMultiRenderTarget(
      {
        width: this.fullResolution.x,
        height: this.fullResolution.y
      },
      2,
      [FloatType, FloatType],
      [RGBAFormat, RedFormat],
      ['_CloudsLightingTexture', '_CloudsDepthTexture']
    );
    this._cloudUpscaleWrapper = new FullScreenQuad(
      new ShaderMaterial({
        name: 'cloudUpscaleWrapper',
        uniforms: cloudUpscale.uniforms,
        fragmentShader: cloudUpscale.fragmentShader
      })
    );
    this._cloudUpscaleWrapper.material.onBeforeRender = () => {
      cloudUpscale.uniforms.iResolution.value = this.fullResolution;
      cloudUpscale.uniforms.iTime.value = this._sky.frameTime;
      cloudUpscale.uniforms._AccumulationFrameIndex.value = this._accumulationFrameIndex;
      cloudUpscale.uniforms._SubPixelIndex.value = this._subPixelIndex;
      cloudUpscale.uniforms.cameraPos.value = camera.position;
      cloudUpscale.uniforms.cameraTarget.value = this._sky.cameraTarget;
      cloudUpscale.uniforms.cameraFov.value = MathUtils.degToRad(camera.fov);
      cloudUpscale.uniforms.cameraClip.value = this._sky.cameraClip;

      const mrt = this._pingpong ? this._cloudReprojectionMRTB : this._cloudReprojectionMRTA;
      cloudUpscale.uniforms._VolumetricCloudsTexture.value = mrt.texture[0];
      cloudUpscale.uniforms._DepthStatusTexture.value = mrt.texture[1];
      cloudUpscale.uniforms._DepthTexture.value = this._sky.depthRenderer.getDepthMap().texture;
      cloudUpscale.uniforms.shouldUpscale.value = this._traceQuality == Cloud.TRACE_QUARTER;
    };

    this._cloudsMaterial = new ShaderMaterial({
      uniforms: clouds.uniforms,
      vertexShader: clouds.vertexShader,
      fragmentShader: clouds.fragmentShader,
      transparent: true,
      premultipliedAlpha: true
    });
    this._cloudsMaterial.onBeforeRender = () => {
      clouds.uniforms.cameraPos.value = camera.position;
      clouds.uniforms.cameraTarget.value = this._sky.cameraTarget;
      clouds.uniforms.cameraFov.value = MathUtils.degToRad(this._sky.camera.fov);
      clouds.uniforms.cameraClip.value = this._sky.cameraClip;
      clouds.uniforms._DepthTexture.value = this._sky.depthRenderer.getDepthMap().texture;
      clouds.uniforms._CloudLightingTexture.value = this._cloudFinalMRT.texture[0];
      clouds.uniforms._CloudDepthTexture.value = this._cloudFinalMRT.texture[1];
    };

    this._cloudMesh.material = this._cloudsMaterial;
    this._cloudReflectionMaterial = new ShaderMaterial({
      uniforms: cloudTrace.uniforms,
      vertexShader: clouds.vertexShader,
      fragmentShader: cloudTrace.fragmentShader,
      transparent: true,
      premultipliedAlpha: true
    });
    // this._cloudMesh.material = this._cloudReflectionMaterial;
    this._cloudReflectionMaterial.onBeforeRender = () => {
      cloudTrace.uniforms.iTime.value = this._sky.frameTime;
      cloudTrace.uniforms.renderForReflection.value = true;
      // cloudTrace.uniforms.renderForReflection.value = false;

      cloudTrace.uniforms.needReprojection.value = this.traceQuality < Cloud.TRACE_FULL;
      // cloudTrace.uniforms.iResolution.value = this.traceResolution;
      // cloudTrace.uniforms.iResolution.value = this._sky.captureResolution;
      // cloudTrace.uniforms.cameraPos.value = camera.position;
      // cloudTrace.uniforms.cameraTarget.value = this._sky.cameraTarget;
      // cloudTrace.uniforms.cameraFov.value = MathUtils.degToRad(this._sky.camera.fov);
      // cloudTrace.uniforms.cameraUp.value = this._sky._cameraUp;

      cloudTrace.uniforms._AccumulationFrameIndex.value = this._accumulationFrameIndex;
      cloudTrace.uniforms._SubPixelIndex.value = this._subPixelIndex;
      cloudTrace.uniforms.cameraClip.value = this._sky.cameraClip;
      cloudTrace.uniforms.sunDirection.value = this._sky.sunDirection;
      cloudTrace.uniforms.sunColor.value = this._sky.sunColor;
      cloudTrace.uniforms.skyExposure.value = this._sky.skyExposure;
      cloudTrace.uniforms.SunOnGroundColor.value = this._sky.sunLight.color;
      cloudTrace.uniforms._Worley128RGBA.value = this._worleyNoise;
      cloudTrace.uniforms._ErosionNoise.value = this._perlinNoise;
      cloudTrace.uniforms._OwenScrambledTexture.value = this._owenScrambledNoise;
      cloudTrace.uniforms._RankingTileXSPP.value = this._rankingTile8SPP;
      cloudTrace.uniforms._ScramblingTileXSPP.value = this._scramblingTile8SPP;
      cloudTrace.uniforms._DistantSkyLut.value = this._sky.atmosphere.distantSkyLUT.texture;
      cloudTrace.uniforms.tSampler.value = this._sky.atmosphere.transmittanceLUT.texture;
      cloudTrace.uniforms.msSampler.value = this._sky.atmosphere.multiScatteringLUT.texture;
      cloudTrace.uniforms.aerialPerspectiveEnabled.value =
        this._sky.atmosphere.aerialPerspectiveEnabled;
      cloudTrace.uniforms.useRightHandedSystem.value = this._sky.useRightHandedSystem ? -1 : 1;

      this.updateCloudOptionUniforms(cloudTrace.uniforms);
      this._sky.atmosphere.updateScatteringUniforms(cloudTrace.uniforms);

      cloudTrace.uniforms.renderForReflection.value = true;
      cloudTrace.uniforms.iResolution.value = this._sky._captureResolution;
      cloudTrace.uniforms.cameraPos.value = this._sky._captureCameraPosition;
      cloudTrace.uniforms.cameraTarget.value = this._sky._captureCameraTarget;
      cloudTrace.uniforms.cameraFov.value = MathUtils.degToRad(this._sky._captureCamerafov);
      cloudTrace.uniforms.cameraUp.value = this._sky._cameraUp;

      // this.updateCloudOptionUniforms(cloudTrace.uniforms);
      // this._sky.atmosphere.updateScatteringUniforms(cloudTrace.uniforms);
      // if (this._sky.fog) this._sky.fog.updateEffect(cloudTrace.uniforms);
    };
  }

  switch() {
    this._cloudMesh.material = this._cloudReflectionMaterial;
  }

  reset() {
    this._cloudMesh.material = this._cloudsMaterial;
  }

  updateViewProjection() {
    this._sky.camera.updateMatrixWorld();
    // vp
    this._previousViewProjection.copy(this._currentViewProjection);
    const _matrix = this._sky.camera.matrixWorld.clone();
    _matrix.elements[0] *= -1;
    _matrix.elements[1] *= -1;
    _matrix.elements[2] *= -1;
    _matrix.elements[3] *= -1;
    _matrix.elements[8] *= -1;
    _matrix.elements[9] *= -1;
    _matrix.elements[10] *= -1;
    _matrix.elements[11] *= -1;
    // 当前相机的vp矩阵
    // _matrix.multiplyMatrices(_matrix, this._sky.camera.matrixWorld );
    // this._currentViewProjection.multiplyMatrices( PerspectiveFovLHToRef(this._sky.camera), _matrix.clone().invert() );
    this._currentViewProjection.multiplyMatrices(
      this._sky.camera.projectionMatrix,
      this._sky.camera.matrixWorldInverse
    );
  }
  resize() {
    let resX = this._sky.skyResolution.x,
      resY = this._sky.skyResolution.y;
    this.fullResolution.set(resX, resY);
    this.halfResolution.set(resX / 2, resY / 2);
    this.quaterResolution.set(resX / 4, resY / 4);
    switch (this._traceQuality) {
      case Cloud['TRACE_QUARTER']:
        this.traceResolution.copy(this.quaterResolution);
        break;
      case Cloud['TRACE_HALF']:
        this.traceResolution.copy(this.halfResolution);
        break;
      case Cloud['TRACE_FULL']:
        this.traceResolution.copy(this.fullResolution);
        break;
    }

    this.cloudReprojectionResolution = this.traceResolution.clone().multiplyScalar(2);

    this._cloudTraceMRT.setSize(this.traceResolution.x, this.traceResolution.y);

    this._cloudReprojectionMRTA.setSize(
      this.cloudReprojectionResolution.x,
      this.cloudReprojectionResolution.y
    );
    this._cloudReprojectionMRTB.setSize(
      this.cloudReprojectionResolution.x,
      this.cloudReprojectionResolution.y
    );

    this._cloudFinalMRT.setSize(this.fullResolution.x, this.fullResolution.y);
  }
  loadTextures() {
    let scene = this._sky.scene;
    this._cloudMesh = new Mesh(getFSGeometry());
    scene.add(this._cloudMesh);
    let loader = new TGALoader();
    // let loader2 = new FileLoader();
    // loader2.setResponseType('arraybuffer');
    this._cloudMesh.frustumCulled = false;
    this._cloudMesh.renderOrder = 9999;

    const path = this._sky.publicPath;

    loader.load(path + 'perlinNoise.icon', t => {
      let texture = new Uint8Array(t.image.data);

      this._perlinNoise = new Data3DTexture(texture, 32, 32, 32, {
        type: UnsignedIntType
      });
      this._perlinNoise.minFilter = LinearMipmapLinearFilter;
      this._perlinNoise.magFilter = LinearFilter;
      this._perlinNoise.generateMipmaps = true;
      this._perlinNoise.anisotropy = 16;
      this._perlinNoise.wrapS = this._perlinNoise.wrapT = this._perlinNoise.wrapR = RepeatWrapping;
      this._perlinNoise.needsUpdate = true;
    });

    loader.load(path + 'worleyNoise.icon', t => {
      let texture = new Uint8Array(t.image.data);
      this._worleyNoise = new Data3DTexture(texture, 128, 128, 128, {
        type: UnsignedIntType
      });
      this._worleyNoise.minFilter = LinearMipmapLinearFilter;
      this._worleyNoise.magFilter = LinearFilter;
      this._worleyNoise.generateMipmaps = true;
      this._worleyNoise.anisotropy = 16;
      this._worleyNoise.wrapS = this._worleyNoise.wrapT = this._worleyNoise.wrapR = RepeatWrapping;
      this._worleyNoise.needsUpdate = true;
    });

    loader = new TextureLoader();
    this._owenScrambledNoise = loader.load(path + 'owenScrambledNoise.png');
    this._rankingTile8SPP = loader.load(path + 'rankingTile8SPP.png');
    this._scramblingTile8SPP = loader.load(path + 'scramblingTile8SPP.png');

    this._owenScrambledNoise.wrapS = this._owenScrambledNoise.wrapT = RepeatWrapping;
    this._rankingTile8SPP.wrapS = this._rankingTile8SPP.wrapT = RepeatWrapping;
    this._scramblingTile8SPP.wrapS = this._scramblingTile8SPP.wrapT = RepeatWrapping;

    this._owenScrambledNoise.minFilter = LinearMipmapLinearFilter;
    this._owenScrambledNoise.magFilter = LinearFilter;
    this._rankingTile8SPP.minFilter = LinearMipmapLinearFilter;
    this._rankingTile8SPP.magFilter = LinearFilter;
    this._scramblingTile8SPP.minFilter = LinearMipmapLinearFilter;
    this._scramblingTile8SPP.magFilter = LinearFilter;

    this._owenScrambledNoise.needsUpdate = true;
    this._rankingTile8SPP.needsUpdate = true;
    this._scramblingTile8SPP.needsUpdate = true;
  }

  createMultiRenderTarget(size, count, types, formats, names, generateDepthBuffer = false) {
    const renderTarget = new WebGLMultipleRenderTargets(size.width, size.height, count);

    renderTarget.depthBuffer = generateDepthBuffer;

    for (let i = 0, il = renderTarget.texture.length; i < il; i++) {
      renderTarget.texture[i].name = names[i];

      renderTarget.texture[i].format = formats[i];
      renderTarget.texture[i].type = types[i];

      renderTarget.texture[i].minFilter = LinearFilter;
      renderTarget.texture[i].magFilter = LinearFilter;
      renderTarget.texture[i].unpackAlignment = 1;
      renderTarget.texture[i].wrapS = renderTarget.texture[i].wrapT = RepeatWrapping;

      renderTarget.texture[i].needsUpdate = true;
    }

    return renderTarget;
  }

  _pingpong = 0;
  _accumulationFrameIndex;
  _subPixelIndex;
  updateUniforms() {}
  updateCloudOptionUniforms(u) {
    u.densityMultiplier.value = this.useAdvancedProperties
      ? this.densityMultiplier
      : CloudState.densityMultiplier;
    u._ShapeFactor.value = this.useAdvancedProperties
      ? this.shapeFactor
      : 1 - Math.pow(this.cloudy, 2.5) * 0.6;
    u._ShapeScale.value = this.useAdvancedProperties ? this.shapeScale : CloudState.shapeScale;
    u._ShapeOffset.value = this.useAdvancedProperties ? this.shapeOffset : CloudState.shapeOffset;
    u._ErosionFactor.value = this.useAdvancedProperties
      ? this.erosionFactor
      : CloudState.erosionFactor;
    u._ErosionScale.value = this.useAdvancedProperties
      ? this.erosionScale
      : CloudState.erosionScale;
    u._LowestCloudAltitude.value = this.lowestCloudAltitude; // 云的高度
    u._CloudThickness.value = this.cloudThickness; // 云层厚度
    u.globalWindSpeed.value = this.globalWindSpeed; // 整体速度
    u.verticalShapeWindSpeed.value = this.verticalShapeWindSpeed; // 垂直形状速度
    u.verticalErosionWindSpeed.value = this.verticalErosionWindSpeed; // 垂直侵蚀速度
    u._WindDirection.value = this.windDirection; // 移动方向
    u.scatteringTint.value = this.scatteringTint;
    u.uNumPrimarySteps.value = this.numPrimarySteps;
    u._NumLightSteps.value = this.numLightSteps; // 光计算密度
    u.cloudType.value = this.cloudType; // 云类型
  }
  captureToTexture(camera, renderer) {
    // return;
    // this._cloudMesh.material = this._cloudReflectionMaterial;
    // this.cloudMesh.material.needsUpdate = true;
    camera.update(renderer, this._cloudMesh);
    // this._cloudMesh.material = this._cloudsMaterial;
    // this.cloudMesh.material.needsUpdate = true;
  }
}

Object.defineProperties(Cloud.prototype, {
  update: {
    value: function () {
      if (this.isEnabled()) {
        let frameCount = this._sky.frameCount;
        if (this._traceQuality == Cloud.TRACE_FULL)
          (this._accumulationFrameIndex = frameCount % 16), (this._subPixelIndex = 0);
        else {
          let D = frameCount % 64;
          (this._accumulationFrameIndex = D / 4), (this._subPixelIndex = D % 4);
        }
        this._pingpong ^= 1;
        this.updateViewProjection();
        this.updateUniforms?.();
      }
    },
    writable: false
  },
  render: {
    value: function () {
      if (this.isEnabled()) {
        this._sky.effectRenderer.render(this._cloudTraceWrapper, this._cloudTraceMRT);

        let mrt = this._pingpong ? this._cloudReprojectionMRTB : this._cloudReprojectionMRTA;
        this._sky.effectRenderer.render(this._cloudReprojectionWrapper, mrt);
        this._sky.effectRenderer.render(this._cloudUpscaleWrapper, this._cloudFinalMRT);
        this._cloudCastShadow &&
          this._sky.effectRenderer.render(this._cloudShadowWrapper, this._cloudShadowTexture);

        // this._sky._fsQuad.material.map = this._sky.depthRenderer.getDepthMap().texture;
        // this._sky._fsQuad.material.map = this._cloudTraceMRT.texture[1];
        // this._sky._fsQuad.material.map = this._cloudFinalMRT.texture[1];
      }
    },
    writable: false
  }
});
