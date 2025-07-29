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
import DepthRenderer from '../Renderer/DepthNormalRenderer';
import VolumetricFog from './Fog';
import EffectRenderer from '../Renderer/EffectRenderer';
import { _skyTypeChanged, _onAfterRender } from './const';
import SkyLight from './SkyLight';

export default class Sky extends EventDispatcher {
  static SKY_DYNAMIC = 1;
  static SKY_STATIC = 2;

  constructor(renderer, scene, camera, publicPath, app) {
    super();
    // base
    this.scene = scene;
    this.camera = camera;
    this.renderer = renderer;
    this.clock = new Clock();
    this.app = app;

    this._type = Sky.SKY_DYNAMIC;
    /**静态天空color */
    this._skyColor = new Color(0x000);
    /**静态天空贴图 */
    this._skyTexture = null;
    /**静态天空贴图强度 */
    this.skyTextureIntensity = 1;
    /**配置color*/
    this._sunColor = new Color(0xffffff);
    // this._sunAffects = true;
    // this._sunAffectSky = true;
    this._sunIntensity = 5;
    this._moonIntensity = 0.05;
    this._moonPhaseIntensity = 0.05;
    this._mainLightIntensity = 5;
    this._lunarPhase = 0;
    this._starry = 1;
    this.moonScale = 2.5;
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
    // 实时捕获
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
    // sunLight init
    this._sunLight = new SkyLight(this, this.app);
    this._sunLight.castShadow = true;
    this._sunLight.name = '__skyLight';
    this._sunLight.color.set(this._sunColor);
    scene.add(this._sunLight.node);
    this.spherical.setFromVector3(
      this._sunLight._position.clone().sub(this._sunLight.target.position)
    );
    // skyMesh
    this._skyMesh = new Mesh(getFSGeometry());
    this._skyMesh.name = '__sky';
    this._skyMesh.frustumCulled = false; // alwaysSelectAsActiveMesh
    scene.add(this._skyMesh);

    this.publicPath = publicPath;

    this._depthRenderer = app.depthNormalRenderer;
    this._effectRenderer = new EffectRenderer(renderer);

    this.loadDynamicTextures();
    this._atmosphere = new Atmosphere(this);
    this._cloud = new Cloud(this);
    this._fog = new VolumetricFog(this);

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
      dynamicSky.uniforms.moonIntensity.value = this._moonIntensity;
      dynamicSky.uniforms.moonScale.value = this.moonScale * 5;
      dynamicSky.uniforms.sunDirection.value = this.sunDirection;
      dynamicSky.uniforms.mainLightDirection.value = this.mainLightDirection;
      dynamicSky.uniforms.SunOnGroundColor.value = this._sunLight.color;

      dynamicSky.uniforms.tSampler.value = this.atmosphere.transmittanceLUT.texture;
      dynamicSky.uniforms.msSampler.value = this.atmosphere.multiScatteringLUT.texture;
      dynamicSky.uniforms.uDistantSkyLut.value = this.atmosphere.distantSkyLUT.texture;
      dynamicSky.uniforms.skyViewSampler.value = this.atmosphere.skyViewLUT.texture;
      dynamicSky.uniforms.starsTexture.value = this._starsTexture;
      dynamicSky.uniforms.moonNormalTexture.value = this._moonNormalTexture;
      dynamicSky.uniforms.moonColorTexture.value = this._moonColorTexture;
      dynamicSky.uniforms.starry.value = this.starry;

      dynamicSky.uniforms.useRightHandedSystem.value = this.useRightHandedSystem ? -1 : 1;
      dynamicSky.uniforms.volumetricFogLUT.value = this.fog.volumetricFogLUT;

      this.atmosphere.updateScatteringUniforms(dynamicSky.uniforms);
      this.updateCommonUniforms(dynamicSky.uniforms);
      this.fog.updateUniforms();
    };

    this._skyMesh.material = this._dynamicSkyMaterial;

