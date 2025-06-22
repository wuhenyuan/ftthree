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
import {
  transmittance,
  multiScattering,
  distantSky,
  skyView,
  dynamicSky,
  staticSky,
  cloudTrace,
  cloudShadow,
  cloudReprojection,
  cloudUpscale,
  clouds,
  aerialPerspectiveWrapper
} from './shaderChunk';

// import DepthRenderer from './DepthRenderer';
// import EffectRenderer from './EffectRenderer';
import DepthNormalRenderer from '../Renderer/DepthNormalRenderer';
import EffectRenderer from '../Renderer/EffectRenderer';
import { ObjectUtils } from '../../utils';
import { DirectY, NegativeDirectY } from '../../constants';
import { HalfFloatType } from 'three';
import { _onBeforeRenderEvent } from '../../events';

const EarthBottomRadiusKm = 6360;

const EarthTopRadiusKm = 6420;

const OzoneAbsorptionScale = new Vector3(0.00065, 0.001881, 0.000085);

// _sunAffectSky;
// _sun
function getSunColorScale(dir) {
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

let fsGeometry;

function getFSGeometry() {
  if (fsGeometry && !fsGeometry._isDisposed) return fsGeometry;
  fsGeometry = new BufferGeometry();
  fsGeometry.__name = 'fsGeometry';
  fsGeometry.setAttribute(
    'position',
    new Float32BufferAttribute([-1, 3, 0, -1, -1, 0, 3, -1, 0], 3)
  );
  fsGeometry.setAttribute('uv', new Float32BufferAttribute([0, 2, 0, 0, 2, 0], 2));

  return fsGeometry;
}

const _skyTypeChanged = {
  type: 'skyTypeChanged'
};

export const _onAfterRender = {
  type: '_onAfterRender'
};

export default class Sky extends EventDispatcher {
  static SKY_DYNAMIC = 1;
  static SKY_STATIC = 2;
  isDynamic() {
    return this._type === Sky.SKY_DYNAMIC;
  }

  isStatic() {
    return this._type === Sky.SKY_STATIC;
  }

  _type = Sky.SKY_DYNAMIC; // 默认是动态天空
  set type(type) {
    this._type = type;
    // this._type == Sky.SKY_STATIC
    //   ? (this._skyMesh.material = this._staticSkyMaterial)
    //   : (this._skyMesh.material = this._dynamicSkyMaterial),
    //   this.dispatchEvent(_skyTypeChanged);
    if (this._type === Sky.SKY_STATIC) {
      this._skyMesh.material = this._staticSkyMaterial;
      this._capturedCubeTexture.refreshRate = 0;
    } else {
      this._skyMesh.material = this._dynamicSkyMaterial;
      this._capturedCubeTexture.refreshRate = 1;
    }
    this.dispatchEvent(_skyTypeChanged);
  }

  _sunLight;
  get sunLight() {
    return this._sunLight;
  }
  _sunDirection = new Vector3();
  get sunDirection() {
    return this._sunDirection;
  }
  _depthRenderer;
  get depthRenderer() {
    return this._depthRenderer;
  }

  _skyResolution = new Vector2(); // 天空分辨率
  get skyResolution() {
    return this._skyResolution;
  }

  _cameraTarget = new Vector3();
  get cameraTarget() {
    return this._cameraTarget;
  }
  set cameraTarget(val) {
    this._cameraTarget = val;
  }

  _atmosphere;
  get atmosphere() {
    return this._atmosphere;
  }

  _fog;
  get fog() {
    return this._fog;
  }

  _cloud; // 云
  get cloud() {
    return this._cloud;
  }

  _skyColor = new Color(0x000);
  set skyColor(source) {
    this._skyColor.copy(source);
  }

  get skyColor() {
    return this._skyColor;
  }

  skyTexture;
  skyTextureIntensity = 1; // 强度
  _sunColor = new Color(0xffffff);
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

  _sunAffectSky = true;
  get sunAffectSky() {
    return this._sunAffectSky;
  }

  set sunAffectSky(val) {
    if (this._sunAffectSky === val) return;

    this._sunAffectSky = val;
    this.updateExposure();
  }

  _sunIntensity = 10;

  set sunIntensity(val) {
    if (this._sunIntensity === val) return;
    this._sunIntensity = val;
    this.updateExposure();
  }

  get sunIntensity() {
    return this._sunIntensity;
  }

  _skyExposure = 1; // 天空曝光等级
  get skyExposure() {
    return this._skyExposure;
  }

  lunarPhase = 0;

  //  , dayExposure
  _dayExposure = 5;
  get dayExposure() {
    return this._dayExposure;
  }

  // mainLightIntensity
  set dayExposure(val) {
    this._dayExposure = val;
    // this.sunLight.intensity = val;
  }

  // 整体曝光等级
  _exposure = 1;
  get exposure() {
    return this._exposure;
  }
  set exposure(value) {
    this._exposure = value;
  }

  _nightExposure = 0;
  get nightExposure() {
    return this._nightExposure;
  }

  _frameTime = 0;
  get frameTime() {
    return this._frameTime;
  }

  _frameCount = 0;
  get frameCount() {
    return this._frameCount;
  }

  _cameraClip = new Vector2(); // 相机远近裁剪面
  get cameraClip() {
    return this._cameraClip;
  }

  _cameraUp = new Vector3(0, 1.0, 0);
  _captureResolution = new Vector2(256, 256);
  // _captureCameraPosition = new Vector3(0, 10, 0); //cameraPos
  // _captureCameraTarget = new Vector3(1, 10, 0);
  _captureCameraPosition = new Vector3(0, 0, 0); //cameraPos
  _captureCameraTarget = new Vector3(1, 0, 0);
  // _captureCamerafov = -Math.PI / 2;
  _captureCamerafov = -90;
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

  _capturedCubeTexture;
  _realtimeCaptureEnabled = true;

  _useSkyEnvironment = true;

  get useSkyEnvironment() {
    return this._useSkyEnvironment;
  }

  set useSkyEnvironment(val) {
    if (this._useSkyEnvironment === val) return;
    this._useSkyEnvironment = val;
    if (val) this.app.scene.environment = this._captureSkyTexture;
    else this.app.scene.environment = null;
  }

  _renderForCapture = false;
  updateEffect() {}

  _effectRenderer;
  get effectRenderer() {
    return this._effectRenderer;
  }

  get fogs() {
    return this._fogs;
  }

  resize(width, height) {
    this._pixelRatio = this.renderer.getPixelRatio();
    this._depthRenderer &&
      this._depthRenderer.resize(width * this._pixelRatio, height * this._pixelRatio);

    this._skyResolution.set(width * this._pixelRatio, height * this._pixelRatio);
    this.cloud && this.cloud.resize();
  }

  _dayTime = 8.0; // 时间
  set dayTime(val) {
    this._dayTime = val;
    this.updateExposure();
  }

  get dayTime() {
    return this._dayTime;
  }

  useRightHandedSystem = true; // 是否右手坐标系
  sunriseTime = 6.0; // 日出时间
  sunsetTime = 18.0; // 日落时间
  spherical = new Spherical();

  constructor(renderer, scene, camera, publicPath) {
    super();
    this.scene = scene;
    this.camera = camera;
    this.renderer = renderer;
    this.clock = new Clock();

    this._sunLight = new DirectionalLight();
    // this._sunLight.intensity = 10;
    this._sunLight.name = '__skyLight';
    this._sunLight.position.set(-21213, 0, 21213);
    scene.add(this._sunLight);
    // window.sunLight = this._sunLight;
    this.spherical.setFromVector3(
      this._sunLight.position.clone().sub(this._sunLight.target.position)
    );

    this._skyMesh = new Mesh(getFSGeometry());
    this._skyMesh.name = '__sky';
    this._skyMesh.frustumCulled = false; // alwaysSelectAsActiveMesh
    scene.add(this._skyMesh);
    // this._skyMesh.scale.set(100, 100, 100);
    // this._skyMesh.position.set(0, 10, 0);
    // this._skyMesh.side = DoubleSide;
    // const a = Math.PI / 2;
    // const b = Math.PI;
    // this._skyMesh.rotation.set(0, 0, 0);

    this.publicPath = publicPath;

    this._depthRenderer = new DepthNormalRenderer(scene, camera, renderer, this);
    this._effectRenderer = new EffectRenderer(renderer);

    this._fsQuad = new FullScreenQuad(
      new MeshBasicMaterial({
        map: this._depthRenderer.getLinearDepthTexture()
      })
    );

    this._atmosphere = new Atmosphere(this);
    this._cloud = new Cloud(this);
    this._fog = new Fog();

    const textures = this.loadTextures();
    this._dynamicSkyMaterial = new ShaderMaterial({
      uniforms: dynamicSky.uniforms,
      vertexShader: dynamicSky.vertexShader,
      fragmentShader: dynamicSky.fragmentShader
      // side: DoubleSide
    });

    this._dynamicSkyMaterial.onBeforeRender = () => {
      dynamicSky.uniforms.iTime.value = this._frameTime;
      dynamicSky.uniforms.iResolution.value = this._renderForCapture
        ? this._captureResolution
        : this.skyResolution;
      dynamicSky.uniforms.cameraPos.value = this._renderForCapture
        ? this.captureCameraPosition
        : camera.position;
      dynamicSky.uniforms.cameraTarget.value = this._renderForCapture
        ? this.captureCameraTarget
        : this.cameraTarget;
      // debugger;
      dynamicSky.uniforms.cameraFov.value = MathUtils.degToRad(
        this._renderForCapture ? this.captureCamerafov : camera.fov
      );

      dynamicSky.uniforms.lunarPhase.value = this.lunarPhase;
      dynamicSky.uniforms.nightExposure.value = this.nightExposure;
      dynamicSky.uniforms.skyExposure.value = this.skyExposure;
      dynamicSky.uniforms.tSampler.value = this.atmosphere.transmittanceLUT.texture;
      dynamicSky.uniforms.msSampler.value = this.atmosphere.multiScatteringLUT.texture;
      dynamicSky.uniforms.skyViewSampler.value = this.atmosphere.skyViewLUT.texture;
      dynamicSky.uniforms.sunDirection.value = this.sunDirection;
      dynamicSky.uniforms.starsTexture.value = textures[0];
      dynamicSky.uniforms.moonTexture.value = textures[1];
      dynamicSky.uniforms._DistantSkyLut.value = this.atmosphere.distantSkyLUT.texture;
      dynamicSky.uniforms.SunOnGroundColor.value = this.sunLight.color;
      dynamicSky.uniforms.cameraUp.value = this._cameraUp;
      // dynamicSky.uniforms.SunOnGroundColor.value = new ftthree.Color(0xff0000)
      dynamicSky.uniforms.useRightHandedSystem.value = this.useRightHandedSystem ? -1 : 1;
      this.atmosphere.updateScatteringUniforms(dynamicSky.uniforms);
      // if(this.fog) this.fog.updateEffect(effect);
    };

    // this._skyMesh.material = this._dynamicSkyMaterial;

    // this._dynamicSkyMaterial.onBeforeCompile = (shader) => {
    //   console.log(shader);
    // }

    const skyTexture = this.load2dStaticTexture();
    this.skyTexture = skyTexture;
    this.skyTexture.flipY = false;
    this._staticSkyMaterial = new ShaderMaterial({
      uniforms: staticSky.uniforms,
      vertexShader: staticSky.vertexShader,
      fragmentShader: staticSky.fragmentShader,
      name: 'staticSkyMaterial',
      defines: {
        REFLECTIONMAP_EQUIRECTANGULAR_FIXED: true,
        REFLECTIONMAP_3D: false
      }
    });
    this._staticSkyMaterial.onBeforeRender = () => {
      staticSky.uniforms.iResolution.value = this.skyResolution;
      staticSky.uniforms.cameraPos.value = camera.position;
      staticSky.uniforms.cameraTarget.value = this.cameraTarget;
      staticSky.uniforms.cameraFov.value = MathUtils.degToRad(camera.fov);
      // staticSky.uniforms.skyTexture.value = this.skyTexture ?? textures[0];
      // staticSky.uniforms.skyLevel.value = this.skyTexture ? this.skyTextureIntensity : 0;
      staticSky.uniforms.skyTexture.value = this.skyTexture ?? textures[0];
      staticSky.uniforms.skyLevel.value = this.skyTexture ? this.skyTextureIntensity : 1;
      staticSky.uniforms.skyColor.value = this._skyColor;
      staticSky.uniforms._DistantSkyLut.value = this.atmosphere.distantSkyLUT.texture;
      staticSky.uniforms.SunOnGroundColor.value = this.sunLight.color;
      staticSky.uniforms.sunDirection.value = this.sunDirection;
      staticSky.uniforms.skyExposure.value = this.skyExposure;
      staticSky.uniforms.useRightHandedSystem.value = this.useRightHandedSystem ? -1 : 1;
      // if(this.fog) this.fog.updateEffect(effect);
      // this.scene.environment = this.skyTexture;
    };

    this._skyMesh.material = this._staticSkyMaterial;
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

    // this.pmremGenerator = new PMREMGenerator(this.renderer);

    // 更新capture
    // if (this.useSkyEnvironment) {
    //   this._renderForCapture = true;
    //   // this._capturedCubeCamera.update(this.renderer, this._skyMesh);
    //   // console.log(this._skyMesh.parent);
    //   // this._capturedCubeCamera.update(this.renderer, this._skyMesh.parent);
    //   const renderTarget = this.pmremGenerator.fromScene(this._skyMesh.parent);
    //   this.__renderForCapture = false;
    //   // this.scene.environment = this._capturedCubeTexture.texture;
    //   this.scene.environment = renderTarget.texture;
    // }

    this.scene.addEventListener(_onBeforeRenderEvent.type, () => {
      //
      return;
      this._renderForCapture = true;
      this._capturedCubeCamera.update(this.renderer, this._skyMesh);
      // console.log(this._skyMesh.parent);
      // this._capturedCubeCamera.update(this.renderer, this._skyMesh.parent);
      // const renderTarget = this.pmremGenerator.fromScene(this._skyMesh.parent);
      this._renderForCapture = false;
      this.scene.environment = this._capturedCubeTexture.texture;
      // this.scene.environment = renderTarget.texture;
      // this.scene.environment = null;
    });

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
    // this._capturedCubeTexture = new RenderTargetTexture(
    //   'SkyCaptureRTT',
    //   {
    //     width: this._captureResolution.x,
    //     height: this._captureResolution.y
    //   },
    //   scene,
    //   true,
    //   true,
    //   Constants.TEXTURETYPE_HALF_FLOAT,
    //   true,
    //   Texture.TRILINEAR_SAMPLINGMODE,
    //   false
    // );
    // this._capturedCubeTexture.gammaSpace = false;
    // this._capturedCubeTexture.renderParticles = false;
    // this._capturedCubeTexture.renderList.push(this._skyMesh);
    // if (this.cloud && this.cloud.captureToTexture)
    //   this.cloud.captureToTexture(this._capturedCubeTexture);

    // this._capturedCubeTexture.onBeforeRenderObservable.add(r => {
    //   switch (
    //     ((this._renderForCapture = true),
    //     this.captureCameraTarget.copy(this.captureCameraPosition),
    //     r)
    //   ) {
    //     case 0:
    //       this.captureCameraTarget.addInPlaceFromFloats(1, 0, 0);
    //       break;
    //     case 1:
    //       this.captureCameraTarget.addInPlaceFromFloats(-1, 0, 0);
    //       break;
    //     case 2:
    //       this.captureCameraTarget.addInPlaceFromFloats(0, -1, 0);
    //       break;
    //     case 3:
    //       this.captureCameraTarget.addInPlaceFromFloats(0, 1, 0);
    //       break;
    //     case 4:
    //       this.captureCameraTarget.addInPlaceFromFloats(0, 0, 1);
    //       break;
    //     case 5:
    //       this.captureCameraTarget.addInPlaceFromFloats(0, 0, -1);
    //       break;
    //   }
    // });
    // this._capturedCubeTexture.onAfterRenderObservable.add(() => {
    //   this._renderForCapture = false;
    // });
    this.initPipeline?.();
  }

  loadTextures() {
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
    let moonUrls = [
      path + 'moon/moon_px' + format,
      path + 'moon/moon_nx' + format,
      path + 'moon/moon_py' + format,
      path + 'moon/moon_ny' + format,
      path + 'moon/moon_pz' + format,
      path + 'moon/moon_nz' + format
    ];
    const starts = cubeTextureLoader.load(starsUrls);
    const moon = cubeTextureLoader.load(moonUrls);

    // starts.encoding = this.renderer.outputEncoding;
    starts.colorSpace = this.renderer.outputColorSpace;

    return [starts, moon];
  }

  updateExposure() {
    const { sunIntensity } = this;
    this.dayExposure = this.sunAffectSky
      ? sunIntensity * Math.max(Math.sin(((this.dayTime - 6) / 12) * Math.PI), 0.05)
      : 5;
    this.atmosphere._dirty = true;
  }

  load2dStaticTexture() {
    const textureLoader = new TextureLoader();
    // const url = 'http://10.0.3.243:60034/version-test/assets/scene/skyBox/lightsky.jpg';
    const url =
      '	http://10.0.3.243:60034/version-test/scene/19639/052b2d6e-25f7-48c6-a915-9ae57c4fc047.jpg';
    const texture = textureLoader.load(url);
    texture.minFilter = LinearMipmapLinearFilter;
    // texture.magFilter = LinearMipmapLinearFilter;
    texture.magFilter = LinearFilter;
    texture.generateMipmaps = true;
    return texture;
    // texture
  }

  updateUniforms() {}

  lightRange = [0.2, 1.8];
  // colorRange = [0.8470959999999956, 1.0];
  colorRange = [-0.020549278475453334, 0.8433287555268842];
  autoSun = true;
  speed = 0.5;
  update2SkyTime() {
    let o = ((this.dayTime - 6) / 12) * Math.PI;
    // a = Math.sin(o);
    const { colorRange, lightRange, sunriseTime, sunsetTime } = this;
    // const sunLight = this.sunLight;
    // ObjectUtils.utilsHSVtoRGB(25.17, 1 - a, 1, sunLight.color);
    // const l = sunLight.color.r * 0.2126 + sunLight.color.g * 0.7152 + sunLight.color.b * 0.0722;
    // const ll = (l - colorRange[0]) / (colorRange[1] - colorRange[0]);
    let t = (this.dayTime - sunriseTime) / (sunsetTime - sunriseTime);
    const phi = t * Math.PI;
    this.sunlightSphericalSurfaceMoving(phi - Math.PI / 2);
    // const factor = this.renderer._useLegacyLights ? 1 : Math.PI;
    // sunLight.intensity = lightRange[0] + ll * (lightRange[1] - lightRange[0]);
    // sunLight.intensity *= factor;
    // this.sunLight.intensity = (this.sunIntensity * a * this.skyExposure) / 5;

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

      this._sunDirection.copy(this.sunLight._direction);

      // 大气是否影响太阳光
      if (this._atmosphereAffectsSunColor) {
        let s = getSunColorScale(this._sunDirection);
        this._sunLight.color = this.sunColor.clone().multiply(s);
      } else {
        this._sunLight.color.copy(this._sunColor);
      }

      // 更新曝光
      // this._nightExposure = 0.35 + 0.25 * (1 - Math.abs(this.lunarPhase) / Math.PI) * this.exposure;

      this._nightExposure =
        // 0.15 + 0.25 * (1 - Math.abs(this.lunarPhase) / Math.PI) * this._nightExposureFactor;
        0.35 + 0.25 * (1 - Math.abs(this.lunarPhase) / Math.PI) * 1;

      // this._skyExposure = 4.5 * this.exposure;
      // this._skyExposure = this.exposure;

      this._skyExposure = this.dayExposure;
      this.sunDirection.y < -0.05
        ? (this._skyExposure = this._nightExposure)
        : this.sunDirection.y < 0.05 &&
          (this._skyExposure = MathUtils.lerp(
            this._nightExposure,
            this._skyExposure,
            (this.sunDirection.y + 0.05) * 10
          ));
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

class Atmosphere extends EventDispatcher {
  aerialPerspectiveEnabled = false;
  _rayleighExponentialDistribution = 8; // 瑞利指数分布
  get rayleighExponentialDistribution() {
    return this._rayleighExponentialDistribution;
  }
  set rayleighExponentialDistribution(e) {
    this._dirty = true;
    setAtmosphereProperty.updateRayleighExponentialDistribution(e);
    this._rayleighExponentialDistribution = e;
  }
  _rayleighScatteringScale = 0.0331; // 瑞利散射标度
  get rayleighScatteringScale() {
    return this._rayleighScatteringScale;
  }
  set rayleighScatteringScale(e) {
    this._dirty = true;
    setAtmosphereProperty.updateRayleighScatteringScale(e);
    this._rayleighScatteringScale = e;
  }
  _mieExponentialDistribution = 1.2; // 米式指数分布
  get mieExponentialDistribution() {
    return this._mieExponentialDistribution;
  }
  set mieExponentialDistribution(e) {
    this._dirty = true;
    setAtmosphereProperty.updateMieExponentialDistribution(e);
    this._mieExponentialDistribution = e;
  }
  _mieScatteringScale = 0.003996; // 米氏散射尺度
  get mieScatteringScale() {
    return this._mieScatteringScale;
  }
  set mieScatteringScale(e) {
    this._dirty = true;
    setAtmosphereProperty.updateMieScatteringScale(e);
    this._mieScatteringScale = e;
  }
  _mieAbsorptionScale = 0.00444; // 米式吸收标度
  get mieAbsorptionScale() {
    return this._mieAbsorptionScale;
  }
  set mieAbsorptionScale(e) {
    this._dirty = true;
    setAtmosphereProperty.updateMieAbsorptionScale(e);
    this._mieAbsorptionScale = e;
  }
  _mieAnisotropy = 0.8; // 米氏各向异性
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
  _groundTint = new Color('#000');
  // _groundTint = new Color('#ff00ff');
  get groundTint() {
    return this._groundTint;
  }
  set groundTint(e) {
    // this._groundTint.copy(e);
    this._groundTint.set(e);
  }
  _dirty = true;
  _sky;
  _transmittanceLUT;
  get transmittanceLUT() {
    return this._transmittanceLUT;
  }
  _multiScatteringLUT;
  get multiScatteringLUT() {
    return this._multiScatteringLUT;
  }
  _distantSkyLUT;
  get distantSkyLUT() {
    return this._distantSkyLUT;
  }
  _skyViewLUT;
  get skyViewLUT() {
    return this._skyViewLUT;
  }
  _aerialPerspectiveLUTs = [];
  get aerialPerspectiveLUT() {
    // return this._aerialPerspectiveLUTs[0].texture[0];
    return this._aerialPerspectiveLUTs[0].texture;
  }
  _transmittanceWrapper;
  _multiScatteringWrapper;
  _distantSkyWrapper;
  _skyViewWrapper;
  _aerialPerspectiveWrapper;
  _aerialLayerOffset = 0;
  constructor(sky) {
    super();
    this._sky = sky;
    let scene = this._sky.scene;
    let camera = this._sky.camera;
    const samples = 4;
    this._transmittanceLUT = new WebGLRenderTarget(256, 64, {
      type: FloatType, // UnsignedShortType FloatType
      depthBuffer: false
    });
    this._transmittanceWrapper = new FullScreenQuad(
      new ShaderMaterial({
        uniforms: transmittance.uniforms,
        fragmentShader: transmittance.fragmentShader
      })
    );

    this._transmittanceWrapper.material.onBeforeRender = () => {
      this.updateScatteringUniforms(transmittance.uniforms);
    };

    this._multiScatteringLUT = new WebGLRenderTarget(32, 32, {
      depthBuffer: false,
      type: FloatType
    });
    this._multiScatteringWrapper = new FullScreenQuad(
      new ShaderMaterial({
        uniforms: multiScattering.uniforms,
        fragmentShader: multiScattering.fragmentShader
      })
    );

    this._multiScatteringWrapper.material.onBeforeRender = () => {
      multiScattering.uniforms.tSampler.value = this.transmittanceLUT.texture;
      // console.log(multiScattering.uniforms);
      this.updateScatteringUniforms(multiScattering.uniforms);
    };

    this._distantSkyLUT = new WebGLRenderTarget(32, 1, {
      depthBuffer: false,
      type: FloatType, // UnsignedShortType FloatType
      generateMipmaps: true
    });
    this._distantSkyWrapper = new FullScreenQuad(
      new ShaderMaterial({
        uniforms: distantSky.uniforms,
        fragmentShader: distantSky.fragmentShader
      })
    );

    this._distantSkyWrapper.material.onBeforeRender = () => {
      distantSky.uniforms.tSampler.value = this.transmittanceLUT.texture;
      distantSky.uniforms.msSampler.value = this.multiScatteringLUT.texture;
      this.updateScatteringUniforms(distantSky.uniforms);
    };

    this._skyViewLUT = new WebGLRenderTarget(200, 200, {
      depthBuffer: false,
      type: FloatType, // UnsignedShortType FloatType
      generateMipmaps: true
    });
    this._skyViewWrapper = new FullScreenQuad(
      new ShaderMaterial({
        uniforms: skyView.uniforms,
        fragmentShader: skyView.fragmentShader
      })
    );
    this._skyViewWrapper.material.onBeforeRender = () => {
      skyView.uniforms.iTime.value = this._sky.frameTime;
      skyView.uniforms.cameraPos.value = camera.position;
      skyView.uniforms.tSampler.value = this.transmittanceLUT.texture;
      skyView.uniforms.msSampler.value = this.multiScatteringLUT.texture;
      skyView.uniforms.sunDirection.value = this._sky.sunDirection;
      skyView.uniforms.GroundTint.value = this.groundTint
        .clone()
        .multiplyScalar(1 / this._sky.skyExposure); // 地面色彩顏色 下半球
      this.updateScatteringUniforms(skyView.uniforms);
    };

    // Fog
    let sizeMRT = new Vector3(32, 32, 8 * Atmosphere.APPassNum);
    // for (let n = 0; n < Atmosphere.APPassNum; n++) {
    for (let n = 0; n < Atmosphere.APPassNum; n++) {
      let o = n * 8;
      // var mrt = new MultiRenderTarget(
      //   'aerialPerspectiveLUTMRT' + n,
      //   {
      //     width: sizeMRT.x,
      //     height: sizeMRT.y
      //   },
      //   8,
      //   scene,
      //   {
      //     types: new Array(8).fill(Constants.TEXTURETYPE_FLOAT),
      //     formats: new Array(8).fill(Constants.TEXTUREFORMAT_RGBA),
      //     targetTypes: [n == 0 ? Constants.TEXTURE_3D : -1, -1, -1, -1, -1, -1, -1, -1],
      //     layerIndex: [0 + o, 1 + o, 2 + o, 3 + o, 4 + o, 5 + o, 6 + o, 7 + o],
      //     layerCounts: [n == 0 ? sizeMRT.z : 0, 0, 0, 0, 0, 0, 0, 0],
      //     generateDepthBuffer: false,
      //     generateMipMaps: true
      //   },
      //   ['AerialPerpectiveLUTRtt' + n]
      // );
      const mrt = this.createMultiRenderTarget(
        { width: sizeMRT.x, height: sizeMRT.y },
        8,
        new Array(8).fill(FloatType),
        new Array(8).fill(RGBAFormat),
        new Array(8).fill('aerialPerspectiveLUTMRT').map((v, i) => `${v}${i}`)
      );
      // n == 0 &&
      //   ((texture = mrt.texture[0]),
      //   (texture.wrapU = Texture.CLAMP_ADDRESSMODE),
      //   (texture.wrapV = Texture.CLAMP_ADDRESSMODE),
      //   (texture.wrapR = Texture.CLAMP_ADDRESSMODE));
      // for (let a = n == 0 ? 1 : 0; a < 8; a++)
      // mrt.setInternalTexture(texture.getInternalTexture(), a, true);
      this._aerialPerspectiveLUTs.push(mrt);
    }
    this._aerialPerspectiveWrapper = new FullScreenQuad(
      new ShaderMaterial({
        uniforms: aerialPerspectiveWrapper.uniforms,
        vertexShader: aerialPerspectiveWrapper.vertexShader,
        fragmentShader: aerialPerspectiveWrapper.fragmentShader,
        name: 'aerialPerspectiveWrapper'
      })
    );
    // this._aerialPerspectiveWrapper._mesh.name = 'aaa';
    // this._aerialPerspectiveWrapper.material.onBeforeCompile = param => {
    //   console.log(param.fragmentShader);
    // };

    // this._aerialPerspectiveWrapper.material.onBeforeRender = () => {};

    const data = new Float32Array(32 * 32 * 32);
    const texture = new Data3DTexture(data, this.size, this.size, this.size);
    texture.format = RGBAFormat;
    texture.type = FloatType;
    texture.minFilter = LinearFilter;
    texture.magFilter = LinearFilter;
    texture.unpackAlignment = 1;
    this.texture3d = texture;

    this._aerialPerspectiveWrapper.material.onBeforeRender = () => {
      const u = aerialPerspectiveWrapper.uniforms;
      u.gEarthRayleighScaleHeight.value = this.rayleighExponentialDistribution;
      u.gRayleighScatteringScale.value = this.rayleighScatteringScale;
      u.gEarthMieScaleHeight.value = this.mieExponentialDistribution;
      u.gMieScatteringScale.value = this.mieScatteringScale;
      u.gMieAbsorptionScale.value = this.mieAbsorptionScale;
      u.gMieAnisotropy.value = this.mieAnisotropy;
      u.gMultiScatteringFactor.value = this.multiScatteringFactor;
      aerialPerspectiveWrapper.uniforms.iResolution.value = sizeMRT;
      aerialPerspectiveWrapper.uniforms.cameraPos.value = camera.position;
      aerialPerspectiveWrapper.uniforms.sunDirection.value = this._sky.sunDirection;
      aerialPerspectiveWrapper.uniforms.cameraTarget.value = this._sky.cameraTarget;
      aerialPerspectiveWrapper.uniforms.cameraUp.value = new Vector3(0, 1.0, 0);
      aerialPerspectiveWrapper.uniforms.cameraFov.value = MathUtils.degToRad(camera.fov);
      aerialPerspectiveWrapper.uniforms.cameraClip.value = this._sky.cameraClip;
      aerialPerspectiveWrapper.uniforms.layerOffset.value = this._aerialLayerOffset;
      aerialPerspectiveWrapper.uniforms.tSampler.value = this.transmittanceLUT.texture;
      aerialPerspectiveWrapper.uniforms.msSampler.value = this.multiScatteringLUT.texture;
    };
    // this._aerialPerspectiveWrapper = new EffectWrapper({
    //   engine: engine,
    //   vertexShader: aerialPerspective_vs,
    //   fragmentShader: aerialPerspective_fs,
    //   uniformNames: [
    //     'cameraPos',
    //     'sunDirection',
    //     'cameraTarget',
    //     'cameraFov',
    //     'iResolution',
    //     'layerOffset',
    //     ...Atmosphere.scatteringUniforms
    //   ],
    //   samplerNames: ['tSampler', 'msSampler']
    // });
    // this._aerialPerspectiveWrapper.onApplyObservable.add(() => {
    //   let effect = this._aerialPerspectiveWrapper.effect;
    //   effect.setVector3('iResolution', sizeMRT);
    //   effect.setTexture('tSampler', this.transmittanceLUT);
    //   effect.setTexture('msSampler', this.multiScatteringLUT);
    //   effect.setVector3('cameraPos', scene.activeCamera.position);
    //   effect.setVector3('cameraTarget', scene.activeCamera.target);
    //   effect.setFloat('cameraFov', scene.activeCamera.fov);
    //   effect.setVector3('sunDirection', this._sky.sunDirection);
    //   effect.setFloat('layerOffset', this._aerialLayerOffset);
    //   this.updateScatteringUniforms(effect);
    // });
  }

  createMultiRenderTarget(size, count, types, formats, names, generateDepthBuffer = false) {
    const renderTarget = new WebGLMultipleRenderTargets(size.width, size.height, count);

    renderTarget.depthBuffer = generateDepthBuffer;

    // for (let i = 0, il = renderTarget.texture.length; i < il; i++) {
    //   renderTarget.texture[i].name = names[i];

    //   renderTarget.texture[i].format = formats[i];
    //   renderTarget.texture[i].type = types[i];

    //   renderTarget.texture[i].minFilter = LinearFilter;
    //   renderTarget.texture[i].magFilter = LinearFilter;
    //   renderTarget.texture[i].unpackAlignment = 1;
    //   renderTarget.texture[i].wrapS = renderTarget.texture[i].wrapT = RepeatWrapping;

    //   renderTarget.texture[i].needsUpdate = true;
    // }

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

  static APPassNum = 4;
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

      const render = this._sky.renderer;
      const gl = render.getContext();

      if (!this.aerialPerspectiveEnabled) return;
      for (let i = 0; i < Atmosphere.APPassNum; i++) {
        this._aerialLayerOffset = i;
        this._sky.effectRenderer.render(
          this._aerialPerspectiveWrapper,
          this._aerialPerspectiveLUTs[i],
          () => {
            // gl.bindTexture(gl.Texture3d, this.texture3d);
            // for (let ti = 0; ti < this._aerialPerspectiveLUTs[i].texture; ti++) {
            //   gl.copyTexSubImage3D(gl.Texture3d, 0, 0, 0, i * 8 + ti, 32, 32);
            // }
          }
        );
      }
    },
    writable: false
  }
});

var CloudState = {
  densityMultiplier: 0.4,
  shapeFactor: 1 - Math.pow(0.5, 2.5) * 0.6,
  shapeScale: 3,
  shapeOffset: new Vector3(),
  erosionFactor: 0.56, // 0.9
  erosionScale: 75
};

class Cloud extends EventDispatcher {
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
      cloudUpscale.uniforms._DepthTexture.value = this._sky.depthRenderer.getLinearDepthTexture();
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
      clouds.uniforms._DepthTexture.value = this._sky.depthRenderer.getLinearDepthTexture();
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

        // this._sky._fsQuad.material.map = this._sky.depthRenderer.getLinearDepthTexture();
        // this._sky._fsQuad.material.map = this._cloudTraceMRT.texture[1];
        // this._sky._fsQuad.material.map = this._cloudFinalMRT.texture[1];
      }
    },
    writable: false
  }
});

