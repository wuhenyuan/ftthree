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
  Clock
} from 'three';
import FullScreenQuad from '../effect/fullScreenQuad';
import MeshFlowMaterial from '../materials/MeshFlowMaterial';
import MeshCompositeMaterial from '../materials/MeshCompositeMaterial';
import ringOrigin from '../assets/texture/ring_origin.png';

/**
 * 支持选择的物体类型
 *
 * @param {Object3D} object
 * @returns
 */
function isSupportedObject(object) {
  return (
    object.isMesh ||
    object.isSprite ||
    object.isPoints ||
    object.isLine ||
    object.isLineSegments ||
    object.isLineLoop
  );
}

export default class FlowPass extends Pass {
  constructor(scene, camera, renderer, opts) {
    super('FlowPass');

    /** @type {Vector3} 光的原点，世界坐标系下 */
    this.lightOrigin = opts.position || new Vector3(0.0, 0.0, 0.0);
    /** @type {Vector4} 光的颜色 */
    this.lightColor = opts.color || new Vector4(0.27843139, 0.98823529, 0.90588236, 1.0);
    /** @type {number} 光强 */
    this.lightIntensity = opts.intensity || 0.9;

    /** @type {Object3D[]} 要添加扫光效果的物体 */
    this.selectedObjects = [];

    /** @private @type {Scene} */
    this._scene = scene;
    /** @private @type {Camera} */
    this._camera = camera;

    this._speed = opts.speed || 1;

    /** @private @type {FullScreenQuad} */
    this._fsQuad = new FullScreenQuad();

    /** @private @type {Map<Object3D, Material>} */
    this._objectMaterials = new Map();

    this._flowMapPatternTexture = null;
    new TextureLoader().load(ringOrigin, texture => {
      this._flowMapPatternTexture = texture;
      this._flowMapPatternTexture.wrapS = RepeatWrapping;
      this._flowMapPatternTexture.wrapT = RepeatWrapping;
      this._flowMapPatternTexture.magFilter = LinearFilter;
      this._flowMapPatternTexture.minFilter = LinearFilter;
    });

    /** @private @type {THREE.MeshDepthMaterial} */
    this._selectedObjectsMaterial = new MeshDepthMaterial();
    this._selectedObjectsMaterial.name = 'FlowPass.selectedObjectsMaterial';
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
    this._nonSelectedObjectsMaterial.name = 'FlowPass.nonSelectedObjectsMaterial';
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
    const { width } = size;
    const { height } = size;
    const rtWidth = width * pixelRatio;
    const rtHeight = height * pixelRatio;

    /** @private @type {WebGLRenderTarget} */
    this._maskRenderTarget = new WebGLRenderTarget(rtWidth, rtHeight);
    this._maskRenderTarget.texture.name = 'FlowPass._maskRenderTarget.texture';
    this._maskRenderTarget.texture.minFilter = NearestFilter;
    this._maskRenderTarget.texture.magFilter = NearestFilter;
    this._maskRenderTarget.texture.generateMipmaps = false;
    this._maskRenderTarget.stencilBuffer = true;
    this._maskRenderTarget.depthTexture = new DepthTexture(
      this._width * this._pixelRatio,
      this._height * this._pixelRatio
    );
    this._maskRenderTarget.depthTexture.name = 'FlowPass._maskRenderTarget.depthTexture';
    this._maskRenderTarget.depthTexture.format = DepthStencilFormat;
    this._maskRenderTarget.depthTexture.type = DepthStencilFormat;

    /** @private @type {WebGLRenderTarget} */
    this._flowRenderTarget = new WebGLRenderTarget(rtWidth, rtHeight, {
      stencilBuffer: true,
      depthTexture: this._maskRenderTarget.depthTexture
    });
    this._flowRenderTarget.texture.name = 'FlowPass._flowRenderTarget.texture';
    this._flowRenderTarget.texture.minFilter = NearestFilter;
    this._flowRenderTarget.texture.magFilter = NearestFilter;
    this._flowRenderTarget.texture.generateMipmaps = false;

    /** @private @type {number} */
    this._animationStartTime = -1;
    /** @private @type {WebGLRenderTarget} */
    this._flowTextureRT = new WebGLRenderTarget(4096, 4096);
    /** @private @type {boolean} */
    this._flowTextureRTNeedUpdate = true;

    // 等会补充其他参数
    this._flowMaterial = new MeshFlowMaterial({
      stencilRef: this._selectedObjectsMaterial.stencilRef
    });

    this._compositeMaterial = new MeshCompositeMaterial();

    this.enabled = opts.enabled;
  }

