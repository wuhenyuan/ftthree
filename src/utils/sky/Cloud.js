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
  LinearEncoding,
  HalfFloatType,
  Matrix3,
  LessEqualDepth,
  RGBADepthPacking,
  PlaneGeometry
} from 'three';
import {
  cloudTrace,
  cloudShadow,
  cloudShadowTexture,
  cloudReprojection,
  cloudUpscale,
  clouds,
  cloudReflection
} from './shader/cloud';
import { _onAfterRender, _skyTypeChanged } from './const';
import { getFSGeometry } from './utils';
import { DirectY } from '../../constants';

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

  constructor(sky) {
    super();
    window.cloud = this;
    this._sky = sky;
    this._perlinNoise = null;
    this._worleyNoise = null;
    this._blueNoise = null;
    this._cirrusTexture = null;
    this._defaultDensityTexture = null;
    this.loadTextures();

    this._cloudy = 0.5;
    // this._cloudy = 0.5;
    this._enabled = true;
    // init
    this.fullResolution = new Vector2();
    this.halfResolution = new Vector2();
    this.quaterResolution = new Vector2();
    this.traceResolution = new Vector2();
    this.cloudReprojectionResolution = new Vector2();
    this._traceQuality = Cloud.TRACE_QUARTER;
    // tofix
    this._castCloudShadow = true;

    this._previousViewProjection = new Matrix4();
    this._currentViewProjection = new Matrix4();
    this._cloudShadowResolution = new Vector2(512, 512);
    this._cloudShadowResolution = new Vector2(4096, 4096);
    this._cloudShadowScale = new Vector2(50000, 15000);
    this.lightningPositions = [];
    this.lightningRanges = [];
    this.lightningStrengths = [];
    this.useAdvancedProperties = false;
    this._useDensityMap = false;
    this.densityMultiplier = CloudState.densityMultiplier;
    this._shapeFactor = CloudState.shapeFactor;
    this.shapeScale = CloudState.shapeScale; // [XN]

    this.shapeOffset = CloudState.shapeOffset;
    this.erosionFactor = CloudState.erosionFactor;
    this.erosionScale = CloudState.erosionScale; // [qN]
    this.volumnStartDistance = 1500; // [ZN]
    this.volumnEndDistance = 8000; // [KN]
    this._windSpeed = 5000; // 风速
    this.windDirection = new Vector2(1, 0);
    this._verticalShapeWindSpeed = 1000; //
    this._verticalErosionWindSpeed = 50; // [eB]
    this.scatteringTint = new Color('#000'); // 云层颜色
    this.scatteringTintVector = new Vector4();
    // this.numPrimarySteps = 48;
    this.numPrimarySteps = 64;

    this.numLightSteps = 8;
    this.cirrusCoverage = 0.6; // 卷云占比
    this.cirrusRain = 2; // 卷云密度
    this.cirrusType = 0; // 卷云类型
    this._pingpong = 0; //
    this._temporalFrameIndex = null;
    this._subPixelIndex = null;

    this.lowestCloudAltitude = 1500;
    this.cloudThickness = 4000;
    this.globalWindSpeed = 1e3;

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
      [HalfFloatType, HalfFloatType],
      [RGBAFormat, RedFormat],
      ['CurrentCloudLightingTexture', 'CurrentCloudDepthTexture']
    );
    this._cloudTraceWrapper = new FullScreenQuad(
      new ShaderMaterial({
        name: 'cloudTraceWrapper',
        uniforms: cloudTrace.uniforms,
        vertexShader: cloudTrace.vertexShader,
        fragmentShader: cloudTrace.fragmentShader
      })
    );
    this._cloudTraceWrapper.material.defines._RENDER_FOR_SKY = 1;
    this._cloudTraceWrapper.material.onBeforeRender = () => {
      cloudTrace.uniforms.iTime.value = this._sky.frameTime;
      cloudTrace.uniforms.renderForReflection.value = false;
      cloudTrace.uniforms.needReprojection.value = this.traceQuality < Cloud.TRACE_FULL;
      cloudTrace.uniforms.uResolution.value = this.traceResolution;
      cloudTrace.uniforms.cameraPos.value = camera.position;
      cloudTrace.uniforms.cameraTarget.value = this._sky.cameraTarget;
      cloudTrace.uniforms.cameraFov.value = MathUtils.degToRad(this._sky.camera.fov);
      cloudTrace.uniforms.cameraUp.value = this._sky._cameraUp;
      cloudTrace.uniforms.uTemporalFrameIndex.value = this._temporalFrameIndex;
      cloudTrace.uniforms.uSubPixelIndex.value = this._subPixelIndex;
      cloudTrace.uniforms.cameraClip.value = this._sky.cameraClip;
      cloudTrace.uniforms.mainLightDirection.value = this._sky.mainLightDirection;
      cloudTrace.uniforms.sunColor.value = this._sky.sunColor;

      cloudTrace.uniforms.mainLightIntensity.value = this._sky.mainLightIntensity;
      cloudTrace.uniforms.SunOnGroundColor.value = this._sky.sunLight.color;

      cloudTrace.uniforms.Worley128RGBA.value = this._worleyNoise;
      cloudTrace.uniforms.ErosionNoiseR.value = this._perlinNoise;
      cloudTrace.uniforms.uBlueNoise.value = this._blueNoise;
      cloudTrace.uniforms.CirrusRGB.value = this._cirrusTexture;
      cloudTrace.uniforms.DensityRGB.value = this._defaultDensityTexture;
      cloudTrace.uniforms.uDistantSkyLut.value = this._sky.atmosphere.distantSkyLUT.texture;
      cloudTrace.uniforms.tSampler.value = this._sky.atmosphere.transmittanceLUT.texture;
      cloudTrace.uniforms.msSampler.value = this._sky.atmosphere.multiScatteringLUT.texture;
      cloudTrace.uniforms.aerialPerspectiveEnabled.value =
        this._sky.atmosphere.aerialPerspectiveEnabled;
      cloudTrace.uniforms.useRightHandedSystem.value = this._sky.useRightHandedSystem ? -1 : 1;

      this.updateCloudOptionUniforms(cloudTrace.uniforms);
      this._sky.atmosphere.updateScatteringUniforms(cloudTrace.uniforms);
      cloudTrace.uniforms.volumetricFogLUT.value = this._sky.fog.volumetricFogLUT;
      if (this._sky.fog) this._sky.fog.updateUniforms(cloudTrace.uniforms);
    };
    // this._cloudTraceWrapper.material.__id = 123;

    // 设置阴影
    this._cloudMesh.castShadow = false;

    this._cloudReprojectionMRTA = this.createMultiRenderTarget(
      {
        width: this.cloudReprojectionResolution.x,
        height: this.cloudReprojectionResolution.y
      },
      2,
      [HalfFloatType, HalfFloatType],
      [RGBAFormat, RGBAFormat],
      ['_CloudsLightingTextureRW', '_CloudsAdditionalTextureRW']
    );
    this._cloudReprojectionMRTB = this.createMultiRenderTarget(
      {
        width: this.cloudReprojectionResolution.x,
        height: this.cloudReprojectionResolution.y
      },
      2,
      [HalfFloatType, HalfFloatType],
      [RGBAFormat, RGBAFormat],
      ['_CloudsLightingTextureRW', '_CloudsAdditionalTextureRW']
    );
    this._cloudReprojectionWrapper = new FullScreenQuad(
      new ShaderMaterial({
        name: 'cloudReprojection',
        uniforms: cloudReprojection.uniforms,
        vertexShader: cloudReprojection.vertexShader,
        fragmentShader: cloudReprojection.fragmentShader
      })
    );
    let preSunDirection = new Vector3();
    let cameraDirection = new Vector3();
    let preCameraDirection = new Vector3();
    let preCameraPosition = new Vector3();
    this._cloudReprojectionWrapper.material.onBeforeRender = () => {
      cloudReprojection.uniforms.uResolution.value = this.cloudReprojectionResolution;
      cloudReprojection.uniforms.iTime.value = this._sky.frameTime;
      cloudReprojection.uniforms.uTemporalFrameIndex.value = this._temporalFrameIndex;
      cloudReprojection.uniforms.uSubPixelIndex.value = this._subPixelIndex;
      cloudReprojection.uniforms.cameraPos.value = camera.position;
      cloudReprojection.uniforms.cameraTarget.value = this._sky.cameraTarget;
      cloudReprojection.uniforms.cameraUp.value = this._sky._cameraUp;
      cloudReprojection.uniforms.cameraFov.value = MathUtils.degToRad(this._sky.camera.fov);
      cloudReprojection.uniforms.viewProjection.value = this._currentViewProjection;
      cloudReprojection.uniforms.previousViewProjection.value = this._previousViewProjection;
      cloudReprojection.uniforms.cameraClip.value = this._sky.cameraClip;
      cloudReprojection.uniforms.shouldReproject.value = this._traceQuality < Cloud.TRACE_FULL;
      cloudReprojection.uniforms.useRightHandedSystem.value = this._sky.useRightHandedSystem
        ? -1
        : 1;

      const cameraPosition = camera.position;
      const targetPosition = this._sky.cameraTarget;
      cameraDirection.subVectors(targetPosition, cameraPosition).normalize();
      const cameraDiff = MathUtils.clamp(cameraDirection.dot(preCameraDirection), 0, 1);
      preCameraDirection.copy(cameraDirection);

      const sunDirection = this._sky.sunDirection;
      const sunDiff = MathUtils.clamp(sunDirection.dot(preSunDirection), 0, 1);
      preSunDirection.copy(sunDirection);

      let historySimilarity = MathUtils.clamp((cameraDiff * sunDiff - 0.9) / 0.1, 0, 1);
      if (cameraPosition.distanceTo(preCameraPosition) > 100) historySimilarity = 0.9999;
      preCameraPosition.copy(cameraPosition);

      cloudReprojection.uniforms.historySimilarity.value = historySimilarity;
      cloudReprojection.uniforms.CurrentCloudLightingTexture.value = this._cloudTraceMRT.texture[0];
      cloudReprojection.uniforms.CurrentCloudDepthTexture.value = this._cloudTraceMRT.texture[1];

      const mrt = this._pingpong ? this._cloudReprojectionMRTA : this._cloudReprojectionMRTB;
      cloudReprojection.uniforms.LastCloudLightingTexture.value = mrt.texture[0];
      cloudReprojection.uniforms.LastCloudInfoTexture.value = mrt.texture[1];
    };

    // 最终输出
    this._cloudFinalMRT = this.createMultiRenderTarget(
      {
        width: this.fullResolution.x,
        height: this.fullResolution.y
      },
      2,
      [HalfFloatType, HalfFloatType],
      [RGBAFormat, RedFormat],
      ['_CloudsLightingTexture', '_CloudsDepthTexture']
    );
    this._cloudUpscaleWrapper = new FullScreenQuad(
      new ShaderMaterial({
        name: 'cloudUpscaleWrapper',
        uniforms: cloudUpscale.uniforms,
        vertexShader: cloudUpscale.vertexShader,
        fragmentShader: cloudUpscale.fragmentShader
      })
    );
    this._cloudUpscaleWrapper.material.onBeforeRender = () => {
      cloudUpscale.uniforms.uResolution.value = this.fullResolution;
      cloudUpscale.uniforms.iTime.value = this._sky.frameTime;
      cloudUpscale.uniforms.uTemporalFrameIndex.value = this._temporalFrameIndex;
      cloudUpscale.uniforms.uSubPixelIndex.value = this._subPixelIndex;
      cloudUpscale.uniforms.cameraPos.value = camera.position;
      cloudUpscale.uniforms.cameraTarget.value = this._sky.cameraTarget;
      cloudUpscale.uniforms.cameraUp.value = this._sky._cameraUp;

      cloudUpscale.uniforms.cameraFov.value = MathUtils.degToRad(camera.fov);
      cloudUpscale.uniforms.cameraClip.value = this._sky.cameraClip;

      const mrt = this._pingpong ? this._cloudReprojectionMRTB : this._cloudReprojectionMRTA;
      cloudUpscale.uniforms._VolumetricCloudsTexture.value = mrt.texture[0];
      cloudUpscale.uniforms.CloudInfoTexture.value = mrt.texture[1];
      cloudUpscale.uniforms.SceneDepthTexture.value =
        this._sky.depthRenderer.getLinearDepthTexture();
      cloudUpscale.uniforms.shouldUpscale.value = this._traceQuality == Cloud.TRACE_QUARTER;
    };

    this._cloudsMaterial = new ShaderMaterial({
      name: 'cloudMaterial',
      uniforms: clouds.uniforms,
      vertexShader: clouds.vertexShader,
      fragmentShader: clouds.fragmentShader,
      transparent: true,
      premultipliedAlpha: true,
      shadowSide: DoubleSide,
      depthTest: false
      // depthFunc: AlwaysDepth
    });
    this._cloudsMaterial.onBeforeRender = () => {
      clouds.uniforms.cameraPos.value = camera.position;
      clouds.uniforms.cameraTarget.value = this._sky.cameraTarget;
      clouds.uniforms.cameraUp.value = this._sky._cameraUp;
      clouds.uniforms.cameraFov.value = MathUtils.degToRad(this._sky.camera.fov);
      clouds.uniforms.cameraClip.value = this._sky.cameraClip;
      clouds.uniforms.SceneDepthTexture.value = this._sky.depthRenderer.getLinearDepthTexture();
      clouds.uniforms.shouldUpscale.value = this._traceQuality == Cloud.TRACE_QUARTER;
      clouds.uniforms._CloudLightingTexture.value = this._cloudFinalMRT.texture[0];
      clouds.uniforms._CloudDepthTexture.value = this._cloudFinalMRT.texture[1];
      if (this._castCloudShadow) {
        updateShadowMaterialUniform();
      }
    };

    this._cloudMesh.material = this._cloudsMaterial;
    this._cloudMesh.renderOrder = 9998;

    // shadow
    this._cloudShadowTexture = new WebGLRenderTarget(
      this.cloudShadowResolution.x,
      this.cloudShadowResolution.y,
      {
        type: HalfFloatType, // UnsignedShortType FloatType
        depthBuffer: false,
        generateMipmaps: true,
        minFilter: LinearMipmapLinearFilter,
        magFilter: LinearFilter
      }
    );
    this._cloudShadowWrapper = new FullScreenQuad(
      new ShaderMaterial({
        name: 'cloudShadowTexture',
        uniforms: cloudShadowTexture.uniforms,
        vertexShader: cloudShadowTexture.vertexShader,
        fragmentShader: cloudShadowTexture.fragmentShader
      })
    );
    this._cloudShadowWrapper.material.onBeforeRender = () => {
      cloudShadowTexture.uniforms.iTime.value = this._sky.frameTime;
      cloudShadowTexture.uniforms._ShadowResolution.value = this.cloudShadowResolution;
      cloudShadowTexture.uniforms._CloudsShadowScale.value = this.cloudShadowScale;
      cloudShadowTexture.uniforms._CloudShadowSunOrigin.value = this._sky.sunLight.position;
      cloudShadowTexture.uniforms._CloudShadowSunForward.value = new Vector3()
        .copy(this._sky.sunDirection)
        .multiplyScalar(-1);
      cloudShadowTexture.uniforms.cameraPos.value = camera.position;
      cloudShadowTexture.uniforms.cameraClip.value = this._sky.cameraClip;
      cloudShadowTexture.uniforms.sunDirection.value = this._sky.sunDirection;
      cloudShadowTexture.uniforms.sunColor.value = this._sky.sunColor;
      cloudShadowTexture.uniforms.SunOnGroundColor.value = this._sky.sunLight.color;
      cloudShadowTexture.uniforms.useRightHandedSystem.value = this._sky.useRightHandedSystem
        ? -1
        : 1;
      // cloudShadowTexture.uniforms.useRightHandedSystem.value = this._sky.useRightHandedSystem
      //   ? 1
      //   : -1;

      cloudShadowTexture.uniforms.Worley128RGBA.value = this._worleyNoise;
      cloudShadowTexture.uniforms.ErosionNoiseR.value = this._perlinNoise;
      cloudShadowTexture.uniforms.DensityRGB.value = this._defaultDensityTexture;
      cloudShadowTexture.uniforms.CirrusRGB.value = this._cirrusTexture;
      this.updateCloudOptionUniforms(cloudShadowTexture.uniforms);
    };

    /**自定义云影绘材质 */
    const cloudShadowMaterial = new ShaderMaterial({
      name: 'customShadowMaterial',
      // uniforms: cloudShadow.uniforms,
      // vertexShader: cloudShadow.vertexShader,
      // fragmentShader: cloudShadow.fragmentShader
      ...cloudShadow,
      shadowSide: DoubleSide
      // depthPacking: RGBADepthPacking
    });

    // cloudShadowMaterial.transparent = true;
    // cloudShadowMaterial.depthTest = true;
    // cloudShadowMaterial.depthWrite = true;

    const shadowDirection = new Vector3();
    const sunRight = new Vector3();
    const sunUp = new Vector3();
    const invertedLightTransformMatrix = new Matrix4();

    const updateShadowMaterialUniform = () => {
      // shadowDirection.copy(this._sky.sunDirection);
      shadowDirection.copy(this._sky.sunDirection).multiplyScalar(-1);
      if (shadowDirection.y === -1) {
        shadowDirection.x = 1e-5;
        shadowDirection.z = 0;
      }
      const sunDirection = this._sky.sunDirection;
      // let sunRight = MathUtils.cross(DirectY, shadowDirection).normalize();
      sunRight.crossVectors(DirectY, shadowDirection).normalize();
      sunUp.crossVectors(shadowDirection, sunRight).normalize();
      const { x, y, z } = shadowDirection;
      const sunPosition = this._sky.sunLight.position;
      cloudShadow.uniforms.invertedLightTransformMatrix.value = invertedLightTransformMatrix
        .copy(this._sky.sunLight.shadow.matrix)
        .invert();

      // cloudShadow.uniforms.invertedLightTransformMatrix.value = invertedLightTransformMatrix
      //   .multiplyMatrices(
      //     this._sky.sunLight.shadow.camera.projectionMatrix,
      //     this._sky.sunLight.shadow.camera.matrixWorldInverse
      //   )
      //   .invert();
      // console.log(invertedLightTransformMatrix);

      cloudShadow.uniforms.sunPosition.value = sunPosition;
      cloudShadow.uniforms.sunDirection.value = shadowDirection;
      cloudShadow.uniforms.sunRight.value = sunRight;
      cloudShadow.uniforms.sunUp.value = sunUp;
      const shadowPlaneParam = new Vector4(
        x,
        y,
        z,
        -x * sunPosition.x - y * sunPosition.y - z * sunPosition.z
      );
      cloudShadow.uniforms.shadowPlaneParam.value = shadowPlaneParam;
      cloudShadow.uniforms.cloudShadowSampler.value = this.cloudShadowTexture.texture;
      cloudShadow.uniforms.cloudAltitude.value = this.lowestCloudAltitude;
      cloudShadow.uniforms.scale.value = this.cloudShadowScale;
      cloudShadow.uniforms.useRightHandedSystem.value = this._sky.useRightHandedSystem ? -1 : 1;
      // test data
      // console.log(sunUp.z * sunRight.x - sunRight.z * sunUp.x);
      // const vPositionW = new Vector3(1, 1, 1.0).applyMatrix4(invertedLightTransformMatrix);
      // vPositionW.add(
      //   new Vector3()
      //     .copy(sunDirection)
      //     .multiplyScalar((this.lowestCloudAltitude - vPositionW.y) / sunDirection.y)
      // );
      // const distanceToPlane = new Vector3();

      // let dToP =
      //   shadowPlaneParam.x * vPositionW.x +
      //   shadowPlaneParam.y * vPositionW.y +
      //   shadowPlaneParam.z * vPositionW.z +
      //   shadowPlaneParam.w;
      // let positionOnPlane = new Vector3().subVectors(vPositionW, sunDirection.multiplyScalar(dToP));
      // let rightFactor =
      //   ((positionOnPlane.z - sunPosition.z) * sunUp.x -
      //     (positionOnPlane.x - sunPosition.x) * sunUp.z) /
      //   (sunRight.z * sunUp.x - sunUp.z * sunRight.x);
      // let upFactor =
      //   ((positionOnPlane.z - sunPosition.z) * sunRight.x -
      //     (positionOnPlane.x - sunPosition.x) * sunRight.z) /
      //   (sunUp.z * sunRight.x - sunRight.z * sunUp.x);
      // console.log(rightFactor, upFactor);
      // console.log(rightFactor / this.cloudShadowScale.x);
      // console.log(upFactor / this.cloudShadowScale.y);
    };

    this.updateShadowMaterialUniform = updateShadowMaterialUniform;

    setTimeout(() => {
      this._cloudMesh.customDepthMaterial = cloudShadowMaterial;
    }, 1000);

    this._cloudReflectionMaterial = new ShaderMaterial({
      name: 'cloudReflectionMaterial',
      uniforms: cloudReflection.uniforms,
      vertexShader: cloudReflection.vertexShader,
      fragmentShader: cloudReflection.fragmentShader,
      transparent: true,
      premultipliedAlpha: true
    });
    // this._cloudMesh.material = this._cloudReflectionMaterial;
    this._cloudReflectionMaterial.onBeforeRender = () => {
      cloudReflection.uniforms.iTime.value = this._sky.frameTime;
      // cloudReflection.uniforms.renderForReflection.value = true;

      cloudReflection.uniforms.uTemporalFrameIndex.value = this._temporalFrameIndex;
      cloudReflection.uniforms.uSubPixelIndex.value = this._subPixelIndex;
      cloudReflection.uniforms.cameraClip.value = this._sky.cameraClip;
      cloudReflection.uniforms.mainLightDirection.value = this._sky.mainLightDirection;
      cloudReflection.uniforms.sunColor.value = this._sky.sunColor;
      cloudReflection.uniforms.mainLightIntensity.value = this._sky.mainLightIntensity;
      cloudReflection.uniforms.SunOnGroundColor.value = this._sky.sunLight.color;
      cloudReflection.uniforms.Worley128RGBA.value = this._worleyNoise;
      cloudReflection.uniforms.ErosionNoiseR.value = this._perlinNoise;
      cloudReflection.uniforms.CirrusRGB.value = this._cirrusTexture;
      cloudReflection.uniforms.DensityRGB.value = this._defaultDensityTexture;
      cloudReflection.uniforms.uBlueNoise.value = this._blueNoise;
      cloudReflection.uniforms.uDistantSkyLut.value = this._sky.atmosphere.distantSkyLUT.texture;
      cloudReflection.uniforms.tSampler.value = this._sky.atmosphere.transmittanceLUT.texture;
      cloudReflection.uniforms.msSampler.value = this._sky.atmosphere.multiScatteringLUT.texture;
      cloudReflection.uniforms.aerialPerspectiveEnabled.value =
        this._sky.atmosphere.aerialPerspectiveEnabled;
      cloudReflection.uniforms.useRightHandedSystem.value = this._sky.useRightHandedSystem ? -1 : 1;

      this.updateCloudOptionUniforms(cloudReflection.uniforms);
      this._sky.atmosphere.updateScatteringUniforms(cloudReflection.uniforms);

      cloudReflection.uniforms.renderForReflection.value = true;
      cloudReflection.uniforms.uResolution.value = this._sky._captureResolution;
      cloudReflection.uniforms.cameraPos.value = this._sky._captureCameraPosition;
      cloudReflection.uniforms.cameraTarget.value = this._sky._captureCameraTarget;
      cloudReflection.uniforms.cameraFov.value = MathUtils.degToRad(this._sky._captureCamerafov);
      cloudReflection.uniforms.cameraUp.value = this._sky._captureCameraUpVector;

      // this.updateCloudOptionUniforms(cloudTrace.uniforms);
      // this._sky.atmosphere.updateScatteringUniforms(cloudTrace.uniforms);
      // if (this._sky.fog) this._sky.fog.updateEffect(cloudTrace.uniforms);
    };

    this.testShadowTexture = new WebGLRenderTarget(
      this.cloudShadowResolution.x,
      this.cloudShadowResolution.y,
      {
        type: HalfFloatType, // UnsignedShortType FloatType
        depthBuffer: false,
        generateMipmaps: true,
        minFilter: LinearMipmapLinearFilter,
        magFilter: LinearFilter
      }
    );

    this.testWrapper = new FullScreenQuad(cloudShadowMaterial);
    // scene.add(this.testWrapper);
    // const plane = new PlaneGeometry(5, 5);
    // const material = new MeshBasicMaterial({
    // side: DoubleSide
    // });
    // material.map = this.testShadowTexture.texture;
    // scene.add(new Mesh(plane, material));
  }

  set densityTexture(texture) {
    texture
      ? ((this._densityTexture = texture), (this._useDensityMap = !![]))
      : ((this._densityTexture = this._defaultDensityTexture), (this._useDensityMap = ![]));
  }

  set windSpeed(v) {
    this._windSpeed = v;
    this._verticalShapeWindSpeed = this._windSpeed * 10;
    this._verticalErosionWindSpeed = this._windSpeed;
  }

  get windSpeed() {
    return this._windSpeed;
  }

  get cloudMesh() {
    return this._cloudMesh;
  }

  set cloudy(density) {
    this._cloudy = density;
  }
  get cloudy() {
    return this._cloudy;
  }

  get cloudMesh() {
    return this._cloudMesh;
  }

  setEnabled(state) {
    // 设置动态云启动状态
    this._enabled = !!state;
    this._cloudMesh.visible = !!state;
  }

  isEnabled() {
    const radius = this._sky.camera.position.distanceTo(this._sky.cameraTarget); // 避免云彩出现其他颜色硬块
    return this._enabled && this._worleyNoise && this._sky.enabled && radius < 300000;
  }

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
  get castCloudShadow() {
    return this._castCloudShadow;
  }

  set castCloudShadow(flag) {
    this._cloudMesh.castShadow = flag;
    this._castCloudShadow = flag;
    if (flag) {
      this.updateShadowMaterialUniform();
    }
  }

  get cloudTexture() {
    return this._cloudFinalMRT.texture?.[0];
  }
  get cloudDepthTexture() {
    return this._cloudFinalMRT.texture?.[1];
  }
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

  set shapeFactor(c) {
    this.useAdvancedProperties && (this._shapeFactor = c);
  }

  get shapeFactor() {
    return this._shapeFactor;
  }
  _shapeFactor = CloudState.shapeFactor;
  get shapeFactor() {
    return this._shapeFactor;
  }
  set shapeFactor(e) {
    this.useAdvancedProperties && (this._shapeFactor = e);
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
    // const _matrix = this._sky.camera.matrixWorld.clone();
    // _matrix.elements[0] *= -1;
    // _matrix.elements[1] *= -1;
    // _matrix.elements[2] *= -1;
    // _matrix.elements[3] *= -1;
    // _matrix.elements[8] *= -1;
    // _matrix.elements[9] *= -1;
    // _matrix.elements[10] *= -1;
    // _matrix.elements[11] *= -1;
    // // 当前相机的vp矩阵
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
    // this._sky.publicPath = '/src/utils/sky/assets/';
    let scene = this._sky.scene;
    this._cloudMesh = new Mesh(getFSGeometry());
    this._cloudMesh.name = 'cloudMesh';
    scene.add(this._cloudMesh);
    let loader = new TGALoader();
    // let loader2 = new FileLoader();
    // loader2.setResponseType('arraybuffer');
    this._cloudMesh.frustumCulled = false;
    this._cloudMesh.renderOrder = 9998;

    const path = this._sky.publicPath + 'weather/';
    // const path = '/src/assets/cloud';
    // const path = `${this._sky.app.publicPath}version-test/assets/scene/weather/`;

    loader.load(path + 'PerlinNoise32RGB.tga', t => {
      let texture = new Uint8Array(t.image.data);

      this._perlinNoise = new Data3DTexture(texture, 32, 32, 32, {
        type: UnsignedIntType
      });
      this._perlinNoise.minFilter = LinearMipmapLinearFilter;
      this._perlinNoise.magFilter = LinearFilter;
      this._perlinNoise.generateMipmaps = true;
      // this._perlinNoise.anisotropy = 1;
      this._perlinNoise.anisotropy = 1;
      this._perlinNoise.wrapS = this._perlinNoise.wrapT = this._perlinNoise.wrapR = RepeatWrapping;
      this._perlinNoise.needsUpdate = true;
    });

    loader.load(path + 'WorleyNoise128RGB.tga', t => {
      let texture = new Uint8Array(t.image.data);
      this._worleyNoise = new Data3DTexture(texture, 128, 128, 128, {
        type: UnsignedIntType
      });
      this._worleyNoise.minFilter = LinearMipmapLinearFilter;
      this._worleyNoise.magFilter = LinearFilter;
      this._worleyNoise.generateMipmaps = true;
      this._worleyNoise.anisotropy = 1;
      // this._worleyNoise.anisotropy = 1;
      this._worleyNoise.wrapS = this._worleyNoise.wrapT = this._worleyNoise.wrapR = RepeatWrapping;
      this._worleyNoise.needsUpdate = true;
    });

    loader = new TextureLoader();
    this._blueNoise = loader.load(path + 'BlueNoise.png');
    this._cirrusTexture = loader.load(path + 'Cirrus.png');
    this._defaultDensityTexture = loader.load(path + 'CloudShape.png');

    this._blueNoise.wrapS = this._blueNoise.wrapT = RepeatWrapping;
    this._cirrusTexture.wrapS = this._cirrusTexture.wrapT = RepeatWrapping;
    this._defaultDensityTexture.wrapS = this._defaultDensityTexture.wrapT = RepeatWrapping;

    this._blueNoise.minFilter = LinearFilter;
    this._blueNoise.magFilter = LinearFilter;
    this._cirrusTexture.minFilter = LinearFilter;
    this._cirrusTexture.magFilter = LinearFilter;
    this._defaultDensityTexture.minFilter = LinearFilter;
    this._defaultDensityTexture.magFilter = LinearFilter;

    this._blueNoise.needsUpdate = true;
    this._cirrusTexture.needsUpdate = true;
    this._defaultDensityTexture.needsUpdate = true;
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

  updateUniforms() {}

  updateCloudOptionUniforms(u) {
    u.densityMultiplier.value = this._useDensityMap
      ? -1
      : this.useAdvancedProperties
      ? this.densityMultiplier
      : CloudState.densityMultiplier;
    u.uShapeFactor.value = this.useAdvancedProperties
      ? this.shapeFactor
      : 1 - Math.pow(this.cloudy, 2.5) * 0.6;

    u.uShapeScale.value = this.useAdvancedProperties ? this.shapeScale : CloudState.shapeScale;
    u.uShapeOffset.value = this.useAdvancedProperties ? this.shapeOffset : CloudState.shapeOffset;

    u.uErosionFactor.value = this.useAdvancedProperties
      ? this.erosionFactor
      : CloudState.erosionFactor;
    u.uErosionScale.value = this.useAdvancedProperties
      ? this.erosionScale
      : CloudState.erosionScale;

    u.uLowestCloudAltitude.value = this.lowestCloudAltitude;
    u.uCloudThickness.value = this.cloudThickness;

    u.uWindSpeed.value = new Vector3(
      this._windSpeed,
      this._verticalShapeWindSpeed,
      this._verticalErosionWindSpeed
    );
    // debugger;
    u.uWindDirection.value = this.windDirection;
    this.scatteringTintVector.set(
      this.scatteringTint.r,
      this.scatteringTint.g,
      this.scatteringTint.b,
      1
    );
    u.scatteringTint.value = this.scatteringTintVector;

    u.uPrimaryStepsCount.value = this.numPrimarySteps;

    u.uLightStepsCount.value = this.numLightSteps;

    u.lightningPositions.value = this.lightningPositions;
    u.lightningStrengths.value = this.lightningStrengths;

    u.lightningRanges.value = this.lightningRanges;

    u.CirrusCoverageData.value = new Vector3(
      this.cirrusCoverage / 2,
      this.cirrusRain / 4,
      this.cirrusType
    );
  }
  captureToTexture(camera, renderer) {
    // return;
    // this._cloudMesh.s = this._cloudReflectionMaterial;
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
        if (this._traceQuality == Cloud.TRACE_FULL) {
          this._temporalFrameIndex = frameCount % 16;
          this._subPixelIndex = 0;
        } else {
          let D = frameCount % 64;
          this._temporalFrameIndex = D / 4;
          this._subPixelIndex = D % 4;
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

        if (this._castCloudShadow) {
          this._sky.effectRenderer.render(this._cloudShadowWrapper, this._cloudShadowTexture);
          // this._sky.effectRenderer.render(this.testWrapper, this.testShadowTexture);
          // this._sky.effectRenderer.render(this.testWrapper, this._sky.sunLight.shadow.map);
        }

        // this._sky._fsQuad.material.map = this._sky.depthRenderer.getLinearDepthTexture();
        // this._sky._fsQuad.material.map = this._cloudTraceMRT.texture[1];
        // this._sky._fsQuad.material.map = this._cloudFinalMRT.texture[1];
      }
    },
    writable: false
  }
});