    const { size } = app;
    // todo: 效果优化调整纹理采样参数
    const depthHalfRTT = new WebGLRenderTarget(
      // Math.ceil((window.innerWidth * this._pixelRatio) / 2),
      // Math.ceil((window.innerHeight * this._pixelRatio) / 2),
      Math.ceil(size[0] / 2),
      Math.ceil(size[1] / 2),
      {
        type: HalfFloatType,
        depthBuffer: false
      }
    );

    this._halfDepthMap = depthHalfRTT;

    this._halfDepthWrapper = new FullScreenQuad(
      new ShaderMaterial({
        uniforms: {
          FullDepthTexture: { value: this._depthRenderer.getLinearDepthTexture() }
        },
        fragmentShader: `
            uniform sampler2D FullDepthTexture;
            void main() {
                ivec2 offsets[5] = ivec2[5]( ivec2( 0, 0 ), ivec2( -1, 0 ), ivec2( 1, 0 ), ivec2( 0, -1 ), ivec2( 0, 1 ) );
                float depth = 10000.;
                ivec2 fullResUpperCorner = ivec2( ( ( gl_FragCoord.xy - 0.5f ) * 2.0 ) + 0.5f );
                for ( int i = 0; i < 5; i++ ) {
                  ivec2 offset = offsets[i];
                  float _depth = texelFetch( FullDepthTexture, fullResUpperCorner + offset, 0 ).r;
                  depth = min( depth, _depth );
                }
              gl_FragColor = vec4( depth, 0.0, 0.0, 1.0 );
            }`,

        name: 'halfDepthWrapper'
      })
    );

    this._halfDepthWrapper.material.onBeforeRender = () => {
      this._halfDepthWrapper.material.uniforms.FullDepthTexture.value =
        this._depthRenderer.getLinearDepthTexture();
    };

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

  get halfDepthMap() {
    return this._halfDepthMap;
  }

  set halfDepthMap(val) {
    this._halfDepthMap = val;
  }

  get fogMesh() {
    return this.fog.fogMesh;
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
    // this.sunLight.color.set(source);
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

  get realtimeCaptureEnabled() {
    return this._realtimeCaptureEnabled;
  }

  set realtimeCaptureEnabled(value) {
    this._realtimeCaptureEnabled = value;
  }

  get captureTexture() {
    return this._capturedCubeTexture.texture;
  }

  /**自定义捕获 */
  setBeforeCustomCapture(
    curCameraPosition,
    curCameraTarget,
    curCameraUpVector,
    curCameraFov,
    curResolution
  ) {
    this._backupCameraPosition = this._captureCameraPosition;
    this._backupCameraTarget = this._captureCameraTarget;
    this._backupCameraUpVector = this._captureCameraUpVector;
    this._backupCameraFor = this._captureCamerafov;
    this._backupResolution = this._captureResolution;
    this._isAllowUpdateCaptureCameraTarget = true;

    // this._backupCameraResolution = this.;
    this._renderForCapture = true;
    this._captureCameraPosition = curCameraPosition;
    this._captureCameraTarget = curCameraTarget;
    this._captureCameraUpVector = curCameraUpVector;
    this._captureCamerafov = curCameraFov;
    this._captureResolution = curResolution;
    this.cloud.switch();
  }

  /**自定义捕获 */
  resetAfterCustomCapture() {
    this._renderForCapture = false;
    this._captureCameraPosition = this._backupCameraPosition;
    this._captureCameraTarget = this._backupCameraTarget;
    this._captureCameraUpVector = this._backupCameraUpVector;
    this._captureCamerafov = this._backupCameraFor;
    this._isAllowUpdateCaptureCameraTarget = false;
    this._captureResolution = this._backupResolution;
    this.cloud.reset();
  }

  isDynamic() {
    return this._type === Sky.SKY_DYNAMIC;
  }

  isStatic() {
    return this._type === Sky.SKY_STATIC;
  }

  updateEffect() {}

  resize(width, height) {
    this._pixelRatio = this.renderer.getPixelRatio();
    // this._depthRenderer &&
    //   this._depthRenderer.resize(width * this._pixelRatio, height * this._pixelRatio);

    this._skyResolution.set(width * this._pixelRatio, height * this._pixelRatio);
    this.cloud && this.cloud.resize();
  }

  loadDynamicTextures() {
    const cubeTextureLoader = new CubeTextureLoader();
    const format = '.jpg';
    const path = this.publicPath + 'skyTextures/';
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
      this._moonColorTexture.mapping = EquirectangularReflectionMapping;
      this._moonColorTexture.wrapS = this._moonColorTexture.wrapT = ClampToEdgeWrapping;
    }

    if (!this._moonNormalTexture) {
      this._moonNormalTexture = textureLoader.load(SKY_ASSETS_URL + '/moonNormal.png');
      this._moonNormalTexture.name = 'SkyMoonNormalTexture';
      // 同样设置等矩形投影
      this._moonNormalTexture.mapping = EquirectangularReflectionMapping;
      this._moonNormalTexture.wrapS = this._moonNormalTexture.wrapT = ClampToEdgeWrapping;
    }

    // return [starts, moon];
  }

