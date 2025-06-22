import {
  WebGLRenderTarget,
  NearestFilter,
  MeshDepthMaterial,
  Color,
  NoBlending,
  RGBADepthPacking,
  UniformsUtils,
  EventDispatcher,
  HalfFloatType,
  WebGLMultipleRenderTargets,
  ClampToEdgeWrapping,
  RGBAFormat,
  DepthTexture,
  DepthFormat,
  MeshNormalMaterial,
  Layers,
  ShaderMaterial
} from 'three';
import { Layers as LayerEnum } from '../../enum';
import { _onAfterRender } from '../sky/const';
import depthNormalShader from './depthNormalShader';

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

/**
 * 渲染模式
 */
const RENDER_MODE = {
  Depth: 1,
  Normal: 2,
  Both: 3,
  Custom: 4
};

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

    this._depthOnlyRT = new WebGLRenderTarget(1, 1, {
      type: HalfFloatType,
      minFilter: NearestFilter,
      magFilter: NearestFilter
    });

    this.baseDepthTexture = new DepthTexture();
    this.baseDepthTexture.format = DepthFormat;
    // this.baseDepthTexture.type = UnsignedIntType;
    this._normalOnlyRT = new WebGLRenderTarget(1, 1, {
      type: HalfFloatType,
      minFilter: NearestFilter,
      magFilter: NearestFilter
    });

    this._depthOnlyRT.depthTexture = this.baseDepthTexture;
    this._normalOnlyRT.depthTexture = this.baseDepthTexture;

    this.currentRenderTarget = this._depthOnlyRT;

    // this.baseDepthMaterial = new MeshDepthMaterial();
    depthNormalShader.uniforms = { ...depthNormalShader.uniforms, ...depthShader.uniforms };
    console.log(depthNormalShader.uniforms);
    this.baseDepthMaterial = new ShaderMaterial({
      ...depthNormalShader
    });
    // this.baseDepthMaterial.isShaderMaterial = true;
    this.baseDepthMaterial.depthPacking = RGBADepthPacking; // 将深度信息打包到 RGBA 纹理中
    this.baseDepthMaterial.blending = NoBlending;

    this.baseNormalMaterial = new MeshNormalMaterial();

    this.currentMaterial = this.baseDepthMaterial;

    this._oldClearColor = new Color();
    this._depthMaterialCache = {};
    this._normalMaterialCache = {};
    this._mrtMaterialCache = {};
    this.currentMaterial = this._depthMaterialCache;
    const { size } = this.app;
    this.normalLayer = new Layers();
    this.normalLayer.set(LayerEnum.ao);
    this.resize(size[0], size[1]);
    // this.bindOnBeforeCompile(this.baseDepthMaterial);
    this.bindOnBeforeRender(this.baseDepthMaterial);
    this.bindGetCurrentMaterial(this.baseDepthMaterial);

    setTimeout(() => {
      this.app.animationManager.regist('updateDepthNormalRenderer', () => {
        if (this.enabled) {
          this.render();
        }
      });
    }, 0);

    window.depthRenderer = this;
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

  bindGetCurrentMaterial(material) {
    material.getCurrentMaterial = object => {
      let result = this.baseDepthMaterial;
      const objectMaterial = object.material;
      if (
        (objectMaterial.displacementMap && objectMaterial.displacementScale !== 0) ||
        (objectMaterial.alphaMap && objectMaterial.alphaTest > 0) ||
        (objectMaterial.map && objectMaterial.alphaTest > 0)
      ) {
        const key = objectMaterial.uuid;

        let cachedMaterial = this.currentmaterialCache[key];
        if (cachedMaterial === undefined) {
          cachedMaterial = material.clone();
          cachedMaterial.defines = material.defines;
          this.bindOnBeforeCompile(cachedMaterial);
          this.bindOnBeforeRender(cachedMaterial);
          this.currentmaterialCache[key] = cachedMaterial;
        }

        result = cachedMaterial;
      }

      result.visible = objectMaterial.visible;
      result.wireframe = objectMaterial.wireframe;

      result.side = objectMaterial.side;

      result.alphaMap = objectMaterial.alphaMap;
      result.alphaTest = objectMaterial.alphaTest;
      result.map = objectMaterial.map;

      result.clippingPlanes = objectMaterial.clippingPlanes;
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

      return result;
    };
  }

  bindOnBeforeRender(material) {
    material.onBeforeRender = (renderer, scene, camera, geometry, object, group) => {
      if (material.uniforms) {
        material.uniforms.nearClip.value = this.camera.near;
        material.uniforms.farClip.value = this.camera.far;
        console.log(material.uniforms.uOutputNormal.value);
      }
    };
  }

  bindOnBeforeCompile(material) {
    //   material.onBeforeCompile = shader => {
    //     // console.log(shader);
    //     shader.uniforms = UniformsUtils.merge([shader.uniforms, depthShader.uniforms]);
    //     shader.fragmentShader = /* glsl */ `
    //       varying vec2 vUv;
    //       uniform sampler2D tDepth;
    //       uniform float nearClip;
    //       uniform float farClip;
    //       // 是否输出法线
    //       #ifdef OUTPUT_NORMAL
    //       varying vec3  vNormalOutput;
    //       uniform bool uOutputNormal;
    //       layout(location = 1) out vec4 outNormal;
    //       #endif
    //       ${shader.fragmentShader}
    //           `;
    //     // 添加输出法线的逻辑
    //     // 顶点着色器增加 vNormal 输出，但包裹宏
    //     shader.vertexShader = shader.vertexShader.replace(
    //       '#include <common>',
    //       `
    //       #include <common>
    //       #ifdef OUTPUT_NORMAL
    //       varying vec3 vNormalOutput;
    //       #endif
    //       `
    //     );
    //     shader.vertexShader = shader.vertexShader.replace(
    //       'vHighPrecisionZW = gl_Position.zw;',
    //       `vHighPrecisionZW = gl_Position.zw;
    //   #ifdef OUTPUT_NORMAL
    //   vNormalOutput = normalMatrix * normal;
    //   #endif
    //   `
    //     );
    //     shader.fragmentShader = shader.fragmentShader.replace(
    //       `void main() {`,
    //       `
    //         float getDepth( float fragCoordZ ) {
    //             // float fragCoordZ = unpackRGBAToDepth(texture2D( depthSampler, coord ));  // 0~1
    //             float viewZ = perspectiveDepthToViewZ( fragCoordZ, nearClip, farClip );
    //             return viewZToOrthographicDepth( viewZ, nearClip, farClip );
    //         }
    //         void main() {
    //             `
    //     );
    //     shader.fragmentShader = shader.fragmentShader.replace(
    //       `gl_FragColor = packDepthToRGBA( fragCoordZ );
    // #endif`,
    //       `gl_FragColor = vec4( vec3( getDepth(fragCoordZ), 0.0, 0.0 ), 1.0 );
    // #endif
    //       #ifdef OUTPUT_NORMAL
    //       // 输出法线编码成[0,1]
    //       vec3 n = normalize(vNormalOutput);
    //       if (uOutputNormal) {
    //         outNormal = vec4( packNormalToRGB( n ), 1.0 );
    //       } else {
    //         outNormal = vec4( 1.0 );
    //       }
    //       // outNormal = vec4(1.0, 1.0, 1.0, 1.0);
    //       #endif
    //       `
    //     );
    //     shader.fragmentShader = shader.fragmentShader.replace(
    //       `#if DEPTH_PACKING == 3200
    //   uniform float opacity;
    // #endif
    // `,
    //       `
    //         #if DEPTH_PACKING == 3200 || DEPTH_PACKING == 3201
    //   uniform float opacity;
    // #endif
    //         `
    //     );
    //     shader.fragmentShader = shader.fragmentShader.replace(
    //       `#if DEPTH_PACKING == 3200
    //     diffuseColor.a = opacity;
    //   #endif`,
    //       `
    //         #if DEPTH_PACKING == 3200 || DEPTH_PACKING == 3201
    //           diffuseColor.a = opacity;
    //         #endif
    //         `
    //     );
    //     material.uniforms = shader.uniforms;
    //   };
  }

  addIgnoreMeshList(mesh) {
    if ((mesh && mesh.isMesh && !this._ignoreMeshList.includes(mesh)) || mesh.isProxy) {
      this._ignoreMeshList.push(mesh);
    }
  }

  render() {
    const { renderer } = this;
    this.scene.overrideMaterial = this.baseDepthMaterial;

    // if (this.uniforms) {
    //   this.uniforms.nearClip.value = this.camera.near;
    //   this.uniforms.farClip.value = this.camera.far;
    // }

    renderer.getClearColor(this._oldClearColor);
    const oldClearAlpha = renderer.getClearAlpha();
    const oldAutoClear = renderer.autoClear;
    const oldBackground = this.scene.background;
    const oldMatrixWorldAutoUpdate = this.scene.matrixWorldAutoUpdate;
    const oldShadowMapEnabled = renderer.shadowMap.enabled;

    const visibilityCache = new Map();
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
        renderer.clear();
        // eslint-disable-next-line no-case-declarations
        renderer.setClearColor(DEPTH_CLEAR_COLOR);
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
    const mrt = new WebGLMultipleRenderTargets(this._widht ?? 1, this._height ?? 1, 2);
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
      default:
        this.enableDepthBuffer = true;
        this.enableNormalBuffer = true;
        this.currentMaterial = this.baseDepthMaterial;
        this.currentmaterialCache = this._mrtMaterialCache;
        if (!this._depthNormalMRT) {
          this._depthNormalMRT = this._createMRT();
        }
        this.currentRenderTarget = this._depthNormalMRT;
        break;
    }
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
