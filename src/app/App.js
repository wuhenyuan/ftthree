/* eslint-disable no-param-reassign */
/* eslint-disable no-unused-vars */
/*
 * @Author: wenrongz 2920356983@qq.com
 * @Date: 2024-01-31 14:54:53
 * @LastEditors: janez 2920356983@qq.com
 * @LastEditTime: 2024-02-20 18:16:53
 * @FilePath: \ftthree\src\app\app.js
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
 */

import {
  VideoTexture,
  Vector2,
  Scene,
  WebGLRenderer,
  Color,
  // PCFSoftShadowMap,
  ACESFilmicToneMapping,
  TextureLoader,
  PerspectiveCamera,
  RepeatWrapping,
  Group,
  Object3D,
  Sprite,
  SRGBColorSpace,
  Clock,
  Cache,
  MathUtils,
  LinearFilter,
  LinearMipmapLinearFilter
} from 'three';
import TWEEN from '@tweenjs/tween.js';
import { CSS3DRenderer } from 'three/examples/jsm/renderers/CSS3DRenderer';
import { ToneMappingMode } from 'postprocessing';
import {
  CameraController,
  TransformController,
  NodeTransformAnimationControls,
  MapCoordControls
} from '../controlls';
import Camera from './Camera';
// eslint-disable-next-line import/no-unresolved
import logoPng from '../assets/logo/frontop-02.png';
import { getLogoPosition } from '../utils/dom';
// eslint-disable-next-line import/no-unresolved
import {
  FogManager,
  ShadowManager,
  EventManager,
  AnimationManager,
  LoaderManager,
  ObjectManager,
  InputManager,
  RaycasterManager,
  PropertiesManager,
  EffectManager,
  HelperManager,
  SkyManager,
  ProjectVideoManager,
  SkyManagerOld,
  KeyframeManager,
  StateManager,
  XRManager,
  MemoryManager
} from '../manager';
import {
  Layers as LayerEnum,
  ToneMappingType,
  OutputColorSpace,
  PixelRatioQuality,
  PublishQuality
} from '../enum';
import { BaseUtils, ObjectUtils, SurveyLengthTool, SimplifyUtils } from '../utils';
import { ExtendPMREM } from '../environment';
import createTween from '../animation/TweenTool';
import { _onBeforeRenderEvent, _sceneLoadingEvent } from '../events';
import VolumeLightRenderer from '../object/node/light/volumeLight/VolumeLightRenderer';
import DomRenderer from '../object/node/dom/DomRenderer';
// import { CSS3DRendererZindex } from '../constants';
import Storage, { StoreNames } from './indexdb/Storage';
import Indexdb from './indexdb/Indexdb';
import Performance from './Performance';
import {
  darkenNonBloomed,
  restoreMaterial,
  createLayer,
  restoreDisableBloomOcclusionObjectVisibilty
} from '../pass/bloom/unrealBloom';
import Simple3D from '../utils/Simple3D';
import DepthNormalRenderer from '../utils/Renderer/DepthNormalRenderer';
import CSMManager from '../manager/CSMManager';
import SpriteSheetMixer from '../utils/textureAnimation/SpriteSheetMixer';
import initPatch from '../patchShader';

const _v2 = new Vector2();

class App {
  /**
   * @description FTE APP库入口，提供加载场景、搜索、事件绑定、摄像机控制等功能
   * @param {HTMLdomElementElement} dom - canvas元素
   * @param {object} params - 场景参数
   */

