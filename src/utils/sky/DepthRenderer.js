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
  HalfFloatType
} from 'three';

// import { _onAfterRender } from './index';
import { _onAfterRender } from './const';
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

export default class DepthRenderer extends EventDispatcher {
  constructor(scene, camera, renderer, sky) {
    super();
    this.scene = scene;
    this.camera = camera;
    this.renderer = renderer;
    this.sky = sky;

    this._ignoreMeshList = [];

    this.renderTargetDepth = new WebGLRenderTarget(1, 1, {
      type: HalfFloatType,
      minFilter: LinearFilter,
      magFilter: LinearFilter
    });

    this.depthMaterial = new MeshDepthMaterial();
    this.depthMaterial.depthPacking = RGBADepthPacking; //将深度信息打包到 RGBA 纹理中
    this.depthMaterial.blending = NoBlending;
    this.depthMaterial.onBeforeCompile = shader => {
      // console.log(shader);
      shader.uniforms = UniformsUtils.merge([shader.uniforms, depthShader.uniforms]);
      shader.fragmentShader = /* glsl */ `
varying vec2 vUv;
uniform sampler2D tDepth;
uniform float nearClip;
uniform float farClip;
${shader.fragmentShader}
					`;

      shader.fragmentShader = shader.fragmentShader.replace(
        `void main() {`,
        `
float getDepth( float fragCoordZ ) {
    // float fragCoordZ = unpackRGBAToDepth(texture2D( depthSampler, coord ));  // 0~1 
    float viewZ = perspectiveDepthToViewZ( fragCoordZ, nearClip, farClip );//将深度值转换为视图空间的 z 值。
    return viewZToOrthographicDepth( viewZ, nearClip, farClip );  // 将视图空间深度转换为正交深度值。
}
void main() {
            `
      );

      shader.fragmentShader = shader.fragmentShader.replace(
        `gl_FragColor = packDepthToRGBA( fragCoordZ );`,
        `gl_FragColor = vec4( vec3( getDepth(fragCoordZ), 0.0, 0.0 ), 1.0 );`
      );

      this.uniforms = shader.uniforms;
    };
    this._oldClearColor = new Color();

    this.depthMaterial.onBeforeRender = (renderer, scene, camera, geometry, object, group) => {
      const material = object.material;
      this.depthMaterial.alphaMap = material.alphaMap;
      this.depthMaterial.alphaTest = material.alphaTest;
      this.depthMaterial.map = material.map;

      this.depthMaterial.side = material.side;

      this.depthMaterial.clipShadows = material.clipShadows;
      this.depthMaterial.clippingPlanes = material.clippingPlanes;
      this.depthMaterial.clipIntersection = material.clipIntersection;

      this.depthMaterial.displacementMap = material.displacementMap;
      this.depthMaterial.displacementScale = material.displacementScale;
      this.depthMaterial.displacementBias = material.displacementBias;
      this.depthMaterial.wireframe = material.wireframe;
      this.depthMaterial.transparent = material.transparent;
      this.depthMaterial.opacity = material.opacity;
    };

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

  addIgnoreMeshList(mesh) {
    if ((mesh && mesh.isMesh && !this._ignoreMeshList.includes(mesh)) || mesh.isProxy) {
      this._ignoreMeshList.push(mesh);
    }
  }

  render() {
    const { renderer } = this;
    this.scene.overrideMaterial = this.depthMaterial;

    if (this.uniforms) {
      this.uniforms.nearClip.value = this.camera.near;
      this.uniforms.farClip.value = this.camera.far;
    }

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

    renderer.setRenderTarget(this.renderTargetDepth);
    renderer.clear();
    // if (this.sky) {
    //   this.skyDepthMesh.render(renderer);
    // }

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

  resize(width, height) {
    this.renderTargetDepth.setSize(width, height);
  }

  getDepthMap() {
    return this.renderTargetDepth;
  }
}
