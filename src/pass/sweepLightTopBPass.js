/* eslint-disable no-param-reassign */

import { Pass } from 'postprocessing';
import {
  Vector4,
  Vector3,
  MeshDepthMaterial,
  AlwaysStencilFunc,
  KeepStencilOp,
  ReplaceStencilOp,
  RGBADepthPacking,
  NoBlending,
  WebGLRenderTarget,
  Vector2,
  NearestFilter,
  DepthTexture,
  DepthStencilFormat,
  TextureLoader,
  RepeatWrapping,
  LinearFilter,
  ShaderMaterial,
  Matrix3,
  Scene,
  OrthographicCamera,
  PlaneGeometry,
  Mesh,
  EqualStencilFunc,
  Matrix4,
  UnsignedInt248Type
} from 'three';
import { CopyShader } from 'three/examples/jsm/shaders/CopyShader';
import { FullScreenQuad } from 'three/examples/jsm/postprocessing/Pass';


/**
 * 支持选择的物体类型
 * @param {Object3D} object
 * @returns
 */
function isSupportedObject(object) {
  // return object.material && object.geometry;
  return (
    object.isMesh ||
    object.isSprite ||
    object.isPoints ||
    object.isLine ||
    object.isLineSegments ||
    object.isLineLoop
  );
}

/**
 * @description 从下到上的扫光效果
 */