  constructor(dom, params) {
    // this.private = new WeakMap(); // 私有化获取
    this.sceneOpts = params; // 后续删除，初始化后解除引用
    this.attribution = params.attribution;
    const { environment } = this.sceneOpts;
    /**
     * @description 版本号
     * @type {REVISION}
     */
    this.REVISION = `1.0.0-alpha.0`;

    this.enabled = true;

    const isDOM = dom instanceof HTMLElement;
    /**
     * @description 场景domElement对象
     * @type {HTMLdomElementElement}
     */
    this.domElement = isDOM ? dom : document.getElementById(this.sceneOpts.dom);

    // 公共资源前缀
    this.publicPath = params.publicPath;

    // 禁止场景右键菜单弹出
    this.domElement.addEventListener('contextmenu', this.onContextMenuEvent);

    this.clock = new Clock();

    this.materials = {};
    this.beforeRenders = {};
    this.bloomLayer = createLayer(LayerEnum.glow);

    this.sceneInitializing = true; // 场景是否初始化中

    /**
     * @description 动画控制器
     * @type {animationManager}
     */
    this.animationManager = new AnimationManager();

    /**
     * @description 获取或者设置渲染窗口的尺寸
     *  @type {Array} - number
     */
    this.size = this.getDomSize();
    this.containerSize = [this.domElement.clientWidth, this.domElement.clientHeight];

    this.publishQuality = environment.publishQuality || undefined; // 设置发布场景的质量
    if (this.publishQuality && this.publishQuality.type !== 'custom') {
      this.publishQuality = PublishQuality[this.publishQuality.type];
    }

    this.sceneVersionId = params.sceneVersionId;

    this.performanceConfig = environment.performance || undefined; // 是否合并或者实例化

    this.inputManager = new InputManager(this);

    // 是否使用浏览器储存
    this.IDBStorageEnabled = true;
    Cache.enabled = false;
    this.cache = Cache; // 启用three的缓存

    this.fontCache = new Map();

    this._intensityTransitionMs = 1500; // 昼夜/显隐切换时光照强度渐变时间

    /**
     * @description indexdb缓存
     */
    this.sceneStorage = new Storage(StoreNames);
    this.indexdb = new Indexdb({ app: this });

    // 是否启动剖切渲染
    this._clippingModel = false;

    initPatch();

    this.initScene();
    this.initRenderer(environment);
    this.initCss3dRenderer();
    this.initController(params.environment.camera);

    this.initVolumeLightRenderer();

    this.raycasterManager = new RaycasterManager(this);
    this.objectManger = new ObjectManager(this);

    this.sceneObjs = {
      renderer: this.renderer,
      domElement: this.domElement,
      camera: this.camera.object,
      scene: this.scene,
      app: this,
      objectManager: this.objectManger
    };

    this.depthNormalRenderer = new DepthNormalRenderer(
      this.scene,
      this.activeCamera,
      this.renderer,
      this
    );
    this.EffectManager = new EffectManager(this.sceneObjs, this.publishQuality);
    this.initEffect(environment.postprocessing);

    this.propertiesManager = new PropertiesManager(this);
    this.projectVideoManager = new ProjectVideoManager(this);
    this.keyframeManager = new KeyframeManager(this);
    this.stateManager = new StateManager(this);
    this.memoryManager = new MemoryManager(this);

    this.initLights(environment.lights);
    this.initLoader();
    this.initEvents();
    this.initSimple3D(params);

    this.initShadowRefreshRate(environment.renderer);

    // 初始化CSMManager - 必须在skyManager配置CSM之前创建
    this.csmManager = new CSMManager(this);

    if (this.sceneVersionId <= 3 || !params.environment.weatherSystem) {
      this.skyManager = new SkyManagerOld(this, params.environment.skyCloud, this.publicPath);
    } else {
      this.skyManager = new SkyManager(
        this,
        params.environment.skyCloud,
        this.publicPath,
        params.environment.weatherSystem
      );
      if (params.environment.weatherSystem) {
        const { sky, cloud, weather, fogs } = params.environment.weatherSystem;
        this.skyManager.update({
          ...sky,
          ...cloud
        });
        this.skyManager.updateGlobalWeatherConfig({ ...fogs, ...weather });
      }
    }

    this.xrManager = new XRManager(this, environment?.webxr);
    this.initObject(params);
    this.helperManager = new HelperManager(this);

    this._extendPmrem = new ExtendPMREM(this.renderer);
    this.initBackground(environment.background);
    if (!this.simple3D.enabled) {
      this.initEnvironment(environment?.envMap, environment?.skyBox?.intensityTransitionMs ?? 1500);
    } else {
      this.initEnvironment({
        type: 'none',
        path: '',
        environmentIntensity: 1,
        environmentRotationY: 0,
        intensityTransitionMs: 1500 
      });
    }

    this.initFog(environment.fog);

    this.performance = new Performance({ renderer: this.renderer });
    this.performance.scene = this.scene; // 传入场景用于统计
    this.performance.start();
    this.isFps = false;

    /**
     * @description 设置/获取像素比 默认为1，可设置为0-1之间的数值 数值越大，渲染效果越清晰（帧率降低），
     * 数值越小，渲染效果越模糊（帧率提高） 在移动设备上，为了渲染帧率，可将 app.pixelRatio 设置成小于1的值
     * @type {number}
     */
    this.pixelRatio = this.renderer.getPixelRatio();

    const logoViews = [
      {
        position: 'bottom-left',
        width: 1.0,
        height: 1.0
      },
      {
        position: 'bottom-left',
        width: 0.288 * 0.3,
        height: 0.128 * 0.3,
        background: new Color(0.7, 0.5, 0.5),
        eye: [0, 0, 120],
        up: [0, 1, 0]
      }
    ];

    this.interval = 1 / 30; // 计算每帧之间的时间间隔（秒）
    this.lastRenderTime = null; // 上次渲染时间
    this.isOpenFrameLimited = false; // 是否开启帧率限制

    this.scene.matrixWorldAutoUpdate = false;
    this.sceneRender = () => {
      if (!this.enabled) return;
      const delta = this.clock.getDelta(); // 帧时间 毫秒
      const time = this.clock.getElapsedTime(); // 总时间

      // 💡【统计准备】每帧开始时记录一次渲染状态
      if (this.isFps) this.performance.beginStatsCapture();

      // 是否开启帧率限制
      if (this.isOpenFrameLimited) {
        if (this.lastRenderTime !== null) {
          const elapsed = time - this.lastRenderTime;
          if (elapsed < this.interval) {
            // 如果时间间隔未到，则请求下一帧渲染
            setTimeout(this.sceneRender, this.interval - elapsed);
            return;
          }
        }
        this.lastRenderTime = time;
      }

      // this.scene.updateMatrixWorld();
      this.camera.update();
      this.animationManager.excute(delta, time); // 镜面材质需渲染前更新
      SpriteSheetMixer.Update(delta);
      this.volumeLightRenderer.render();
      // if (this.onBeforeSceneRender) this.onBeforeSceneRender();
      TWEEN.update();
      this.objectManger.css3dLayer.visible = false;
      if (this.EffectManager.enable) {
        if (!this._clippingModel) {
          // ✅ baseBloomPass 内置 Layer 渲染，直接在 composer 管线中执行
          this.depthNormalRenderer.render();
          // const oldBackground = this.scene.background;
          // this.scene.background = null;
          this.EffectManager.composer.render();
          // this.scene.background = oldBackground;
        } else {
          // 单独渲染场景
          this.renderer.setRenderTarget(null);
          this.renderer.render(this.scene, this.camera.object);
          // ✅ baseBloomPass 内置 Layer 渲染，直接在 composer 管线中执行
          this.depthNormalRenderer.render();
          this.EffectManager.composer.render();
        }
      } else {
        this.renderer.render(this.scene, this.camera.object);
      }
      if (this.isFps) {
        this.renderer.info.autoReset = false;
        this.performance.update();

        // 只在未刷新 shadow 时统计
        if (this.shadowManager.shouldUpdate()) this.performance.getRendereInfo();
      } else {
        this.renderer.info.autoReset = true;
      }
      this.scene.matrixWorldAutoUpdate = false;
      this.objectManger.css3dLayer.visible = true;
      const {
        css3dLayer,
        layer: domLayer,
        entityLayer,
        layerCss3dRegistry: css3dRegistry,
        entityLayerCss3dRegistry: entityCss3dRegistry
      } = this.objectManger;

      if (css3dLayer?.visible && css3dLayer.children.length > 0) {
        this.CSS3DRenderer.render(css3dLayer, this.camera.object);
      }

      if (domLayer?.visible !== false) {
        const visibleTargets = css3dRegistry.getVisibleTargets();
        const renderContext = css3dRegistry.prepareForRender(visibleTargets);
        if (renderContext.render) {
          this.CSS3DRenderer.render(domLayer, this.camera.object);
        }
        css3dRegistry.restoreAfterRender(renderContext);
      }

      if (entityLayer?.visible !== false && entityCss3dRegistry) {
        const visibleEntityTargets = entityCss3dRegistry.getVisibleTargets();
        const entityRenderContext = entityCss3dRegistry.prepareForRender(visibleEntityTargets);
        if (entityRenderContext.render) {
          this.CSS3DRenderer.render(entityLayer, this.camera.object);
        }
        entityCss3dRegistry.restoreAfterRender(entityRenderContext);
      }
      // this.CSS3DRenderer.render(this.scene, this.camera.object);
      if (this.onAfterSceneRender) this.onAfterSceneRender();
      DomRenderer.update({
        scene: this.scene, // 场景
        camera: this.camera.object, // 相机
        size: this.renderer.getSize(_v2)
      });
      this.scene.matrixWorldAutoUpdate = true;
    };

    this.render = () => {
      if (this.attribution !== true) {
        this.sceneRender();
      } else {
        logoViews.map((view, index) => {
          const [width, height, left, bottom] = getLogoPosition(view);
          this.renderer.setViewport(left, bottom, width, height);
          this.renderer.setScissor(left, bottom, width, height);
          this.renderer.setScissorTest(true);
          if (index === 0) {
            this.sceneRender();
          } else {
            this.renderer.render(this.logoScene, this.logoCamera);
          }
        });
      }
    };

    this.animate = () => {
      this.render();
      // 只在非VR模式下递归
      if (!this.renderer.xr.isPresenting) {
        this.animationId = window.requestAnimationFrame(this.animate);
      }
    };
    this.startFrameLoop();

    this.resizeFuncTion = this.resize.bind(this);
    // when resize
    window.addEventListener('resize', this.resizeFuncTion);

    this._destroy = false;
    window.app = this;
  }

