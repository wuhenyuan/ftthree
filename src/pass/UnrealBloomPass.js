import {
  AdditiveBlending,
  Color,
  HalfFloatType,
  Layers,
  MeshBasicMaterial,
  NoBlending,
  ShaderMaterial,
  UniformsUtils,
  Vector2,
  Vector3,
  WebGLRenderTarget,
  UnsignedByteType,
  RGBAFormat,
  LinearSRGBColorSpace,
  DepthTexture,
  DepthFormat,
  UnsignedShortType
} from 'three';
import { Pass } from 'postprocessing';
import { FullScreenQuad } from 'three/examples/jsm/postprocessing/Pass';
import { CopyShader } from 'three/examples/jsm/shaders/CopyShader';
import { LuminosityHighPassShader } from 'three/examples/jsm/shaders/LuminosityHighPassShader';
import { Layers as LayerEnum } from '../enum';
import { _lightAddedEvent, _lightRemovedEvent } from '../events';

function checkFramebufferStatus(gl) {
  const status = gl.checkFramebufferStatus(gl.FRAMEBUFFER);
  switch (status) {
    case gl.FRAMEBUFFER_COMPLETE:
      console.log('complete');
      return true;
    case gl.FRAMEBUFFER_INCOMPLETE_ATTACHMENT:
      console.error('Incomplete attachment');
      break;
    case gl.FRAMEBUFFER_INCOMPLETE_DIMENSIONS:
      console.error('Incomplete dimensions');
      break;
    case gl.FRAMEBUFFER_UNSUPPORTED:
      console.error('Unsupported');
      break;
    case gl.FRAMEBUFFER_INCOMPLETE_MULTISAMPLE:
      console.log('incompte_multisampels');
      break;
    default:
      console.error('Unknown framebuffer error');
  }
  return false;
}

