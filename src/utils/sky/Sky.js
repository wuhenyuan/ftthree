import { FullScreenQuad } from 'three/examples/jsm/postprocessing/Pass';

import {
  DirectionalLight,
  Mesh,
  Vector3,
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
  EquirectangularReflectionMapping,
  ClampToEdgeWrapping
} from 'three';
import { ObjectUtils } from '../../utils';
import Cloud from './Cloud';
import Atmosphere, { getSunColorScale } from './Atmosphere';
import { dynamicSky } from './shader/dynamicSky';
import { getFSGeometry } from './utils';
import { DirectY, NegativeDirectY } from '../../constants';
import DepthRenderer from './DepthRenderer';
import { Fog } from 'three';
import EffectRenderer from './EffectRenderer';
import { _skyTypeChanged, _onAfterRender } from './const';

export default class Sky extends EventDispatcher {
  static SKY_DYNAMIC = 1;
  static SKY_STATIC = 2;

  constructor(renderer, scene, camera, publicPath) {
    super();
    // base
    this.scene = scene;
    this.camera = camera;
    this.renderer = renderer;
    this.clock = new Clock();

    this._type = Sky.SKY_DYNAMIC;
    this._skyColor = new Color(0x000);
    this._skyTexture = null;
    this.skyTextureIntensity = 1;
    this._sunColor = new Color(0xffffff);
    // this._sunAffects = true;
    this._sunAffectSky = true;
    this._sunIntensity = 5;
    this._moonIntensity = 0.05;
    this._moonPhaseIntensity = 0.05;
    this._mainLightIntensity = 5;
    this._lunarPhase = 0;
    this._starry = 0.7;
    this.moonScale = 1;
    this._frameTime = 0;
    this._frameCount = 0;
    this._cameraClip = new Vector2(); // 相机远近裁剪面;
    this._skyResolution = new Vector2(); // 天空分辨率
    // capture
    this._cameraUp = new Vector3(0, 1.0, 0);
    this._captureResolution = new Vector2(256, 256);
    this._captureCameraPosition = new Vector3(0, 10, 0);
    this._captureCameraTarget = new Vector3();
    this._captureCameraUpVector = new Vector3(0, 1, 0);
    this._captureCamerafov = -90;
    this._captureCameraBeta = 0;
    this._capturedCubeTexture = null;
    this._realtimeCaptureEnabled = false;
    this._renderForCapture = false;

    this._depthRenderer = null;
    this._effectRenderer = null;
    this._halfDepthWrapper = null;
    this._halfDepthMap = null;
    this._isEnabled = true;
    this._starsTexture = null;
    this._moonColorTexture = null;
    this._moonNormalTexture = null;
    this.isEarth3D = true;
    this._sunDirection = new Vector3();
    this._moonDirection = new Vector3();
    this._cameraTarget = new Vector3();
    // time
    this._dayTime = 8.0; // 时间
    this.sunriseTime = 6.0; // 日出时间
    this.sunsetTime = 18.0; // 日落时间
    this.spherical = new Spherical();
    // 是否右手坐标系
    this.useRightHandedSystem = true;
    // sunLight
    this._sunLight = new DirectionalLight();
    // this._sunLight.intensity = 10;
    this._sunLight.name = '__skyLight';
    this._sunLight.position.set(-21213, 0, 21213);
    scene.add(this._sunLight);
    // window.sunLight = this._sunLight;
    this.spherical.setFromVector3(
      this._sunLight.position.clone().sub(this._sunLight.target.position)
    );
    // skyMesh
    this._skyMesh = new Mesh(getFSGeometry());
    this._skyMesh.name = '__sky';
    this._skyMesh.frustumCulled = false; // alwaysSelectAsActiveMesh
    scene.add(this._skyMesh);

    this.publicPath = publicPath;

    this._depthRenderer = new DepthRenderer(scene, camera, renderer, this);
    this._effectRenderer = new EffectRenderer(renderer);

    // this._fsQuad = new FullScreenQuad(
    //   new MeshBasicMaterial({
    //     map: this._depthRenderer.getDepthMap().texture
    //   })
    // );

    this._atmosphere = new Atmosphere(this);
    this._cloud = new Cloud(this);
    this._fog = new Fog();

    this.loadDynamicTextures();
    this._dynamicSkyMaterial = new ShaderMaterial({
      name: 'dynamicSkyMaterial',
      uniforms: dynamicSky.uniforms,
      vertexShader: dynamicSky.vertexShader,
      fragmentShader: dynamicSky.fragmentShader
    });

    this._dynamicSkyMaterial.onBeforeRender = () => {
      dynamicSky.uniforms.iTime.value = this._frameTime;
      dynamicSky.uniforms.uResolution.value = this._renderForCapture
        ? this._captureResolution
        : this._skyResolution;
      dynamicSky.uniforms.cameraPos.value = this._renderForCapture
        ? this._captureCameraPosition
        : camera.position;
      dynamicSky.uniforms.cameraTarget.value = this._renderForCapture
        ? this._captureCameraTarget
        : this.cameraTarget;
      dynamicSky.uniforms.cameraUp.value = this._renderForCapture
        ? this._captureCameraUpVector
        : this._cameraUp;
      //   dynamicSky.uniforms.cameraBeta.value = this._renderForCapture
      //     ? this._captureCameraBeta
      //     : this.getCameraBeta(scene.activeCamera);
      dynamicSky.uniforms.cameraFov.value = MathUtils.degToRad(
        this._renderForCapture ? this.captureCamerafov : camera.fov
      );

      dynamicSky.uniforms.lunarPhase.value = this.lunarPhase;
      dynamicSky.uniforms.mainLightIntensity.value = this.mainLightIntensity;
      dynamicSky.uniforms.sunIntensity.value = this._sunIntensity;
      dynamicSky.uniforms.moonIntensity.value = this.moonPhaseIntensity;
      dynamicSky.uniforms.moonScale.value = this.moonScale * 5;
      dynamicSky.uniforms.sunDirection.value = this.sunDirection;
      dynamicSky.uniforms.mainLightDirection.value = this.mainLightDirection;
      dynamicSky.uniforms.SunOnGroundColor.value = this._sunLight.color;
      dynamicSky.uniforms.isEarth3D.value = this.isEarth3D;

      dynamicSky.uniforms.tSampler.value = this.atmosphere.transmittanceLUT.texture;
      dynamicSky.uniforms.msSampler.value = this.atmosphere.multiScatteringLUT.texture;
      dynamicSky.uniforms.uDistantSkyLut.value = this.atmosphere.distantSkyLUT.texture;
      dynamicSky.uniforms.skyViewSampler.value = this.atmosphere.skyViewLUT.texture;
      dynamicSky.uniforms.starsTexture.value = this._starsTexture;
      dynamicSky.uniforms.moonNormalTexture.value = this._moonNormalTexture;
      dynamicSky.uniforms.moonColorTexture.value = this._moonColorTexture;

      dynamicSky.uniforms.useRightHandedSystem.value = this.useRightHandedSystem ? -1 : 1;
      this.atmosphere.updateScatteringUniforms(dynamicSky.uniforms);
    };

    this._skyMesh.material = this._dynamicSkyMaterial;

    this.prepareCaptureTexture();
    this.initPipeline?.();
  }