  /**
   * @description 初始化简易3D模式
   * @param {object} params - 初始化参数，包含simple3D配置
   */
  initSimple3D(params) {
    const { environment } = this.sceneOpts;
    let initialModel = !params.environment?.simple3DMode?.enabled;
    let effectManagerEnable = true;
    // let axesVisible = true;
    const scope = this;
    this.simple3D = new Simple3D(this, params.environment?.simple3DMode, function (
      simple3DEnabled
    ) {
      if (!initialModel && !simple3DEnabled) {
        // 首次是轻3D显示切换成模型显示需加载环境与模型
        scope.initEnvironment(environment?.envMap, environment?.skyBox?.intensityTransitionMs ?? 1500);
        scope.initObject({
          ...params,
          icons: []
        });

        initialModel = true;
      }

      if (simple3DEnabled) {
        scope.camera.enabled = false;
        scope.scene.children.forEach(obj => {
          if (obj.name !== 'css3dLayer') {
            obj.__simple3DVisible = obj.visible;
            obj.visible = false;
          }
        });
        effectManagerEnable = scope.EffectManager.enable;
        // if (scope.helperManager) {
        //   axesVisible = scope.helperManager.axes.visible;
        //   scope.helperManager.axes.visible = false;
        // }

        scope.EffectManager.enable = false;

        scope.renderer.domElement.parentNode.style.visibility = `hidden;`;
        scope.CSS3DRenderer.domElement.style.zIndex = 1;
      } else {
        scope.camera.enabled = true;
        scope.scene.children.forEach(obj => {
          if (obj.__simple3DVisible !== undefined) {
            obj.visible = obj.__simple3DVisible;
            obj.__simple3DVisible = undefined;
          }
        });
        scope.EffectManager.enable = effectManagerEnable;
        // scope.helperManager.axes.visible = axesVisible;
        scope.renderer.domElement.parentNode.style.visibility = `visible;`;
        scope.CSS3DRenderer.domElement.style.zIndex = 0;
      }
    });
  }

  /**
   * @description 准备辉光效果渲染前的预处理
   */
  readyToBloom() {
    // 修复平面光修改辉光黑色材质
    const oldSceneAutoUpdate = this.scene.matrixWorldAutoUpdate;
    if (oldSceneAutoUpdate) this.scene.updateMatrixWorld();
    this.scene.matrixWorldAutoUpdate = false;
    this.scene.traverse(darkenNonBloomed(this.bloomLayer, this.materials, this.beforeRenders));
    const oldBackground = this.scene.background;
    this.scene.background = null;

    // const oldFogFar = this.scene.fog?.far;
    let oldFogFar = 0;
    if (this.scene.fog) {
      oldFogFar = this.scene.fog.far;
      this.scene.fog.far = this.scene.fog.near;
    }

    const { renderer } = this.EffectManager.bloomComposer;
    const oldShadowMapEnabled = this.EffectManager.bloomComposer.renderer.shadowMap.enabled;
    // 重置bloom纹理颜色

    const _beforeRender = () => {
      // 非剖切不需要重新设置
      if (!this._clippingModel) return;
      // renderer.setClearColor(0, 0, 0, 1);
      renderer.setClearColor('#000000');
      renderer.clear();
    };
    this.scene.addEventListener(_onBeforeRenderEvent.type, _beforeRender);
    // 避免重新绘制阴影贴图
    renderer.shadowMap.enabled = false;
    this.EffectManager.bloomComposer.render();
    this.scene.removeEventListener(_onBeforeRenderEvent.type, _beforeRender);
    renderer.shadowMap.enabled = oldShadowMapEnabled;
    this.scene.background = oldBackground;
    if (this.scene.fog) {
      this.scene.fog.far = oldFogFar;
    }
    this.scene.traverse(restoreMaterial(this.materials, this.beforeRenders));
    restoreDisableBloomOcclusionObjectVisibilty();
    this.scene.matrixWorldAutoUpdate = oldSceneAutoUpdate;
  }

  /**
   * @description 初始化LOGO场景
   */
  initLogo() {
    this.logoScene = new Scene();
    const logoTexture = new TextureLoader().load(logoPng);
    logoTexture.wrapS = RepeatWrapping;
    logoTexture.wrapT = RepeatWrapping;
    logoTexture.anisotropy = 64;
    logoTexture.repeat.set(1, 1);
    logoTexture.needsUpdate = true;
    this.logoScene.background = logoTexture;
    this.logoCamera = new PerspectiveCamera(45, window.innerWidth / window.innerHeight, 1, 10000);
    this.logoCamera.position.fromArray([0, 0, 120]);
    this.logoCamera.up.fromArray([0, 1, 0]);
  }

  /**
   * @description 初始化事件管理器
   */
  initEvents() {
    const eventsManger = new EventManager(this);
    this.eventsManger = eventsManger;
  }

  get memoryMode() {
    return this.memoryManager._mode;
  }

