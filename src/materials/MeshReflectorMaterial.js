// original implementation is from https://github.com/pmndrs/drei

import {
  DepthFormat,
  DepthTexture,
  LinearFilter,
  Matrix4,
  MeshStandardMaterial,
  PerspectiveCamera,
  Plane,
  UnsignedShortType,
  Vector3,
  Vector4,
  WebGLRenderTarget,
  Scene,
  Vector2,
  Object3D
} from 'three';
import * as POSTPROCESSING from 'postprocessing';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer';

class MeshReflectorMaterial extends MeshStandardMaterial {
  /**
   * @description  镜面反射材质
   * @param {Renderer} renderer  - 渲染
   * @param {PerspectiveCamera} camera -相机
   * @param {Scene} scene -场景
   * @param {Object3D} object - 对象
   * @param {object} options - 反射参数
   * @param {number} options.mixBlur - 多少模糊与表面粗糙度混合（默认值=1）
   * @param {number} options.mixStrength - 反射的强度
   * @param {number} options.resolution - 缓冲区外分辨率，越低=越快，越高=质量越好，越慢
   * @param {array} options.blur - 模糊地面反射（宽度、高度），0跳过模糊
   * @param {number} options.minDepthThreshold - depthTexture 插值的下边缘（默认值=0）
   * @param {number} options.maxDepthThreshold - depthTexture插值的上边缘（默认值=0）
   * @param {number} options.depthScale - 缩放深度因子（0=无深度，默认值=0）
   * @param {number} options.depthToBlurRatioBias - 在计算模糊量之前向depthTexture添加偏移因子
   * @param {number} options.mirror - 镜面反射
   * @param {number} options.distortion - 基于distortionMap纹理的失真量
   * @param {number} options.mixContrast - 反射的对比度
   * @param {string} options.distortionMap - 此纹理的红色通道用作失真贴图。默认值为null
   * @param {number} options.reflectorOffset - 反射偏移值
   * @param {number} options.bufferSamples - 缓冲采样
   * @param {Vector3} options.planeNormal - 平面法向量
   * @param {EffectComposer} bloomComposer - 泛光后处理通道
   */
  constructor(
    renderer,
    camera,
    scene,
    object,
    {
      mixBlur = 0,
      mixStrength = 0.5,
      resolution = 256,
      blur = [0, 0],
      minDepthThreshold = 0.9,
      maxDepthThreshold = 1,
      depthScale = 0,
      depthToBlurRatioBias = 0.25,
      mirror = 0,
      distortion = 1,
      mixContrast = 1,
      distortionMap,
      reflectorOffset = 0,
      bufferSamples = 8,
      planeNormal = new Vector3(0, 0, 1)
    } = {},
    app,
    bloomComposer
  ) {
    super();
    this.app = app;

    this.defines = {
      ...this.defines,
      MESH_REFLECTOR: ''
    };

    this.gl = renderer;
    this.camera = camera;
    this.scene = scene;
    this.parent = object;

    this.isMeshReflectorMaterial = true;

    this.hasBlur = blur[0] + blur[1] > 0;
    this.reflectorPlane = new Plane();
    this.normal = new Vector3();
    this.reflectorWorldPosition = new Vector3();
    this.cameraWorldPosition = new Vector3();
    this.rotationMatrix = new Matrix4();
    this.lookAtPosition = new Vector3(0, -1, 0);
    this.clipPlane = new Vector4();
    this.view = new Vector3();
    this.target = new Vector3();
    this.q = new Vector4();
    this.textureMatrix = new Matrix4();
    this.virtualCamera = new PerspectiveCamera();
    this.virtualCamera.layers = this.camera.layers;
    this.reflectorOffset = reflectorOffset;
    this.planeNormal = planeNormal;

    this.setupBuffers(resolution, blur, bufferSamples);

    this.reflectorProps = {
      mirror,
      textureMatrix: this.textureMatrix,
      mixBlur,
      tDiffuse: this.fbo1.texture,
      tDepth: this.fbo1.depthTexture,
      tDiffuseBlur: this.fbo2.texture,
      hasBlur: this.hasBlur,
      mixStrength,
      minDepthThreshold,
      maxDepthThreshold,
      depthScale,
      depthToBlurRatioBias,
      distortion,
      distortionMap,
      mixContrast,
      'defines-USE_BLUR': this.hasBlur ? '' : undefined,
      'defines-USE_DEPTH': depthScale > 0 ? '' : undefined,
      'defines-USE_DISTORTION': distortionMap ? '' : undefined,
      useBloom: bloomComposer ? 1 : 0,
      bloomTexture: bloomComposer ? bloomComposer.renderTarget2.texture : '',
      bloomTextureBlur: this.fbo3.texture
    };

    // bloom
    if (bloomComposer) {
      this.referBloomComposer = bloomComposer;
      this.bloomComposer = new EffectComposer(this.gl);
      this.bloomComposer.renderToScreen = false;
      const renderScene = new RenderPass(scene, this.virtualCamera);
      this.referBloomComposer?.passes[1];
      const bloomPass = new UnrealBloomPass(
        new Vector2(this.referBloomComposer._width, this.referBloomComposer._height),
        1.5,
        0.4,
        0.85
      );
      this.bloomComposer.addPass(renderScene);
      this.bloomComposer.addPass(bloomPass);
      this.renderScenePass = renderScene;
      this.unrealBloomPass = bloomPass;

      this.reflectorProps.bloomTexture = this.bloomComposer.renderTarget2.texture;
      this.bloomLights = [];
    }
  }