class UnrealBloomPass extends Pass {
  constructor(scene, camera, opts) {
    super();
    this.scene = scene;
    this.camera = camera;
    this.renderer = opts.app.renderer;
    // ✅ 使用 Layers 对象（兼容传入索引或位掩码）
    const givenLayer = opts.layer !== undefined ? opts.layer : LayerEnum.glow;
    this._bloomLayerIndex = this._normalizeLayerIndex(givenLayer);
    this.layers = new Layers();
    this.layers.set(this._bloomLayerIndex);
    // this.layers.set(0);
    this.strength = opts.strength !== undefined ? opts.strength : 1;
    this.radius = opts.radius;
    this.threshold = opts.threshold;
    this.resolution =
      opts.resolution !== undefined
        ? new Vector2(opts.resolution.x, opts.resolution.y)
        : new Vector2(256, 256);

    // create color only once here, reuse it later inside the render function
    this.clearColor = new Color(0, 0, 0);
    // this.enableAlpha = opts.enableAlpha;

    // render targets
    this.renderTargetsHorizontal = [];
    this.renderTargetsVertical = [];
    this.nMips = 5;
    let resx = Math.round(this.resolution.x / 2);
    let resy = Math.round(this.resolution.y / 2);

    this.renderTargetBright = new WebGLRenderTarget(resx, resy, { type: HalfFloatType });
    this.renderTargetBright.texture.name = 'UnrealBloomPass.bright';
    this.renderTargetBright.texture.generateMipmaps = false;

    for (let i = 0; i < this.nMips; i++) {
      const renderTargetHorizontal = new WebGLRenderTarget(resx, resy, { type: HalfFloatType });

      renderTargetHorizontal.texture.name = `UnrealBloomPass.h${i}`;
      renderTargetHorizontal.texture.generateMipmaps = false;

      this.renderTargetsHorizontal.push(renderTargetHorizontal);

      const renderTargetVertical = new WebGLRenderTarget(resx, resy, { type: HalfFloatType });

      renderTargetVertical.texture.name = `UnrealBloomPass.v${i}`;
      renderTargetVertical.texture.generateMipmaps = false;

      this.renderTargetsVertical.push(renderTargetVertical);

      resx = Math.round(resx / 2);

      resy = Math.round(resy / 2);
    }

    // luminosity high pass material

    const highPassShader = LuminosityHighPassShader;
    this.highPassUniforms = UniformsUtils.clone(highPassShader.uniforms);

    this.highPassUniforms.luminosityThreshold.value = opts.threshold;
    this.highPassUniforms.smoothWidth.value = 0.01;

    this.materialHighPassFilter = new ShaderMaterial({
      uniforms: this.highPassUniforms,
      vertexShader: highPassShader.vertexShader,
      fragmentShader: highPassShader.fragmentShader,
      depthTest: false,
      depthWrite: false
    });

    // gaussian blur materials

    this.separableBlurMaterials = [];
    const kernelSizeArray = [3, 5, 7, 9, 11];
    resx = Math.round(this.resolution.x / 2);
    resy = Math.round(this.resolution.y / 2);

    for (let i = 0; i < this.nMips; i++) {
      this.separableBlurMaterials.push(this.getSeperableBlurMaterial(kernelSizeArray[i]));

      this.separableBlurMaterials[i].uniforms.invSize.value = new Vector2(1 / resx, 1 / resy);

      resx = Math.round(resx / 2);

      resy = Math.round(resy / 2);
    }

    // composite material

    this.compositeMaterial = this.getCompositeMaterial(this.nMips);
    this.compositeMaterial.uniforms.blurTexture1.value = this.renderTargetsVertical[0].texture;
    this.compositeMaterial.uniforms.blurTexture2.value = this.renderTargetsVertical[1].texture;
    this.compositeMaterial.uniforms.blurTexture3.value = this.renderTargetsVertical[2].texture;
    this.compositeMaterial.uniforms.blurTexture4.value = this.renderTargetsVertical[3].texture;
    this.compositeMaterial.uniforms.blurTexture5.value = this.renderTargetsVertical[4].texture;
    this.compositeMaterial.uniforms.bloomStrength.value = opts.strength;
    this.compositeMaterial.uniforms.bloomRadius.value = 0.1;

    const bloomFactors = [1.0, 0.8, 0.6, 0.4, 0.2];
    this.compositeMaterial.uniforms.bloomFactors.value = bloomFactors;
    this.bloomTintColors = [
      new Vector3(1, 1, 1),
      new Vector3(1, 1, 1),
      new Vector3(1, 1, 1),
      new Vector3(1, 1, 1),
      new Vector3(1, 1, 1)
    ];
    this.compositeMaterial.uniforms.bloomTintColors.value = this.bloomTintColors;

    // blend material

    const copyShader = CopyShader;

    this.sceneCopyUniforms = UniformsUtils.clone(copyShader.uniforms);
    this.sceneCopyMaterial = new ShaderMaterial({
      name: 'unrealBloomCopyMaterial',
      uniforms: this.sceneCopyUniforms,
      vertexShader: copyShader.vertexShader,
      fragmentShader: copyShader.fragmentShader,
      blending: NoBlending,
      depthTest: false,
      depthWrite: false
    });

    this.sceneCopyMaterial.customProgramCacheKey = () => 'sceneCopyMaterial';

    this.copyUniforms = UniformsUtils.clone(copyShader.uniforms);

    this.blendMaterial = new ShaderMaterial({
      name: 'blendMaterial',
      uniforms: this.copyUniforms,
      vertexShader: copyShader.vertexShader,
      fragmentShader: copyShader.fragmentShader,
      blending: AdditiveBlending,
      depthTest: false,
      depthWrite: false,
      transparent: true
    });
    this.blendMaterial.customProgramCacheKey = () => 'blendMaterial';

    // 独立的辉光场景渲染目标（颜色 + 深度）
    // HalfFloatType 使用线性色彩空间，在渲染时需要配合 renderer 设置
    this.glowSceneRenderTarget = new WebGLRenderTarget(
      Math.round(this.resolution.x),
      Math.round(this.resolution.y),
      {
        type: UnsignedByteType,
        format: RGBAFormat,
        colorSpace: LinearSRGBColorSpace,
        internalFormat: 'RGBA8'
      }
    );

    this.glowLayerRenderTarget = new WebGLRenderTarget(
      Math.round(this.resolution.x),
      Math.round(this.resolution.y),
      {
        format: RGBAFormat,
        type: UnsignedByteType,
        colorSpace: LinearSRGBColorSpace,
        internalFormat: 'RGBA8',
        samples: 8
      }
    );

    // 为 testRenderTarget 创建自己的深度贴图
    this.glowLayerRenderTarget.depthBuffer = true;
    // this.glowLayerRenderTarget.stencilBuffer = false;
    // this.glowLayerRenderTarget.depthTexture = new DepthTexture(
    //   Math.round(this.resolution.x),
    //   Math.round(this.resolution.y)
    // );
    // this.glowLayerRenderTarget.depthTexture.type = UnsignedShortType;
    // this.glowLayerRenderTarget.depthTexture.format = DepthFormat;

    // 初始化一下
    this.renderer.setRenderTarget(this.glowLayerRenderTarget);
    // 用于保存深度裁剪后的辉光颜色（被场景遮挡部分置黑）
    this.glowMaskedTarget = new WebGLRenderTarget(
      Math.round(this.resolution.x),
      Math.round(this.resolution.y),
      {
        format: RGBAFormat,
        type: UnsignedByteType,
        colorSpace: LinearSRGBColorSpace,
        internalFormat: 'RGBA8'
      }
    );

    // ===== Quantize to RGBA8 UNORM step (to match legacy pipeline) =====
    // RenderTarget that stores quantized color
    this.quantizeTarget = new WebGLRenderTarget(
      Math.round(this.resolution.x),
      Math.round(this.resolution.y),
      {
        type: UnsignedByteType,
        format: RGBAFormat,
        colorSpace: LinearSRGBColorSpace,
        internalFormat: 'RGBA8'
      }
    );

    // ✅ HalfFloatType 保持线性色彩空间 (默认)
    // this.glowSceneRenderTarget.texture.colorSpace = SRGBColorSpace;

    // 创建一个新的中间渲染目标
    // this.intermediateRenderTarget = new WebGLRenderTarget(resx, resy, {
    //   format: RGBAFormat,
    //   type: FloatType
    // });

    // // 最后一步处理黑色区域的透明度
    // this.alphaOutBlackMaterial = new ShaderMaterial({
    //   uniforms: {
    //     tDiffuse: { value: null },
    //     threshold: { value: 0.01 } // 定义一个阈值
    //   },
    //   vertexShader: `
    //     varying vec2 vUv;
    //     void main() {
    //         vUv = uv;
    //         gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    //     }
    // `,
    //   fragmentShader: `
    //     uniform sampler2D tDiffuse;
    //     float threshold = 0.1;
    //     float smoothness = 0.1;
    //     varying vec2 vUv;
    //     void main() {
    //         vec4 color = texture2D(tDiffuse, vUv);
    //         // 使用阈值判断颜色是否接近黑色
    //         // if (color.r < threshold && color.g < threshold && color.b < threshold) {
    //         //     color.a = 0.0;
    //         // }
    //         // gl_FragColor = color;

    //         // 计算颜色与黑色的距离
    //         float dist = length(color.rgb);
    //         // 根据距离计算透明度，使用平滑的过渡
    //         float alpha = smoothstep(threshold, threshold + smoothness, dist);
    //         color.a *= alpha;
    //         gl_FragColor = color;
    //     }
    // `,
    //   transparent: true
    // });

    // // 创建一个新的 ShaderMaterial 来复制纹理
    // this.copyMaterial = new ShaderMaterial({
    //   uniforms: {
    //     tDiffuse: { value: null }
    //   },
    //   vertexShader: `
    //     varying vec2 vUv;
    //     void main() {
    //         vUv = uv;
    //         gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    //     }
    // `,
    //   fragmentShader: `
    //     uniform sampler2D tDiffuse;
    //     varying vec2 vUv;
    //     void main() {
    //         vec4 color = texture2D(tDiffuse, vUv);
    //         gl_FragColor = color;
    //     }
    // `,
    //   transparent: true // 确保材质是透明的
    // });

    // this.alphaSmoothMaterial = new ShaderMaterial({
    //   uniforms: {
    //     tDiffuse: { value: null }
    //   },
    //   vertexShader: `
    //     varying vec2 vUv;
    //     void main() {
    //         vUv = uv;
    //         gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    //     }
    // `,
    //   fragmentShader: `

    //       varying vec2 vUv;
    // uniform sampler2D tDiffuse;
    // float alphaThreshold = 0.01;
    // float alphaSmoothness = 0.05;

    // void main() {
    //     float alpha = texture2D(tDiffuse, vUv).a;

    //     // 平滑过渡处理透明度
    //     alpha = smoothstep(alphaThreshold, alphaThreshold + alphaSmoothness, alpha);

    //     gl_FragColor = vec4(0.0, 0.0, 0.0, alpha); // 只处理 alpha 通道
    // }
    //   `
    // });

    // this.needsSwap = false;

    this._oldClearColor = new Color();
    this.oldClearAlpha = 1;

    this.basic = new MeshBasicMaterial();
    this.darkMaterial = new MeshBasicMaterial({ color: 0x000000 });

    this.fsQuad = new FullScreenQuad(null);

    this._darkenedObjects = [];
    this.depthOffset = 1;

    // 🔍 调试模式
    this.debugMode = false; // 设置为 true 可以在控制台输出调试信息

    // 灯光缓存与还原
    this._lights = new Set();
    this._lightPrevMasks = new Map();

    // 订阅灯光增删事件，维护内部灯光集合，避免每帧全量遍历
    this._eventManager = opts?.events || opts?.app?.events;
    if (this._eventManager) {
      this._onLightAdded = () => {
        this._lights.clear();
      };
      this._onLightRemoved = () => {
        this._lights.clear();
      };
      this._eventManager.addEventListener(_lightAddedEvent.type, this._onLightAdded);
      this._eventManager.addEventListener(_lightRemovedEvent.type, this._onLightRemoved);
    }

    // Material to round half-float values to 8-bit UNORM
    this.quantizeMaterial = new ShaderMaterial({
      name: 'quantizeMaterial',
      uniforms: {
        tDiffuse: { value: null },
        quantLevels: { value: 255.0 },
        exposure: { value: 1.0 }
      },
      vertexShader: `
        varying vec2 vUv;
        void main(){
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0);
        }
      `,
      fragmentShader: `
        uniform sampler2D tDiffuse;
        uniform float quantLevels;
        uniform float exposure; // 线性域曝光
        varying vec2 vUv;
        // ACES Narkowicz 近似
        vec3 acesFilm(vec3 x){
          const float a = 2.51; const float b = 0.03; const float c = 2.43; const float d = 0.59; const float e = 0.14;
          return clamp((x * (a * x + b)) / (x * (c * x + d) + e), 0.0, 1.0);
        }
        // RGBA8 量化（线性域）
        vec3 toUNormN(vec3 c){
          float q = max(1.0, quantLevels);
          return floor(clamp(c, 0.0, 1.0) * q + 0.5) / q;
        }
        float toUNormNf(float a){
          float q = max(1.0, quantLevels);
          return floor(clamp(a, 0.0, 1.0) * q + 0.5) / q;
        }
        void main(){
          vec4 col = texture2D(tDiffuse, vUv);           // 线性 HDR
          vec3 mapped = acesFilm(col.rgb * max(exposure, 0.0)); // HDR->LDR
          gl_FragColor = vec4(toUNormN(mapped), toUNormNf(col.a));
        }
      `,
      depthTest: false,
      depthWrite: false
    });

    // 深度比较材质：根据 readBuffer 的深度遮挡 testRenderTarget 的颜色
    this.depthCompareMaterial = new ShaderMaterial({
      name: 'depthCompareMaterial',
      uniforms: {
        tColor: { value: null },
        tDepthGlow: { value: null },
        tDepthScene: { value: null },
        depthBias: { value: 1e-5 },
        hasSceneDepth: { value: false }
      },
      vertexShader: `
        varying vec2 vUv;
        void main(){
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0);
        }
      `,
      fragmentShader: `
        uniform sampler2D tColor;
        uniform sampler2D tDepthGlow;
        uniform sampler2D tDepthScene;
        uniform float depthBias;
        uniform bool hasSceneDepth;
        varying vec2 vUv;
        void main(){
          vec4 col = texture2D(tColor, vUv);
          float glowDepth = texture2D(tDepthGlow, vUv).r; // raw depth [0,1]
          if (hasSceneDepth) {
            float sceneDepth = texture2D(tDepthScene, vUv).r; // raw depth [0,1]
            // sceneDepth < glowDepth 表示场景在前方；保留一个可调 bias 以兼容量化误差
            if (sceneDepth + depthBias < glowDepth) {
              gl_FragColor = vec4(0.0, 0.0, 0.0, 1.0);
              return;
            }
          }
          gl_FragColor = col;
        }
      `,
      depthTest: false,
      depthWrite: false,
      transparent: false
    });

    // Runtime toggles for comparing pipelines
    this.useQuantizeForHighpass = true; // if true, high-pass uses quantized texture; else uses readBuffer
    this.quantizeWriteBackEnabled = true; // if true, write quantized color back to readBuffer (keep depth)
    this.quantizeLevels = 255; // default 8-bit
    this.quantizeExposure = 1.0; // default exposure for HDR->LDR in quantizeMaterial
    // window.realBloomPass = this;
    // (Removed) Bloom composite quantize target: keep only pre-highpass 8-bit emulation
  }