  get events() {
    return this.eventsManger;
  }

  /**
   * @description 设置/获取昼夜/显隐切换时光照强度渐变时间
   * @param {number} value - 时间(ms)
   */
  set intensityTransitionMs(value) {
    this._intensityTransitionMs = value;
  }

  get intensityTransitionMs() {
    return this._intensityTransitionMs;
  }

  set enabled(value) {
    this._enabled = value;
    if (this.camera) this.camera.enabled = value;
  }

  get enabled() {
    return this._enabled;
  }

  /**
   * 初始化相机
   *
   * @param params
   */
  initController(params = {}) {
    this.renderCamera = new Camera(this, 45, this.size[0], this.size[1], 0.1, 10000);
    /**
     * @description 相机
     */
    this.camera = new CameraController(this);

    if (params.far !== undefined) this.camera.far = params.far;
    if (params.near !== undefined) this.camera.near = params.near;
    if (Array.isArray(params.position) && !Array.isArray(params.position[0]))
      this.camera.position = params.position;
    if (Array.isArray(params.target) && !Array.isArray(params.target[0]))
      this.camera.target = params.target;

    this.scene.add(this.activeCamera);

    /**
     * @description TransformController
     */
    this.transform = new TransformController(this);

    this.mapCoordControls = new MapCoordControls(this);

    this.nodeTransformAnimation = new NodeTransformAnimationControls(this);

    // setTimeout(() => {
    //   this.camera.position = [300, 300, 300];
    // }, 5000);
  }

  get activeCamera() {
    return this.renderCamera.activeCamera;
  }

  /**
   * @description 初始化阴影刷新率
   * @param {object} renderer - 渲染器
   */
  initShadowRefreshRate(renderer) {
    if (renderer !== undefined && renderer.shadowRefreshRate !== undefined) {
      this.on(
        _sceneLoadingEvent.type,
        res => {
          if (res.progress === 1.0) {
            this.off(_sceneLoadingEvent.type, `sceneLoading3`); // 移除事件绑定
            setTimeout(() => {
              this.shadowManager.refreshRate = renderer.shadowRefreshRate;
            }, 2000);
          }
        },
        'sceneLoading3'
      );
    }
  }

  /**
   * @description 初始化场景贴图
   */
  initSceneTexture() {
    this.on(
      _sceneLoadingEvent.type,
      res => {
        if (res.progress === 1.0) {
          this.scene.traverse(el => {
            if (el.isMesh) {
              const { material } = el;
              if (
                material.map &&
                material.generateMipmaps === true &&
                material.map.minFilter === LinearFilter
              ) {
                // material.map.minFilter = LinearMipmapLinearFilter;
                // material.map.needsUpdate = true;
              }
            }
          });

          this.off(_sceneLoadingEvent.type, `sceneLoadingInitTexture`); // 移除事件绑定
        }
      },
      'sceneLoadingInitTexture'
    );
  }

  /**
   * @description 初始化场景
   */
  initScene() {
    /**
     * @description 场景
     * @type {Scene}
     */
    this.scene = new Scene();
    this.scene._app = this;
  }

  initLights(opts) {
    const defaultOpts = [
      {
        type: 'ambientLight',
        intensity: 1,
        show: true,
        name: '主光源',
        color: 0xffffff
      }
    ];
    const params = BaseUtils.parseValue(opts, defaultOpts);

    // this.lightLoader = new LightManager();

    params.forEach(el => {
      this.create(el);
    });
  }

  initFog(opts) {
    const defaultOpts = {
      enable: true,
      color: '#ffffff',
      near: 0,
      far: 10000,
      disabledHeight: true,
      fogBottom: 0,
      fogTop: 300,
      isDefault: true
    };
    const params = BaseUtils.parseValue(opts, defaultOpts);

    /**
     * @description 雾管理器
     */
    this.fogManager = new FogManager(this);
    this.fogManager.setFogs(params);

    /**
     * @description 设置雾参数
     * @type {object}
     */
    this.fog = params;
  }

  initRenderer(environment) {
    const { renderer, background } = environment;
    const defaultOpts = {
      exposure: 0.8,
      clearColor: '#000000',
      toneMapping: 'Linear',
      shadowEnabled: false
    };
    const params = BaseUtils.parseValue(renderer, defaultOpts);

    // 是否为无背景
    const isNoBackground = background?.type === 'noBackGround';

    /**
     * @description  渲染器
     */
    const antialiasValue = !!(this.publishQuality && this.publishQuality.resolution === 'low');

    this.renderer = new WebGLRenderer({
      antialias: antialiasValue || true, // three 默认抗锯齿为msaa
      // attribution为true时会报错 待修复 先暂时判断其是否为undefined
      alpha: this.attribution === undefined ? !!isNoBackground : !!this.attribution
    });
    this.renderer.setTransparentSort(ObjectUtils.utilsCustomTransparentSort);
    this.renderer.setOpaqueSort(ObjectUtils.utilsCustomOpaqueSort);

    // this.renderer.setSize(this.size[0], this.size[1]);
    this.renderer.setClearColor(params.clearColor || '#000000', isNoBackground ? 0 : 1);
    if (this.publishQuality && this.publishQuality.resolution) {
      switch (this.publishQuality.resolution.toLowerCase()) {
        case 'original':
        case 'high':
          this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
          break;
        case 'medium':
          this.renderer.setPixelRatio(0.75 * window.devicePixelRatio);
          break;
        case 'low':
          this.renderer.setPixelRatio(0.5 * window.devicePixelRatio);
          break;
        default:
          break;
      }
    } else {
      this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    }
    // 不更新canvas的style
    this.renderer.setSize(this.size[0], this.size[1], false);
    this.renderer.toneMapping = ToneMappingType[params.toneMapping] || ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = params.exposure;
    // this.renderer._useLegacyLights = true;

    // outputColorSpace的默认值应该为srgb空间,确保没有入参的时候，对齐diffuse效果与贴图颜色
    this.renderer.outputColorSpace = OutputColorSpace[params.outputColorSpace] || SRGBColorSpace;

    // 铺满外层容器
    this.renderer.domElement.style.width = '100%';
    this.renderer.domElement.style.height = '100%';

    this.domElement.appendChild(this.renderer.domElement);

    this.shadowManager = new ShadowManager(this);
    if (this.publishQuality && this.publishQuality.shadow === 'none') {
      this.shadowManager.setEnabled(false);
    } else {
      this.shadowManager.setEnabled(params.shadowEnabled);
    }
  }

