import {
  WebGLRenderTarget,
  NearestFilter,
  MeshDepthMaterial,
  Color,
  NoBlending,
  RGBADepthPacking,
  UniformsUtils,
  EventDispatcher,
  FloatType,
  ShaderMaterial,
  LinearFilter,
  HalfFloatType,
  WebGLMultipleRenderTargets,
  ClampToEdgeWrapping,
  RGBAFormat
} from 'three';

// import { _onAfterRender } from './index';
import { _onAfterRender } from '../sky/const';
// import EffectRenderer from './EffectRenderer';
import { FullScreenQuad } from 'three/examples/jsm/postprocessing/Pass.js';

const depthShader = {
  uniforms: {
    nearClip: { value: null },
    farClip: { value: null },
    tDepth: { value: null }
  },
  vertexShader: /* glsl */ ``,
  fragmentShader: /* glsl */ ``
};

export default class DepthNormalRenderer extends EventDispatcher {
  constructor(scene, camera, renderer, sky) {
    super();
    this.scene = scene;
    this.camera = camera;
    this.renderer = renderer;
    this.sky = sky;

    this._enable = true;
    this.depthCounter = 0;
    this.normalCounter = 0;

    this._ignoreMeshList = [];

    this._depthOnlyRT = new WebGLRenderTarget(1, 1, {
      type: HalfFloatType,
      minFilter: NearestFilter,
      magFilter: NearestFilter
    });

    this.currentRenderTarget = this._depthOnlyRT;

    this.baseDepthMaterial = new MeshDepthMaterial();
    this.baseDepthMaterial.depthPacking = RGBADepthPacking; //将深度信息打包到 RGBA 纹理中
    this.baseDepthMaterial.blending = NoBlending;

    this._oldClearColor = new Color();
    this._materialCache = {};
    this.bindOnBeforeCompile(this.baseDepthMaterial);
    this.bindOnBeforeRender(this.baseDepthMaterial);
    this.bindGetCurrentMaterial(this.baseDepthMaterial);
    window.depthRenderer = this;

    // this.skyDepthMaterial = new ShaderMaterial({
    //   fragmentShader: `
    //   varying vec2 vUV;
    //   void main() {
    //     gl_Position = vec4( position.xy, 1.0, 1.0 );
    //   vUV = uv;
    //   `,
    //   vertexShader: `
    //   void main() {
    //     gl_FragColor = vec4( 10000.0, 0.0, 0.0, 1.0 );
    //   }
    //   `
    // });
    // this.skyDepthMesh = new FullScreenQuad(this.skyDepthMaterial);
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

        let cachedMaterial = this._materialCache[key];
        if (cachedMaterial === undefined) {
          cachedMaterial = material.clone();
          this.bindOnBeforeCompile(cachedMaterial);
          this.bindOnBeforeRender(cachedMaterial);
          this._materialCache[key] = cachedMaterial;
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

      return result;
    };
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
      shader.uniforms = UniformsUtils.merge([shader.uniforms, depthShader.uniforms]);
      shader.fragmentShader = /* glsl */ `
        varying vec2 vUv;
        uniform sampler2D tDepth;
        uniform float nearClip;
        uniform float farClip;
        // 是否输出法线
        #ifdef OUTPUT_NORMAL
        varying vec3  vNormalOutput;
        layout(location = 1) out vec4 outNormal;
        #endif
        ${shader.fragmentShader}
            `;

      // 添加输出法线的逻辑
      // 顶点着色器增加 vNormal 输出，但包裹宏
      shader.vertexShader = shader.vertexShader.replace(
        '#include <common>',
        `
        #include <common>
        #ifdef OUTPUT_NORMAL
        varying vec3 vNormalOutput;
        #endif
        `
      );

      shader.vertexShader = shader.vertexShader.replace(
        '#include <beginnormal_vertex>',
        `
    #include <beginnormal_vertex>
    #ifdef OUTPUT_NORMAL
    vNormalOutput = normalMatrix * normal;
    #endif
    `
      );

      shader.fragmentShader = shader.fragmentShader.replace(
        `void main() {`,
        `
          float getDepth( float fragCoordZ ) {
              // float fragCoordZ = unpackRGBAToDepth(texture2D( depthSampler, coord ));  // 0~1
              float viewZ = perspectiveDepthToViewZ( fragCoordZ, nearClip, farClip ); 
              return viewZToOrthographicDepth( viewZ, nearClip, farClip ); 
          }
          void main() {
              `
      );

      shader.fragmentShader = shader.fragmentShader.replace(
        `gl_FragColor = packDepthToRGBA( fragCoordZ );
	#endif`,
        `gl_FragColor = vec4( vec3( getDepth(fragCoordZ), 0.0, 0.0 ), 1.0 );
	#endif
        
        #ifdef OUTPUT_NORMAL
        // 输出法线编码成[0,1]
        vec3 n = normalize(vNormalOutput);
        outNormal = vec4(n * 0.5 + 0.5, 1.0);

        // outNormal = vec4(1.0, 1.0, 1.0, 1.0);
        #endif
        `
      );

      shader.fragmentShader = shader.fragmentShader.replace(
        `#if DEPTH_PACKING == 3200
    uniform float opacity;
  #endif
  `,
        `
          #if DEPTH_PACKING == 3200 || DEPTH_PACKING == 3201
    uniform float opacity;
  #endif
  
          `
      );

      shader.fragmentShader = shader.fragmentShader.replace(
        `#if DEPTH_PACKING == 3200
      diffuseColor.a = opacity;
    #endif`,
        `
          #if DEPTH_PACKING == 3200 || DEPTH_PACKING == 3201
            diffuseColor.a = opacity; 
          #endif
          `
      );

      material.uniforms = shader.uniforms;
    };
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
    // let cloudMeshVisible;
    // let skyMeshVisible;
    // let fogMeshVisible;
    // if (this.sky) {
    //   cloudMeshVisible = this.sky.cloud._cloudMesh.visible;
    //   skyMeshVisible = this.sky._skyMesh.visible;
    //   fogMeshVisible = this.sky.fogMesh;
    //   this.sky.cloud._cloudMesh.visible = false;
    //   this.sky._skyMesh.visible = false;
    //   this.sky.fogMesh.visible = false;
    // }

