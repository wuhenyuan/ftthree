import {
  Scene,
  PerspectiveCamera,
  Clock,
  WebGLRenderer,
  Color,
  sRGBEncoding,
  TextureLoader,
  RepeatWrapping,
  AmbientLight,
  Group,
  Sprite,
  Object3D,
  PCFSoftShadowMap,
  ACESFilmicToneMapping,
  Cache
} from 'three';
// import WebGL from 'three/examples/jsm/capabilities/WebGL';
import TWEEN from '@tweenjs/tween.js';
import { CSS3DRenderer } from 'three/examples/jsm/renderers/CSS3DRenderer';
import FTCameraControls from './ftCameraControls';
import EnvironmentHDR from './hdr';
import ClickHandle from '../Handle/clickHandle';
// import MixinsLogo from './mixinsLogo';
import AnimationManager from './animationManager';
import Composer from '../Postprocessing/composer';
import LoadConfig from './loadConfig';
import logoPng from '../../test/assets/img/logo/frontop-02.png';
import { getLogoPosition } from '../Util/dom';
import { darkenNonBloomed, restoreMaterial, createLayer } from '../Postprocessing/unrealBloom';
import RayHandle from '../Handle/rayHandle';


/**
 * @description  初始化场景
 * @returns {Viewer} 返回场景viewer
 */