  initCss3dRenderer() {
    const renderer = new CSS3DRenderer();
    this.CSS3DRenderer = renderer;
    this.CSS3DRenderer.domElement.style.position = 'absolute';
    this.CSS3DRenderer.domElement.style.top = 0;
    this.CSS3DRenderer.domElement.style.zIndex = 0;
    this.CSS3DRenderer.domElement.style.pointerEvents = 'none';
    // this.CSS3DRenderer.domElement.style.zIndex = CSS3DRendererZindex;
    // this.CSS3DRenderer.domElement.style.zIndex = '1';
    this.domElement.parentElement.appendChild(this.CSS3DRenderer.domElement);
    // this.CSS3DRenderer.render(this.scene, this.camera);
    this.CSS3DRenderer.setSize(this.containerSize[0], this.containerSize[1]);
  }

  initWeatherSystem(environment) {
    const { weatherSystem } = environment;
    console.log('weatherSystem', weatherSystem);
  }

  /**
   * @description 初始化体积光渲染器
   */
  initVolumeLightRenderer() {
    this.volumeLightRenderer = new VolumeLightRenderer(this.renderer, this.activeCamera);
  }

  /**
   * 初始化加载器
   */
  initLoader() {
    this.loaderManager = new LoaderManager(this);
  }

  get loader() {
    return this.loaderManager;
  }

  get input() {
    return this.inputManager;
  }

  get raycaster() {
    return this.raycasterManager;
  }

  startFrameLoop() {
    this.animationId = requestAnimationFrame(this.animate);
  }

  endFrameLoop() {
    cancelAnimationFrame(this.animationId);
  }

  // initTempFont() {
  //   const fontLoader = new FontLoader();
  //   this.publicFont = fontLoader.loadAsync(
  //     `http://10.0.3.243:60034/version-test/assets/fonts/Alibaba PuHuiTi_Regular.json`
  //   );
  // }

  initObject(params) {
    const {
      models = [],
      icons = [],
      layers = [],
      effects = [],
      group = [],
      texts = [],
      tileSets = [],
      guassians = [],
      gaussianSplattingV2 = [],
      projectVideo = [],
      particle = [],
      pointClouds = []
    } = params;

    const loading = res => {
      if (params.loading) params.loading(res);

      if (res.progress === 1) {
        this.sceneInitializing = false;
        // 触发app初始化结束后事件
        this.events.emitSceneInitializedEvent();
      }
    };

    this.on(_sceneLoadingEvent.type, loading, 'sceneLoading');

    const { spaceEffect } = params.environment;
    const weather = params.environment?.weatherSystem
      ? params.environment.weatherSystem.weather
      : undefined;
    console.log('weather', weather);

    let nonProjectVideoObjects;
    // 轻3d下只渲染图标
    if (this.simple3D.enabled) {
      nonProjectVideoObjects = icons;
    } else {
      nonProjectVideoObjects = models
        .concat(tileSets)
        .concat(guassians)
        .concat(pointClouds)
        .concat(gaussianSplattingV2)
        .concat(group)
        .concat(icons)
        .concat(layers)
        .concat(effects)
        .concat(texts)
        .concat(spaceEffect || [])
        .concat(particle);
    }
    if (weather && this.sceneVersionId >= 4) {
      nonProjectVideoObjects = nonProjectVideoObjects.concat(weather);
    }

    const allObjects = nonProjectVideoObjects.concat(projectVideo);

    this.count = allObjects.length;
    this.currentCount = 0;
    const complete = obj => {
      if (obj && obj.__loadEnd) return;
      obj.__loadEnd = true;
      this.currentCount++;

      console.log(
        `Object completed: ${obj.name || 'unnamed'}. Current count: ${this.currentCount}/${
          this.count
        }`
      );

      if (this.currentCount === nonProjectVideoObjects.length) {
        console.log('All non-projectVideo objects loaded. Creating projectVideo objects.');
        projectVideo.forEach(el => {
          if (!el.complete) el.complete = complete;
          this.create(el);
        });
      }

      if (this.currentCount === this.count) {
        console.log('All objects loaded. Emitting scene loading event.');
        setTimeout(() => this.events.emitSceneLoadingEvent(1, true), !models?.length ? 200 : 0);
        // this.events.emitSceneLoadingEvent(1, true);
      }
    };

    const onLoadingError = obj => {
      console.log(
        `Object loading error: objectName: ${obj.name}, objectId: ${obj.id}, objectUrl: ${obj.url}`
      );
      // 加载失败不影响场景加载
      this.currentCount++;
      if (this.currentCount === this.count) {
        console.log('All objects loaded. Emitting scene loading event.');
        setTimeout(() => this.events.emitSceneLoadingEvent(1, true), !models?.length ? 200 : 0);
      }
    };

    nonProjectVideoObjects.forEach(el => {
      if (!el.complete) el.complete = complete;
      if (!el.error) el.error = onLoadingError;
      this.create(el);
    });

    // this.count = objects.length;
    // this.currentCount = 0;
    // const complete = obj => {
    //   // console.log(obj);
    //   if (obj && obj.__loadEnd) return;
    //   // 加载完成的添加标识 避免同个对象多次触发complete
    //   obj.__loadEnd = true;
    //   this.currentCount++;
    //   if (this.currentCount === this.count) {
    //     setTimeout(() => this.events.emitSceneLoadingEvent(1, true), !models?.length ? 200 : 0);
    //   }
    // };

    // objects.forEach(el => {
    //   if (!el.complete) el.complete = complete;
    //   this.create(el);
    // });
  }

  get objects() {
    return this.objectManger;
  }

  get projectVideos() {
    return this.projectVideoManager;
  }

  get properties() {
    return this.propertiesManager;
  }

  get helpers() {
    return this.helperManager;
  }

  get sky() {
    return this.skyManager;
  }

  initBackground(value) {
    const defaultOpts = { type: 'color', value: new Color('#ffffff') };
    const param = BaseUtils.parseValue(value, defaultOpts);

    this.background = param;
  }

  initEnvironment(value, intensityTransitionMs ) {
    const defaultOpts = {
      type: 'neutral',
      path: ''
    };
    const opts = BaseUtils.parseValue(value, defaultOpts);
    this.environment = opts;
    this.intensityTransitionMs =intensityTransitionMs || 1500;
  }