  // 兼容传入 layer 掩码或 layer 索引
  _normalizeLayerIndex(layerOrMask) {
    if (typeof layerOrMask === 'number') {
      // 如果是 0..31 的索引，直接返回
      if (layerOrMask >= 0 && layerOrMask < 32) return layerOrMask;
      // 如果是掩码（例如 1 << n），转换为索引
      for (let i = 0; i < 32; i++) {
        if (layerOrMask === 1 << i) return i;
      }
    }
    // 默认返回 0 层
    return 0;
  }

  _updateLightsCache() {
    if (this._lights.size > 0) return;
    // 将场景中的灯光缓存到 _lights，避免每帧全量收集
    this.scene.traverse(obj => {
      if (obj.isLight && !this._lights.has(obj)) {
        this._lights.add(obj);
      }
    });
  }

  _applyBloomLightLayers() {
    this._updateLightsCache();
    const bloomBit = 1 << this._bloomLayerIndex;
    this._lightPrevMasks.clear();
    this._lights.forEach(light => {
      this._lightPrevMasks.set(light, light.layers.mask);
      // 启用辉光层位（保留原有层位）
      // eslint-disable-next-line no-param-reassign
      light.layers.mask |= bloomBit;
    });
  }

  _restoreLightLayers() {
    this._lightPrevMasks.forEach((mask, light) => {
      // eslint-disable-next-line no-param-reassign
      light.layers.mask = mask;
    });
    this._lightPrevMasks.clear();
  }

