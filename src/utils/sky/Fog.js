import {
  ShaderMaterial,
  WebGLRenderTarget,
  FloatType,
  Color,
  RepeatWrapping,
  Vector2,
  Vector3,
  Vector4,
  Matrix4,
  RGBAFormat,
  WebGLMultipleRenderTargets,
  LinearFilter,
  GLSL3,
  ClampToEdgeWrapping,
  NoBlending,
  MathUtils
} from 'three';
import { FullScreenQuad } from 'three/examples/jsm/postprocessing/Pass';
import {
  fogUniforms,
  fogFragmentShader,
  fogMaterialUniforms,
  volumetricFogIntegrationUniforms,
  fogMaterialFragmentShader,
  volumetricFogIntegrationFragmentShader
} from './shader/fog';
import MultiRenderTarget3D from './renderTarget/MultiRenderTarget3D';

import { transmittance, multiScattering } from './shader/atmosphere';
import { vertexShader } from './shader/common';
export default class VolumetricFog {
  static LUTScale = 16;
  static minStartDistance = 1;
  static MAX_DRAW_BUFFERS = 8; // webgl2.0支持的最大drawbuffers数量

  constructor(sky) {
    this._sky = sky;
    this._enabled = false;
    this.scene = this._sky.scene;
    this.camera = this._sky.camera;
    this.renderer = this._sky.renderer;
    this._fogDistributionScale = 32;
    this._volumnStartDistance = 1;
    this._volumnEndDistance = 10000;
    this._volumetricFogEnabled = true;
    this.volumetricFogExtinctionScale = 5.1; // 消光范围
    this.volumetricFogColor = new Color('#1fd76d');
    this.LUTDepth = 256;
    this._LUTWidth = Math.ceil(window.innerWidth / VolumetricFog.LUTScale);
    this._LUTHeight = Math.ceil(window.innerHeight / VolumetricFog.LUTScale);
    this._tileColumnCount = Math.ceil(Math.pow(this.LUTDepth, 0.5));
    this._tileRowCount = this.LUTDepth / this._tileColumnCount;
    this._tempRTT = null;
    this._tiledVolumetricFogLUT = null;
    this._tempTiledVolumetricFogLUT = null;
    this._volumetricFogLUTMRTs = [];
    this._volumetricFogLUT = null;
    this._computeFogVolumnParamsWrapper = null;
    this._copyWrapper = null;
    this._copyLastLevelMRTWrapper = null;
    this._volumetricFogIntegrationWrapper = null;
    this._fogMesh = null;
    this._sunAffects = true;
    this._atmosphereAffects = true;

    // 初始化雾数据
    this._fogData = [
      { density: 0, heightFalloff: 0.01, heightOffset: 0 },
      { density: 0, heightFalloff: 0.01, heightOffset: 0 }
    ];

    // 初始化颜色和透明度
    this._fogColor = new Color('#fe0032');
    this._fogMaxOpacity = 0.5;

    this.fogStartDistance = 0;
    this.fogCutoffDistance = 0;

    // 初始化指数雾颜色参数
    this.exponentialFogColorParameter = new Vector4(
      this._fogColor.r,
      this._fogColor.g,
      this._fogColor.b,
      1 - this._fogMaxOpacity
    );

    this.fogMaxObserverHeightDifference = 65536;
    this.DirectionalInscatteringExponent = 4;
    this.DirectionalInscatteringStartDistance = 0;
    this.DirectionalInscatteringLuminance = new Color(0, 0, 0);
    this.FullyDirectionalInscatteringColorDistance = 100000;
    this.NonDirectionalInscatteringColorDistance = 1000;

    // 初始化雾参数
    this.ExponentialFogParameters = new Vector4();
    this.ExponentialFogParameters2 = new Vector4();
    this.ExponentialFogParameters3 = new Vector4();
    this.InscatteringLightDirection = new Vector4();
    this.DirectionalInscatteringColor = new Vector4();
    // this.fogColor = new Color(1, 1, 1);

    // 初始化雾参数数组
    this.CollapsedFogParameter = [];

    this._uniforms = {};
    this._samplers = {};

    // VFogTempRTT
    this._tempRTT = new WebGLRenderTarget(this._LUTWidth, this._LUTHeight, {
      type: FloatType,
      depthBuffer: false
    });

    this._tiledVolumetricFogLUT = new WebGLRenderTarget(
      this._LUTWidth * this._tileColumnCount,
      this._LUTHeight * this._tileRowCount,
      {
        type: FloatType,
        depthBuffer: false
      }
    );

    this._tempTiledVolumetricFogLUT = new WebGLRenderTarget(
      this._LUTWidth * this._tileColumnCount,
      this._LUTHeight * this._tileRowCount,
      {
        type: FloatType,
        depthBuffer: false
      }
    );

    const { size } = sky.app;
    this.aerialPerspectivePassLUT = new WebGLRenderTarget(1, 1, {
      format: RGBAFormat,
      type: FloatType,
      depthBuffer: false,
      wrapS: ClampToEdgeWrapping,
      wrapT: ClampToEdgeWrapping,
      minFilter: LinearFilter,
      magFilter: LinearFilter
    });

    this.aerialPerspectivePassLUT.setSize(window.innerWidth, window.innerHeight);

    let webglTexture;
    let textureCount = VolumetricFog.MAX_DRAW_BUFFERS;
    // 32 个 MRT
    for (let t = 0; t * VolumetricFog.MAX_DRAW_BUFFERS < this.LUTDepth; t++) {
      const mrt = new MultiRenderTarget3D(this._LUTWidth, this._LUTHeight, this.LUTDepth, t, {
        renderer: this._sky.renderer,
        textureCount,
        webglTexture
      });
      if (!webglTexture) webglTexture = mrt.webglTexture;
      this._volumetricFogLUTMRTs.push(mrt);
    }

    this.volumetricFogLUT = this._volumetricFogLUTMRTs[0].texture;

    // // 32 个 MRT
    // for (let t = 0; t * VolumetricFog.MAX_DRAW_BUFFERS < this.LUTDepth; t++) {
    //   const mrt = this.createMultiRenderTarget(
    //     { width: this._LUTWidth, height: this._LUTHeight },
    //     VolumetricFog.MAX_DRAW_BUFFERS,
    //     new Array(VolumetricFog.MAX_DRAW_BUFFERS).fill(FloatType),
    //     new Array(VolumetricFog.MAX_DRAW_BUFFERS).fill(RGBAFormat),
    //     new Array(VolumetricFog.MAX_DRAW_BUFFERS)
    //       .fill('volumetricFogLUTMRT')
    //       .map((v, i) => `${v}${i}`)
    //   );

    //   this._volumetricFogLUTMRTs.push(mrt);
    // }

    // // 共享纹理
    // let e = this._volumetricFogLUTMRTs[0].texture[0];

    // // 遍历所有的 32 mrt ,分配共享纹理
    // for (let u = 0; u * VolumetricFog.MAX_DRAW_BUFFERS < this.LUTDepth; u++) {
    //   let c = this._volumetricFogLUTMRTs[u];
    //   //在第一个渲染目标中，从第二个纹理（索引1）开始，因为第一个纹理已经保存在 e 中
    //   for (let p = u === 0 ? 1 : 0; p < VolumetricFog.MAX_DRAW_BUFFERS; p++) {
    //     c.texture[p] = e;
    //   }
    // }

    // this.volumetricFogLUT = webglTexture.texture;
    // this.volumetricFogLUT = new Data3DTexture(
    //   new Float32Array(this.LUTDepth * this.LUTDepth * this.LUTDepth * 4),
    //   {}
    // );

    console.log('volumetricFogLUT', this.volumetricFogLUT);
    console.log('webglTexture', webglTexture);

    // this._fogMesh = new Mesh(getFSGeometry());
    this._fogMesh = new FullScreenQuad();
    // this.scene.add(this._fogMesh);

    // Initialize FullScreenQuad and compute shader material
    this._computeFogVolumnParamsWrapper = new FullScreenQuad(
      new ShaderMaterial({
        name: '_computeFogVolumnParamsWrapper',
        uniforms: fogUniforms,
        vertexShader,
        fragmentShader: fogFragmentShader
      })
    );

    let a = 0;
    // let jitterOffset = new Vector3();
    this._previousViewProjectionMatrix = new Matrix4(); // 上一帧的
    this._computeFogVolumnParamsWrapper.material.onBeforeRender = () => {
      fogUniforms.lutDepth.value = this.LUTDepth;
      fogUniforms.tileCount.value = new Vector2(this._tileColumnCount, this._tileRowCount);
      fogUniforms.uResolution.value = new Vector3(this._LUTWidth, this._LUTHeight, this.LUTDepth);
      fogUniforms.ExponentialFogParameters.value = this.ExponentialFogParameters;
      fogUniforms.ExponentialFogParameters2.value = this.ExponentialFogParameters2;
      fogUniforms.ExponentialFogParameters3.value = this.ExponentialFogParameters3;
      fogUniforms.ExponentialFogColorParameter.value = this.exponentialFogColorParameter;
      fogUniforms.InscatteringLightDirection.value = this.InscatteringLightDirection;
      fogUniforms.extinctionScale.value = this.volumetricFogExtinctionScale;
      fogUniforms.historyTiledLUT.value = this._tempTiledVolumetricFogLUT.texture;
      fogUniforms.volumetricFogColor.value = this.volumetricFogColor;
      fogUniforms.fogColor.value = this._sky.app.skyManager.weatherGlobalConfig.fogs.fogColor;
      // fogUniforms.fogColor.value = this.volumetricFogColor;

      const jitterOffsets = [];
      for (let i = 0; i < 4; i++) {
        const offset = (a - i) & 1023;
        jitterOffsets.push(this._halton(offset, 2));
        jitterOffsets.push(this._halton(offset, 3));
        jitterOffsets.push(this._halton(offset, 5));
      }

      fogUniforms.jitterOffsets.value = jitterOffsets;
      a++;
      fogUniforms.sunLightColor.value = this._sky.sunColor;
      fogUniforms.sunLightDirection.value = this._sky.sunDirection;
      fogUniforms.cameraPos.value = this.camera.position;

      const T = this._volumnStartDistance;
      const q = this._volumnEndDistance;

      const K = (q - T * Math.pow(2, (this.LUTDepth - 1) / this._fogDistributionScale)) / (q - T);
      const y = (1 - K) / T;
      fogUniforms.gridZParams.value = new Vector3(y, K, this._fogDistributionScale);

      const viewMatrix = this.camera.matrixWorldInverse;
      const projectionMatrix = this.camera.projectionMatrix;

      const viewProjectionMatrix = new Matrix4().multiplyMatrices(projectionMatrix, viewMatrix);
      const invertedViewProjectionMatrix = new Matrix4().copy(viewProjectionMatrix).invert();
      fogUniforms.invertedViewProjection.value = invertedViewProjectionMatrix;
      fogUniforms.view.value = viewMatrix;
      fogUniforms.projection.value = projectionMatrix;

      fogUniforms.shadowMap.value = this._sky.sunLight.shadow.map;
      fogUniforms.shadowMapCSM.value = this._sky.sunLight.shadow.map;
      fogUniforms.shadowMapTransform.value = this._sky.sunLight.shadow.matrix;
      fogUniforms.shadowMapTransformCSM0.value = this._sky.sunLight.shadow.matrix;
      fogUniforms.shadowMapTransformCSM1.value = this._sky.sunLight.shadow.matrix;
      fogUniforms.shadowMapTransformCSM2.value = this._sky.sunLight.shadow.matrix;
      fogUniforms.shadowMapTransformCSM3.value = this._sky.sunLight.shadow.matrix;

      const viewSpaceFrustumsZ = [
        -this.camera.far, // Three.js uses negative Z for far plane
        -this.camera.far * Math.pow(this.camera.near / this.camera.far, 1 / 3),
        -this.camera.far * Math.pow(this.camera.near / this.camera.far, 2 / 3),
        -this.camera.near
      ];

      fogUniforms.viewSpaceFrustumsZ.value = viewSpaceFrustumsZ;
      fogUniforms.depthValues.value = new Vector2(
        -this.camera.far, // Use negative values for Three.js
        this.camera.far - this.camera.near
      );
      // fogUniforms.depthValues.value = new Vector2(this.camera.near, this.camera.far);
      fogUniforms.cascadedNum.value = 0;

      // const historyViewProjectionMatrix = new Matrix4().copy(viewProjectionMatrix)
      // const historyViewProjectionMatrix = new Matrix4().multiplyMatrices(
      //   this.camera.projectionMatrix,
      //   this.camera.matrixWorldInverse
      // );
      fogUniforms.historyViewProjection.value.copy(this._previousViewProjectionMatrix);
      this._previousViewProjectionMatrix.multiplyMatrices(
        this.camera.projectionMatrix,
        this.camera.matrixWorldInverse
      );

      // fogUniforms.historyViewProjection.value = new Matrix4().identity(); // 临时测试
    };

    // **你需要在渲染循环的其他地方添加类似以下的代码（示例）：**
    // // 例如，在一个 afterRender 回调中或者主渲染函数的末尾
    // updatePreviousMatrix() {
    //   const currentViewMatrix = this.camera.matrixWorldInverse;
    //   const currentProjectionMatrix = this.camera.projectionMatrix;
    //   this._previousViewProjectionMatrix.multiplyMatrices(currentProjectionMatrix, currentViewMatrix);
    // }

    this._copyLastLevelMRTWrapper = new FullScreenQuad(
      new ShaderMaterial({
        uniforms: {
          z: { value: 0 },
          lut: { value: null }
        },
        name: '_copyLastLevelMRTWrapper',
        vertexShader,
        fragmentShader: `
          precision highp sampler3D;
          varying vec2 vUV;
          uniform sampler3D lut;
          uniform float z;

          void main() {
            gl_FragColor = texture( lut, vec3( vUV, z ) );
          }
          `
      })
    );

    this._copyLastLevelMRTWrapper.material.onBeforeRender = () => {
      this._copyLastLevelMRTWrapper.material.uniforms.lut.value = this.volumetricFogLUT;
      // this._copyLastLevelMRTWrapper.material.uniforms.z.value = 0;
    };

    this._volumetricFogIntegrationWrapper = new FullScreenQuad(
      new ShaderMaterial({
        uniforms: volumetricFogIntegrationUniforms,
        // vertexShader: `
        // attribute vec3 position;
        // attribute vec2 uv;
        // varying vec2 vUv;
        // void main() {
        // // vUv = position.xy * 0.5 + 0.5;
        // vUv = uv;
        // gl_Position = vec4(position, 1.0);
        // }
        // `,
        glslVersion: GLSL3,
        vertexShader,
        fragmentShader: volumetricFogIntegrationFragmentShader
      })
    );

    this._volumetricFogIntegrationWrapper.material.onBeforeRender = () => {
      // volumetricFogIntegrationUniforms.sliceOffset.value = 0;

      volumetricFogIntegrationUniforms.tileCount.value = new Vector2(
        this._tileColumnCount,
        this._tileRowCount
      );
      volumetricFogIntegrationUniforms.uResolution.value = new Vector3(
        this._LUTWidth,
        this._LUTHeight,
        this.LUTDepth
      );

      const startDistance = this._volumnStartDistance;
      const endDistance = this._volumnEndDistance;
      const lutScaleFactor = Math.pow(2, (this.LUTDepth - 1) / this._fogDistributionScale);
      // 计算x和f的值
      const x = (endDistance - startDistance * lutScaleFactor) / (endDistance - startDistance);
      const f = (1 - x) / startDistance;

      volumetricFogIntegrationUniforms.gridZParams.value = new Vector3(
        f,
        x,
        this._fogDistributionScale
      );

      const viewMatrix = this.camera.matrixWorldInverse;
      const projectionMatrix = this.camera.projectionMatrix;

      const viewProjectionMatrix = new Matrix4().multiplyMatrices(projectionMatrix, viewMatrix);
      const invertedViewProjectionMatrix = new Matrix4().copy(viewProjectionMatrix).invert();
      volumetricFogIntegrationUniforms.invertedViewProjection.value = invertedViewProjectionMatrix;
      volumetricFogIntegrationUniforms.projection.value = projectionMatrix;
      volumetricFogIntegrationUniforms.tiledVolumetricFogLUT.value =
        this._tiledVolumetricFogLUT.texture;
    };

    this._copyWrapper = new FullScreenQuad(
      new ShaderMaterial({
        uniforms: {
          textureSampler: { value: null }
        },
        name: '_copyWrapper',
        vertexShader,
        fragmentShader: `
              varying vec2 vUV;
              uniform sampler2D textureSampler;

              void main() {
                gl_FragColor = texture2D( textureSampler, vUV );
              }
          `
      })
    );

    this._copyWrapper.material.onBeforeRender = () => {
      this._copyWrapper.material.uniforms.textureSampler.value =
        this._tiledVolumetricFogLUT.texture;
    };

    this.createFogMaterial();
  }