class SweepLightTopBPass extends Pass {
  constructor(renderer, scene, camera, opts) {
    super();

    /** @type {number} 扫光速度 */
    this.speed =opts.speed ||  100.0;

    /** @type {number} 扫光宽度 */
    this.width = opts.width || 100.0;

    /** @type {Vector4} 扫光颜色 */
    this.lightColor = opts.color || new Vector4(0.27843139, 0.98823529, 0.90588236, 1.0);

    /** @type {Object3D[]} 要添加扫光效果的物体 */
    this.selectedObjects = [];

    /** @private @type {Scene} */
    this._scene = scene;
    /** @private @type {Camera} */
    this._camera = camera;

    /** @private @type {FullScreenQuad} */
    this._fsQuad = new FullScreenQuad();

    /** @private @type {Map<Object3D, Material>} */
    this._objectMaterials = new Map();

    this._enabled = opts.enabled || false;

    /** @private @type {MeshDepthMaterial} */
    this._selectedObjectsMaterial = new MeshDepthMaterial();
    this._selectedObjectsMaterial.name = 'SweepLightTopBPass.selectedObjectsMaterial';
    this._selectedObjectsMaterial.stencilWrite = true;
    this._selectedObjectsMaterial.stencilFuncMask = 0xff;
    this._selectedObjectsMaterial.stencilWriteMask = 0xff;
    this._selectedObjectsMaterial.stencilRef = 0x01;
    this._selectedObjectsMaterial.stencilFunc = AlwaysStencilFunc;
    this._selectedObjectsMaterial.stencilFail = KeepStencilOp;
    this._selectedObjectsMaterial.stencilZFail = KeepStencilOp;
    this._selectedObjectsMaterial.stencilZPass = ReplaceStencilOp;

    this._selectedObjectsMaterial.depthPacking = RGBADepthPacking;
    this._selectedObjectsMaterial.blending = NoBlending;

    /** @private @type {MeshDepthMaterial} */
    this._nonSelectedObjectsMaterial = new MeshDepthMaterial();
    this._nonSelectedObjectsMaterial.name = 'SweepLightTopBPass.nonSelectedObjectsMaterial';
    this._nonSelectedObjectsMaterial.stencilWrite = this._selectedObjectsMaterial.stencilWrite;
    this._nonSelectedObjectsMaterial.stencilFuncMask =
    this._selectedObjectsMaterial.stencilFuncMask;
    this._nonSelectedObjectsMaterial.stencilWriteMask =
    this._selectedObjectsMaterial.stencilWriteMask;
    this._nonSelectedObjectsMaterial.stencilRef = 0x02;
    this._nonSelectedObjectsMaterial.stencilFunc = this._selectedObjectsMaterial.stencilFunc;
    this._nonSelectedObjectsMaterial.stencilFail = this._selectedObjectsMaterial.stencilFail;
    this._nonSelectedObjectsMaterial.stencilZFail = this._selectedObjectsMaterial.stencilZFail;
    this._nonSelectedObjectsMaterial.stencilZPass = this._selectedObjectsMaterial.stencilZPass;

    this._nonSelectedObjectsMaterial.depthPacking = this._selectedObjectsMaterial.depthPacking;
    this._nonSelectedObjectsMaterial.blending = this._selectedObjectsMaterial.blending;

    const size = renderer.getSize(new Vector2());
    /** @private @type {number} */
    const pixelRatio = renderer.getPixelRatio();
    const width = size.width;
    const height = size.height;
    const rtWidth = width * pixelRatio;
    const rtHeight = height * pixelRatio;

    /** @private @type {WebGLRenderTarget} */
    this._maskRenderTarget = new WebGLRenderTarget(rtWidth, rtHeight);
    this._maskRenderTarget.texture.name = 'SweepLightTopBPass._maskRenderTarget.texture';
    this._maskRenderTarget.texture.minFilter = NearestFilter;
    this._maskRenderTarget.texture.magFilter = NearestFilter;
    this._maskRenderTarget.texture.generateMipmaps = false;
    this._maskRenderTarget.stencilBuffer = true;
    this._maskRenderTarget.depthTexture = new DepthTexture(
      this._width * this._pixelRatio,
      this._height * this._pixelRatio
    );
    this._maskRenderTarget.depthTexture.name = 'SweepLightTopBPass._maskRenderTarget.depthTexture';
    this._maskRenderTarget.depthTexture.format = DepthStencilFormat;
    this._maskRenderTarget.depthTexture.type = UnsignedInt248Type;

    /** @private @type {WebGLRenderTarget} */
    this._flowRenderTarget = new WebGLRenderTarget(rtWidth, rtHeight, {
      stencilBuffer: true,
      depthTexture: this._maskRenderTarget.depthTexture
    });
    this._flowRenderTarget.texture.name = 'SweepLightTopBPass._flowRenderTarget.texture';
    this._flowRenderTarget.texture.minFilter = NearestFilter;
    this._flowRenderTarget.texture.magFilter = NearestFilter;
    this._flowRenderTarget.texture.generateMipmaps = false;

    /** @private @type {number} */
    this._animationStartTime = -1.0;
    /** @private @type {number} */
    this._duration = 0.0;

    /** @private @type {ShaderMaterial} */
    this._flowMaterial = new ShaderMaterial({
      depthTest: false,
      stencilWrite: true,
      stencilFuncMask: 0xff,
      stencilWriteMask: 0xff,
      stencilRef: this._selectedObjectsMaterial.stencilRef,
      stencilFunc: EqualStencilFunc,
      stencilFail: KeepStencilOp,
      stencilZFail: KeepStencilOp,
      stencilZPass: KeepStencilOp,

      uniforms: {
        uDepthTexture: { value: null },
        uInvViewProjection: { value: new Matrix4() },
        uFlowTexture: { value: null },
        uTime: { value: 0.0 },
        uSpeed: { value: 0.0 },
        uWidth: { value: 0.0 },
        uLightColor: { value: this.lightColor }
      },
      vertexShader: /* glsl */ `

                varying vec2 vUv;

                void main() {

                    vUv = uv;
                    gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

                }
            `,
      fragmentShader: /* glsl */ `
                #include <packing>

                uniform sampler2D uDepthTexture;
                uniform mat4 uInvViewProjection;

                uniform vec4 uLightColor;

                uniform float uTime;
                uniform float uSpeed;
                uniform float uWidth;


                varying vec2 vUv;

                float f(float x) {
                    float e0 = 0.0;
                    float e1 = 0.8;
                    float e2 = 1.0;
                    float y0 = smoothstep(e0, e1, x);
                    float y1 = 1.0 - smoothstep(e1, e2, x);
                    return x <= e1 ? pow(y0, 2.0) : pow(y1, 3.0);
                }

                void main() {

                    float depth = unpackRGBAToDepth(texture2D( uDepthTexture, vUv ));

                    vec4 NDC = vec4(vec3(vUv, depth) * 2.0 - 1.0, 1.0);
                    vec4 worldPos = uInvViewProjection * NDC;
                    worldPos /= worldPos.w;

                    float speed = uSpeed;
                    float width = uWidth;
                    float start = 0.0;
                    float pos = start + uTime * speed;
                    float x = (worldPos.y - pos) / width;
                    float enabled = step(0.0, x) * (1.0 - step(1.0, x));

                    float y = enabled * f(x);
                    gl_FragColor.rgb += uLightColor.rgb * y;

                }
            `
    });

    /** @private @type {ShaderMaterial} */
    this._compositeMaterial = new ShaderMaterial({
      uniforms: {
        sceneColor: { value: null },
        flowColor: { value: null }
      },
      vertexShader: CopyShader.vertexShader,
      fragmentShader: /* glsl */ `

                uniform sampler2D sceneColor;
                uniform sampler2D flowColor;

                varying vec2 vUv;

                void main() {

                    gl_FragColor = texture2D( sceneColor, vUv );
                    gl_FragColor.rgb += texture2D( flowColor, vUv ).rgb;

                }
            `,
      blending: NoBlending,
      depthTest: false,
      depthWrite: false
      // transparent: true
    });
  }