  logBloomObj() {
    this._darkenedObjects.length = 0;
    this.scene.traverse(obj => {
      if (
        obj.visible &&
        (obj.isMesh || obj.isSprite || obj.isLine || obj.isPoints) &&
        this.camera.layers.test(obj.layers)
      ) {
        // 记录可见性并临时隐藏非辉光对象，以便复用现有深度缓冲
        this._darkenedObjects.push({ object: obj, material: obj.material, visible: obj.visible });
        // 隐藏而不是改材质，防止对 color 造成影响
        // 深度缓冲来自于之前的渲染链路
        // 仅关闭可见性以避免写入颜色
        // 注意：恢复时需还原 visible
        // eslint-disable-next-line no-param-reassign
        // obj.visible = false;
        // console.log(obj);
      }
    });
  }

  restoreNonBloomObjects() {
    for (let i = 0; i < this._darkenedObjects.length; i++) {
      const { object, material, visible } = this._darkenedObjects[i];
      object.material = material;
      // 还原可见性
      // eslint-disable-next-line no-param-reassign
      object.visible = visible !== undefined ? visible : true;
    }
    this._darkenedObjects.length = 0;
  }

  dispose() {
    // 取消事件订阅
    if (this._eventManager) {
      if (this._onLightAdded)
        this._eventManager.removeEventListener(_lightAddedEvent.type, this._onLightAdded);
      if (this._onLightRemoved)
        this._eventManager.removeEventListener(_lightRemovedEvent.type, this._onLightRemoved);
      this._onLightAdded = null;
      this._onLightRemoved = null;
      this._eventManager = null;
    }
    for (let i = 0; i < this.renderTargetsHorizontal.length; i++) {
      this.renderTargetsHorizontal[i].dispose();
    }

    for (let i = 0; i < this.renderTargetsVertical.length; i++) {
      this.renderTargetsVertical[i].dispose();
    }

    this.renderTargetBright.dispose();
    this.glowSceneRenderTarget.dispose();
    if (this.quantizeTarget) this.quantizeTarget.dispose();

    //

    for (let i = 0; i < this.separableBlurMaterials.length; i++) {
      this.separableBlurMaterials[i].dispose();
    }

    this.compositeMaterial.dispose();
    this.blendMaterial.dispose();
    if (this.quantizeMaterial) this.quantizeMaterial.dispose();
    this.basic.dispose();

    //

    this.fsQuad.dispose();
  }