  createFogMaterial() {
    this.fogMaterial = new ShaderMaterial({
      uniforms: fogMaterialUniforms,
      name: 'fogMaterial',
      vertexShader: `
        // attribute vec3 position;
        // attribute vec2 uv;
        varying vec2 vUV;
        void main() {
          gl_Position = vec4( position.xy, 1.0, 1.0 );
          vUV = uv;
        }`,
      fragmentShader: fogMaterialFragmentShader,
      depthTest: false,
      depthWrite: false,
      //       fragmentShader: `
      //   void main() {
      //   // gl_FragColor = vec4(0.0, 0.0, 0.0, 1.0); // RGBA: 黑+不透明
      //   gl_FragColor = vec4(1.0);
      // }`
      // needAlphaBlending:false
      // alphaMode: ALPHA_PREMULTIPLIED
      blending: NoBlending // 常规透明混合s
    });

    this.fogMesh.material = this.fogMaterial;

    this.fogMaterial.onBeforeRender = () => {
      this.updateUniforms();
    };
  }

  createMultiRenderTarget(size, count, types, formats, names, generateDepthBuffer = false) {
    const renderTarget = new WebGLMultipleRenderTargets(size.width, size.height, count);

    renderTarget.depthBuffer = generateDepthBuffer;

    for (let i = 0, il = renderTarget.texture.length; i < il; i++) {
      renderTarget.texture[i].name = names[i];

      renderTarget.texture[i].format = formats[i];
      renderTarget.texture[i].type = types[i];

      renderTarget.texture[i].minFilter = LinearFilter;
      renderTarget.texture[i].magFilter = LinearFilter;
      renderTarget.texture[i].unpackAlignment = 1;
      renderTarget.texture[i].wrapS = renderTarget.texture[i].wrapT = RepeatWrapping;
      renderTarget.texture[i].needsUpdate = true;
    }

    return renderTarget;
  }