  get atmosphere() {
    return this._atmosphere;
  }

  get fog() {
    return this._fog;
  }

  get cloud() {
    return this._cloud;
  }

  set type(type) {
    this._type = type;
    if (this._type === Sky.SKY_STATIC) {
      // this._skyMesh.material = this._staticSkyMaterial;
      // this._capturedCubeTexture.refreshRate = 0;
    } else {
      this._skyMesh.material = this._dynamicSkyMaterial;
      this._capturedCubeTexture.refreshRate = 1;
    }
    this.dispatchEvent(_skyTypeChanged);
  }

  get depthRenderer() {
    return this._depthRenderer;
  }

  get skyResolution() {
    return this._skyResolution;
  }

  get cameraTarget() {
    return this._cameraTarget;
  }
  set cameraTarget(val) {
    this._cameraTarget = val;
  }

  set skyColor(source) {
    this._skyColor.copy(source);
  }

  get skyColor() {
    return this._skyColor;
  }

  get sunColor() {
    return this._sunColor;
  }

  set sunColor(source) {
    // this.sunLight.color.copy(source);
    // this._sunColor.copy(source);
    this.sunLight.color.set(source);
    this._sunColor.set(source);
  }

  _atmosphereAffectsSunColor = true;
  get atmosphereAffectsSunColor() {
    return this._atmosphereAffectsSunColor;
  }