  setSize(width, height) {
    let resx = Math.round(width / 2);
    let resy = Math.round(height / 2);

    this.renderTargetBright.setSize(resx, resy);
    this.glowSceneRenderTarget.setSize(Math.round(width), Math.round(height));
    if (this.glowLayerRenderTarget) {
      this.glowLayerRenderTarget.setSize(Math.round(width), Math.round(height));
      if (this.glowLayerRenderTarget.depthTexture) {
        this.glowLayerRenderTarget.depthTexture.image.width = Math.round(width);
        this.glowLayerRenderTarget.depthTexture.image.height = Math.round(height);
      }
    }
    if (this.glowMaskedTarget) {
      this.glowMaskedTarget.setSize(Math.round(width), Math.round(height));
    }
    if (this.quantizeTarget) {
      this.quantizeTarget.setSize(Math.round(width), Math.round(height));
    }

    for (let i = 0; i < this.nMips; i++) {
      this.renderTargetsHorizontal[i].setSize(resx, resy);
      this.renderTargetsVertical[i].setSize(resx, resy);

      this.separableBlurMaterials[i].uniforms.invSize.value = new Vector2(1 / resx, 1 / resy);

      resx = Math.round(resx / 2);
      resy = Math.round(resy / 2);
    }
  }

  render(renderer, readBuffer, writeBuffer, deltaTime, maskActive) {
    if (this.debugMode) {
      // eslint-disable-next-line no-console
      console.group('🎨 UnrealBloomPass.render()');
      // eslint-disable-next-line no-console
      console.log('strength:', this.strength, 'threshold:', this.threshold, 'radius:', this.radius);
    }

    const oldBackground = this.scene.background;
    this.scene.background = null;

    // 1. 将 readBuffer 内容复制到 writeBuffer，保留原始场景
    this.sceneCopyUniforms.tDiffuse.value = readBuffer.texture;
    this.fsQuad.material = this.sceneCopyMaterial;
    renderer.setRenderTarget(writeBuffer);
    // renderer.state.buffers.color.setMask(true);
    // renderer.state.buffers.depth.setMask(false);
    renderer.clear(true, false, false);
    this.fsQuad.render(renderer);

    const _gl = renderer.getContext();
    // 复用depthRenderBuffer
    const { properties } = renderer;
    const readBufferProperties = properties.get(readBuffer);
    const glowLayerRenderTargetProperties = properties.get(this.glowLayerRenderTarget);
    // glowLayerRenderTargetProperties.__webglDepthbuffer = readBufferProperties.__webglDepthbuffer;
    glowLayerRenderTargetProperties.__webglDepthRenderbuffer =
      readBufferProperties.__webglDepthRenderbuffer;

    // 2. 清空 readBuffer 颜色，保留深度
    renderer.getClearColor(this._oldClearColor);
    this.oldClearAlpha = renderer.getClearAlpha();
    const oldAutoClear = renderer.autoClear;
    // eslint-disable-next-line no-param-reassign
    renderer.autoClear = false;

    renderer.setClearColor(this.clearColor, 1);

    if (maskActive) renderer.state.buffers.stencil.setTest(false);

    // ✅ 渲染辉光对象到 readBuffer（复用其深度缓冲）
    const currentXrEnabled = renderer.xr.enabled;
    const currentShadowAutoUpdate = renderer.shadowMap.autoUpdate;

    // 设置相机只渲染指定图层
    // ✅ 直接设置 mask，而不是使用 set()
    // ✅ 禁用 toneMapping，使用线性色彩空间（与 HalfFloatType 配合）
    renderer.xr.enabled = false;
    renderer.shadowMap.autoUpdate = false;

    // 仅渲染辉光对象：通过相机图层过滤（不再遍历场景）
    const prevCameraLayersMask = this.camera.layers.mask;
    // 只渲染辉光图层
    this.camera.layers.mask = this.layers.mask;
    // 确保灯光也照亮辉光层
    this._applyBloomLightLayers();

    // this.logBloomObj();
    // 将辉光对象渲染进 readBuffer 或 quantizeTarget（保持其深度不变，只更新颜色）
    this.sceneCopyUniforms.tDiffuse.value = null;
    this.fsQuad.material = this.sceneCopyMaterial; // 防止残留状态
    // 渲染辉光层到 testRenderTarget（testRenderTarget 自带 depthTexture）
    renderer.setRenderTarget(this.glowLayerRenderTarget);
    _gl.framebufferRenderbuffer(
      _gl.FRAMEBUFFER,
      _gl.DEPTH_ATTACHMENT,
      _gl.RENDERBUFFER,
      glowLayerRenderTargetProperties.__webglDepthRenderbuffer
    );
    checkFramebufferStatus(_gl);

    renderer.clear(true, false, false);
    renderer.render(this.scene, this.camera);
    renderer.setRenderTarget(null);
    // 恢复相机图层与灯光层
    this.camera.layers.mask = prevCameraLayersMask;
    this._restoreLightLayers();
    if (this.debugMode) {
      // eslint-disable-next-line no-console
      console.log('✓ 渲染辉光对象到 readBuffer（使用相机图层过滤）');
    }

    // 恢复相机图层和渲染器状态
    // this.camera.layers.mask = originalCameraLayersMask;
    renderer.xr.enabled = currentXrEnabled;
    renderer.shadowMap.autoUpdate = currentShadowAutoUpdate;
    // 已通过图层过滤渲染，无需恢复对象可见性
    // this.renderToScreen = true;
    // Render input to screen

    // renderer.state.buffers.color.setMask(true);
    // renderer.state.buffers.depth.setMask(true);
    // if (this.renderToScreen) {
    //   this.fsQuad.material = this.basic;
    //   this.basic.map = readBuffer.texture; // ✅ 使用 layer 渲染结果

    //   renderer.setRenderTarget(null);
    //   renderer.clear();
    //   this.fsQuad.render(renderer);
    // }

    // 旧 RGBA8 UNORM 量化管线保留开关：如不需要可后续整体移除
    // this.quantizeMaterial.uniforms.tDiffuse.value = readBuffer.texture;
    // this.quantizeMaterial.uniforms.quantLevels.value = this.quantizeLevels;
    // this.quantizeMaterial.uniforms.exposure.value = this.quantizeExposure;
    // this.fsQuad.material = this.quantizeMaterial;
    // renderer.setRenderTarget(this.quantizeTarget);
    // renderer.clear();
    // this.fsQuad.render(renderer);

    // 深度合成：用 readBuffer 的深度遮挡 testRenderTarget 的颜色
    this.depthCompareMaterial.uniforms.tColor.value = this.glowLayerRenderTarget.texture;
    this.depthCompareMaterial.uniforms.tDepthGlow.value = this.glowLayerRenderTarget.depthTexture;
    this.depthCompareMaterial.uniforms.tDepthScene.value = readBuffer.depthTexture || null;
    this.depthCompareMaterial.uniforms.hasSceneDepth.value = !!readBuffer.depthTexture;
    // this.depthCompareMaterial.uniforms.tDepthScene.value = null;
    // this.depthCompareMaterial.uniforms.hasSceneDepth.value = false;
    this.fsQuad.material = this.depthCompareMaterial;
    renderer.setRenderTarget(this.glowMaskedTarget);
    renderer.clear();
    this.fsQuad.render(renderer);

    // 1. 从源纹理提取亮区：使用深度裁剪后的辉光贴图
    this.highPassUniforms.tDiffuse.value = this.glowLayerRenderTarget.texture;
    this.highPassUniforms.luminosityThreshold.value = this.threshold;
    this.fsQuad.material = this.materialHighPassFilter;

    renderer.setClearColor(this.clearColor, 0);

    renderer.setRenderTarget(this.renderTargetBright);
    renderer.clear();
    this.fsQuad.render(renderer);

    // 2. Blur All the mips progressively

    let inputRenderTarget = this.renderTargetBright;

    for (let i = 0; i < this.nMips; i++) {
      this.fsQuad.material = this.separableBlurMaterials[i];

      this.separableBlurMaterials[i].uniforms.colorTexture.value = inputRenderTarget.texture;
      this.separableBlurMaterials[i].uniforms.direction.value = UnrealBloomPass.BlurDirectionX;
      renderer.setRenderTarget(this.renderTargetsHorizontal[i]);
      renderer.clear();
      this.fsQuad.render(renderer);

      this.separableBlurMaterials[i].uniforms.colorTexture.value =
        this.renderTargetsHorizontal[i].texture;
      this.separableBlurMaterials[i].uniforms.direction.value = UnrealBloomPass.BlurDirectionY;
      renderer.setRenderTarget(this.renderTargetsVertical[i]);
      renderer.clear();
      this.fsQuad.render(renderer);

      inputRenderTarget = this.renderTargetsVertical[i];
    }

    // 处理透明度，进行过渡处理
    // const alphaOutBlackMaterial = this.alphaSmoothMaterial;
    // alphaOutBlackMaterial.uniforms.alphaTexture.value = readBuffer.texture;
    // alphaOutBlackMaterial.uniforms.alphaThreshold.value = 0.01;
    // alphaOutBlackMaterial.uniforms.alphaSmoothness.value = 0.05;
    // renderer.setRenderTarget(this.intermediateAlphaTarget);
    // renderer.clear();
    // this.fsQuad.material = alphaOutBlackMaterial;
    // this.fsQuad.render(renderer);

    // Composite All the mips

    this.fsQuad.material = this.compositeMaterial;
    this.compositeMaterial.uniforms.bloomStrength.value = this.strength;
    this.compositeMaterial.uniforms.bloomRadius.value = this.radius;
    this.compositeMaterial.uniforms.bloomTintColors.value = this.bloomTintColors;

    renderer.setRenderTarget(this.renderTargetsHorizontal[0]);
    renderer.clear();
    this.fsQuad.render(renderer);

    // 先把辉光对象的基础颜色复制到 glowSceneRenderTarget
    // this.sceneCopyUniforms.tDiffuse.value = this.testRenderTarget.texture;
    // this.fsQuad.material = this.sceneCopyMaterial;
    // renderer.setRenderTarget(this.glowSceneRenderTarget);
    // renderer.clear(true, true, false);
    // this.fsQuad.render(renderer);

    // 将 glowSceneRenderTarget 作为最终的辉光贴图输出给下游（或屏幕）
    if (this.renderToScreen) {
      this.sceneCopyUniforms.tDiffuse.value = this.glowSceneRenderTarget.texture;
      this.fsQuad.material = this.sceneCopyMaterial;
      renderer.setRenderTarget(null);
      this.fsQuad.render(renderer);
    } else {
      // 再把模糊后的辉光结果加亮叠加到 glowSceneRenderTarget
      this.fsQuad.material = this.blendMaterial;
      this.copyUniforms.tDiffuse.value = this.renderTargetsHorizontal[0].texture;
      renderer.setRenderTarget(this.glowLayerRenderTarget);
      this.fsQuad.render(renderer);
    }

    // 把贴图黑色区域转换成透明

    // this.alphaOutBlackMaterial.uniforms.tDiffuse.value = readBuffer.texture;
    // renderer.setRenderTarget(this.intermediateRenderTarget);
    // this.fsQuad.material = this.alphaOutBlackMaterial;
    // renderer.clear();
    // this.fsQuad.render(renderer);

    // // 使用 copyMaterial 将中间渲染目标内容复制回 readBuffer
    // this.copyMaterial.uniforms.tDiffuse.value = this.intermediateRenderTarget.texture;
    // renderer.setRenderTarget(readBuffer);
    // renderer.clear();
    // this.fsQuad.material = this.copyMaterial;
    // this.fsQuad.render(renderer);

    // 将最初保存于 writeBuffer 的完整场景颜色拷贝回 readBuffer，保证后续 pass 的 baseTexture 为完整场景
    // this.sceneCopyUniforms.tDiffuse.value = writeBuffer.texture;
    // this.fsQuad.material = this.sceneCopyMaterial;
    // renderer.setRenderTarget(readBuffer);
    // renderer.clear(false, false, false);
    // this.fsQuad.render(renderer);

    // Restore renderer settings

    // 恢复depthRender绑定
    // renderer.setRenderTarget(readBuffer);
    // _gl.framebufferRenderbuffer(
    //   _gl.FRAMEBUFFER,
    //   _gl.DEPTH_ATTACHMENT,
    //   _gl.RENDERBUFFER,
    //   readBufferProperties.__webglDepthRenderbuffer
    // );

    this.scene.background = oldBackground;

    renderer.setClearColor(this._oldClearColor, this.oldClearAlpha);
    // eslint-disable-next-line no-param-reassign
    renderer.autoClear = oldAutoClear;

    if (this.debugMode) {
      // eslint-disable-next-line no-console
      console.groupEnd();
    }
  }