  /**
   *
   * @param {THREE.WebGLRenderer} renderer
   * @param {THREE.WebGLRenderTarget} renderTarget
   * @param {THREE.Texture} patternTexture
   * @param {THREE.Matrix3} uvMatrix
   * @param {THREE.Vector4} blendColor
   * @param {number} intensity
   * @returns
   */

  updateFlowTextureRT(renderer, renderTarget, patternTexture, uvMatrix, blendColor, intensity) {
    const widthRTT = renderTarget.width;
    const heightRTT = renderTarget.height;
    const cameraRTT = new OrthographicCamera(
      -widthRTT / 2,
      widthRTT / 2,
      heightRTT / 2,
      -heightRTT / 2,
      -10000,
      10000
    );
    cameraRTT.position.z = 100;

    const materialRTT = new ShaderMaterial({
      uniforms: {
        image: { value: patternTexture },
        uvMatrix: { value: uvMatrix },
        shape: { value: 1 },
        blend: { value: blendColor },
        intensity: { value: intensity }
      },
      vertexShader: /* glsl */ `
        varying vec2 vUv;
        void main() {
        gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
        vUv = gl_Position.xy / gl_Position.w / 2.0;
        }
    `,
      fragmentShader: /* glsl */ `
        precision highp float;
        precision highp int;
        const float pi2 = 6.2831853;
        uniform sampler2D image;
        uniform mat3 uvMatrix; // (0.8, 3.0, 1.0)
        uniform int shape; // 1
        uniform vec4 blend; // 0.27843139, 0.98823529, 0.90588236, 1.00000000
        uniform float intensity; // 0.9
        varying vec2 vUv;
        void main() {
        vec2 uv;
        float angle = atan(vUv.y, vUv.x) / pi2 + 0.5;
        if (shape == 0) {
            uv = vUv + 0.5;
        } else if (shape == 1) {
            uv = vec2(length(vUv) * 2.0, angle);
        } else {
            float step = 1.0 / float(shape + 1);
            float modAngle = mod(angle, step) - step * 0.5;
            uv = vec2(length(vUv) * 2.0 * cos(modAngle * pi2) , angle);
        }
        vec4 color = texture2D(image, vec2((uvMatrix * vec3(uv, 1.0)).xy));// * blend;
        gl_FragColor = color * color.a;// * intensity;
        }
    `
    });

    const planeRTT = new PlaneGeometry(widthRTT, heightRTT);
    const quadRTT = new Mesh(planeRTT, materialRTT);
    quadRTT.position.z = -100;

    const sceneRTT = new Scene();
    sceneRTT.add(quadRTT);

    const originalRT = renderer.getRenderTarget();
    renderer.setRenderTarget(renderTarget);
    renderer.clear();
    renderer.render(sceneRTT, cameraRTT);
    renderer.setRenderTarget(originalRT);

    materialRTT.dispose();
    planeRTT.dispose();

    return renderTarget;
  }

  /**
   * @param inMaterial
   * @private
   */
  _updateMaterialOfSelectedObjects(inMaterial) {
    const materials = this._objectMaterials;

    /**
     * @param object
     */
    function materialChangeCallBack(object) {
      if (isSupportedObject(object)) {
        if (!materials.get(object)) {
          materials.set(object, object.material);
        }

        object.material = inMaterial || materials.get(object);
      }
    }

    for (let i = 0; i < this.selectedObjects.length; i++) {
      const selectedObject = this.selectedObjects[i];
      selectedObject.traverse(materialChangeCallBack);
    }
  }