class Viewer {
  /**
   *
   * 初始化Viewer
   *
   * @param dom - dom元素或者domid
   * @param options -场景初始化参数
   * @example
   * const container = document.getElementById("map");
   * const viewer = new Viewer(container,{center: [0, 0],height: 100, up:'z'})
   */
  constructor(dom, options) {
    const opts = { ...options };
    const isDOM = dom instanceof HTMLElement;

    // if (WebGL.isWebGL2Available() === false) {
    //   alert('友情提醒：对不起！您的浏览器不支持WebGL2.0，请把网页浏览器升级到最新版');
    //   return false;
    // }

    /**
     * @description 版本号
     * @type {REVISION}
     */
    this.REVISION = `1.3.0-alpha.0`;
    // this.buildTime = date.toLocaleString();
    // if (parseInt(this.buildTime.split('/')[1], 10) > 11) {
    //   // eslint-disable-next-line consistent-return
    //   return;
    // }

    /**
     * @description 场景canvas对象
     * @type {HTMLCanvasElement}
     */
    this.canvas = isDOM ? dom : document.getElementById(dom);

    /**
     * @description 场景
     * @type {ftthree.Scene}
     */
    this.scene = new Scene();

    /**
     * @description 透视相机
     * @type {ftthree.PerspectiveCamera}
     */
    this.camera = new PerspectiveCamera(
      45,
      1 * (this.canvas.clientWidth / this.canvas.clientHeight),
      5,
      13000
    );

    this.scene.add(this.camera);

    this.clock = new Clock();
    /**
     * @description 相机控制器
     * @type {FTCameraControl}
     */

    this.cameraControl = new FTCameraControls(this.camera, this.canvas);

    /**
     * @description 渲染器
     * @type {ftthree.WebGLRenderer}
     */
    this.renderer = new WebGLRenderer({
      antialias: true, // three 默认抗锯齿为msaa
      alpha: !!opts.attribution
      // logarithmicDepthBuffer: true, // 用来处理图层交叉闪烁问题
      // preserveDrawingBuffer: true
    });
    this.renderer.setSize(this.canvas.clientWidth, this.canvas.clientHeight);
    // this.renderer.physicallyCorrectLights = true;
    this.renderer.setClearColor(new Color(opts.backColor || '#000000'));
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.shadowMap.enabled = false;
    this.renderer.shadowMap.type = PCFSoftShadowMap;
    this.renderer.outputEncoding = sRGBEncoding;
    this.renderer.toneMapping = ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1;
    this.canvas.appendChild(this.renderer.domElement);

    this.entities = [];
    /**
     * @description 动画控制器
     * @type {animationManager}
     */
    this.animationManager = new AnimationManager();
    this.environmentHDR = new EnvironmentHDR({ renderer: this.renderer });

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

    const sceneObj = {
      scene: this.scene,
      camera: this.camera,
      renderer: this.renderer,
      canvas: this.canvas,
      animationManager: this.animationManager
    };

    /**
     * @description  初始化鼠标移入移出以及点击
     * @type {RayHandle}
     */
    this.RayHandle = new RayHandle(sceneObj);
    //  this.RayHandle.initClickEvent();
    this.RayHandle.initMouseMoveEvent();

    const defaultParams = {
      enabled: false, // 是否开启后处理
      outlineEnabled: false, // 是否开启外轮廓高亮
      bloomRadius: 3, // 泛光半径
      bloomStrength: 0, // 泛光强度
      dofEnabled: false, // 景深
      unrealBloomEnabled: false, // 是否开启泛光
      saoEnabled: false,
      ssaoEnabled: false, // 环境光遮蔽
      ssrDistance: 10,
      ssrThickness: 0.5,
      ssrEnabled: false, // 是否开启环境反射
      gammaEnabled: true,
      smaaEnabled: false
    };

    const effect = opts.composer ? opts.composer : defaultParams;

    /**
     * @description 后处理效果类
     * @type {Composer}
     */
    this.composer = new Composer(sceneObj, effect);

    this.materials = {};

    this.bloomLayer = createLayer(1);

    /**
     * @description 雾
     */
    this.fogExp = { isOpen: false, color: 0xc1dbfe, near: 500, far: 1500 };

    // 注册entity的click事件
    ClickHandle.initClickEvent(this);

    /**
     * @description css3d渲染器
     */
    this.css3dRenderer = new CSS3DRenderer();
    this.css3dRenderer.domElement.style.position = 'absolute';
    this.css3dRenderer.domElement.style.top = 0;
    this.css3dRenderer.domElement.style.pointerEvents = 'none';
    this.canvas.parentElement.appendChild(this.css3dRenderer.domElement);
    // this.css3dRenderer.render(this.scene, this.camera);
    this.css3dRenderer.setSize(this.canvas.clientWidth, this.canvas.clientHeight);

    if (opts.config) {
      this.isLoadConfig = true;
      const { config, modelCallback, indexdDBCallback } = opts;
      this.config = opts.config; // 存一份配置在viewer里面后期获取
      this.sceneConfig = new LoadConfig(this, { ...config, modelCallback, indexdDBCallback });
    } else {
      this.camera.position.set(opts.center[0], opts.center[1], opts.height);
      this.cameraControl.minPolarAngle = 0;
      this.cameraControl.maxPolarAngle = (Math.PI / 180) * 85;
      this.cameraControl.minDistance = 1;
      this.cameraControl.maxDistance = 10000;

      /**
       * @description 基础灯光
       * @type {ftthree.AmbientLight}
       */
      this.ambientLight = new AmbientLight(0xffffff); // soft white light
      this.ambientLight.intensity = 1;
      this.scene.add(this.ambientLight);
    }

    // this.frame = new NodeFrame(1);

    window.addEventListener('resize', () => {
      this.resize();
    });

    // 禁止场景右键菜单弹出
    this.canvas.addEventListener('contextmenu', event => {
      event.preventDefault();
    });

    const sceneRender = () => {
      if (this.cameraControl.enabled) this.cameraControl.update();
      if (this.onBeforeSceneRender) this.onBeforeSceneRender();
      if (!this.composer.composerEnabled) {
        this.renderer.render(this.scene, this.camera);
      } else {
        if (this.composer.unrealBloomPass && this.composer.unrealBloomPass.enabled)
          this.readyToBloom();
        this.composer.composer.render();
      }
      this.css3dRenderer.render(this.scene, this.camera);
      this.animationManager.excute();
      TWEEN.update();
      if (this.onAfterSceneRender) this.onAfterSceneRender();
    };
    this.render = () => {
      if (opts.attribution !== true) {
        sceneRender();
      } else {
        logoViews.map((view, index) => {
          const [width, height, left, bottom] = getLogoPosition(view);
          this.renderer.setViewport(left, bottom, width, height);
          this.renderer.setScissor(left, bottom, width, height);
          this.renderer.setScissorTest(true);
          if (index === 0) {
            sceneRender();
          } else {
            this.renderer.render(this.logoScene, this.logoCamera);
          }
        });
      }
    };
    const animate = () => {
      this.render();
      this.animationId = window.requestAnimationFrame(animate);
    };
    animate();
    if (opts.renderCallBack instanceof Function) this.opts.renderCallBack();
  }

  /**
   * @description 批量添加要素进图层，图层添加进场景
   * @param {Array} entitys - 基础要素类
   * @param {string} name - 图层名称
   * @param {Function} callback - 回调函数，返回图层
   */
  addEntityLayer(entitys, name, callback = () => {}) {
    const group = new Group();
    group.name = name;
    if (entitys.length > 0) {
      for (let i = 0; i < entitys.length; i++) {
        const entity = entitys[i];
        if (!entity) {
          throw new Error('entity is null');
        } else if (entity.hasEventListener) {
          this.addEntity(entity, group);
        }
        if (i === entitys.length - 1 && typeof callback === 'function') {
          callback(group);
        }
      }
    }

    // // 对象形式丢进去，赋予id
    const entitysInfo = {
      id: group.name,
      list: entitys
    };
    this.entities.push(entitysInfo);
    this.scene.add(group);
  }

  getEntitysByName(name) {
    return this.entities.find(item => item.id === name);
  }