  set atmosphereAffectsSunColor(val) {
    this._atmosphereAffectsSunColor = !!val;
  }

  get sunAffects() {
    return this.sunAffects;
  }

  set sunAffects(val) {
    if (this.sunAffects === val) return;

    this.sunAffects = val;
  }

  set sunIntensity(val) {
    if (this._sunIntensity === val) return;
    this._sunIntensity = val;
  }

  get sunIntensity() {
    return this._sunIntensity;
  }

  set moonIntensity(c) {
    this._moonIntensity = c;
  }

  get moonIntensity() {
    return this._moonIntensity;
  }

  get moonPhaseIntensity() {
    return this._moonPhaseIntensity;
  }

  get mainLightIntensity() {
    return this._mainLightIntensity;
  }

  set lunarPhase(c) {
    this._lunarPhase = c;
  }

  get lunarPhase() {
    return this._lunarPhase;
  }

  set starry(c) {
    this._starry = c;
  }

  get starry() {
    return this._starry;
  }

  set skyLevel(c) {
    this._skyLevel = c;
  }

  get skyLevel() {
    return this._skyLevel;
  }

  set moonScale(c) {
    this._moonScale = c;
  }

  get moonScale() {
    return this._moonScale;
  }

  get frameTime() {
    return this._frameTime;
  }

  get frameCount() {
    return this._frameCount;
  }

  get cameraClip() {
    return this._cameraClip;
  }

  get skyResolution() {
    return this._skyResolution;
  }

  get captureResolution() {
    return this._captureResolution;
  }

  get captureCameraPosition() {
    return this._captureCameraPosition;
  }

  get captureCameraTarget() {
    return this._captureCameraTarget;
  }

  get captureCameraUpVector() {
    return this._captureCameraUpVector;
  }

  get captureCamerafov() {
    return this._captureCamerafov;
  }

  get captureCameraBeta() {
    return this._captureCameraBeta;
  }

  get cameraClip() {
    return this._cameraClip;
  }

  get captureResolution() {
    return this._captureResolution;
  }
  get captureCameraPosition() {
    return this._captureCameraPosition;
  }
  get captureCameraTarget() {
    return this._captureCameraTarget;
  }
  get captureCamerafov() {
    return this._captureCamerafov;
  }

  get effectRenderer() {
    return this._effectRenderer;
  }

  set dayTime(val) {
    this._dayTime = val;
  }

  get dayTime() {
    return this._dayTime;
  }

  get sunLight() {
    return this._sunLight;
  }
  get sunDirection() {
    return this._sunDirection;
  }
  get mainLightDirection() {
    return this._sunDirection.y < -0.05 ? this._moonDirection : this._sunDirection;
  }

  isDynamic() {
    debugger;
    return this._type === Sky.SKY_DYNAMIC;
  }

  isStatic() {
    return this._type === Sky.SKY_STATIC;
  }

  updateEffect() {}

  resize(width, height) {
    this._pixelRatio = this.renderer.getPixelRatio();
    this._depthRenderer &&
      this._depthRenderer.resize(width * this._pixelRatio, height * this._pixelRatio);

    this._skyResolution.set(width * this._pixelRatio, height * this._pixelRatio);
    this.cloud && this.cloud.resize();
  }