  setupBuffers(resolution, blur, bufferSamples) {
    const parameters = {
      minFilter: LinearFilter,
      magFilter: LinearFilter,
      colorSpace: this.gl.outputColorSpace
    };

    const fbo1 = new WebGLRenderTarget(resolution, resolution, parameters);
    fbo1.depthBuffer = true;
    fbo1.depthTexture = new DepthTexture(resolution, resolution);
    fbo1.depthTexture.format = DepthFormat;
    // fbo1.depthTexture.type = UnsignedShortType;

    const fbo2 = new WebGLRenderTarget(resolution, resolution, parameters);

    const fbo3 = new WebGLRenderTarget(resolution, resolution, parameters);

    if (this.gl.capabilities.isWebGL2) {
      fbo1.samples = bufferSamples;
    }

    this.fbo1 = fbo1;
    this.fbo2 = fbo2;
    this.fbo3 = fbo3;

    this.kawaseBlurPass = new POSTPROCESSING.KawaseBlurPass();
    this.setBlurSize(blur);
  }

  beforeRender() {
    if (!this.parent) return;

    this.reflectorWorldPosition.setFromMatrixPosition(this.parent.matrixWorld);
    this.cameraWorldPosition.setFromMatrixPosition(this.camera.matrixWorld);
    this.rotationMatrix.extractRotation(this.parent.matrixWorld);

    // was changed from this.normal.set(0, 0, 1)
    this.normal.copy(this.planeNormal);
    this.normal.applyMatrix4(this.rotationMatrix);
    this.reflectorWorldPosition.addScaledVector(this.normal, this.reflectorOffset);
    this.view.subVectors(this.reflectorWorldPosition, this.cameraWorldPosition);
    // Avoid rendering when reflector is facing away
    if (this.view.dot(this.normal) > 0) return;
    this.view.reflect(this.normal).negate();
    this.view.add(this.reflectorWorldPosition);
    this.rotationMatrix.extractRotation(this.camera.matrixWorld);
    this.lookAtPosition.set(0, 0, -1);
    this.lookAtPosition.applyMatrix4(this.rotationMatrix);
    this.lookAtPosition.add(this.cameraWorldPosition);
    this.target.subVectors(this.reflectorWorldPosition, this.lookAtPosition);
    this.target.reflect(this.normal).negate();
    this.target.add(this.reflectorWorldPosition);
    this.virtualCamera.position.copy(this.view);
    this.virtualCamera.up.set(0, 1, 0);
    this.virtualCamera.up.applyMatrix4(this.rotationMatrix);
    this.virtualCamera.up.reflect(this.normal);
    this.virtualCamera.lookAt(this.target);
    this.virtualCamera.far = this.camera.far; // Used in WebGLBackground
    this.virtualCamera.updateMatrixWorld();
    this.virtualCamera.projectionMatrix.copy(this.camera.projectionMatrix);

    // Update the texture matrix
    this.textureMatrix.set(
      0.5,
      0.0,
      0.0,
      0.5,
      0.0,
      0.5,
      0.0,
      0.5,
      0.0,
      0.0,
      0.5,
      0.5,
      0.0,
      0.0,
      0.0,
      1.0
    );
    this.textureMatrix.multiply(this.virtualCamera.projectionMatrix);
    this.textureMatrix.multiply(this.virtualCamera.matrixWorldInverse);
    this.textureMatrix.multiply(this.parent.matrixWorld);

    // Now update projection matrix with new clip plane, implementing code from: http://www.terathon.com/code/oblique.html
    // Paper explaining this technique: http://www.terathon.com/lengyel/Lengyel-Oblique.pdf
    this.reflectorPlane.setFromNormalAndCoplanarPoint(this.normal, this.reflectorWorldPosition);
    this.reflectorPlane.applyMatrix4(this.virtualCamera.matrixWorldInverse);
    this.clipPlane.set(
      this.reflectorPlane.normal.x,
      this.reflectorPlane.normal.y,
      this.reflectorPlane.normal.z,
      this.reflectorPlane.constant
    );
    const { projectionMatrix } = this.virtualCamera;
    this.q.x =
      (Math.sign(this.clipPlane.x) + projectionMatrix.elements[8]) / projectionMatrix.elements[0];
    this.q.y =
      (Math.sign(this.clipPlane.y) + projectionMatrix.elements[9]) / projectionMatrix.elements[5];
    this.q.z = -1.0;
    this.q.w = (1.0 + projectionMatrix.elements[10]) / projectionMatrix.elements[14];
    // Calculate the scaled plane vector
    this.clipPlane.multiplyScalar(2.0 / this.clipPlane.dot(this.q));

    // Replacing the third row of the projection matrix
    projectionMatrix.elements[2] = this.clipPlane.x;
    projectionMatrix.elements[6] = this.clipPlane.y;
    projectionMatrix.elements[10] = this.clipPlane.z + 1.0;
    projectionMatrix.elements[14] = this.clipPlane.w;
  }

