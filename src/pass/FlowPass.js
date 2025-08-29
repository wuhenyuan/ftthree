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
  UnsignedInt248Type,
  RGBAFormat,
  HalfFloatType,
  Color
} from 'three';
import { CopyShader } from 'three/examples/jsm/shaders/CopyShader';
import { FullScreenQuad } from 'three/examples/jsm/postprocessing/Pass';
// import MeshFlowMaterial from '../materials/MeshFlowMaterial';
// import MeshCompositeMaterial from '../materials/MeshCompositeMaterial';
import ringOrigin from '../assets/texture/ring_origin.png';
import { _perspectiveModeEnterEvent, _perspectiveModeExitEvent } from '../events';

const _clearColor = new Color();
// 扫光通道修正为可传入贴图
let flowMapPatternTexture;
new TextureLoader().load(ringOrigin, texture => {
  flowMapPatternTexture = texture;
  flowMapPatternTexture.wrapS = RepeatWrapping;
  flowMapPatternTexture.wrapT = RepeatWrapping;
  flowMapPatternTexture.magFilter = LinearFilter;
  flowMapPatternTexture.minFilter = LinearFilter;
});
/**
 *
 * @param {WebGLRenderer} renderer
 * @param {WebGLRenderTarget} renderTarget
 * @param {Texture} patternTexture
 * @param {Matrix3} uvMatrix
 * @param {Vector4} blendColor
 * @param {number} intensity
 * @returns
 */