  loadDynamicTextures() {
    const cubeTextureLoader = new CubeTextureLoader();
    const format = '.jpg';
    const path = this.publicPath;
    let starsUrls = [
      path + 'stars/stars_px' + format,
      path + 'stars/stars_nx' + format,
      path + 'stars/stars_py' + format,
      path + 'stars/stars_ny' + format,
      path + 'stars/stars_pz' + format,
      path + 'stars/stars_nz' + format
    ];
    // let moonUrls = [
    //   path + 'moon/moon_px' + format,
    //   path + 'moon/moon_nx' + format,
    //   path + 'moon/moon_py' + format,
    //   path + 'moon/moon_ny' + format,
    //   path + 'moon/moon_pz' + format,
    //   path + 'moon/moon_nz' + format
    // ];
    const starts = cubeTextureLoader.load(starsUrls);

    // starts.encoding = this.renderer.outputEncoding;
    starts.colorSpace = this.renderer.outputColorSpace;

    this._starsTexture = starts;

    const SKY_ASSETS_URL = path + 'moon';

    const textureLoader = new TextureLoader();
    // Three.js 中加载纹理
    if (!this._moonColorTexture) {
      this._moonColorTexture = textureLoader.load(SKY_ASSETS_URL + '/moonColor.png');
      this._moonColorTexture.name = 'SkyMoonColorTexture';
      // FIXED_EQUIRECTANGULAR_MODE 对应 Three.js 的等矩形投影设置
      // this._moonColorTexture.mapping = EquirectangularReflectionMapping;
      this._moonColorTexture.wrapS = this._moonColorTexture.wrapT = ClampToEdgeWrapping;
    }

    if (!this._moonNormalTexture) {
      this._moonNormalTexture = textureLoader.load(SKY_ASSETS_URL + '/moonNormal.png');
      this._moonNormalTexture.name = 'SkyMoonNormalTexture';
      // 同样设置等矩形投影
      // this._moonNormalTexture.mapping = EquirectangularReflectionMapping;
      this._moonNormalTexture.wrapS = this._moonNormalTexture.wrapT = ClampToEdgeWrapping;
    }

    // return [starts, moon];
  }