  /**捕捉场景的立方体贴图 */
  prepareCaptureTexture() {
    // rtt
    // this._capturedCubeTexture = new WebGLRenderTarget(
    //   this._captureResolution.x,
    //   this._captureResolution.y,
    //   {
    //     type: FloatType, // UnsignedShortType FloatType
    //     generateMipmaps: true
    //   }
    // );

    this._capturedCubeTexture = new WebGLCubeRenderTarget(this._captureResolution.x, {
      format: RGBAFormat,
      type: HalfFloatType, // 对应 TEXTURETYPE_HALF_FLOAT
      // type: FloatType,
      // type: FloatType, // 对应 TEXTURETYPE_HALF_FLOAT

      generateMipmaps: true,
      minFilter: LinearMipmapLinearFilter, // 对应 TRILINEAR_SAMPLINGMODE
      // magFilter: LinearMipmapLinearFilter,
      magFilter: LinearFilter,

      // encoding: LinearEncoding, // gammaSpace = false
      // colorSpace: LinearSRGBColorSpace,
      // colorSpace: LinearSRGBColorSpace,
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
      magFilter: LinearFilter,
      // encoding: LinearEncoding // gammaSpace = false
      // outputColorSpace: LinearSRGBColorSpace
      colorSpace: SRGBColorSpace,
      depthBuffer: false
    });

    this.testCamera = new OrthographicCamera(-1, 1, 1, -1, 0, 1);

    let px = new Vector3(1, 10, 0);
    let nx = new Vector3(-1, 10, 0);
    let py = new Vector3(0, 11, 0);
    let ny = new Vector3(0, -1, 0);
    let pz = new Vector3(0, 10, 1);
    let nz = new Vector3(0, 10, -1);
    const up = new Vector3(0, 1.0, 0);
    const zPUp = new Vector3(0, 0, -1);
    const zNUp = new Vector3(0, 0, 1);
    let faceIndex = 0;
    const updateCubeCapture = () => {
      if (!this._renderForCapture || this._isAllowUpdateCaptureCameraTarget) return;
      switch (faceIndex) {
        case 0:
          // this._captureCameraTarget = this._captureCameraPosition.add();
          this._captureCameraTarget = px;
          // this._cameraUp = up;
          break;
        case 1:
          this._captureCameraTarget = nx;
          // this._cameraUp = up;
          break;
        case 2:
          this._captureCameraTarget = py;
          // this._cameraUp = zPUp;
          break;
        case 3:
          this._captureCameraTarget = ny;
          // this._cameraUp = zNUp;
          break;
        case 4:
          this._captureCameraTarget = pz;
          // this._cameraUp = up;
          break;
        case 5:
          this._captureCameraTarget = nz;
          // this._cameraUp = up;
          break;
      }
      faceIndex = (faceIndex + 1) % 6;
    };
    this._skyMesh.onBeforeRender = updateCubeCapture;
    this._cloud._cloudMesh.onBeforeRender = updateCubeCapture;
    // test Box
    const material = new MeshStandardMaterial({
      // envMap: this._capturedCubeTexture.texture,
      roughness: 0.05,
      metalness: 1
    });

    this.sphere = new Mesh(new IcosahedronGeometry(15, 8), material);
    // this.scene.add(this.sphere);
  }