  initEffect(opts) {
    this.EffectManager.setConfig(opts);
  }

  _setBackground(value) {
    if (value === null || value === '') {
      this.scene.background = null;
      return;
    }
    const extension = ObjectUtils.utilsGetFileType(value);
    if (extension === 'jpg' || extension === 'png' || extension === 'jpeg') {
      this._extendPmrem.getBackground(value, envmap => {
        this.scene.background = envmap;
      });
    } else if (extension === 'hdr') {
      this._extendPmrem.getHdrBackground(value, envmap => {
        this.scene.background = envmap;
      });
    }
  }

  // 增加高中低端适配策略  阴影贴图，设备分辨率，effect(后处理), 贴图质量
  set quality(value) {
    this._quality = value;
    switch (value) {
      case 'original': // 原始质量
      case 'high':
        this.renderer.setPixelRatio(Math.min(1.0 * window.devicePixelRatio, 2)); // resolution
        this.resize();
        break;
      case 'medium':
        this.renderer.setPixelRatio(Math.min(0.75 * window.devicePixelRatio, 2));
        this.resize();
        break;
      case 'low':
        this.renderer.setPixelRatio(Math.min(0.5 * window.devicePixelRatio, 2));
        this.resize();
        break;
      default:
        break;
    }
  }

  get quality() {
    return this._quality || 'high';
  }

  resize() {
    const size = this.getDomSize();

    let containerSize = [this.domElement.clientWidth, this.domElement.clientHeight];

    if (size[0] === 0 || size[1] === 0) return;
    if (containerSize[0] === 0 || containerSize[1] === 0) {
      containerSize = size;
    }
    this.size = size;
    this.containerSize = containerSize;
    const width = this.size[0];
    const height = this.size[1];
    // Update camera
    this.activeCamera.aspect = width / height;
    this.activeCamera.updateProjectionMatrix();
    // 不更新canvas的style
    this.renderer.setSize(width, height, false);
    this.renderer.setPixelRatio(PixelRatioQuality[this.quality] * window.devicePixelRatio);
    this.CSS3DRenderer.setSize(this.containerSize[0], this.containerSize[1]);
    this.simple3D.resize(width, height);
    this.volumeLightRenderer.resize(width, height);
    this.skyManager.resize(width, height);
    this.depthNormalRenderer.resize(width, height);
    this.EffectManager.setSize(width, height);
    this.render();
  }

  // 右键菜单弹出，阻止冒泡
  onContextMenuEvent(e) {
    e.preventDefault();
    return false;
  }

  disposeMesh(mesh) {
    if (mesh.isMesh || mesh instanceof Sprite) {
      if (mesh.geometry) mesh.geometry.dispose();
      if (mesh.material) {
        // eslint-disable-next-line no-restricted-syntax
        for (const key in mesh.material) {
          if (key !== 'envMap' && mesh.material[key] && mesh.material[key].isTexture) {
            mesh.material[key].dispose();
          }
        }
        mesh.material.dispose();
      }
    } else if (mesh instanceof Group || mesh instanceof Object3D) {
      mesh.children.forEach(item => {
        this.disposeMesh(item);
      });
    }
    if (mesh.mixer) {
      const currentMesh = mesh;
      currentMesh.mixer.stopAllAction();
      currentMesh.mixer.uncacheRoot(currentMesh.mixer.getRoot());
      currentMesh.mixer = null;
      currentMesh.clock.stop();
    }
  }

  // 解绑所有注册事件
  disposeEvents() {
    if (this.domElement) {
      this.domElement.removeEventListener('contextmenu', this.onContextMenuEvent);
    }
    window.removeEventListener('resize', this.resizeFuncTion);
  }

  disposeMgr() {
    this.objects.dispose();
    // this.projectVideos.dispose();
    this.input.dispose();
    this.raycaster.dispose();
    this.properties.dispose();
    this.loader.dispose();
    this.events.dispose();
    this.helpers.dispose();
    this.projectVideoManager.dispose();
    this.keyframeManager.dispose();
    this.stateManager.dispose();
    this.memoryManager.dispose();
    this.skyManager.dispose();
    this.EffectManager.dispose();
    this.depthNormalRenderer.dispose();
  }

  // 场景切换需清除的内容
  clear() {}

  // 场景销毁
  destroy() {
    try {
      if (this._destroy) return;
      console.log('editor destroy');
      ObjectUtils.utilsDisposeMesh(this.scene);
      this.camera.dispose();
      this.disposeEvents();
      this.disposeMgr();
      this._extendPmrem.dispose();
      if (this.nodeTransformAnimation) this.nodeTransformAnimation.dispose();
      this.scene.clear();
      this.animationManager.destroy();
      this.camera = null;
      this.canvas = null;
      this.CSS3DRenderer = null;
      this.size = [0, 0];
      // 容器实际尺寸
      this.containerSize = [0, 0];
      this.volumeLightRenderer.dispose();
      this.renderer.dispose();
      this.renderer.forceContextLoss();
      this.projectVideos.dispose();
      this.indexdb.clear();

      const gl = this.renderer.domElement.getContext('webgl');
      // eslint-disable-next-line no-unused-expressions
      gl && gl.getExtension('WEBGL_lose_context').loseContext();
      if (this.renderer?.info?.programs?.length) {
        this.renderer.info.programs.forEach(el => {
          el.destroy();
        });
      }
      // console.log(this.renderer.info);
      this.domElement.removeChild(this.renderer.domElement);
      this.domElement = null;
      this.renderer.domElement = null;
      this.renderer.content = null;
      this.renderer = null;
      this.cache.clear();
      cancelAnimationFrame(this.animationId);
      this._destroy = true;
      this.sceneStorage = undefined;
      this.quality = undefined;

      SpriteSheetMixer.Clear();

      if (this.simple3D) this.simple3D.dispose();
      if (this.xrManager) this.xrManager.destroy();
      console.log('destroy');
    } catch (e) {
      console.log(e);
    }
  }

  // 获取当前dom实际的宽高
  getDomSize(customResolution = this.customResolution) {
    // 自定义分辨率
    if (customResolution) return customResolution;

    const { width, height } = this.domElement.getBoundingClientRect();
    const { clientWidth, clientHeight } = this.domElement;

    if (clientWidth > width || clientHeight > height)
      return [Math.floor(width), Math.floor(height)];

    return [Math.floor(clientWidth), Math.floor(clientHeight)];
  }