  _halton(index, base) {
    let result = 0;
    let fraction = 1 / base;

    while (index > 0) {
      result += (index % base) * fraction;
      index = Math.floor(index / base);
      fraction /= base;
    }

    return result;
  }

  get volumetricFogLUT() {
    return this._volumetricFogLUT;
  }

  set volumetricFogLUT(value) {
    this._volumetricFogLUT = value;
  }

  get fogMesh() {
    return this._fogMesh;
  }

  get sunAffects() {
    return this._sunAffects;
  }

  set sunAffects(value) {
    this._sunAffects = value;
  }

  get atmosphereAffects() {
    return this._atmosphereAffects;
  }

  set atmosphereAffects(value) {
    this._atmosphereAffects = value;
  }

  get fogData() {
    return this._fogData[0];
  }

  get fog2Data() {
    return this._fogData[1];
  }

  get fogColor() {
    return this._fogColor;
  }

  set fogColor(value) {
    return (this._fogColor = value);
  }

  get fogMaxOpacity() {
    return this._fogMaxOpacity;
  }

  set fogMaxOpacity(value) {
    this._fogMaxOpacity = value;
  }

  get uniforms() {
    return this._uniforms;
  }

  get samplers() {
    return this._samplers;
  }

  set enabled(state) {
    this._enabled = !!state;
    this._fogMesh.visible = !!state;
  }

