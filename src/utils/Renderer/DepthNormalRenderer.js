import {
  WebGLRenderTarget,
  NearestFilter,
  Color,
  NoBlending,
  RGBADepthPacking,
  EventDispatcher,
  HalfFloatType,
  WebGLMultipleRenderTargets,
  ClampToEdgeWrapping,
  RGBAFormat,
  DepthTexture,
  FloatType,
  DepthFormat,
  MeshNormalMaterial,
  Layers,
  ShaderMaterial,
  MeshBasicMaterial,
  BackSide,
  Matrix3
} from 'three';
import { Layers as LayerEnum } from '../../enum';
import { _onAfterRender } from '../sky/const';
import depthNormalShader from './depthNormalShader';
import { _materialNeedUpdate } from '../../events';

function ensureTextureMatrix(texture) {
  if (!texture) {
    return;
  }
  if (texture.matrix === undefined) {
    texture.matrix = new Matrix3();
  }
}

const depthShader = {
  uniforms: {
    nearClip: { value: null },
    farClip: { value: null },
    tDepth: { value: null },
    uOutputNormal: { value: false }
  },
  vertexShader: /* glsl */ ``,
  fragmentShader: /* glsl */ ``
};

const DEPTH_CLEAR_COLOR = new Color(0xff0000);
const NORMAL_CLEAR_COLOR = new Color(0x7777ff);

const _updateSet = new Set();

/**
 * 渲染模式
 */
const RENDER_MODE = {
  Depth: 1,
  Normal: 2,
  Both: 3,
  Custom: 4
};

// 覆盖颜色，应该只需要确实对应的side
const occlusionMaterial = new MeshBasicMaterial({
  color: 0xffffff
});

let oldClearAlpha;
let oldAutoClear;
let oldBackground;
let oldMatrixWorldAutoUpdate;
let oldShadowMapEnabled;
const visibilityCache = new Map();

export default class DepthNormalRenderer extends EventDispatcher {
  constructor(scene, camera, renderer, app) {
    super();
    this.app = app;
    this.scene = scene;
    this.camera = camera;
    this.renderer = renderer;

    this._enabled = true;
    this.depthCounter = 0;
    this.normalCounter = 0;
    this.renderMode = RENDER_MODE.Depth;

    this._ignoreMeshList = [];

    // const msaa = app.sceneOpts.environment?.postprocessing?.postEffect?.msaa;
    // this._samples = msaa?.enable ? msaa.samples : 0;
    // 效果暂时不明显，先不启用
    this._samples = 0;

    this._depthOnlyRT = new WebGLRenderTarget(1, 1, {
      type: HalfFloatType,
      minFilter: NearestFilter,
      magFilter: NearestFilter,
      samples: this._samples
    });

    this.baseDepthTexture = new DepthTexture();
    this.baseDepthTexture.format = DepthFormat;
    this.baseDepthTexture.type = FloatType;
    // this.baseDepthTexture.type = UnsignedIntType;
    this._normalOnlyRT = new WebGLRenderTarget(1, 1, {
      type: HalfFloatType,
      minFilter: NearestFilter,
      magFilter: NearestFilter,
      samples: this._samples
    });

    this._depthOnlyRT.depthTexture = this.baseDepthTexture;
    this._normalOnlyRT.depthTexture = this.baseDepthTexture;

    this.currentRenderTarget = this._depthOnlyRT;

    // this.baseDepthMaterial = new MeshDepthMaterial();
    depthNormalShader.uniforms = { ...depthNormalShader.uniforms, ...depthShader.uniforms };
    this.baseDepthMaterial = new ShaderMaterial({
      ...depthNormalShader
    });
    this.baseDepthMaterial.isMeshDepthMaterial = true;
    // this.baseDepthMaterial.isShaderMaterial = true;
    this.baseDepthMaterial.depthPacking = RGBADepthPacking; // 将深度信息打包到 RGBA 纹理中
    this.baseDepthMaterial.blending = NoBlending;

    this.baseNormalMaterial = new MeshNormalMaterial();

    this.currentMaterial = this.baseDepthMaterial;

    this._oldClearColor = new Color();
    this._depthMaterialCache = {};
    this._normalMaterialCache = {};
    this._mrtMaterialCache = {};
    this._overrideMaterialCache = {};
    this.currentmaterialCache = this._depthMaterialCache;
    const { size } = this.app;
    this.normalLayer = new Layers();
    this.normalLayer.set(LayerEnum.ao);
    this.resize(size[0], size[1]);
    // this.bindOnBeforeCompile(this.baseDepthMaterial);
    this.bindOnBeforeRender(this.baseDepthMaterial);
    this.bindGetCurrentMaterial(this.baseDepthMaterial);

    this.bindGetNormalCurrentMaterial(this.baseNormalMaterial);
    this.bindMaterialDoubleSide(this.baseNormalMaterial);
    this.bindMaterialDoubleSide(this.baseDepthMaterial);
  }