    const visibilityCache = new Map();
    this._ignoreMeshList.forEach(mesh => {
      visibilityCache.set(mesh, mesh.visible);
      mesh.visible = false;
    });

    renderer.shadowMap.enabled = false;
    renderer.autoClear = false;
    renderer.setClearColor(0xff0000);
    renderer.setClearAlpha(1.0);
    this.scene.background = null;
    this.scene.matrixWorldAutoUpdate = false;

    renderer.setRenderTarget(this.currentRenderTarget);
    renderer.clear();
    // if (this.sky) {
    //   this.skyDepthMesh.render(renderer);
    // }

    if (this._enableNormal) debugger;
    renderer.render(this.scene, this.camera);

    this.scene.overrideMaterial = null;
    renderer.setClearColor(this._oldClearColor);
    renderer.setClearAlpha(oldClearAlpha);
    renderer.autoClear = oldAutoClear;
    this.scene.background = oldBackground;
    this.scene.matrixWorldAutoUpdate = oldMatrixWorldAutoUpdate;
    renderer.shadowMap.enabled = oldShadowMapEnabled;
    // if (this.sky) {
    //   this.sky.cloud._cloudMesh.visible = !!cloudMeshVisible;
    //   this.sky._skyMesh.visible = !!skyMeshVisible;
    //   this.sky.fogMesh == !!fogMeshVisible;
    // }
    visibilityCache.forEach((visible, mesh) => {
      mesh.visible = visible;
    });

    renderer.setRenderTarget(null);

    this.dispatchEvent(_onAfterRender);
  }

  set enable(value) {
    this._enable = value;
  }

  get enable() {
    // 需要深度就启用
    return this._enable && this.enableDepthBuffer;
  }

  set enableDepthBuffer(value) {
    if (this._enableDepthBuffer === value) return;
  }

  get enableDepthBuffer() {
    return this._enableDepthBuffer;
  }

  set enableNormalBuffer(value) {
    if (this._enableNormal === value) return;
    this._setOutputNormal(value);
    // 切换成mrt
    this._switch(value);
  }

  _createMRT() {
    const mrt = new WebGLMultipleRenderTargets(this._widht ?? 1, this._height ?? 1, 2);
    mrt.depthBuffer = false;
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
    mrt.texture[0].name = 'depthTexture';
    mrt.texture[1].name = 'normalTexture';
    return mrt;
  }

  _switch(enable) {
    // todo 延迟几针渲染好像没什么用
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        if (enable) {
          this._depthOnlyRT = this.currentRenderTarget;
          if (!this._depthNormalMRT) {
            this._depthNormalMRT = this._createMRT();
          }
          this.currentRenderTarget = this._depthNormalMRT;
        } else {
          // 切换renderTarget
          this.currentRenderTarget = this._depthOnlyRT;
        }
      });
    });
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
    this._materialCache = {};
  }

  resize(width, height) {
    this._widht = width;
    this._height = height;
    // this.currentRenderTarget.setSize(width, height);
    this._depthOnlyRT.setSize(width, height);
    this._depthNormalMRT?.setSize(width, height);
  }

  // 请求深度图渲染
  requestDepth() {
    this.depthCounter++;
    this.updateRenderState();
  }

  // 释放深度图渲染
  releaseDepth() {
    if (this.depthCounter > 0) {
      this.depthCounter--;
      this.updateRenderState();
    } else {
      console.warn('Depth counter is already at zero.');
    }
  }

  // 请求法线图渲染
  requestNormal() {
    this.normalCounter++;
    this.updateRenderState();
  }

  // 释放法线图渲染
  releaseNormal() {
    if (this.normalCounter > 0) {
      this.normalCounter--;
      this.updateRenderState();
    } else {
      console.warn('Normal counter is already at zero.');
    }
  }

  updateRenderState() {
    // if (this.renderDepth !== newRenderDepth) {
    //   this.renderDepth = newRenderDepth;
    //   console.log(`Depth Rendering: ${this.renderDepth ? 'Enabled' : 'Disabled'}`);
    // }

    // if (this.renderNormals !== newRenderNormals) {
    //   this.renderNormals = newRenderNormals;
    //   console.log(`Normal Rendering: ${this.renderNormals ? 'Enabled' : 'Disabled'}`);
    // }

    this.enableDepthBuffer = this.depthCounter > 0;
    this.enableNormalBuffer = this.normalCounter > 0;
  }

  getDepthMap() {
    // return this.currentRenderTarget;
    return this._enableNormal ? this._depthNormalMRT?.texture?.[0] : this._depthOnlyRT.texture;
  }

  getNormalMap() {
    return this._depthNormalMRT?.texture?.[1];
  }
}