class Fog extends EventDispatcher {
  constructor(sky) {
    super();
    this._sky = sky;
    this.ExponentialFogParameters = new Vector4();
    this.ExponentialFogParameters2 = new Vector4();
    this.ExponentialFogParameters3 = new Vector4();
    this.ExponentialFogColorParameter = new Vector4();
    this.InscatteringLightDirection = new Vector4();
    this.DirectionalInscatteringColor = new Vector4();

    this.gridZParams = new Vector4();
    this.lutDepth = 0;
    this.volumetricFogEnabled = new Vector4();
    this.volumetricFogLUT = new Vector4();
    this.fogData = { density: 0 };
    this.fog2Data = { density: 0 };
  }

  update() {}

  updateEffect() {}
}

function PerspectiveFovLHToRef(
  camera,
  isVerticalFovFixed = true,
  halfZRange = false,
  projectionPlaneTilt = 0,
  reverseDepthBufferMode = false
) {
  const n = camera.near;
  const f = camera.far;

  const t = 1.0 / Math.tan(MathUtils.degToRad(camera.fov) * 0.5);
  const a = isVerticalFovFixed ? t / camera.aspect : t;
  const b = isVerticalFovFixed ? t : t * camera.aspect;
  const c = reverseDepthBufferMode && n === 0 ? -1 : f !== 0 ? (f + n) / (f - n) : 1;
  const d = reverseDepthBufferMode && n === 0 ? 2 * f : f !== 0 ? (-2.0 * f * n) / (f - n) : -2 * n;
  const rot = Math.tan(projectionPlaneTilt);
  const result = new Matrix4();
  FromValuesToRef(a, 0.0, 0.0, 0.0, 0.0, b, 0.0, rot, 0.0, 0.0, c, 1.0, 0.0, 0.0, d, 0.0, result);

  return result;
}

function FromValuesToRef(
  initialM11,
  initialM12,
  initialM13,
  initialM14,
  initialM21,
  initialM22,
  initialM23,
  initialM24,
  initialM31,
  initialM32,
  initialM33,
  initialM34,
  initialM41,
  initialM42,
  initialM43,
  initialM44,
  result
) {
  const m = result.elements;
  m[0] = initialM11;
  m[1] = initialM12;
  m[2] = initialM13;
  m[3] = initialM14;
  m[4] = initialM21;
  m[5] = initialM22;
  m[6] = initialM23;
  m[7] = initialM24;
  m[8] = initialM31;
  m[9] = initialM32;
  m[10] = initialM33;
  m[11] = initialM34;
  m[12] = initialM41;
  m[13] = initialM42;
  m[14] = initialM43;
  m[15] = initialM44;
}