  set enabled(value) {
    this._enabled = value;
  }

  get enabled() {
    // 需要深度就启用
    return this._enabled && (this._enableDepth || this._enableNormal);
  }

  set enableDepthBuffer(value) {
    if (this._enableDepth === value) return;
    this._enableDepth = value;
  }

  get enableDepthBuffer() {
    return this._enableDepth;
  }

  set enableNormalBuffer(value) {
    if (this._enableNormal === value) return;
    this._setOutputNormal(value);
    // 切换成mrt
    // this._switch(value);
  }

  get enableNormalBuffer() {
    return this._enableNormal;
  }

  bindGetNormalCurrentMaterial(material) {
    const that = this;
    material.getCurrentMaterial = object => {
      let result = that.baseNormalMaterial;
      const objectMaterial = object.material;
      if (!that.normalLayer.test(object.layers)) {
        result = occlusionMaterial;
      }
      if (objectMaterial.side === BackSide) {
        const key = objectMaterial.uuid;
        let cachedMaterial = this.currentmaterialCache[key];
        if (cachedMaterial === undefined) {
          cachedMaterial = material.clone();
          this.currentmaterialCache[key] = cachedMaterial;
        }
        result = cachedMaterial;
      }
      result.side = objectMaterial.side;
      return result;
    };
  }

  bindMaterialDoubleSide(material) {
    material.onBeforeCompile = (parameters, renderer) => {
      parameters.doubleSided = true;
    };
  }

