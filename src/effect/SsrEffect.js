/* eslint-disable no-undef */
/* eslint-disable guard-for-in */

/* eslint-disable no-param-reassign */
import { Effect, BlendFunction, Resizer, EffectAttribute } from 'postprocessing';
import {
  Color,
  NearestFilter,
  Uniform,
  WebGLRenderTarget,
  RGBAFormat,
  InstancedMesh,
  MeshBasicMaterial
} from 'three';
import ssrFragment from './shader/ssrShader';

export default class SSREffect extends Effect {
  /**
   * @description 屏幕空间反射
   * @param {PerspectiveCamera} camera - 相机
   * @param opts.blendFunction - 混合模式
   * @param opts.normalBuffer
   * @param opts.depthBuffer
   * @param opts.selects - 反射数组
   * @param opts.width
   * @param opts.height
   * @param opts.scene - 需要反射的模型图层
   * @param opts.opacity -  -透明度
   * @param opts.groundReflector  - 反射地面
   * @param opts.enable
   * @param {object} opts
   */
  constructor(
    camera,
    {
      blendFunction = BlendFunction.NORMAL,
      normalBuffer = null,
      depthBuffer = null,
      selects = null,
      width = Resizer.AUTO_SIZE,
      height = Resizer.AUTO_SIZE,
      scene = null,
      opacity = 0.5,
      groundReflector = null,
      enable = true
    }
  ) {
    super(
      'SSREffect',
      // '\nvarying vec2 vUv;\n\nuniform sampler2D tDiffuse;\nuniform sampler2D tDepth;\nuniform sampler2D tNormal;\nuniform sampler2D tMetalness;\nuniform float cameraNear;\nuniform float cameraFar;\nuniform mat4 cameraProjectionMatrix;\nuniform mat4 cameraInverseProjectionMatrix;\nuniform float maxDistance;\nuniform float thickness;\nuniform float opacity;\nuniform float resolutionScale;\n\nfloat pointToLineDistance(vec3 x0, vec3 x1, vec3 x2) {\n  return length(cross(x0 - x1, x0 - x2)) / length(x2 - x1);\n}\n\nfloat pointPlaneDistance(vec3 point, vec3 planePoint, vec3 planeNormal) {\n  float a = planeNormal.x, b = planeNormal.y, c = planeNormal.z;\n  float x0 = point.x, y0 = point.y, z0 = point.z;\n  float x = planePoint.x, y = planePoint.y, z = planePoint.z;\n  float d = -(a * x + b * y + c * z);\n  float distance = (a * x0 + b * y0 + c * z0 + d) / sqrt(a * a + b * b + c * c);\n  return distance;\n}\n\nfloat getDepth(vec2 uv) {\n  return unpackRGBAToDepth(texture2D(tDepth, uv));\n}\n\nfloat getViewZ(const in float depth){\n  return perspectiveDepthToViewZ(depth, cameraNear, cameraFar);\n}\n\nvec3 getViewPosition(const in vec2 uv, const in float depth, const in float clipW){\n  vec4 clipPosition = vec4((vec3(uv,depth) - .5) * 2., 1.);\n  clipPosition *= clipW;\n  return (cameraInverseProjectionMatrix * clipPosition).xyz;\n}\n\nvec3 getViewNormal(const in vec2 uv){\n    return unpackRGBToNormal(texture2D(tNormal, uv).xyz);\n}\n\nvec2 viewPositionToXY(vec3 viewPosition){\n    vec2 xy;\n    vec4 clip = cameraProjectionMatrix * vec4(viewPosition, 1);\n    xy = clip.xy;\n    float clipW = clip.w;\n    xy /= clipW;\n    xy = (xy + 1.) / 2.;\n    xy *= resolution;\n    return xy;\n}\n\nvoid mainImage(const in vec4 inputColor, const in vec2 uv, const in float depth, out vec4 outputColor) {\n\n  // outputColor = texture2D(tMetalness, uv);\n  // return;\n\n  vec4 normalValue = vec4(unpackRGBToNormal(texture2D(tNormal, uv).xyz), 1.0);\n  float snowRatio = normalValue.g - normalValue.r - normalValue.b;\n  if (snowRatio < 0.0) {\n    snowRatio = 0.0;\n  }\n  // normalValue = cameraInverseProjectionMatrix * normalValue;\n  // outputColor = normalValue;\n  // return;\n\n  float metalness = texture2D(tMetalness, uv).r;\n  if (metalness == 0.) {\n    outputColor = inputColor;\n    return;\n  }\n\n  vec4 reflectColor;\n  float depthValue = getDepth(uv);\n  float viewZ = getViewZ(depthValue);\n\n    if(-viewZ >= cameraFar) {\n    outputColor = inputColor;\n    return;\n  }\n\n  float clipW = cameraProjectionMatrix[2][3] * viewZ + cameraProjectionMatrix[3][3];\n  vec3 viewPosition = getViewPosition(vUv, depthValue, clipW);\n\n  vec2 d0 = gl_FragCoord.xy;\n  vec2 d1;\n\n  vec3 viewNormal = getViewNormal(vUv);\n\n#ifdef PERSPECTIVE_CAMERA\n  vec3 viewIncidentDir = normalize(viewPosition);\n  vec3 viewReflectDir = reflect(viewIncidentDir, viewNormal);\n#else\n  vec3 viewIncidentDir = vec3(0, 0, -1);\n  vec3 viewReflectDir = reflect(viewIncidentDir, viewNormal);\n#endif\n\n  float maxReflectRayLen = maxDistance / dot(-viewIncidentDir, viewNormal);\n\n  vec3 d1viewPosition = viewPosition + viewReflectDir * maxReflectRayLen;\n\n#ifdef PERSPECTIVE_CAMERA\n  if(d1viewPosition.z > -cameraNear){\n    float t = (-cameraNear-viewPosition.z) / viewReflectDir.z;\n    d1viewPosition = viewPosition + viewReflectDir * t;\n  }\n#endif\n\n  d1 = viewPositionToXY(d1viewPosition);\n\n  float totalLen = length(d1 - d0);\n  float xLen = d1.x - d0.x;\n  float yLen = d1.y - d0.y;\n  float totalStep = max(abs(xLen), abs(yLen));\n  float xSpan = xLen / totalStep;\n  float ySpan = yLen / totalStep;\n\n  for(float i = 0.0; i < float(768); i++){\n    if(i >= totalStep) {\n      break;\n    }\n    vec2 xy = vec2(d0.x + i * xSpan, d0.y + i * ySpan);\n    if(xy.x < 0. || xy.x > resolution.x || xy.y < 0. || xy.y > resolution.y) {\n      break;\n    }\n    float s = length(xy - d0) / totalLen;\n    vec2 uv = xy / resolution;\n    float d = getDepth(uv);\n    float vZ = getViewZ(d);\n    if(-vZ >= cameraFar) {\n      continue;\n    }\n    float cW = cameraProjectionMatrix[2][3] * vZ + cameraProjectionMatrix[3][3];\n    vec3 vP = getViewPosition(uv, d, cW);\n\n#ifdef PERSPECTIVE_CAMERA\n    float recipVPZ = 1. / viewPosition.z;\n    float viewReflectRayZ = 1. / (recipVPZ + s * (1. / d1viewPosition.z - recipVPZ));\n#else\n    float viewReflectRayZ = viewPosition.z + s * (d1viewPosition.z - viewPosition.z);\n#endif\n\n    if(viewReflectRayZ <= vZ) {\n\n      bool hit;\n\n      float away=pointToLineDistance(vP, viewPosition, d1viewPosition);\n\n      float minThickness;\n      vec2 xyNeighbor = xy;\n      xyNeighbor.x += 1.;\n      vec2 uvNeighbor = xyNeighbor / resolution;\n      vec3 vPNeighbor = getViewPosition(uvNeighbor, d, cW);\n      minThickness = vPNeighbor.x - vP.x;\n      minThickness *= 3.;\n      float tk = max(minThickness, thickness);\n\n      hit = away <= tk;\n\n      if(hit) {\n        vec3 vN = getViewNormal(uv);\n\n        if(dot(viewReflectDir,vN) >= 0.) {\n          continue;\n        }\n\n        float distance = pointPlaneDistance(vP, viewPosition, viewNormal);\n\n        if(distance > maxDistance) {\n          break;\n        }\n\n        float op = opacity;\n\n\n        float ratio = 1.0 - (distance / maxDistance);\n        float attenuation = ratio * ratio;\n        op = opacity * attenuation;\n\n\n\n        float fresnelCoe = (dot(viewIncidentDir, viewReflectDir) + 1.) / 2.;\n\t\t\t\top *= fresnelCoe;\n\n        reflectColor = texture2D(tDiffuse, uv);\n        reflectColor.a = op;\n        break;\n      }\n    }\n  }\n\n  outputColor = mix(inputColor, reflectColor, reflectColor.a);\n  // outputColor = mix(outputColor, vec4(1.0, 1.0, 1.0, 1.0), snowRatio);\n\n}\n',
      ssrFragment,
      {
        //   vertexShader: ColorCorrectionShader.vertexShader,
        blendFunction,
        attributes: EffectAttribute.DEPTH,
        uniforms: new Map([
          ['tDiffuse', new Uniform(null)],
          ['tNormal', new Uniform(normalBuffer)],
          ['tDepth', new Uniform(depthBuffer)],
          ['tMetalness', new Uniform(null)],
          ['cameraNear', new Uniform(camera.near)],
          ['cameraFar', new Uniform(camera.far)],
          ['cameraProjectionMatrix', new Uniform(camera.projectionMatrix)],
          ['cameraInverseProjectionMatrix', new Uniform(camera.projectionMatrixInverse)],
          ['maxDistance', new Uniform(10)],
          ['thickness', new Uniform(0.1)],
          ['opacity', new Uniform(opacity)],
          ['resolutionScale', new Uniform(1)]
        ]),
        vertexShader:
          '\nvarying vec2 vUv;\n\nvoid mainSupport(const in vec2 uv) {\n\n  vUv = uv;\n\n}\n'
      }
    );

    this.groundReflector = groundReflector;
    this.scene3D = scene;
    this._selects = selects;
    this.selective = Array.isArray(this._selects);
    this.enabled = enable;
    Object.defineProperty(this, 'selects', {
      get() {
        return this._selects;
      },
      set(val) {
        if (this._selects === val) return;
        this._selects = val;
        if (Array.isArray(val)) {
          this.selective = !0;
          this.defines.SELECTIVE = !0;
          this.needsUpdate = !0;
        } else {
          this.selective = !1;
          this.defines.SELECTIVE = !1;
          this.needsUpdate = !0;
        }
      }
    });
    this.camera = camera;
    this.originalClearColor = new Color();
    this.metalnessOnMaterial = new MeshBasicMaterial({
      color: 'white'
    });
    this.metalnessOnInstancedMaterial = new MeshBasicMaterial({
      color: 'white'
    });
    this.metalnessOffMaterial = new MeshBasicMaterial({
      color: 'black'
    });
    this.metalnessOffInstancedMaterial = new MeshBasicMaterial({
      color: 'black'
    });
    this.metalnessRenderTarget = new WebGLRenderTarget(width, height, {
      minFilter: NearestFilter,
      magFilter: NearestFilter,
      format: RGBAFormat
    });
    this.uniforms.get('tMetalness').value = this.metalnessRenderTarget.texture;
  }