  readyToBloom() {
    if (
      this.bloomComposer &&
      this.referBloomComposer?.passes[1]?.enabled &&
      this.referBloomComposer?.passes[1]?.strength != 0
    ) {
      // this.gl.setRenderTarget(null);
      this.unrealBloomPass.threshold = this.referBloomComposer?.passes[1].threshold;
      this.unrealBloomPass.strength = this.referBloomComposer?.passes[1].strength;
      this.unrealBloomPass.radius = this.referBloomComposer?.passes[1].radius;
      if (this.unrealBloomPass.radius === 0) this.unrealBloomPass.radius = -1;
      this.scene.traverse(el => {
        if ((el.isLight || el.isVolumeLight) && el.visible) {
          if (el.layers._preMask === undefined) el.layers._preMask = el.layers.mask;
          el.layers.set(1);
          this.bloomLights.push(el);
        }
      });
      this.virtualCamera.layers.set(1);
      this.bloomComposer.render();

      if (this.hasBlur) {
        this.kawaseBlurPass.render(this.gl, this.bloomComposer.renderTarget2, this.fbo3);
      }

      this.virtualCamera.layers.set(0);
      this.reflectorProps.useBloom = 1.0;

      this.bloomLights.forEach(el => {
        el.layers.mask = el.layers._preMask;
        el.layers._preMask = undefined;
      });

      this.bloomLights = [];
    } else {
      this.reflectorProps.useBloom = 0.0;
    }
  }