  prepareCaptureTexture() {
    // rtt
    this._capturedCubeTexture = new WebGLRenderTarget(
      this._captureResolution.x,
      this._captureResolution.y,
      {
        type: FloatType, // UnsignedShortType FloatType
        generateMipmaps: true
      }
    );

    this._capturedCubeTexture = new WebGLCubeRenderTarget(this._captureResolution.x, {
      format: RGBAFormat,
      type: HalfFloatType, // 对应 TEXTURETYPE_HALF_FLOAT
      // type: FloatType,
      // type: FloatType, // 对应 TEXTURETYPE_HALF_FLOAT

      generateMipmaps: true,
      minFilter: LinearMipmapLinearFilter, // 对应 TRILINEAR_SAMPLINGMODE
      // magFilter: LinearMipmapLinearFilter,
      magFilter: LinearMipmapLinearFilter,

      // encoding: LinearEncoding, // gammaSpace = false
      // colorSpace: LinearSRGBColorSpace,
      colorSpace: LinearSRGBColorSpace,
      // colorSpace: SRGBColorSpace,
      depthBuffer: false
    });

    // 创建立方体相机
    this._capturedCubeCamera = new CubeCamera(0.1, 1000, this._capturedCubeTexture);
    // this._capturedCubeCamera.position.y = 10;

    this.testCapture = new WebGLRenderTarget(this._captureResolution.x, this._captureResolution.y, {
      format: RGBAFormat,
      type: HalfFloatType, // 对应 TEXTURETYPE_HALF_FLOAT
      // type: FloatType, // 对应 TEXTURETYPE_HALF_FLOAT

      generateMipmaps: true,
      minFilter: LinearMipmapLinearFilter, // 对应 TRILINEAR_SAMPLINGMODE
      magFilter: LinearMipmapLinearFilter,
      // encoding: LinearEncoding // gammaSpace = false
      // outputColorSpace: LinearSRGBColorSpace
      colorSpace: SRGBColorSpace,
      depthBuffer: false
    });

    this.testCamera = new OrthographicCamera(-1, 1, 1, -1, 0, 1);

    let px = new Vector3(1, 0, 0);
    let nx = new Vector3(-1, 0, 0);
    let py = new Vector3(0, 1, 0);
    let ny = new Vector3(0, -1, 0);
    let pz = new Vector3(0, 0, 1);
    let nz = new Vector3(0, 0, -1);
    const up = new Vector3(0, 1.0, 0);
    const zPUp = new Vector3(0, 0, -1);
    const zNUp = new Vector3(0, 0, 1);
    let faceIndex = 0;
    const updateCubeCapture = () => {
      // return;
      // debugger;
      if (!this._renderForCapture) return;
      switch (faceIndex) {
        case 0:
          // this._captureCameraTarget = this._captureCameraPosition.add();
          this._captureCameraTarget = px;
          this._cameraUp = up;
          break;
        case 1:
          this._captureCameraTarget = nx;
          this._cameraUp = up;
          break;
        case 2:
          this._captureCameraTarget = py;
          this._cameraUp = zPUp;
          break;
        case 3:
          this._captureCameraTarget = ny;
          this._cameraUp = zNUp;
          break;
        case 4:
          this._captureCameraTarget = pz;
          this._cameraUp = up;
          break;
        case 5:
          this._captureCameraTarget = nz;
          this._cameraUp = up;
          break;
      }
      faceIndex = (faceIndex + 1) % 6;
    };
    this._skyMesh.onBeforeRender = updateCubeCapture;
    this._cloud._cloudMesh.onBeforeRender = updateCubeCapture;
    // test Box
    const material = new MeshStandardMaterial({
      envMap: this._capturedCubeTexture.texture,
      roughness: 0.05,
      metalness: 1
    });

    // this.sphere = new Mesh(new IcosahedronGeometry(15, 8), material);
    // this.scene.add(this.sphere);
  }

  updateUniforms() {}

  lightRange = [0.2, 1.8];
  // colorRange = [0.8470959999999956, 1.0];
  colorRange = [-0.020549278475453334, 0.8433287555268842];
  autoSun = true;
  speed = 0.5;
  update2SkyTime() {
    // let o = ((this.dayTime - 6) / 12) * Math.PI;
    // a = Math.sin(o);
    // const { colorRange, lightRange, sunriseTime, sunsetTime } = this;
    // const sunLight = this.sunLight;
    // ObjectUtils.utilsHSVtoRGB(25.17, 1 - a, 1, sunLight.color);
    // const l = sunLight.color.r * 0.2126 + sunLight.color.g * 0.7152 + sunLight.color.b * 0.0722;
    // const ll = (l - colorRange[0]) / (colorRange[1] - colorRange[0]);
    // let t = (this.dayTime - sunriseTime) / (sunsetTime - sunriseTime);
    // const phi = t * Math.PI;
    // this.sunlightSphericalSurfaceMoving(phi - Math.PI / 2);

    if (this.autoSun) {
      this.dayTime += this.speed * 0.016;
      // if (this.dayTime > 24.0) this.dayTime = 0.0;
      // this.dayExposure = this.sunAffectSky
      //   ? this.sunIntensity * Math.max(Math.sin(((this.dayTime - 6) / 12) * Math.PI), 0.05)
      //   : 5;
      // this.sunLight.intensity = this.dayExposure;
      // this.sunlight.intensity = 1;
    }
  }

  offset = new Vector3();
  sunlightSphericalSurfaceMoving(phi) {
    debugger;
    const { spherical, sunLight, offset } = this;
    spherical.phi = phi;
    offset.setFromSpherical(spherical);
    const t = sunLight.target.position;
    if (this.dayTime > this.sunriseTime && this.dayTime < this.sunsetTime)
      sunLight.position.copy(t).add(offset);
    else sunLight.position.copy(t).sub(offset);
  }
}