  /**
   * @description 从场景移除图层
   * @param {string} name -  图层名
   */
  removeEntityLayer(name) {
    const group = this.scene.getObjectByName(name);
    const entitysInfo = this.getEntitysByName(name);
    if (group && entitysInfo) {
      if (entitysInfo.list.length > 0) {
        for (let i = 0; i < entitysInfo.list.length; i++) {
          this.removeEntity(entitysInfo.list[i], group);
        }
        this.entities.splice(this.entities.indexOf(entitysInfo), 1);
        this.scene.remove(group);
      }
    }
  }

  /**
   * @description 从图层添加要素
   * @param {Entity} entity
   * @param {Group} group - 图层组
   */
  addEntity(entity, group) {
    if (!entity) {
      throw new Error('entity is null');
    } else if (entity.hasEventListener) {
      entity.hasEventListener('entity_add');
      entity.viewer = this;
      entity.fireEvent({
        type: 'entity_add',
        viewer: this,
        group
      });
    }
  }

  /**
   * @description 从图层移除要素
   * @param {Entity}entity
   * @param {Group} group - 图层组
   */
  removeEntity(entity, group) {
    entity.fireEvent({
      type: 'entity_remove',
      viewer: this,
      group
    });
    group.remove(entity);
  }

  /**
   * @description 创建tween动画
   * @param {*} object
   * @returns
   */
  createTween(object) {
    const tween = new TWEEN.Tween(object.startObject) // Create a new tween that modifies 'coords'.
      .to(object.endObject, object.duration); // Move to (300, 200) in 1 second.
    // .easing(TWEEN.Easing.Cubic.InOut); // Use an easing function to make the animation smooth.
    return (
      tween.onStart(() => {
        if (object.controlsDisabled && tween.controls) tween.controls.enabled = !1;
        // eslint-disable-next-line no-underscore-dangle
        if (object.start) object.start(tween._object);
      }),
      tween.onUpdate(() => {
        // eslint-disable-next-line no-underscore-dangle
        if (object.update) object.update(tween._object);
      }),
      tween.onComplete(() => {
        if (object.controlsDisabled && tween.controls) tween.controls.enabled = !0;
        TWEEN.remove(tween);
        if (object.done) object.done();
      }),
      tween.onStop(() => {
        if (object.stop) object.stop();
      }),
      TWEEN.add(tween),
      tween.start(),
      tween
    );
  }

  // 画布尺寸变化时，渲染器也变化
  resize() {
    // Update camera
    this.camera.aspect = this.canvas.clientWidth / this.canvas.clientHeight;
    this.camera.updateProjectionMatrix();
    // Update renderer
    this.renderer.setSize(this.canvas.clientWidth, this.canvas.clientHeight);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    if (this.composer.composerEnabled) {
      if (this.composer.unrealBloomPass && this.composer.unrealBloomPass.enabled)
        this.composer.bloomComposer.setSize(this.canvas.clientWidth, this.canvas.clientHeight);
      this.composer.composer.setSize(this.canvas.clientWidth, this.canvas.clientHeight);
      if (this.composer.groundReflector) {
        this.composer.groundReflector
          .getRenderTarget()
          .setSize(this.canvas.clientWidth, this.canvas.clientHeight);
        this.composer.groundReflector.resolution.set(
          this.canvas.clientWidth,
          this.canvas.clientHeight
        );
      }
    }
    this.css3dRenderer.setSize(this.canvas.clientWidth, this.canvas.clientHeight);
    this.render();
  }

  readyToBloom() {
    this.scene.traverse(darkenNonBloomed(this.bloomLayer, this.materials));
    // if (this.fogExp.isOpen) {
    //   this.scene.fog.color.set(0x000000);
    // }
    const oldBackground = this.scene.background;
    this.scene.background = null;
    this.composer.bloomComposer.render();
    this.scene.background = oldBackground;
    this.scene.traverse(restoreMaterial(this.materials));
    // if (this.fogExp.isOpen) {
    //   this.scene.fog.color.set(this.fogExp.color);
    //   this.scene.fog.color.convertSRGBToLinear();
    // }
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

  /**
   * @description 销毁场景
   */
  destroy() {
    try {
      if (this.scene.children.length > 0) {
        for (let i = 0; i < this.scene.children.length; i++) {
          const mesh = this.scene.children[i];
          this.disposeMesh(mesh);
          mesh.clear();
          this.scene.remove(mesh);
        }
      }
      window.removeEventListener('resize', this.resize);
      this.scene.clear();
      this.camera = null;
      this.canvas = null;
      this.css3dRenderer = null;
      this.renderer.dispose();
      this.renderer.forceContextLoss();
      const gl = this.renderer.domElement.getContext('webgl');
      // eslint-disable-next-line no-unused-expressions
      gl && gl.getExtension('WEBGL_lose_context').loseContext();
      // console.log(this.renderer.info);
      this.renderer.domElement = null;
      this.renderer.content = null;
      this.renderer = null;
      cancelAnimationFrame(this.animationId);
      Cache.clear();
    } catch (e) {
      // console.log(e);
    }
  }
}

export default Viewer;