  update() {
    if (this.parent.material !== this) return;

    this.parent.visible = false;
    const currentXrEnabled = this.gl.xr.enabled;
    const currentShadowAutoUpdate = this.gl.shadowMap.autoUpdate;
    this.beforeRender();

    if (this.bloomComposer) this.readyToBloom();

    this.gl.xr.enabled = false;
    this.gl.shadowMap.autoUpdate = false;
    this.gl.setRenderTarget(this.fbo1);
    this.gl.state.buffers.depth.setMask(true);
    if (!this.gl.autoClear) this.gl.clear();

    const app = this.app;
    // 兼容动态天空盒
    if (app.sky.sky && app.sky.enabled) {
      const vector2 = new Vector2(1024, 1024);
      app.sky.sky.setBeforeCustomCapture(
        this.virtualCamera.position,
        this.target,
        this.virtualCamera.up,
        this.virtualCamera.fov,
        vector2
      );
    }
    this.gl.render(this.scene, this.virtualCamera);

    if (this.hasBlur) {
      this.kawaseBlurPass.render(this.gl, this.fbo1, this.fbo2);
    }

    this.gl.xr.enabled = currentXrEnabled;
    this.gl.shadowMap.autoUpdate = currentShadowAutoUpdate;
    this.parent.visible = true;
    this.gl.setRenderTarget(null);
    // 兼容动态天空盒
    if (app.sky.sky && app.sky.enabled) {
      app.sky.sky.resetAfterCustomCapture();
    }
    // this.readyToBloom();
  }

  setDepthScale(value) {
    this.reflectorProps.depthScale = value;

    if (this.reflectorProps.depthScale > 0) {
      this.reflectorProps['defines-USE_DISTORTION'] = undefined;
      this.defines.USE_DEPTH = undefined;
    } else {
      this.reflectorProps['defines-USE_DISTORTION'] = '';
      this.defines.USE_DEPTH = '';
    }
    this.needsUpdate = true;
  }

  setBlurSize(blur) {
    this.kawaseBlurPass.setSize(blur[0], blur[1]);
    this._blur = blur;
  }

