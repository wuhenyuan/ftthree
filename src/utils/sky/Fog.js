import {
  ShaderMaterial,
  WebGLRenderTarget,
  FloatType,
  Color,
  FullScreenQuad,
  Mesh,
  PlaneGeometry
} from 'three';
import { FullScreenQuad } from 'three-stdlib'; // Assuming this is used for fullscreen shader rendering.

class VolumetricFog {
  static LUTDepth = 32;
  static volumetricFogExtinctionScale = 1;
  static volumnStartDistance = Math.max(1, 50);
  static volumnEndDistance = 1000;
  static fogMaxOpacity = 1;

  _volumetricFogLUTMRTs = [];
  get volumetricFogLUTMRTs() {
    return this._volumetricFogLUTMRTs;
  }

  _copyLastLevelMRTWrapper;
  get copyLastLevelMRTWrapper() {
    return this._copyLastLevelMRTWrapper;
  }

  _fogDistributionScale;
  get fogDistributionScale() {
    return this._fogDistributionScale;
  }

  _fogData = [
    { density: 0, heightFalloff: 10 / 1000, heightOffset: 0 },
    { density: 0, heightFalloff: 10 / 1000, heightOffset: 0 }
  ];

  _aerialPerspectiveEnabled = true;

  _sky;
  _fogColor;

  _computeFogVolumnParamsWrapper;
  volumetricFogTempRTT;
  volumetricFogTiledLUT;
  _volumetricFogTempTiledLUT;