function updateFlowTextureRT(
  renderer,
  renderTarget,
  patternTexture,
  uvMatrix,
  blendColor,
  intensity
) {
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
 * 支持选择的物体类型
 *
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

class FlowPass extends Pass {
  constructor(renderer, scene, camera, opts) {
    super();

    /** @type {Vector3} 光的原点，世界坐标系下 */
    this.lightOrigin = new Vector3(...opts.position) || new Vector3(0.0, 0.0, 0.0);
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

    /** @private @type {FullScreenQuad} */
    this._fsQuad = new FullScreenQuad();

    /** @private @type {Map<Object3D, Material>} */
    this._objectMaterials = new Map();

    // 设置速度
    this.speed = opts.speed || 0.2;

    this.maxRadius = opts.maxRadius || 10;

    this.duration = 5 / this.speed || 1;

    this._hasInitFlowFrame = false;

    /** @private @type {MeshDepthMaterial} */
    // eslint-disable-next-line no-multi-assign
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
    const scale = opts.flowPassResolutionScale || 0.5;
    const rtWidth = width * pixelRatio * scale;
    const rtHeight = height * pixelRatio * scale;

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
    this._maskRenderTarget.depthTexture.type = UnsignedInt248Type;

    /** @private @type {WebGLRenderTarget} */
    this._flowRenderTarget = new WebGLRenderTarget(rtWidth, rtHeight, {
      format: RGBAFormat,
      type: HalfFloatType, // 视情况是否使用
      stencilBuffer: true,
      depthTexture: this._maskRenderTarget.depthTexture
    });
    this._flowRenderTarget.texture.name = 'FlowPass._flowRenderTarget.texture';
    this._flowRenderTarget.texture.minFilter = NearestFilter;
    this._flowRenderTarget.texture.magFilter = NearestFilter;
    this._flowRenderTarget.texture.generateMipmaps = false;

    /** @private @type {number} */
    this._animationStartTime = -1.0;
    /** @private @type {WebGLRenderTarget} */
    this._flowTextureRT = new WebGLRenderTarget(4096, 4096);
    /** @private @type {boolean} */
    this._flowTextureRTNeedUpdate = true;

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
        uFlowMatrix: { value: new Matrix4().makeScale(0.0, 0.0, 0.0) },
        uLightOrigin: { value: this.lightOrigin },

        uFlowTexture: { value: null },
        uFlowEnabled: { value: false },
        uLightColor: { value: this.lightColor },
        uLightIntensity: { value: this.lightIntensity }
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
            uniform mat4 uFlowMatrix;
            uniform vec3 uLightOrigin;
        
            uniform sampler2D uFlowTexture;
            uniform bool uFlowEnabled;
            uniform vec4 uLightColor;
            uniform float uLightIntensity;
        
            varying vec2 vUv;
        
            vec3 ACESFilmToneMapping(vec3 color) {
                color *= 1.0;
                color = max(vec3(0.0), color - 0.004);
                color = (color * (6.2 * color + 0.5)) / (color * (6.2 * color + 1.7) + 0.06);
                return clamp(color, 0.0, 1.0);
            }
        
            void main() {
                float depth = unpackRGBAToDepth(texture2D(uDepthTexture, vUv));
                vec4 NDC = vec4(vec3(vUv, depth) * 2.0 - 1.0, 1.0);
                vec4 worldPos = uInvViewProjection * NDC;
                worldPos /= worldPos.w;
        
                gl_FragColor = vec4(0.0, 0.0, 0.0, 1.0);
        
                vec4 flowUVLocal = uFlowMatrix * (worldPos - vec4(uLightOrigin, 1));
                vec2 vFlowUV = vec2(flowUVLocal.x, -flowUVLocal.y + flowUVLocal.z) + 0.5;
        
                bool needBlendFlowTexture =
                    uFlowEnabled &&
                    all(greaterThan(vFlowUV, vec2(0.0))) &&
                    all(lessThan(vFlowUV, vec2(1.0)));
        
                vec4 flowTexel = texture2D(uFlowTexture, vFlowUV);
                if (needBlendFlowTexture) {
                    vec3 toneMapped = ACESFilmToneMapping(flowTexel.rgb);
                    gl_FragColor.rgb += toneMapped * uLightColor.rgb * uLightIntensity;
                }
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
        vec4 baseColor = texture2D(sceneColor, vUv);
        vec4 flow = texture2D(flowColor, vUv);

        float flowStrength = length(flow.rgb);
        vec3 composed = baseColor.rgb + flow.rgb * step(0.01, flowStrength);

        gl_FragColor = vec4(composed, baseColor.a);
     }
    `,
      blending: NoBlending,
      depthTest: false,
      depthWrite: false
    });

    this.enabled = opts.enabled;

    setTimeout(() => {
      // 异步监听透视模式事件
      this._setupEventListeners();
    });
  }

  /**
   * 设置事件监听器
   * @private
   */
  _setupEventListeners() {
    // 获取事件管理器（假设通过 scene 或 renderer 可以访问）
    const eventManager = this._scene._app.events;
    1;

    if (eventManager) {
      // 监听进入透视模式事件
      eventManager.on(_perspectiveModeEnterEvent.type, eventData => {
        const { objects } = eventData;
        objects.forEach(obj => {
          // 透视模式系统会自己更新材质，我们只需要更新 _objectMaterials 中的引用
          this._updatePerspectiveObjectMaterial(obj);
        });
      });

      // 监听退出透视模式事件
      eventManager.on(_perspectiveModeExitEvent.type, eventData => {
        const { objects } = eventData;
        objects.forEach(obj => {
          // 透视模式系统会自己恢复材质，我们只需要更新 _objectMaterials 中的引用
          this._updatePerspectiveObjectMaterial(obj);
        });
      });
    }
  }

  /**
   * 更新透视模式对象的材质引用
   * @private
   * @param {Object3D} object - 要更新的对象
   */
  _updatePerspectiveObjectMaterial(object) {
    const materials = this._objectMaterials;

    const updateObjectMaterial = obj => {
      if (!isSupportedObject(obj)) return;

      // 无论进入/退出，保持引用与当前 obj.material 同步
      materials.set(obj, obj.material);
    };

    // 遍历对象及其子对象
    object.traverse(updateObjectMaterial);
  }

  // /**
  //  * @param inMaterial
  //  * @private
  //  */
  // _updateMaterialOfSelectedObjects(inMaterial) {
  //   const materials = this._objectMaterials;

  //   /**
  //    * @param object
  //    */
  //   function materialChangeCallBack(object) {
  //     if (isSupportedObject(object)) {
  //       if (!materials.get(object)) {
  //         materials.set(object, object.material);
  //       }

  //       object.material = inMaterial || materials.get(object);
  //     }
  //   }

  //   for (let i = 0; i < this.selectedObjects.length; i++) {
  //     const selectedObject = this.selectedObjects[i];
  //     selectedObject.traverse(materialChangeCallBack);
  //   }
  // }

  // /**
  //  * @param inMaterial
  //  * @private
  //  */
  // _updateMaterialOfNonSelectedObjects(inMaterial) {
  //   const materials = this._objectMaterials;
  //   const supportedObjects = [];

  //   /**
  //    * @param object
  //    */
  //   function gatherSupportedObjects(object) {
  //     if (isSupportedObject(object)) supportedObjects.push(object);
  //   }

  //   for (let i = 0; i < this.selectedObjects.length; i++) {
  //     const selectedObject = this.selectedObjects[i];
  //     selectedObject.traverse(gatherSupportedObjects);
  //   }

  //   /**
  //    * @param object
  //    */
  //   function materialChangeCallBack(object) {
  //     if (isSupportedObject(object)) {
  //       let bNotFoundInSupportedObjects = true;

  //       for (let i = 0; i < supportedObjects.length; i++) {
  //         const supportedObjectId = supportedObjects[i].id;

  //         if (supportedObjectId === object.id) {
  //           bNotFoundInSupportedObjects = false;
  //           break;
  //         }
  //       }

  //       if (bNotFoundInSupportedObjects) {
  //         // This object is non selected

  //         if (!materials.get(object)) {
  //           materials.set(object, object.material);
  //         }

  //         const originalMaterial = materials.get(object);

  //         object.material = inMaterial || originalMaterial;
  //       }
  //     }
  //   }

  //   // this._scene.traverse(materialChangeCallBack);
  //   for (let i = 0; i < this._scene.children.length; i++) {
  //     const child = this._scene.children[i];
  //     if (!child.isTransformControls && !child.isHelper) {
  //       child.traverse(materialChangeCallBack);
  //     }
  //   }
  // }

  _updateObjectMaterials(inSelectedMaterial, inNonSelectedMaterial) {
    const materials = this._objectMaterials;

    const isObjectSelected = object => {
      return this.selectedObjects.some(sel => sel === object || sel.children.includes(object));
    };

    const materialChangeCallback = object => {
      if (!isSupportedObject(object)) return;
      const isSelected = isObjectSelected(object);

      if (!materials.get(object)) {
        materials.set(object, object.material);
      }

      const targetMaterial = isSelected ? inSelectedMaterial : inNonSelectedMaterial;

      if (targetMaterial && object.material !== targetMaterial) {
        object.material = targetMaterial;
      } else if (!targetMaterial && materials.has(object)) {
        object.material = materials.get(object);
      }
    };

    for (let i = 0; i < this._scene.children.length; i++) {
      const child = this._scene.children[i];
      if (!child.isTransformControls && !child.isHelper) {
        child.traverse(materialChangeCallback);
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
    // Save state
    const originalAutoClear = renderer.autoClear;
    const originalBackground = this._scene.background;
    const originalShadowMapEnabled = renderer.shadowMap.enabled;
    renderer.getClearColor(_clearColor);
    renderer.setClearColor(0x000000);
    const dynamicSkyEnable = this._scene._skyManager.enabled;
    this._scene._skyManager.dynamicGroup.visible = false;
    renderer.autoClear = false;
    // this._scene.background = undefined;
    renderer.shadowMap.enabled = false;

    // const animationElapseSeconds =
    //   ((performance.now() - this._animationStartTime) / 1000.0);
    // const x = Math.min(1.0, animationElapseSeconds);
    // const y = this.animateTimingFunc(x);
    // const size = 1000.0;
    // // scale 应该从大变小，
    // const scale = y / size;
    // console.log(scale);

    // if (this.enabled && scale === 0) {this._animationStartTime = performance.now();}
    const animationElapseSeconds = (performance.now() - this._animationStartTime) / 1000.0;
    const t = animationElapseSeconds;
    const radius = this.animateTimingFunc(t);
    if (radius === -1 && this.enabled) this.startAnimation();

    if (this.selectedObjects.length > 0 && radius > 0.0) {
      if (this._flowTextureRTNeedUpdate && flowMapPatternTexture) {
        // 计算贴图宽高比自动适配 matrix（防止纹理拉伸）
        const tex = flowMapPatternTexture;
        const aspect = tex.image.width / tex.image.height;
        const uvMatrix = new Matrix3().set(aspect, 0, 0, 0, 1, 0, 0, 0, 1);
        updateFlowTextureRT(
          renderer,
          this._flowTextureRT,
          tex,
          uvMatrix,
          this.lightColor,
          this.lightIntensity
        );

        this._flowTextureRTNeedUpdate = false;
      }

      // 1. pack depth to color buffer and render object mask to stencil buffer
      // this._updateMaterialOfSelectedObjects(this._selectedObjectsMaterial);
      // this._updateMaterialOfNonSelectedObjects(this._nonSelectedObjectsMaterial);

      this._updateObjectMaterials(this._selectedObjectsMaterial, this._nonSelectedObjectsMaterial);
      renderer.setRenderTarget(this._maskRenderTarget);
      // renderer.setClearColor(0xffffff, 1);
      renderer.clear(true, true, true);
      renderer.render(this._scene, this._camera);
      const flowMatrixScale = 1.0 / radius / 4.0;
      // 2. only render pixels which match object mask as "flow RT"
      this._flowMaterial.uniforms.uFlowMatrix.value.makeScale(
        flowMatrixScale,
        0.0,
        flowMatrixScale
      );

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
      renderer.setClearColor(originalBackground || 0x000000, 1);

      renderer.clearColor();
      this._fsQuad.material = this._flowMaterial;
      this._fsQuad.render(renderer);

      // this._updateMaterialOfSelectedObjects();
      // this._updateMaterialOfNonSelectedObjects();
      this._updateObjectMaterials();
      // this._objectMaterials.clear();  // 关闭pass后再回收
    } else {
      renderer.setRenderTarget(this._flowRenderTarget);
      renderer.setClearColor(0x000000, 1);
      renderer.clearColor();
    }

    // 3. composite scene color and "flow RT"
    renderer.setRenderTarget(this.renderToScreen ? null : writeBuffer);
    this._compositeMaterial.uniforms.sceneColor.value = readBuffer.texture;
    this._compositeMaterial.uniforms.flowColor.value = this._flowRenderTarget.texture;
    this._fsQuad.material = this._compositeMaterial;
    this._fsQuad.render(renderer);

    renderer.setClearColor(_clearColor);
    // Restore state
    renderer.autoClear = originalAutoClear;
    this._scene.background = originalBackground;

    this._scene._skyManager.dynamicGroup.visible = dynamicSkyEnable;
    renderer.shadowMap.enabled = originalShadowMapEnabled;
  }

  /**
   * 触发扫光动画
   */
  set enabled(value) {
    this._enabled = value;
    if (value) {
      this.dropLight();
      this._flowTextureRTNeedUpdate = true;

      if (!this._hasInitFlowFrame) {
        requestAnimationFrame(() => {
          this._flowTextureRTNeedUpdate = true;
          this._hasInitFlowFrame = true;
        });
      }

      // 自动启动动画
      if (this._animationStartTime < 0) {
        this._animationStartTime = performance.now();
      }
    } else {
      this._animationStartTime = -1;
      this._flowTextureRTNeedUpdate = false;
      this.dispose();
    }
  }

  get enabled() {
    return this._enabled;
  }

  /**
   * 触发扫光动画
   *
   * @param {number} maxRadius - 扫光最大半径
   * @param {number} duration - 动画持续时间
   */
  dropLight() {
    this.animateTimingFunc = t => {
      if (t > this.duration) {
        return -1;
      }

      t /= this.duration;

      // eslint-disable-next-line no-restricted-properties
      const x = Math.pow(t, 3.5);

      return this.maxRadius * x;
    };

    this.startAnimation();
  }

  /**
   * 启动动画。如果想要完全自定义动画，则可以仿照 `dropLight` 方法：修改 `animateTimingFunc` 方法，然后调用 `startAnimation` 方法
   */
  startAnimation() {
    this._animationStartTime = performance.now();
  }

  set speed(value) {
    this._speed = value;
    this.duration = 5 / this.speed;
  }

  get speed() {
    return this._speed;
  }

  set lightOrigin(value) {
    if (Array.isArray) {
      this._lightOrign = new Vector3(...value);
      if (this._flowMaterial) this._flowMaterial.uniforms.uLightOrigin.value = this._lightOrign;
    }
  }

  get lightOrigin() {
    return this._lightOrign;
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

    // 清理事件监听器
    this._cleanupEventListeners();
  }

  /**
   * 清理事件监听器
   * @private
   */
  _cleanupEventListeners() {
    const eventManager =
      this._scene.userData?.eventManager ||
      this._camera.userData?.eventManager ||
      window.viewer?.eventManager;

    if (eventManager) {
      eventManager.off(_perspectiveModeEnterEvent.type);
      eventManager.off(_perspectiveModeExitEvent.type);
    }
  }
}

export default FlowPass;