  updateCommonUniforms(uniforms) {
    uniforms.isEarth3D.value = this.isEarth3D;
  }

  updateUniforms() {}

  updateSunLight() {
    if (ObjectUtils.utilsPointEqual(this.sunLight._direction, DirectY)) {
      this.sunLight._direction.x += 0.001;
      this.sunLight._direction.normalize();
    }

    if (ObjectUtils.utilsPointEqual(this.sunLight._direction, NegativeDirectY)) {
      this.sunLight._direction.x += 0.001;
      this.sunLight._direction.normalize();
    }

    // todo update sunlight Again?

    //   update Sun light
    this._sunDirection.copy(this.sunLight._direction);
    this._moonDirection.copy(this.sunLight._direction).multiplyScalar(-1).normalize();

    // this._moonDirection.copy(this.sunLight._direction.multiplyScalar(-1).normalize());

    // 大气是否影响太阳光
    if (this._atmosphereAffectsSunColor) {
      let s = getSunColorScale(this._sunDirection);
      // this._sunLight.color = this.sunColor.clone().multiply(s);
      this._sunLight.color.copy(this._sunColor).multiply(s);
    } else {
      this._sunLight.color.copy(this._sunColor);
    }
  }

  lightRange = [0.2, 1.8];
  // colorRange = [0.8470959999999956, 1.0];
  colorRange = [-0.020549278475453334, 0.8433287555268842];
  autoSun = true;
  speed = 0.5;
  update2SkyTime() {
    if (this.autoSun) {
      this.dayTime += this.speed * 0.016;
    }
  }

  offset = new Vector3();
  sunlightSphericalSurfaceMoving(phi) {
    const { spherical, sunLight, offset } = this;
    spherical.phi = phi;
    offset.setFromSpherical(spherical);
    const t = sunLight.target.position;
    if (this.dayTime > this.sunriseTime && this.dayTime < this.sunsetTime)
      sunLight.positoin.copy(t).add(offset);
    else sunLight.positoin.copy(t).sub(offset);
  }

  /**
   * 彻底销毁 Sky 及其相关 three.js 资源
   */
  dispose() {
    // 1. 销毁 cloud
    if (this._cloud) {
      this._cloud.dispose?.(); // todo
    }
    // 2. 销毁 atmosphere
    if (this._atmosphere) {
      this._atmosphere.dispose?.();
    }
    // 3. 销毁 fog
    if (this._fog) {
      this._fog.dispose?.();
    }
    // 4. 销毁 sky mesh
    if (this._skyMesh) {
      this._skyMesh.geometry?.dispose?.();
      this._skyMesh.material?.dispose?.();
      this._skyMesh.parent?.remove(this._skyMesh);
    }
    // 5. 销毁 sunLight
    if (this._sunLight && this._sunLight.node) {
      this._sunLight.node.parent?.remove(this._sunLight.node);
      this._sunLight.dispose?.();
    }
    // 7. 销毁捕获相机和贴图
    if (this._capturedCubeCamera) {
      this._capturedCubeCamera = null;
    }
    if (this._capturedCubeTexture) {
      this._capturedCubeTexture.dispose?.();
      this._capturedCubeTexture = null;
    }
    // if (this.testCapture) {
    //   this.testCapture.dispose?.();
    //   this.testCapture = null;
    // }
    // if (this.testCamera) {
    //   this.testCamera = null;
    // }
    // 8. 销毁 halfDepthWrapper/halfDepthMap
    if (this._halfDepthWrapper) {
      this._halfDepthWrapper.dispose?.();
      this._halfDepthWrapper = null;
    }
    if (this._halfDepthMap) {
      this._halfDepthMap.dispose?.();
      this._halfDepthMap = null;
    }
    // 9. 解绑事件监听
    if (this._depthRenderer) {
      // 这里假设有 addEventListener，需 removeEventListener
      this._depthRenderer.removeEventListener?.(_onAfterRender.type);
    }
  }
}