  /** @private */
  _updateMaterialOfSelectedObjects(inMaterial) {
    const materials = this._objectMaterials;
    function materialChangeCallBack(object) {
      if (isSupportedObject(object)) {
        if (!materials.get(object)) {
          materials.set(object, object.material);
        }
        object.material = inMaterial ? inMaterial : materials.get(object);
      }
    }
    for (let i = 0; i < this.selectedObjects.length; i++) {
      const selectedObject = this.selectedObjects[i];
      // selectedObject.traverse(materialChangeCallBack);
      for (let i = 0; i < selectedObject.length; i++) {
        if (!selectedObject.isTransformControls && !child.isHelper) {
          selectedObject.traverse(materialChangeCallBack);
        }
      }
    }
  }

  /** @private */
  _updateMaterialOfNonSelectedObjects(inMaterial) {
    const materials = this._objectMaterials;
    const supportedObjects = [];
    function gatherSupportedObjects(object) {
      if (isSupportedObject(object)) supportedObjects.push(object);
    }
    for (let i = 0; i < this.selectedObjects.length; i++) {
      const selectedObject = this.selectedObjects[i];
      selectedObject.traverse(gatherSupportedObjects);
    }
    function materialChangeCallBack(object) {
      if (isSupportedObject(object)) {
        let bNotFoundInSupportedObjects = true;
        for (let i = 0; i < supportedObjects.length; i++) {
          const supportedObjectId = supportedObjects[i].id;
          if (supportedObjectId === object.id) {
            bNotFoundInSupportedObjects = false;
            break;
          }
        }

        if (bNotFoundInSupportedObjects) {
          // This object is non selected

          if (!materials.get(object)) {
            materials.set(object, object.material);
          }
          const originalMaterial = materials.get(object);
          object.material = inMaterial ? inMaterial : originalMaterial;
        }
      }
    }
    // this._scene.traverse(materialChangeCallBack);
    for (let i = 0; i < this._scene.children.length; i++) {
      const child = this._scene.children[i];
      if (!child.isTransformControls && !child.isHelper) {
        child.traverse(materialChangeCallBack);
      }
    }
  }