  dispose() {
    this.metalnessOffInstancedMaterial.dispose();
    this.metalnessOnMaterial.dispose();
    this.metalnessOffMaterial.dispose();
    this.metalnessRenderTarget.dispose();
  }

  // initialize(e, t, i) {}
  /**
   * 更新反射效果参数
   * @param {THREE.WebGLRenderer} renderer - 渲染器实例
   * @param {THREE.WebGLRenderTarget} inputBuffer - 输入渲染目标
   */
  update(e, t) {
    this.uniforms.get('tDiffuse').value = t.texture;
    // if (this.selective)
    // this.renderMetalness(e, this.metalnessOnMaterial, this.metalnessRenderTarget, 0, 0);
  }

  renderMetalness(renderer, overrideMaterial, renderTarget, clearColor, clearAlpha) {
    renderer.getClearColor(this.originalClearColor);
    const originalClearAlpha = renderer.getClearAlpha();
    const originalAutoClear = renderer.autoClear;

    renderer.setRenderTarget(renderTarget);
    // eslint-disable-next-line no-param-reassign
    renderer.autoClear = false;

    // eslint-disable-next-line no-param-reassign
    clearColor = overrideMaterial.clearColor || clearColor;
    // eslint-disable-next-line no-param-reassign
    clearAlpha = overrideMaterial.clearAlpha || clearAlpha;

    if (clearColor !== undefined && clearColor !== null) {
      renderer.setClearColor(clearColor);
      renderer.setClearAlpha(clearAlpha || 0.0);
      renderer.clear();
    }
    this.scene3D.traverseVisible(child => {
      if (!child.isBoxHelper && !child.isTransformControls && child.isMesh) {
        if (child.material instanceof Array) {
          child._SSRPassBackupMaterial = [];
          child._SSRPassBackupMaterial.push(...child.material);
        } else {
          child._SSRPassBackupMaterial = child.material;
        }
        // if (this._selects.includes(child)) {
        if (child.material instanceof Array) {
          // eslint-disable-next-line no-restricted-syntax
          for (const t in child.material) {
            // eslint-disable-next-line no-unused-expressions
            child.material.disableSSR
              ? (child.material[t] =
                  e instanceof InstancedMesh
                    ? this.metalnessOffInstancedMaterial
                    : this.metalnessOffMaterial)
              : (child.material[t] =
                  child instanceof InstancedMesh
                    ? this.metalnessOnInstancedMaterial
                    : this.metalnessOnMaterial);
          }
        } else {
          // eslint-disable-next-line no-unused-expressions
          child.material.disableSSR
            ? (child.material =
                child instanceof InstancedMesh
                  ? this.metalnessOffInstancedMaterial
                  : this.metalnessOffMaterial)
            : (child.material =
                child instanceof InstancedMesh
                  ? this.metalnessOnInstancedMaterial
                  : this.metalnessOnMaterial);
        }
      }
      // }
      // else {
      //   child.material = child instanceof  InstancedMesh ? this.metalnessOffInstancedMaterial : this.metalnessOffMaterial;
      // }
    });
    renderer.render(this.scene3D, this.camera);
    this.scene3D.traverseVisible(child => {
      if (!child.isBoxHelper && !child.isTransformControls && child.isMesh) {
        if (child.isMesh && child._SSRPassBackupMaterial instanceof Array) {
          child.material = [];
          child.material.push(...child._SSRPassBackupMaterial);
        } else {
          child.material = child._SSRPassBackupMaterial;
        }
      }
    });

    // restore original state`
    renderer.autoClear = originalAutoClear;
    renderer.setClearColor(this.originalClearColor);
    renderer.setClearAlpha(originalClearAlpha);
  }