  get enabled() {
    return this._enabled;
  }

  updateUniforms() {
    fogMaterialUniforms.uResolution.value = this._sky._skyResolution;
    fogMaterialUniforms.aerialPerspectiveEnabled.value =
      this._sky.atmosphere.modelAerialPerspectiveEnabled;
    fogMaterialUniforms.cameraPos.value = this.camera.position;
    fogMaterialUniforms.cameraTarget.value = this._sky.cameraTarget;
    fogMaterialUniforms.cameraUp.value = this.camera.up;
    // fogMaterialUniforms.cameraBeta.value = ???
    fogMaterialUniforms.cameraFov.value = MathUtils.degToRad(this.camera.fov);
    fogMaterialUniforms.mainLightDirection.value = this._sky.mainLightDirection;
    fogMaterialUniforms.mainLightIntensity.value = this._sky.mainLightIntensity;
    fogMaterialUniforms.sunColor.value = this._sky.sunColor;
    fogMaterialUniforms.SunOnGroundColor.value = this._sky.sunLight.color;
    fogMaterialUniforms.cameraClip.value = this._sky.cameraClip;

    const viewMatrix = this.camera.matrixWorldInverse;
    const projectionMatrix = this.camera.projectionMatrix;

    const viewProjectionMatrix = new Matrix4().multiplyMatrices(projectionMatrix, viewMatrix);
    const invertedViewProjectionMatrix = new Matrix4().copy(viewProjectionMatrix).invert();
    fogUniforms.invertedViewProjection.value = invertedViewProjectionMatrix;

    // lut
    fogMaterialUniforms.aerialPerspectiveLUT.value = this._sky.atmosphere.aerialPerspectiveLUT;
    fogMaterialUniforms.tSampler.value = this._sky.atmosphere.transmittanceLUT.texture;
    fogMaterialUniforms.msSampler.value = this._sky.atmosphere.multiScatteringLUT.texture;
    // fogMaterialUniforms.depthSampler.value = this._sky._halfDepthMap.texture; // 深度renderer
    fogMaterialUniforms.depthSampler.value = this._sky.depthRenderer.getLinearDepthTexture();
    this._sky.atmosphere.updateScatteringUniforms(transmittance.uniforms);
    this._sky.updateCommonUniforms(multiScattering.uniforms);

    this.updateEffect(fogMaterialUniforms);

    fogMaterialUniforms.uDistantSkyLut.value = this._sky.atmosphere.distantSkyLUT.texture;
    fogMaterialUniforms.volumetricFogLUT.value = this.volumetricFogLUT;
    fogMaterialUniforms.viewProjectionForFog.value = viewProjectionMatrix;
  }