  /**
   * @description 设置环境贴图
   * @param {string} type - 类型
   * @param {string} path - 贴图路径
   * @param {string} environmentIntensity - 环境贴图强度
   * @param {string} environmentRotationY - 环境贴图旋转Y
   */
  set environment({
    type,
    path,
    environmentIntensity,
    environmentRotationY,
    isFollowDynamicSkyBox
  }) {
    if (isFollowDynamicSkyBox) {
      this.sky.sky.realtimeCaptureEnabled = true;
      this.scene.environment = this.sky.sky.captureTexture;
      this.scene.environmentIntensity = environmentIntensity;
      return;
    }
    // 重置rtt
    this.sky.sky.realtimeCaptureEnabled = false;
    this._extendPmrem.getEnvironmentMap(
      path,
      type,
      (envmap, rt) => {
        this.scene.environment = envmap;
        this.scene.environmentIntensity =
          environmentIntensity !== undefined ? environmentIntensity : 1;
        this._environment = { type, path, environmentIntensity, environmentRotationY };
        this.environmentRotationY = environmentRotationY || 0;
        if (rt) {
          this.scene.environment.fogColor = ObjectUtils.utilsReadRenderTargetPixels(
            this.renderer,
            rt,
            10,
            10,
            1,
            1
          );
          this.fogManager.setFogFromSkyBox();
        }
      },
      ObjectUtils.utilsGetFileType(path),
      this.renderer
    );
  }

  get environment() {
    return this._environment;
  }

  /**
   * @description 设置环境贴图强度
   * @param {number} val - 强度 0-1
   */
  set environmentIntensity(val) {
    this.scene.environmentIntensity = val !== undefined ? val : 1;
    this._environment.environmentIntensity = this.scene.environmentIntensity;
  }

  get environmentIntensity() {
    return this._environment.environmentIntensity;
  }

  /**
   * @description 设置toneMapping
   * @param {number} val - 强度 1或4
   */
  set toneMapping(value) {
    this.renderer.toneMapping = ToneMappingType[value];
    let toneType = null;
    if (this.renderer.toneMapping === 1) {
      toneType = ToneMappingMode.LINEAR;
    } else if (this.renderer.toneMapping === 4) {
      toneType = ToneMappingMode.ACES_FILMIC;
    }
    if (this.EffectManager.toneMappingEffect) this.EffectManager.toneMappingEffect.mode = toneType;
    this._toneMapping = value;
  }

  get toneMapping() {
    return this._toneMapping;
  }

  /**
   * @description 设置toneMapping 曝光度
   * @param {number} val - 强度
   */
  set toneMappingExposure(value) {
    this.renderer.toneMappingExposure = value;
  }

  get toneMappingExposure() {
    return this.renderer.toneMappingExposure;
  }

  /**
   * 设置场景背景类型及参数
   *
   * @param {object} opts - 背景配置对象
   * @param {'video'|'skyBox'|'image'|'color'|'noBackGround'} opts.type - 背景类型
   * @param {string|Color} opts.value - 资源路径/颜色值
   * @param {number} [opts.backgroundRotationY] - 背景Y轴旋转角度
   * @example
   * // 设置视频背景
   * sceneManager.background = { type: 'video', value: '/assets/bg.mp4' }
   * // 设置纯色背景
   * sceneManager.background = { type: 'color', value: '#303030' }
   */
  set background(opts) {
    let videoDom;
    // 不是无背景类型且类型与url都不变时 不再重新给background赋值
    if (
      opts.type !== 'noBackGround' &&
      opts.type === this._background?.type &&
      opts.value === this._background.value
    ) {
      this._background = opts;
      this.backgroundRotationY = opts.backgroundRotationY;
      return;
    }
    // 新版本才强制关闭动态天空盒
    if (this.sceneVersionId >= 4) {
      this.sky.enabled = false;
    }
    switch (opts.type) {
      case 'video':
        if (opts.value) {
          videoDom = document.createElement('video');
          videoDom.crossOrigin = 'anonymous';
          videoDom.setAttribute('src', opts.value);
          videoDom.loop = true;
          videoDom.muted = true;
          videoDom.play();
          this.scene.background = new VideoTexture(videoDom);
        } else {
          this.scene.background = null;
        }
        break;
      case 'skyBox':
      case 'skybox':
        this._setBackground(opts.value);
        break;
      case 'image':
        if (opts.value) this.scene.background = new TextureLoader().load(opts.value);
        else this.scene.background = null;
        break;
      case 'color':
        if (BaseUtils.isColorString(opts.value)) {
          this.scene.background = new Color(opts.value);
        }
        break;
      case 'dynamicSkyBox':
        this.scene.background = null;
        this.sky.enabled = true;
        break;
      case 'noBackGround':
        this.scene.background = null;
        // this.renderer?.setClearAlpha(0.0);
        break;
      default:
        break;
    }
    this._background = opts;
    this.backgroundRotationY = opts.backgroundRotationY;
    // 背景透明时需要处理辉光 alpha
    this.EffectManager?.enableBloomAlpha(opts.type === 'noBackGround');
    // this.scene.backgroundRotationY =opts.backgroundRotationY !== undefined ? opts.backgroundRotationY : 0;
  }

  get background() {
    return this._background;
  }

  /**
   * 设置背景Y轴旋转角度
   *
   * @param {number} opt - 旋转角度（角度制）
   * @description 会自动转换为弧度制存储
   */
  set backgroundRotationY(opt) {
    const red = MathUtils.degToRad(opt);
    this.scene.backgroundRotation.y = red !== undefined ? red : 0;
    this._background.backgroundRotationY = red;
  }

  get backgroundRotationY() {
    return this._background.backgroundRotationY;
  }

  /**
   * 设置环境贴图Y轴旋转
   *
   * @param {number} opt - 旋转角度（角度制）
   * @description 影响场景反射/折射效果方向
   */
  set environmentRotationY(opt) {
    const red = MathUtils.degToRad(opt);
    this.scene.environmentRotation.y = red !== undefined ? red : 0;
    this._environment.environmentRotationY = red;
  }

  get environmentRotationY() {
    return this._environment.environmentRotationY;
  }