Object.defineProperties(Sky.prototype, {
  initPipeline: {
    value: function () {
      // 修改流程
      this.onBeforeRender = () => {
        this.update();
        this.atmosphere.update();
        this.cloud.update();
        // this.fog?.update?.();
      };
      //update需要在depthRenderer.render之前，render在depthRenderer渲染完成之后
      this._depthRenderer.addEventListener(_onAfterRender.type, () => {
        if (!this.atmosphere) return;
        this._effectRenderer.render(this._halfDepthWrapper, this._halfDepthMap);
        this.atmosphere.render();
        this.cloud?.render();
        // this.fog?.render?.();
      });
    },
    writable: false
  },
  update: {
    value: function () {
      this._frameTime += this.clock.getDelta();
      this._frameCount++;

      // if (this.dayTime > this.sunriseTime && this.dayTime < this.sunsetTime)
      //   this.sunLight._direction = this.sunLight.position
      //     .clone()
      //     .sub(this.sunLight.target.position)
      //     .normalize();
      // else
      //   this.sunLight._direction = this.sunLight.target.position
      //     .clone()
      //     .sub(this.sunLight.position)
      //     .normalize();

      this.updateSunLight();

      this._moonPhaseIntensity =
        this._moonIntensity *
        (1 - (0.5 * Math.abs(this.lunarPhase)) / Math.PI) *
        Math.pow(1.1, this.moonScale);

      this._mainLightIntensity = this._sunIntensity;
      if (this.sunDirection.y < -0.05) {
        this._mainLightIntensity = this._moonPhaseIntensity;
      } else if (this.sunDirection.y < 0.05) {
        this._mainLightIntensity = MathUtils.lerp(
          this._moonPhaseIntensity,
          this._sunIntensity,
          (this.sunDirection.y + 0.05) * 10
        );
      }

      this._cameraClip.x = this.camera.near;
      this._cameraClip.y = this.camera.far;
      this.updateUniforms?.();

      // 更新大气相关
      // this.atmosphere.update();
      // this.cloud.update();
      this.atmosphere.update();
      this.cloud.update();
      // this.fog?.update?.();
    },
    writable: false
  },
  render: {
    value: function () {
      // this._depthRenderer && this._depthRenderer.render();
      // this.onBeforeRender && this.onBeforeRender();

      // this._effectRenderer.render(this._halfDepthWrapper, this._halfDepthMap);
      // this.atmosphere.render();
      // this.cloud?.render();
      // this.fog?.render?.();

      // this.update2SkyTime();

      // this._effectRenderer.render(this._halfDepthWrapper, this._halfDepthMap);
      // this.atmosphere.render();
      // this.cloud?.render();
      // this.fog?.render?.();

      if (!this._realtimeCaptureEnabled) return;

      this._renderForCapture = true;

      this._cloud.switch();
      if (!this._capturedCubeCamera) return;
      this._capturedCubeCamera.update(this.renderer, this._skyMesh);

      if (this._cloud.isEnabled()) {
        this._capturedCubeCamera.update(this.renderer, this._cloud._cloudMesh);
      }
      this._cloud.reset();
      this._renderForCapture = false;
      // this.scene.environment = this._capturedCubeTexture.texture;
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