  bindGetCurrentMaterial(material) {
    material.getCurrentMaterial = object => {
      let result = this.baseDepthMaterial;
      const objectMaterial = object.material;
      if (objectMaterial.getCurrentMaterial) {
        return objectMaterial.getCurrentMaterial();
      }
      if (
        (objectMaterial.displacementMap && objectMaterial.displacementScale !== 0) ||
        (objectMaterial.alphaMap && objectMaterial.alphaTest > 0) ||
        (objectMaterial.map && objectMaterial.alphaTest > 0) ||
        objectMaterial.side === BackSide
      ) {
        const key = objectMaterial.uuid;

        let cachedMaterial = this.currentmaterialCache[key];
        if (cachedMaterial === undefined) {
          cachedMaterial = material.clone();

          cachedMaterial.depthPacking = material.depthPacking;
          cachedMaterial.map = material.map;
          cachedMaterial.isMeshDepthMaterial = true;

          cachedMaterial.defines = material.defines;
          cachedMaterial.uniforms = material.uniforms;
          // this.bindOnBeforeCompile(cachedMaterial);
          this.bindOnBeforeRender(cachedMaterial);
          this.currentmaterialCache[key] = cachedMaterial;
          cachedMaterial.name = `${objectMaterial.name}cacheMateria`;
        }

        if (_updateSet.size > 0 && _updateSet.has(objectMaterial.uuid)) {
          // cachedMaterial.alphaMap = objectMaterial.alphaMap;
          // cachedMaterial.map = objectMaterial.map;
          cachedMaterial.needsUpdate = true;
          // if (!cachedMaterial.map) {
          //   cachedMaterial.uniforms.map.value = null;
          // }
          // if (!cachedMaterial.alphaMap) {
          //   cachedMaterial.uniforms.alphaMap.value = null;
          // }
          _updateSet.delete(objectMaterial.uuid);
        }

        result = cachedMaterial;
      }

      result.visible = objectMaterial.visible;
      result.wireframe = objectMaterial.wireframe;

      result.side = objectMaterial.side;

      result.alphaMap = objectMaterial.alphaMap;
      result.alphaTest = objectMaterial.alphaTest;
      result.map = objectMaterial.map;

      result.clippingPlanes = objectMaterial.clippingPlanes ?? null;
      result.clipIntersection = objectMaterial.clipIntersection;

      result.displacementMap = objectMaterial.displacementMap;
      result.displacementScale = objectMaterial.displacementScale;
      result.displacementBias = objectMaterial.displacementBias;

      result.wireframeLinewidth = objectMaterial.wireframeLinewidth;
      result.linewidth = objectMaterial.linewidth;

      result.transparent = objectMaterial.transparent;
      result.opacity = objectMaterial.opacity;

      const outputNormal = this.normalLayer.test(object.layers);
      if (result.uniforms.uOutputNormal.value !== outputNormal) {
        result.uniforms.uOutputNormal.value = outputNormal;
        result.uniformsNeedUpdate = true;
      }

      ensureTextureMatrix(result.map);
      ensureTextureMatrix(result.alphaMap);
      ensureTextureMatrix(result.lightMap);
      ensureTextureMatrix(result.aoMap);
      ensureTextureMatrix(result.emissiveMap);

      return result;
    };
  }

  bindDepthGetCurrentMaterial(material) {
    material.getCurrentMaterial = object => {
      let result = material;
      const objectMaterial = object.material;

      if (
        (objectMaterial.displacementMap && objectMaterial.displacementScale !== 0) ||
        (objectMaterial.alphaMap && objectMaterial.alphaTest > 0) ||
        (objectMaterial.map && objectMaterial.alphaTest > 0)
      ) {
        const key = objectMaterial.uuid;

        let cachedMaterial = this._overrideMaterialCache[key];
        if (cachedMaterial === undefined) {
          cachedMaterial = material.clone();
          this._overrideMaterialCache[key] = cachedMaterial;
        }

        result = cachedMaterial;
      }

      result.visible = objectMaterial.visible;
      result.wireframe = objectMaterial.wireframe;

      // const currentSide =
      //   material.shadowSide !== null ? material.shadowSide : shadowSide[material.side];

      const currentSide = material.side;

      // const isBackSide = currentSide === BackSide;
      // const preIsBackSide = result.side === BackSide;
      result.side = currentSide;
      // if (preIsBackSide !== isBackSide) {
      // result.needsUpdate = true;
      // }

      result.alphaMap = objectMaterial.alphaMap;
      result.alphaTest = objectMaterial.alphaTest;
      result.map = objectMaterial.map;

      result.clipShadows = material.clipShadows;
      result.clippingPlanes = material.clippingPlanes ?? null;
      result.clipIntersection = material.clipIntersection;

      result.displacementMap = objectMaterial.displacementMap;
      result.displacementScale = objectMaterial.displacementScale;
      result.displacementBias = objectMaterial.displacementBias;

      result.wireframeLinewidth = objectMaterial.wireframeLinewidth;
      result.linewidth = objectMaterial.linewidth;

      return result;
    };
  }

  unbindGetCurrentMaterial(material) {
    if (material.getCurrentMaterial === undefined) return;
    delete material.getCurrentMaterial;
    delete material.onBeforeRender;
  }