Object.defineProperties(Sky.prototype, {
  initPipeline: {
    value: function () {
      this.onBeforeRender = () => {
        this.update();
        this.atmosphere.update();
        this.fog?.update?.();
        this.cloud?.update();
      };
      this._depthRenderer.addEventListener(_onAfterRender.type, () => {
        debugger;
        this.atmosphere.render();
        this.cloud?.render();
      });
    },
    writable: false
  },
  update: {
    value: function () {
      this._frameTime += this.clock.getDelta() * 5;
      this._frameCount++;

      if (this.dayTime > this.sunriseTime && this.dayTime < this.sunsetTime)
        this.sunLight._direction = this.sunLight.position
          .clone()
          .sub(this.sunLight.target.position)
          .normalize();
      else
        this.sunLight._direction = this.sunLight.target.position
          .clone()
          .sub(this.sunLight.position)
          .normalize();

      if (ObjectUtils.utilsPointEqual(this.sunLight._direction, DirectY)) {
        this.sunLight._direction.x += 0.001;
        this.sunLight._direction.normalize();
      }

      if (ObjectUtils.utilsPointEqual(this.sunLight._direction, NegativeDirectY)) {
        this.sunLight._direction.x += 0.001;
        this.sunLight._direction.normalize();
      }

      //   update Sun light
      this._sunDirection.copy(this.sunLight._direction);
      this._moonDirection.copy(this.sunLight._direction);

      // 大气是否影响太阳光
      if (this._atmosphereAffectsSunColor) {
        let s = getSunColorScale(this._sunDirection);
        this._sunLight.color = this.sunColor.clone().multiply(s);
      } else {
        this._sunLight.color.copy(this._sunColor);
      }

      this._moonIntensity =
        this._moonIntensity *
        (1 - (0.5 * Math.acos(this.lunarPhase)) / Math.PI) *
        Math.pow(1.1, this.moonScale);

      this._mainLightIntensity = this._sunIntensity;

      if (this.sunDirection.y < -0.05) {
        this._mainLightIntensity = this._moonIntensity;
      } else if (this.sunDirection.y < 0.05) {
        this._mainLightIntensity = MathUtils.lerp(
          this._moonIntensity,
          this._sunIntensity,
          (this.sunDirection.y + 0.05) * 10
        );
      }

      this._cameraClip.x = this.camera.near;
      this._cameraClip.y = this.camera.far;
      this.updateUniforms?.();
    },
    writable: false
  },
  render: {
    value: function () {
      this.onBeforeRender && this.onBeforeRender();
      this._depthRenderer && this._depthRenderer.render();

      this.update2SkyTime();

      if (!this._realtimeCaptureEnabled) return;

      this._renderForCapture = true;

      this._cloud.switch();
      this._capturedCubeCamera.update(this.renderer, this._skyMesh);

      this._cloud.isEnabled() &&
        this._capturedCubeCamera.update(this.renderer, this._cloud._cloudMesh);

      // console.log(this._skyMesh.parent);
      // this._capturedCubeCamera.update(this.renderer, this._skyMesh.parent);
      // const renderTarget = this.pmremGenerator.fromScene(this._skyMesh.parent);
      // this._cloud.captureToTexture(this._capturedCubeCamera, this.renderer);
      this._cloud.reset();
      this._renderForCapture = false;
      this.scene.environment = this._capturedCubeTexture.texture;
      // this.sphere.envMap = this._capturedCubeTexture.texture;

      // test
      // this._renderForCapture = true;
      // this.renderer.setRenderTarget(this.testCapture);
      // this.renderer.clear();
      // this.renderer.render(this._skyMesh, this.testCamera);
      // this._cloud.switch();
      // this.renderer.render(this._cloud._cloudMesh, this.testCamera);
      // this.renderer.render(this._skyMesh.parent, this.testCamera);
      // this._cloud.reset();
      // this.renderer.setRenderTarget(null);
      // this._renderForCapture = false;
    }
  }
});