  // enableBloomAlpha(enableAlpha) {
  //   if (!!this.enableAlpha === enableAlpha) return;
  //   this.enableAlpha = enableAlpha;

  //   // dispose
  //   for (let i = 0; i < this.separableBlurMaterials.length; i++) {
  //     this.separableBlurMaterials[i].dispose();
  //   }

  //   // gaussian blur materials
  //   this.separableBlurMaterials = [];
  //   const kernelSizeArray = [3, 5, 7, 9, 11];
  //   let resx = Math.round(this.resolution.x / 2);
  //   let resy = Math.round(this.resolution.y / 2);

  //   for (let i = 0; i < this.nMips; i++) {
  //     this.separableBlurMaterials.push(this.getSeperableBlurMaterial(kernelSizeArray[i]));

  //     this.separableBlurMaterials[i].uniforms.invSize.value = new Vector2(1 / resx, 1 / resy);

  //     resx = Math.round(resx / 2);

  //     resy = Math.round(resy / 2);
  //   }
  // }

  getSeperableBlurMaterial(kernelRadius) {
    const coefficients = [];

    for (let i = 0; i < kernelRadius; i++) {
      coefficients.push(
        (0.39894 * Math.exp((-0.5 * i * i) / (kernelRadius * kernelRadius))) / kernelRadius
      );
    }

    // const alphaFragShader = `#include <common>
    // 		varying vec2 vUv;
    // 		uniform sampler2D colorTexture;
    // 		uniform vec2 invSize;
    // 		uniform vec2 direction;
    // 		uniform float gaussianCoefficients[KERNEL_RADIUS];

    //     void main() {
    // 			float weightSum = gaussianCoefficients[0];
    // 			vec3 diffuseSum = texture2D( colorTexture, vUv ).rgb * weightSum;
    //       float alphaSum = 0.0;
    // 			for( int i = 1; i < KERNEL_RADIUS; i ++ ) {
    // 				float x = float(i);
    // 				float w = gaussianCoefficients[i];
    // 				vec2 uvOffset = direction * invSize * x;
    // 				vec4 sample1 = texture2D( colorTexture, vUv + uvOffset );
    // 				vec4 sample2 = texture2D( colorTexture, vUv - uvOffset );
    // 				diffuseSum += (sample1.rbg + sample2.rgb) * w;
    //         alphaSum += (sample1.a + sample2.a) * w;
    // 				weightSum += 2.0 * w;
    // 			}
    //       gl_FragColor = vec4(diffuseSum/weightSum, alphaSum/weightSum);
    // 			gl_FragColor = vec4(diffuseSum/weightSum, 1.0);
    //     }`;

    return new ShaderMaterial({
      defines: {
        KERNEL_RADIUS: kernelRadius
      },
      name: `separableBlurMaterial${Math.random()}`,

      uniforms: {
        colorTexture: { value: null },
        invSize: { value: new Vector2(0.5, 0.5) }, // inverse texture size
        direction: { value: new Vector2(0.5, 0.5) },
        gaussianCoefficients: { value: coefficients } // precomputed Gaussian coefficients
      },

      vertexShader: `varying vec2 vUv;
				void main() {
					vUv = uv;
					gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
				}`,

      fragmentShader: `#include <common>
				varying vec2 vUv;
				uniform sampler2D colorTexture;
				uniform vec2 invSize;
				uniform vec2 direction;
				uniform float gaussianCoefficients[KERNEL_RADIUS];

				void main() {
					float weightSum = gaussianCoefficients[0];
					vec3 diffuseSum = texture2D( colorTexture, vUv ).rgb * weightSum;
					for( int i = 1; i < KERNEL_RADIUS; i ++ ) {
						float x = float(i);
						float w = gaussianCoefficients[i];
						vec2 uvOffset = direction * invSize * x;
						vec3 sample1 = texture2D( colorTexture, vUv + uvOffset ).rgb;
						vec3 sample2 = texture2D( colorTexture, vUv - uvOffset ).rgb;
						diffuseSum += (sample1 + sample2) * w;
						weightSum += 2.0 * w;
					}
					gl_FragColor = vec4(diffuseSum/weightSum, 1.0);
				}`
    });
  }