  bindOnBeforeRender(material) {
    material.onBeforeRender = () => {
      if (material.uniforms) {
        material.uniforms.nearClip.value = this.camera.near;
        material.uniforms.farClip.value = this.camera.far;
      }
    };
  }

  bindOnBeforeCompile(material) {
    material.onBeforeCompile = shader => {
      // console.log(shader);

      material.uniforms = shader.uniforms;
    };
  }

  addIgnoreMeshList(mesh) {
    if (mesh && !this._ignoreMeshList.includes(mesh)) {
      this._ignoreMeshList.push(mesh);
    }
  }

  render() {
    if (!this.enabled) return;
    if (!this.app.sky.enabled) {
      this.scene.updateMatrixWorld();
    }
    const { renderer } = this;
    // this.scene.overrideMaterial = this.baseDepthMaterial;
    this.scene.overrideMaterial = this.currentMaterial;
    // if (this.uniforms) {
    //   this.uniforms.nearClip.value = this.camera.near;
    //   this.uniforms.farClip.value = this.camera.far;
    // }

    renderer.getClearColor(this._oldClearColor);
    oldClearAlpha = renderer.getClearAlpha();
    oldAutoClear = renderer.autoClear;
    oldBackground = this.scene.background;
    oldMatrixWorldAutoUpdate = this.scene.matrixWorldAutoUpdate;
    oldShadowMapEnabled = renderer.shadowMap.enabled;

    visibilityCache.clear();
    this._ignoreMeshList.forEach(mesh => {
      visibilityCache.set(mesh, mesh.visible);
      // eslint-disable-next-line no-param-reassign
      mesh.visible = false;
    });

    renderer.shadowMap.enabled = false;
    renderer.autoClear = false;
    // renderer.setClearColor(0xff0000);
    renderer.setClearAlpha(1.0);
    this.scene.background = null;
    this.scene.matrixWorldAutoUpdate = false;

    renderer.setRenderTarget(this.currentRenderTarget);

    // 清空画板颜色
    this.clear();

    // todo debugger
    // if (this._enableNormal) debugger;

    renderer.render(this.scene, this.camera);

    this.scene.overrideMaterial = null;
    renderer.setClearColor(this._oldClearColor);
    renderer.setClearAlpha(oldClearAlpha);
    renderer.autoClear = oldAutoClear;
    this.scene.background = oldBackground;
    this.scene.matrixWorldAutoUpdate = oldMatrixWorldAutoUpdate;
    renderer.shadowMap.enabled = oldShadowMapEnabled;
    visibilityCache.forEach((visible, mesh) => {
      // eslint-disable-next-line no-param-reassign
      mesh.visible = visible;
    });

    renderer.setRenderTarget(null);

    this.dispatchEvent(_onAfterRender);
    this.initEvent();
  }