  /**
   * @param inMaterial
   * @private
   */
  _updateMaterialOfNonSelectedObjects(inMaterial) {
    const materials = this._objectMaterials;
    const supportedObjects = [];

    /**
     * @param object
     */
    function gatherSupportedObjects(object) {
      if (isSupportedObject(object)) supportedObjects.push(object);
    }

    for (let i = 0; i < this.selectedObjects.length; i++) {
      const selectedObject = this.selectedObjects[i];
      selectedObject.traverse(gatherSupportedObjects);
    }

    /**
     * @param object
     */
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

          object.material = inMaterial || originalMaterial;
        }
      }
    }

    this._scene.traverse(materialChangeCallBack);
  }

  /**
   * @private
   * @param {THREE.WebGLRenderer} renderer
   * @param {THREE.WebGLRenderTarget} writeBuffer
   * @param {THREE.WebGLRenderTarget} readBuffer
   */
  render(renderer, writeBuffer, readBuffer) {
    // Save state
    const originalAutoClear = renderer.autoClear;
    const originalBackground = this._scene.background;
    const originalShadowMapEnabled = renderer.shadowMap.enabled;
    // eslint-disable-next-line no-param-reassign
    renderer.autoClear = false;
    this._scene.background = undefined;
    // eslint-disable-next-line no-param-reassign
    renderer.shadowMap.enabled = false;

    const animationElapseSeconds = (performance.now() - this._animationStartTime) / 1000.0;
    const x = Math.min(1.0, animationElapseSeconds);
    const y = this.animateTimingFunc(x);
    const size = 1000.0;
    // scale 应该从大变小，
    const scale = y / size;

    if (scale === 0 && this.enabled) this._animationStartTime = performance.now(); // 重新扫

    if (this.selectedObjects.length > 0 && scale > 0.0) {
      if (this._flowTextureRTNeedUpdate && this._flowMapPatternTexture) {
        this.updateFlowTextureRT(
          renderer,
          this._flowTextureRT,
          this._flowMapPatternTexture,
          new Matrix3().fromArray([0.8, 0.0, 0.0, 0.0, 3.0, 0.0, 0.0, 0.0, 1.0]),
          this.lightColor,
          this.lightIntensity
        );
        // this._flowTextureRTNeedUpdate = false;
      }

      // 1. pack depth to color buffer and render object mask to stencil buffer
      this._updateMaterialOfSelectedObjects(this._selectedObjectsMaterial);
      this._updateMaterialOfNonSelectedObjects(this._nonSelectedObjectsMaterial);

      renderer.setRenderTarget(this._maskRenderTarget);
      renderer.setClearColor(0xffffff, 1);
      renderer.clear(true, true, true);
      renderer.render(this._scene, this._camera);

      // 2. only render pixels which match object mask as "flow RT"
      this._flowMaterial.uniforms.uFlowMatrix.value.makeScale(scale, 0.0, scale);

      this._flowMaterial.uniforms.uFlowTexture.value = this._flowTextureRT.texture;

      this._flowMaterial.uniforms.uFlowEnabled.value = this._animationStartTime > 0.0;

      this._flowMaterial.uniforms.uLightIntensity.value = this.lightIntensity;
      this._flowMaterial.uniforms.uLightColor.value = this.lightColor;
      this._flowMaterial.uniforms.uInvViewProjection.value.multiplyMatrices(
        this._camera.matrixWorld,
        this._camera.projectionMatrixInverse
      );

      this._flowMaterial.uniforms.uDepthTexture.value = this._maskRenderTarget.texture;
      renderer.setRenderTarget(this._flowRenderTarget);
      renderer.setClearColor(0x000000, 1);
      renderer.clearColor();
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
    // eslint-disable-next-line no-param-reassign
    renderer.autoClear = originalAutoClear;
    this._scene.background = originalBackground;
    // eslint-disable-next-line no-param-reassign
    renderer.shadowMap.enabled = originalShadowMapEnabled;
  }

  /**
   * 触发扫光动画
   */
  dropLight() {
    this._animationStartTime = performance.now();
  }

  /**
   * 如果想要自定义动画速度，则可以重置该函数
   *
   * @param {number} x
   * @returns {number}
   */
  animateTimingFunc(x) {
    // eslint-disable-next-line no-restricted-properties
    return -Math.pow(x, 0.1) + 1*this._speed;
  }

  /**
   * @param width
   * @param height
   * @private
   */
  setSize(width, height) {
    this._maskRenderTarget.setSize(width, height);
    this._flowRenderTarget.setSize(width, height);
  }

  dispose() {
    this._maskRenderTarget.dispose();
    this._flowRenderTarget.dispose();
    this._flowTextureRT.dispose();
    this._fsQuad.dispose();

    this._selectedObjectsMaterial.dispose();
    this._nonSelectedObjectsMaterial.dispose();
    this._flowMaterial.dispose();
    this._compositeMaterial.dispose();

    this._objectMaterials.clear();
  }

  set enabled(value) {
    this._enabled = value;
    if (value) {
      this.clock = new Clock();
      this._flowTextureRTNeedUpdate = true;
      this._animationStartTime = performance.now();
    } else {
      this._animationStartTime = -1;
      this._flowTextureRTNeedUpdate = false;
    }
  }

  get enabled() {
    return this._enabled;
  }
}