  /**
   * @private
   * @param {WebGLRenderer} renderer
   * @param {WebGLRenderTarget} readBuffer
   * @param {WebGLRenderTarget} writeBuffer
   */
  render(renderer, readBuffer, writeBuffer) {
    renderer.setRenderTarget(this._flowRenderTarget);
   //renderer.setClearColor(0x000000, 1);
    renderer.clearColor();
    // Save state
    const originalAutoClear = renderer.autoClear;
    const originalBackground = this._scene.background;
    const originalShadowMapEnabled = renderer.shadowMap.enabled;
    renderer.autoClear = false;
    this._scene.background = undefined;
    renderer.shadowMap.enabled = false;

    const animationElapseSeconds = (performance.now() - this._animationStartTime) / 1000.0;

    if (this._duration === 0 && this.enabled) this.dropLight();
    if (this.selectedObjects.length > 0 && animationElapseSeconds < this._duration) {
      // 1. pack depth to color buffer and render object mask to stencil buffer
      this._updateMaterialOfSelectedObjects(this._selectedObjectsMaterial);
      this._updateMaterialOfNonSelectedObjects(this._nonSelectedObjectsMaterial);

      renderer.setRenderTarget(this._maskRenderTarget);
      // renderer.setClearColor(0xffffff, 1);
      renderer.clear(true, true, true);
      renderer.render(this._scene, this._camera);

      // 2. only render pixels which match object mask as "flow RT"
      this._flowMaterial.uniforms.uTime.value = animationElapseSeconds;
      this._flowMaterial.uniforms.uSpeed.value = this.speed;
      this._flowMaterial.uniforms.uWidth.value = this.width;

      this._flowMaterial.uniforms.uLightColor.value = this.lightColor;
      this._flowMaterial.uniforms.uInvViewProjection.value.multiplyMatrices(
        this._camera.matrixWorld,
        this._camera.projectionMatrixInverse
      );

      this._flowMaterial.uniforms.uDepthTexture.value = this._maskRenderTarget.texture;
      renderer.setRenderTarget(this._flowRenderTarget);
      this._fsQuad.material = this._flowMaterial;
      this._fsQuad.render(renderer);

      this._updateMaterialOfSelectedObjects();
      this._updateMaterialOfNonSelectedObjects();
      this._objectMaterials.clear();
    }

    // 3. composite scene color and "flow RT"
    renderer.setRenderTarget(this.renderToScreen ? null : writeBuffer);
    this._compositeMaterial.uniforms.sceneColor.value = readBuffer.texture;
    this._compositeMaterial.uniforms.flowColor.value = this._flowRenderTarget.texture;
    this._fsQuad.material = this._compositeMaterial;
    this._fsQuad.render(renderer);
    // Restore state
    renderer.autoClear = originalAutoClear;
    this._scene.background = originalBackground;
    renderer.shadowMap.enabled = originalShadowMapEnabled;
  }

  /**
   * 触发扫光动画
   * @param {number} duration 动画持续时间
   */
  dropLight(duration = 30.0) {
    this._duration = 30;
    this._animationStartTime = performance.now();
  }

  /** @private */
  setSize(width, height) {
    this._maskRenderTarget.setSize(width, height);
    this._flowRenderTarget.setSize(width, height);
  }

  /**
   * 触发扫光动画
   */
  set enabled(value) {
    this._enabled = value;
    if (value) {
      this.dropLight();
    } else {
      this._animationStartTime = -1.0;
      this._duration = 0;
      this.dispose();
    }
  }

  get enabled() {
    return this._enabled;
  }

  set speed(value) {
    this._speed = value;
  }

  get speed() {
    return this._speed;
  }

  set width(value) {
    this._width = value;
  }

  get width() {
    return this._width;
  }


  dispose() {
    this._maskRenderTarget.dispose();
    this._flowRenderTarget.dispose();
    this._fsQuad.dispose();

    this._selectedObjectsMaterial.dispose();
    this._nonSelectedObjectsMaterial.dispose();
    this._flowMaterial.dispose();
    this._compositeMaterial.dispose();
    this._objectMaterials.clear();
  }
}

export default SweepLightTopBPass;