  updateEffect(e) {
    e.ExponentialFogParameters.value = this.ExponentialFogParameters;
    e.ExponentialFogParameters2.value = this.ExponentialFogParameters2;
    e.ExponentialFogParameters3.value = this.ExponentialFogParameters3;
    e.fogColor.value = this.fogColor;
    e.ExponentialFogColorParameter.value = this.exponentialFogColorParameter;
    e.InscatteringLightDirection.value = this.InscatteringLightDirection;
    e.DirectionalInscatteringColor.value = this.DirectionalInscatteringColor;

    let D = this._volumnStartDistance,
      t = this._volumnEndDistance,
      C = (t - D * Math.pow(2, (this.LUTDepth - 1) / this._fogDistributionScale)) / (t - D),
      r = (1 - C) / D;

    e.gridZParams.value = new Vector3(r, C, this._fogDistributionScale);
    e.lutDepth.value = this.LUTDepth;
    e.volumetricFogEnabled.value = this._volumetricFogEnabled ? 1 : 0;
  }

  _disposeTextures() {
    this._tempRTT.dispose();
    this._tiledVolumetricFogLUT.dispose();
    this._tempTiledVolumetricFogLUT.dispose();
    this._volumetricFogLUTMRTs.forEach(mrt => mrt.dispose());
  }
}