  getCompositeMaterial(nMips) {
    return new ShaderMaterial({
      defines: {
        NUM_MIPS: nMips
      },

      name: 'composermaterial',
      uniforms: {
        blurTexture1: { value: null },
        blurTexture2: { value: null },
        blurTexture3: { value: null },
        blurTexture4: { value: null },
        blurTexture5: { value: null },
        bloomStrength: { value: 1.0 },
        bloomFactors: { value: null },
        bloomTintColors: { value: null },
        bloomRadius: { value: 0.0 }
      },

      vertexShader: `varying vec2 vUv;
				void main() {
					vUv = uv;
					gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
				}`,

      fragmentShader: `varying vec2 vUv;
				uniform sampler2D blurTexture1;
				uniform sampler2D blurTexture2;
				uniform sampler2D blurTexture3;
				uniform sampler2D blurTexture4;
				uniform sampler2D blurTexture5;
				uniform float bloomStrength;
				uniform float bloomRadius;
				uniform float bloomFactors[NUM_MIPS];
				uniform vec3 bloomTintColors[NUM_MIPS];

				float lerpBloomFactor(const in float factor) {
					float mirrorFactor = 1.2 - factor;
					return mix(factor, mirrorFactor, bloomRadius);
				}

				void main() {
					gl_FragColor = bloomStrength * ( lerpBloomFactor(bloomFactors[0]) * vec4(bloomTintColors[0], 1.0) * texture2D(blurTexture1, vUv) +
						lerpBloomFactor(bloomFactors[1]) * vec4(bloomTintColors[1], 1.0) * texture2D(blurTexture2, vUv) +
						lerpBloomFactor(bloomFactors[2]) * vec4(bloomTintColors[2], 1.0) * texture2D(blurTexture3, vUv) +
						lerpBloomFactor(bloomFactors[3]) * vec4(bloomTintColors[3], 1.0) * texture2D(blurTexture4, vUv) +
						lerpBloomFactor(bloomFactors[4]) * vec4(bloomTintColors[4], 1.0) * texture2D(blurTexture5, vUv) );
				}`
    });
  }
}

UnrealBloomPass.BlurDirectionX = new Vector2(1.0, 0.0);
UnrealBloomPass.BlurDirectionY = new Vector2(0.0, 1.0);

export default UnrealBloomPass;