  renderWithOverrides(
    camera,
    renderTarget,
    clearColor,
    material,
    isClearColor = true,
    isClearDepth = true
  ) {
    const { renderer } = this;
    // this.scene.overrideMaterial = this.baseDepthMaterial;
    this.scene.overrideMaterial = material;

    if (material) {
      material.polygonOffset = true;
      material.polygonOffsetFactor = 1.0;
      material.polygonOffsetUnits = 1.0;
    }

    // if (this.uniforms) {
    //   this.uniforms.nearClip.value = this.camera.near;
    //   this.uniforms.farClip.value = this.camera.far;
    // }

    renderer.getClearColor(this._oldClearColor);
    oldClearAlpha = renderer.getClearAlpha();
    oldAutoClear = renderer.autoClear;
    oldBackground = this.scene.background;
    oldMatrixWorldAutoUpdate = this.scene.matrixWorldAutoUpdate;
    oldShadowMapEnabled = renderer.shadowMap.enabled;

    visibilityCache.clear();
    this._ignoreMeshList.forEach(mesh => {
      visibilityCache.set(mesh, mesh.visible);
      // eslint-disable-next-line no-param-reassign
      mesh.visible = false;
    });

    renderer.shadowMap.enabled = false;
    renderer.autoClear = false;
    // renderer.setClearColor(0xff0000);
    renderer.setClearAlpha(1.0);
    this.scene.background = null;
    this.scene.matrixWorldAutoUpdate = false;

    renderer.setRenderTarget(renderTarget);

    // 清空画板颜色
    renderer.setClearColor(clearColor);
    renderer.clear(isClearColor, isClearDepth, true);

    renderer.render(this.scene, camera);

    renderer.setRenderTarget(null);

    this.scene.overrideMaterial = null;
    renderer.setClearColor(this._oldClearColor);
    renderer.setClearAlpha(oldClearAlpha);
    renderer.autoClear = oldAutoClear;
    this.scene.background = oldBackground;
    this.scene.matrixWorldAutoUpdate = oldMatrixWorldAutoUpdate;
    renderer.shadowMap.enabled = oldShadowMapEnabled;
    visibilityCache.forEach((visible, mesh) => {
      // eslint-disable-next-line no-param-reassign
      mesh.visible = visible;
    });
  }

  initEvent() {
    setTimeout(() => {
      if (this.app.memoryMode === 'edit') {
        this.app.events.addEventListener(_materialNeedUpdate.type, ({ material }) => {
          _updateSet.add(material.uuid);
        });
      }
    });
  }

  clear() {
    const { renderer } = this;
    switch (this.renderMode) {
      case RENDER_MODE.Normal:
        renderer.setClearColor(NORMAL_CLEAR_COLOR);
        renderer.clear();
        break;
      case RENDER_MODE.Depth:
        renderer.setClearColor(DEPTH_CLEAR_COLOR);
        renderer.clear();
        break;
      case RENDER_MODE.Custom:
        renderer.setClearColor(this.clearColor ?? 0xffffff);
        renderer.clear();
        break;
      case RENDER_MODE.Both:
        // eslint-disable-next-line no-case-declarations
        renderer.setClearColor(DEPTH_CLEAR_COLOR);
        renderer.clear();
        // eslint-disable-next-line no-case-declarations
        const gl = renderer.getContext();
        gl.clearBufferfv(gl.COLOR, 0, [
          DEPTH_CLEAR_COLOR.r,
          DEPTH_CLEAR_COLOR.g,
          DEPTH_CLEAR_COLOR.b,
          1.0
        ]);
        gl.clearBufferfv(gl.COLOR, 1, [
          NORMAL_CLEAR_COLOR.r,
          NORMAL_CLEAR_COLOR.g,
          NORMAL_CLEAR_COLOR.b,
          1.0
        ]);
        break;
      default:
        break;
    }
  }

  _createMRT() {
    const mrt = new WebGLMultipleRenderTargets(this._widht ?? 1, this._height ?? 1, 2, {
      samples: this._samples
    });
    mrt.depthBuffer = true;
    for (let i = 0, il = mrt.texture.length; i < il; i++) {
      mrt.texture[i].format = RGBAFormat;
      mrt.texture[i].type = HalfFloatType;

      mrt.texture[i].minFilter = NearestFilter;
      mrt.texture[i].magFilter = NearestFilter;
      mrt.texture[i].unpackAlignment = 1;
      // eslint-disable-next-line no-multi-assign
      mrt.texture[i].wrapS = mrt.texture[i].wrapT = ClampToEdgeWrapping;

      mrt.texture[i].needsUpdate = true;
    }
    mrt.depthTexture = this.baseDepthTexture;
    mrt.texture[0] = this._depthOnlyRT.texture;
    mrt.texture[1] = this._normalOnlyRT.texture;
    mrt.texture[0].name = 'depthTexture';
    mrt.texture[1].name = 'normalTexture';
    return mrt;
  }