Object.defineProperties(VolumetricFog.prototype, {
  update: {
    value: function () {
      if (this.enabled) {
        if (!this.volumetricFogEnabled) {
          this._disposeTextures();
          return;
        }
        this._LUTHeight = Math.ceil(this._sky._skyResolution.y / VolumetricFog.LUTScale);
        this._LUTWidth = Math.ceil(this._sky._skyResolution.x / VolumetricFog.LUTScale);
        this._tileColumnCount = Math.ceil(Math.pow(this.LUTDepth, 0.5));
        this._tileRowCount = this.LUTDepth / this._tileColumnCount;

        this.updateUniforms?.();
      }
    },
    writable: false
  },
  render: {
    value: function () {
      // if (this.enabled) {
      // this._sky.effectRenderer.render(
      //   this._computeFogVolumnParamsWrapper,
      //   this._tiledVolumetricFogLUT
      // );
      // this._sky.effectRenderer.render(this.fogMesh, this.aerialPerspectivePassLUT);

      this._sky.effectRenderer.render(
        this._computeFogVolumnParamsWrapper,
        this._tiledVolumetricFogLUT
      );

      this._sky.effectRenderer.render(this._copyWrapper, this._tempTiledVolumetricFogLUT);

      for (let i = 0; i < 32; i++) {
        volumetricFogIntegrationUniforms.sliceOffset.value = i * VolumetricFog.MAX_DRAW_BUFFERS;
        if (i !== 0) {
          volumetricFogIntegrationUniforms.lastSliceSampler.value = this._tempRTT.texture;
        }

        this._sky.effectRenderer.renderToMultiRenderTarget3D(
          this._volumetricFogIntegrationWrapper,
          this._volumetricFogLUTMRTs[i]
        );

        this._copyLastLevelMRTWrapper.material.uniforms.lut.value = this.volumetricFogLUT;
        this._copyLastLevelMRTWrapper.material.uniforms.z.value = (i * 8 + 7) / this.LUTDepth;
        this._sky.effectRenderer.render(this._copyLastLevelMRTWrapper, this._tempRTT);
      }

      this.volumetricFogLUT = this._volumetricFogLUTMRTs[0].texture;
      this._sky.app.skyManager.weatherGlobalConfig.fogs.volumetricFogLUT = this.volumetricFogLUT;

      // 更新32个mrt
      // for (let i = 0; i < this._volumetricFogLUTMRTs.length; i++) {
      //   let currentTarget = this._volumetricFogLUTMRTs[i];
      //   // this._volumetricFogIntegrationWrapper.material.onBeforeRender = () => {
      //   volumetricFogIntegrationUniforms.sliceOffset.value = i * VolumetricFog.MAX_DRAW_BUFFERS;
      //   if (i !== 0) {
      //     volumetricFogIntegrationUniforms.lastSliceSampler.value = this._tempRTT.texture;
      //   }
      //   // 执行体积雾积分渲染
      //   // this._sky.effectRenderer.render(this._volumetricFogIntegrationWrapper, currentTarget);
      //   this._sky.effectRenderer.renderToMultiRenderTarget3D(
      //     this._volumetricFogIntegrationWrapper,
      //     currentTarget
      //   );

      // this._copyLastLevelMRTWrapper.material.uniforms.lut.value = this.volumetricFogLUT;
      //   this._copyLastLevelMRTWrapper.material.uniforms.z.value = (i * 8 + 7) / this.lutDepth;
      //   this._sky.effectRenderer.render(this._copyLastLevelMRTWrapper, this._tempRTT);

      // this._sky.app.skyManager.weatherGlobalConfig.fogs.volumetricFogLUT =
      // this.volumetricFogLUT;
      // };
      // }

      // 设置最后一级LUT的拷贝参数

      // this._copyLastLevelMRTWrapper.material.onBeforeRender = () => {};

      // this._sky.weatherGlobalConfig.fogs.volumetricFogLUT = this.volumetricFogLUT;
      // }
    },
    writable: false
  }
});