  recoverMaterial() {
    this.scene3D.traverseVisible(child => {
      if (child.isMesh && !child.isBoxHelper) {
        if (!child._SSRPassBackupMaterial) return;
        if (child.material instanceof Array) {
          // eslint-disable-next-line no-restricted-syntax
          for (const t in child.material) {
            child.material[t] = child._SSRPassBackupMaterial[t];
          }
          child._SSRPassBackupMaterial.push(...child.material);
        } else {
          child.material = child._SSRPassBackupMaterial;
        }
        this._selects = [];
      }
    });
  }

  setGBuffer(tDepth, tNormal) {
    this.uniforms.get('tDepth').value = tDepth;
    this.uniforms.get('tNormal').value = tNormal;
  }

  /**
   * 设置反射效果透明度
   * @param {number} value 透明度值 (0.0-1.0，默认0.5)
   * @example effect.opacity = 0.8 // 80%不透明反射
   */
  set opacity(value) {
    this.uniforms.get('opacity').value = value;
  }

  /** @returns {number} 当前反射透明度值 */
  get opacity() {
    return this.uniforms.get('opacity').value;
  }

  /**
   * 设置表面厚度检测阈值
   * @param {number} value 厚度值 (0.0-0.5，默认0.1)
   * @description 防止光线追踪时自相交，过低值可能导致漏光
   */
  set thickness(value) {
    this.uniforms.get('thickness').value = value;
  }

  /** @returns {number} 当前厚度检测阈值 */
  get thickness() {
    return this.uniforms.get('thickness').value;
  }

  /**
   * 设置反射强度（实际绑定透明度uniform）
   * @param {number} value 强度系数 (0.0-2.0)
   * @note 此属性与opacity共用同一个uniform
   */
  set intensity(value) {
    this.uniforms.get('opacity').value = value;
  }

  /** @returns {number} 当前反射强度值 */
  get intensity() {
    return this.uniforms.get('opacity').value;
  }

  /**
   * 设置最大反射追踪距离
   * @param {number} value 距离值（世界单位，默认10）
   * @warning 过高值会显著影响性能
   */
  set maxDistance(value) {
    this.uniforms.get('maxDistance').value = value;
  }

  /** @returns {number} 当前最大反射距离 */
  get maxDistance() {
    return this.uniforms.get('maxDistance').value;
  }

  /**
   * 启用/禁用屏幕空间反射效果
   * @param {boolean} value 是否启用效果
   * @description 禁用时会跳过所有反射计算
   */
  set enabled(value) {
    this._enabled = value;
  }

  /** @returns {boolean} 当前效果启用状态 */
  get enabled() {
    return this._enabled;
  }
}