  _setOutputNormal(enabled) {
    this._enableNormal = enabled;
    if (!this.baseDepthMaterial.defines) this.baseDepthMaterial.defines = {};
    if (enabled) {
      this.baseDepthMaterial.defines.OUTPUT_NORMAL = true;
    } else {
      delete this.baseDepthMaterial.defines.OUTPUT_NORMAL;
    }
    this.baseDepthMaterial.needsUpdate = true;
  }

  resize(width, height) {
    this._pixelRatio = this.renderer.getPixelRatio();
    // eslint-disable-next-line no-param-reassign
    width *= this._pixelRatio;
    // eslint-disable-next-line no-param-reassign
    height *= this._pixelRatio;
    this._widht = width;
    this._height = height;
    // console.log(width, height);
    this._depthOnlyRT.setSize(width, height);
    this._normalOnlyRT.setSize(width, height);
    this._depthNormalMRT?.setSize(width, height);
  }

  /**
   * 请求深度图渲染
   */
  requestDepth() {
    this.depthCounter++;
    this.updateRenderState();
  }

  /**
   *  释放深度图渲染
   */
  releaseDepth() {
    if (this.depthCounter > 0) {
      this.depthCounter--;
      this.updateRenderState();
    } else {
      console.warn('Depth counter is already at zero.');
    }
  }

  /**
   * 请求法线图渲染
   */
  requestNormal() {
    this.normalCounter++;
    this.updateRenderState();
  }

  /**
   * 释放法线图渲染
   */
  releaseNormal() {
    if (this.normalCounter > 0) {
      this.normalCounter--;
      this.updateRenderState();
    } else {
      console.warn('Normal counter is already at zero.');
    }
  }

  updateRenderState() {
    const isDepth = this.depthCounter > 0;
    const isNormal = this.normalCounter > 0;

    // this.enableDepthBuffer = this.depthCounter > 0;
    // this.enableNormalBuffer = this.normalCounter > 0;

    this.renderMode = (isDepth ? 1 : 0) + (isNormal ? 2 : 0);

    switch (this.renderMode) {
      case RENDER_MODE.Normal:
        this.enableDepthBuffer = false;
        this.enableNormalBuffer = true;
        this.currentMaterial = this.baseNormalMaterial;
        this.currentmaterialCache = this._normalMaterialCache;
        this.currentRenderTarget = this._normalOnlyRT;
        break;
      case RENDER_MODE.Depth:
        this.enableDepthBuffer = true;
        this.enableNormalBuffer = false;
        this.currentMaterial = this.baseDepthMaterial;
        this.currentmaterialCache = this._depthMaterialCache;
        this.currentRenderTarget = this._depthOnlyRT;
        break;
      case RENDER_MODE.Both:
        this.enableDepthBuffer = true;
        this.enableNormalBuffer = true;
        this.currentMaterial = this.baseDepthMaterial;
        this.currentmaterialCache = this._mrtMaterialCache;
        if (!this._depthNormalMRT) {
          this._depthNormalMRT = this._createMRT();
        }
        this.currentRenderTarget = this._depthNormalMRT;
        break;
      default:
        this.enableDepthBuffer = false;
        this.enableNormalBuffer = false;
        // this.currentMaterial = this.baseDepthMaterial;
        // this.currentmaterialCache = this._mrtMaterialCache;
        // if (!this._depthNormalMRT) {
        // this._depthNormalMRT = this._createMRT();
        // }
        // this.currentRenderTarget = this._depthNormalMRT;
        break;
    }
  }

  dispose() {
    // 清空listen
    this._listeners = [];
    this._ignoreMeshList = [];
  }

  getLinearDepthTexture() {
    return this._depthOnlyRT.texture;
  }

  getNonLinearDepthTexture() {
    return this.baseDepthTexture;
  }

  getNormalTexture() {
    return this._normalOnlyRT.texture;
  }
}