  onBeforeCompile(shader, ...args) {
    super.onBeforeCompile(shader, ...args);

    if (this.defines === undefined) this.defines = {};

    if (!this.defines.USE_UV) {
      this.defines.USE_UV = '';
    }

    if (this.reflectorProps['defines-USE_BLUR'] !== undefined) this.defines.USE_BLUR = '';
    if (this.reflectorProps['defines-USE_DEPTH'] !== undefined) this.defines.USE_DEPTH = '';
    if (this.reflectorProps['defines-USE_DISTORTION'] !== undefined)
      this.defines.USE_DISTORTION = '';

    const props = this.reflectorProps;

    for (const prop in props) {
      shader.uniforms[prop] = {
        get value() {
          return props[prop];
        }
      };
    }

    shader.vertexShader = `
            uniform mat4 textureMatrix;
            varying vec4 my_vUv;
          ${shader.vertexShader}`;

    shader.vertexShader = shader.vertexShader.replace(
      '#include <project_vertex>',
      /* glsl */ `
          #include <project_vertex>
          my_vUv = textureMatrix * vec4( position, 1.0 );
          gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
          `
    );

    shader.fragmentShader = /* glsl */ `
    uniform sampler2D tDiffuse;
    uniform sampler2D tDiffuseBlur;
    uniform sampler2D tDepth;
    uniform sampler2D distortionMap;
      uniform float useBloom;
      // uniform sampler2D bloomTexture;
      // uniform sampler2D bloomTextureBlur;
    uniform float distortion;
    uniform float cameraNear;
    uniform float cameraFar;
    uniform bool hasBlur;
    uniform float mixBlur;
    uniform float mirror;
    uniform float mixStrength;
    uniform float minDepthThreshold;
    uniform float maxDepthThreshold;
    uniform float mixContrast;
    uniform float depthScale;
    uniform float depthToBlurRatioBias;
    varying vec4 my_vUv;
            ${shader.fragmentShader}`;

    shader.fragmentShader = shader.fragmentShader.replace(
      '#include <emissivemap_fragment>',
      `#include <emissivemap_fragment>
      float distortionFactor = 0.0;
      #ifdef USE_DISTORTION
        distortionFactor = texture2D(distortionMap, vUv).r * distortion;
      #endif
      vec4 new_vUv = my_vUv;
      new_vUv.x += distortionFactor;
      new_vUv.y += distortionFactor;
      vec4 base = texture2DProj(tDiffuse, new_vUv);
      vec4 blur = texture2DProj(tDiffuseBlur, new_vUv);
        // vec4 baseBloom = texture2DProj(bloomTexture, new_vUv);
        // vec4 bloomBlur = texture2DProj(bloomTextureBlur, new_vUv);
      vec4 merge = base;
        // vec4 mergeBloom = baseBloom;
      #ifdef USE_NORMALMAP
        vec2 normal_uv = vec2(0.0);
          vec4 normalColor = texture2D(normalMap, vUv * normalScale);
        vec3 my_normal = normalize( vec3( normalColor.r * 2.0 - 1.0, normalColor.b,  normalColor.g * 2.0 - 1.0 ) );
        vec3 coord = new_vUv.xyz / new_vUv.w;
        normal_uv = coord.xy + coord.z * my_normal.xz * 0.02;
        vec4 base_normal = texture2D(tDiffuse, normal_uv);
        vec4 blur_normal = texture2D(tDiffuseBlur, normal_uv);
          // vec4 baseBloom_normal = texture2D(bloomTexture, normal_uv);
          // vec4 bloomBlur_normal = texture2D(bloomTextureBlur, normal_uv);
        merge = base_normal;
          // mergeBloom = blur_normal;
        blur = blur_normal;
          // bloomBlur = bloomBlur_normal;
      #endif
      float depthFactor = 0.0001;
      float blurFactor = 0.0;
      #ifdef USE_DEPTH
        vec4 depth = texture2DProj(tDepth, new_vUv);
        depthFactor = smoothstep(minDepthThreshold, maxDepthThreshold, 1.0-(depth.r * depth.a));
        depthFactor *= depthScale;
        depthFactor = max(0.0001, min(1.0, depthFactor));
        #ifdef USE_BLUR
          blur = blur * min(1.0, depthFactor + depthToBlurRatioBias);
            // bloomBlur = bloomBlur * min(1.0, depthFactor + depthToBlurRatioBias);
          merge = merge * min(1.0, depthFactor + 0.5);
            // mergeBloom = mergeBloom * min(1.0, depthFactor + 0.5);
        #else
          merge = merge * depthFactor;
            // mergeBloom = mergeBloom * depthFactor;
        #endif
      #endif
      float reflectorRoughnessFactor = roughness;
      #ifdef USE_ROUGHNESSMAP
        vec4 reflectorTexelRoughness = texture2D( roughnessMap, vUv );
        reflectorRoughnessFactor *= reflectorTexelRoughness.g;
      #endif
      #ifdef USE_BLUR
        blurFactor = min(1.0, mixBlur * reflectorRoughnessFactor);
        merge = mix(merge, blur, blurFactor);
          // mergeBloom = mix(mergeBloom, bloomBlur, blurFactor);
      #endif
      if (useBloom == 1.) {
        // merge = merge + vec4(1.0) * mergeBloom;
      }
      vec4 newMerge = vec4(0.0, 0.0, 0.0, 1.0);
      newMerge.r = (merge.r - 0.5) * mixContrast + 0.5;
      newMerge.g = (merge.g - 0.5) * mixContrast + 0.5;
      newMerge.b = (merge.b - 0.5) * mixContrast + 0.5;

      vec3 defaultColor = vec3(0.02, 0.02, 0.02); // 不全黑的颜色
      float threshold = 0.02; // 阈值

      // 检查每个通道是否都接近零
      if (diffuseColor.r < threshold && diffuseColor.g < threshold && diffuseColor.b < threshold) {
          diffuseColor.rgb = defaultColor; // 如果接近黑色，赋予默认颜色
      }

      diffuseColor.rgb = diffuseColor.rgb * ((1.0 - min(1.0, mirror)) + newMerge.rgb * mixStrength);
      if (useBloom == 1.) {
          // diffuseColor = diffuseColor + vec4(0.5) * mergeBloom;
        // diffuseColor = texture2DProj(bloomTexture, new_vUv);
      }
      `
    );
  }

  clone() {
    return new this.constructor(this.gl, this.camera, this.scene).copy(this);
  }

  // copy(source) {
  //   console.log(source);
  // }
}

export default MeshReflectorMaterial;