  /** @param {boolean} opt - 是否启用背景自动旋转动画
  set backgroundAutoRotationle(opt) {
    this._backgroundAutoRotationle = opt;
  }
   
  get backgroundAutoRotationle() {
    return this._backgroundAutoRotationle;
  }
   
  /** @param {boolean} opt - 是否启用环境贴图自动旋转动画
  set environmentAutoRotationle(opt) {
    this._environmentAutoRotationle = opt;
  }
   
  get environmentAutoRotationle() {
    return this._environmentAutoRotationle;
  }
   
  /**
   * 设置渲染器像素比例
   *
   * @param {number} value - 设备像素比（通常1-2）
   * @warning 过高值会导致性能下降
   */
  set pixelRatio(value) {
    this.renderer.setPixelRatio(value);
    this._pixelRatio = value;
  }

  get pixelRatio() {
    return this.renderer.getPixelRatio();
  }

  /**
   * 配置场景雾效
   *
   * @param {object} value - 雾效参数
   * @param {string} value.type - 雾类型（linear/exponential）
   * @param {Color} value.color - 雾颜色
   * @param {number} value.density - 雾浓度
   */
  set fog(value) {
    this.fogManager.setFogs(value);
    this._fog = value;
  }

  get fog() {
    return this._fog;
  }

  /** @param {{width: number, height: number}} value - 设置画布尺寸
  set size(value) {
    this._size = value;
  }
   
  get size() {
    return this._size;
  }
   
  get lightLoader() {
    return this._lightloader;
  }
   
  /** @param {LightLoader} value - 光源加载器实例
  set lightLoader(value) {
    this._lightloader = value;
  }
   
  /**
   * 切换性能监控显示
   *
   * @param {boolean} value - 是否显示FPS/内存信息
   * @sideeffect 启用时会自动创建监控面板
   */
  set isFps(value) {
    this._isFps = value;
    if (value) {
      this.performance.update();
      this.performance.getRendereInfo();
    }
  }

  get isFps() {
    return this._isFps;
  }

  /**
   * 用于简化给定对象的对象几何形状
   */
  get getSimplyfiedObject() {
    return SimplifyUtils.getSimplyfiedObject;
  }

  /**
   * @description 创建物体
   * @param  {object}params - 参数列表
   * @param {string} params.type -  参数
   * @param {number|string} params.id - 物体 ID，可通过 Utils.generateUUID() 生成唯一标识
   * @param {string} params.name -  名称
   * @param {string} params.url -  模型资源地址/图片资源地址/页面资源地址
   * @param {Array} params.position -  物体在世界坐标系下的位置
   * @param {Array} params.complete - 物体加载完成后的回调函数
   * @returns {ftthree.BaseObject}
   */
  create(params) {
    return this.objectManger.create(params);
  }

  /**
   * @description 对象删除入口
   * @param  {object|string|number}params - 参数类型,支持ProxyObjecy和id来进行对象删除
   * @returns {boolean}
   */
  remove(params) {
    return this.objectManger.remove(params);
  }

  /**
   * @description 创建物体
   * @param {object} params - 参数列表
   * @param {string} params.type -  参数
   * @param {number|string} params.id - 物体 ID，可通过 Utils.generateUUID() 生成唯一标识
   * @param object3d
   * @param {string} params.name -  名称
   * @returns {ftthree.BaseObject}
   */
  createFromNode(params, object3d) {
    return this.objects.createObjectFromNode(
      {
        ...params,
        type: 'common'
      },
      object3d
    );
  }

  /**
   * @description 克隆对象
   * @param params
   * @param {number|string} params.id - 要被克隆的物体id
   * @param {number|string} params.newId - 克隆后物体的id
   */
  cloneObject(params) {
    return this.objectManger.cloneObject(params);
  }

  /**
   * @description 根据id获取对象方法
   * @param  {string|number} id - 唯一标识
   */
  getObjectById(id) {
    return this.objects.getObjectById(id);
  }

  /**
   * @description 查询是否已经存在的id
   * @param {string|number} id - 查询的id
   * @returns {boolean}
   */
  hasId(id) {
    return !!this.objects.objectTree.has(id);
  }

  /**
   *  根据node获取对象方法
   *
   * @param  {object} node - 节点对象
   */
  getObjectByNode(node) {
    if (!node) return null;
    const _node = ObjectUtils.utilsFindParent(node, obj => {
      return obj._hasProxy() || obj._helper;
    });
    if (!_node) return null;
    if (_node._helper) return _node._helper;
    return this.objects.getObjectById(_node.userData.__pId);
  }

  /**
   * 测量工具
   *
   * @returns {SurveyLengthTool}
   */
  getSurveyLengthTool() {
    this.surveyLengthTool = this.surveyLengthTool || new SurveyLengthTool(this);
    return this.surveyLengthTool;
  }

  /**
   * 创建补间动画
   *
   * @param {object} from - 初始化
   * @param {object} to - 目标
   * @param {number} duration - 动画持续时间（以毫秒为单位）
   * @param {number} delayTime -  延迟时间（以毫秒为单位）
   * @param {string} lerpType -   缓动类型
   * @returns
   */
  createTween(from, to, duration, delayTime = 0, lerpType) {
    return createTween(from, to, duration, delayTime, lerpType);
  }

  /**
   * 绑定事件
   *
   * @param {string} eventType - 事件类型名称
   * @param {Function} callback - 事件触发的回调事件
   * @param {string} tag - 事件标签，可用于移除事件绑定
   * @returns
   */
  on(eventType, callback, tag) {
    this.events.addEventListener(eventType, callback, this, false, tag);
  }

  /**
   * 绑定一次性事件（只触发一次）
   *
   * @param {string} eventType - 事件类型名称
   * @param {Function} callback - 事件触发的回调事件
   * @param {string} tag - 事件标签，可用于移除事件绑定(唯一标签)
   * @returns
   */
  one(eventType, callback, tag) {
    this.events.addEventListener(eventType, callback, this, true, tag);
  }

  /**
   * 移除事件绑定
   *
   * @param {string} eventType - 事件类型名称
   * @param {Function|string} callback - 事件触发的回调事件或者事件标签
   * @returns
   */
  off(eventType, callback) {
    this.events.removeEventListener(eventType, callback, this);
  }

  /**
   *
   * @param {Function} fun - 事件回调
   */
  registerBeforeRender(fun) {
    this.on(_onBeforeRenderEvent.type, fun);
  }
}

export default App;