  constructor(sky) {
    this._sky = sky;
    this._fogColor = new Color(1, 1, 1); // Assuming `Color` is a utility class.

    this._fogMesh = null;
    this._sunAffects = null;
    this._atmosphereAffects = null;
    this._fogData = [];
    this._fogColor = new Color();
    this._fogMaxOpacity = 0;
    this.exponentialFogColorParameter = new Vector4();
    this._uniforms = {};
    this._samplers = {};

    // Texture size based on render dimensions
    const textureSize = {
      width: Math.ceil(window.innerWidth / 16), // Use actual render width/height if needed
      height: Math.ceil(window.innerHeight / 16)
    };

    // Calculate LUT dimensions
    const a = Math.ceil(Math.sqrt(VolumetricFog.LUTDepth));
    const s = Math.ceil(VolumetricFog.LUTDepth / a);
    const r = 8;

    // Initialize WebGLRenderTargets for various passes
    this.volumetricFogTempRTT = new WebGLRenderTarget(textureSize.width, textureSize.height, {
      type: FloatType,
      depthBuffer: false
    });

    this.volumetricFogTiledLUT = new WebGLRenderTarget(
      textureSize.width * a,
      textureSize.height * s,
      {
        type: FloatType,
        depthBuffer: false
      }
    );

    this._volumetricFogTempTiledLUT = new WebGLRenderTarget(
      textureSize.width * a,
      textureSize.height * s,
      {
        type: FloatType,
        depthBuffer: false
      }
    );

    const mrt = this.createMultiRenderTarget(
      { width: n, height: 0 },
      this.LUTDepth,
      new Array(this.LUTDepth).fill(FloatType),
      new Array(this.LUTDepth).fill(RGBAFormat),
      new Array(8).fill('volumetricFogLUTMRT').map((v, i) => `${v}${i}`)
    );

    this._volumetricFogLUTMRTs.push(mrt);

    let u = this._volumetricFogLUTMRTs[0].texture[0];

    // 纹理包裹方式
    // u.wrapU = QA.CLAMP_ADDRESSMODE, u.wrapV = QA.CLAMP_ADDRESSMODE, u.wrapR = QA.CLAMP_ADDRESSMODE;

    this.volumetricFogLUT = u;

    // Initialize FullScreenQuad and compute shader material
    this._computeFogVolumnParamsWrapper = new FullScreenQuad(
      new ShaderMaterial({
        uniforms: fogVolumn.uniforms,
        fragmentShader: fogVolumn.fragmentShader
      })
    );

    this._computeFogVolumnParamsWrapper.material.onBeforeRender = () => {
      // computeFogVolumnParamsWrapper.uniforms.fogData.value = fogData;
    };

    this._computeFogVolumnParamsWrapper.onApplyObservable.add(() => {
      const v = this._computeFogVolumnParamsWrapper.effect;
      const b = this._sky.sunLight;
      const S = D.activeCamera;
      const g = b.getShadowGenerator();

      // 设置基础参数
      v.setFloat2('tileCount', a, s);
      v.setFloat3('iResolution', n, o, this.LUTDepth);
      v.setVector4('ExponentialFogParameters', this.ExponentialFogParameters);
      v.setVector4('ExponentialFogParameters2', this.ExponentialFogParameters2);
      v.setVector4('ExponentialFogParameters3', this.ExponentialFogParameters3);
      v.setVector4('ExponentialFogColorParameter', this.exponentialFogColorParameter);
      v.setFloat('extinctionScale', this.volumetricFogExtinctionScale);
      v.setTexture('historyTiledLUT', d);
      v.setColor3('volumetricFogColor', this.volumetricFogColor);

      // 计算 jitterOffsets
      let jitterOffsets = [];
      for (let Y = 0; Y < 4; Y++) {
        jitterOffsets.push(this._halton((f - Y) & 1023, 2));
        jitterOffsets.push(this._halton((f - Y) & 1023, 3));
        jitterOffsets.push(this._halton((f - Y) & 1023, 5));
      }
      v.setArray3('jitterOffsets', jitterOffsets);
      f++;

      // 设置太阳光信息
      v.setColor3('sunLightColor', b.diffuse.scale(b.intensity));
      v.setVector3('sunLightDirection', b.direction);

      // 设置相机信息
      v.setVector3('cameraPosition', S.position);

      // 计算体积雾的 Z 坐标参数
      const T = this.volumnStartDistance;
      const q = this.volumnEndDistance;
      const K = (q - T * Math.pow(2, (this.LUTDepth - 1) / this.fogDistributionScale)) / (q - T);
      const y = (1 - K) / T;
      v.setFloat3('gridZParams', y, K, this.fogDistributionScale);

      // 设置矩阵
      v.setMatrix('invertedViewProjection', RA.Invert(S.getTransformationMatrix()));
      v.setMatrix('view', S.getViewMatrix());
      v.setMatrix('projection', S.getProjectionMatrix());

      // 更新历史视图投影矩阵
      v.setMatrix('historyViewProjection', l);
      l = S.getTransformationMatrix();

      // 设置阴影图和阴影变换矩阵
      v.setTexture('shadowMap', g.getShadowMap());
      v.setTexture('shadowMapCSM', g.getShadowMap());
      v.setMatrix('shadowMapTransform', g.getTransformMatrix());

      const F = g.numCascades || 0;
      for (let Y = 0; Y < F; Y++) {
        const shadowMapTransformCSM = g.getCascadeTransformMatrix(Y) || RA.Identity();
        v.setMatrix(`shadowMapTransformCSM${Y}`, shadowMapTransformCSM);
      }

      // 设置视图空间的 frustum Z 值
      const I = g._viewSpaceFrustumsZ || [];
      v.setFloat4('viewSpaceFrustumsZ', I[0] || 0, I[1] || 0, I[2] || 0, I[3] || 0);

      // 设置深度值和级联数
      v.setFloat2('depthValues', b.getDepthMinZ(S), b.getDepthMinZ(S) + b.getDepthMaxZ(S));
      v.setFloat('cascadedNum', F);
    });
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

  // Method to compute volumetric fog effects based on fog parameters

  // Getter and Setter for fogMesh
  get fogMesh() {
    return this._fogMesh;
  }

  // Getter and Setter for sunAffects
  get sunAffects() {
    return this._sunAffects;
  }

  set sunAffects(value) {
    this._sunAffects = value;
  }

  // Getter and Setter for atmosphereAffects
  get atmosphereAffects() {
    return this._atmosphereAffects;
  }

  set atmosphereAffects(value) {
    this._atmosphereAffects = value;
  }

  // Getter for fogData and fog2Data
  get fogData() {
    return this._fogData[0];
  }

  get fog2Data() {
    return this._fogData[1];
  }

  // Getter for fogColor
  get fogColor() {
    return this._fogColor;
  }

  // Setter for fogColor with change detection
  set fogColor(value) {
    if (!this._fogColor.equals(value)) {
      this._fogColor.copyFrom(value);
      this.exponentialFogColorParameter.copyFromFloats(
        this._fogColor.r,
        this._fogColor.g,
        this._fogColor.b,
        1 - this._fogMaxOpacity
      );
    }
  }

  // Getter and Setter for fogMaxOpacity
  get fogMaxOpacity() {
    return this._fogMaxOpacity;
  }

  set fogMaxOpacity(value) {
    if (this._fogMaxOpacity !== value) {
      this._fogMaxOpacity = value;
      this.exponentialFogColorParameter.copyFromFloats(
        this._fogColor.r,
        this._fogColor.g,
        this._fogColor.b,
        1 - this._fogMaxOpacity
      );
    }
  }

  // Getter for uniforms
  get uniforms() {
    return this._uniforms;
  }

  // Getter for samplers
  get samplers() {
    return this._samplers;
  }

  updateUniforms() {
    // Implement the logic to update uniforms here
  }

  // Method to update effects (uniforms)
  updateEffect(e) {
    e.setVector4('ExponentialFogParameters', this.ExponentialFogParameters);
    e.setVector4('ExponentialFogParameters2', this.ExponentialFogParameters2);
    e.setVector4('ExponentialFogParameters3', this.ExponentialFogParameters3);
    e.setVector4('ExponentialFogColorParameter', this.exponentialFogColorParameter);
    e.setVector4('InscatteringLightDirection', this.InscatteringLightDirection);
    e.setVector4('DirectionalInscatteringColor', this.DirectionalInscatteringColor);

    let D = this.volumnStartDistance,
      t = this.volumnEndDistance,
      C = (t - D * Math.pow(2, (this.LUTDepth - 1) / this.fogDistributionScale)) / (t - D),
      r = (1 - C) / D;

    e.setFloat3('gridZParams', r, C, this.fogDistributionScale);
    e.setFloat('lutDepth', this.LUTDepth);
    e.setFloat('volumetricFogEnabled', this.volumetricFogEnabled ? 1 : 0);
  }
}
