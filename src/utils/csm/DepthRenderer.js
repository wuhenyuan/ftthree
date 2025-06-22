import {
  WebGLRenderTarget,
  NearestFilter,
  MeshDepthMaterial,
  Color,
  NoBlending,
  RGBADepthPacking,
  EventDispatcher
} from 'three';
import { _onAfterRender } from '../sky/const';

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

    this.renderTargetDepth = new WebGLRenderTarget(1, 1, {
      minFilter: NearestFilter,
      magFilter: NearestFilter
    });

    this.depthMaterial = new MeshDepthMaterial();
    this.depthMaterial.depthPacking = RGBADepthPacking;
    this.depthMaterial.blending = NoBlending;

    this._materialCache = {};

    this._oldClearColor = new Color();

    this.bindOnBeforeCompile(this.depthMaterial);
    this.bindOnBeforeRender(this.depthMaterial);
    this.bindGetCurrentMaterial(this.depthMaterial);
  }

  bindGetCurrentMaterial(material) {
    material.getCurrentMaterial = object => {
      let result = this.depthMaterial;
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

  bindOnBeforeCompile(material) {}

  render(camera, renderTarget, clearColor) {
    const { renderer } = this;
    this.scene.overrideMaterial = this.depthMaterial;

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
    let cloudMeshVisible;
    let skyMeshVisible;
    if (this.sky) {
      cloudMeshVisible = this.sky.cloud._cloudMesh.visible;
      skyMeshVisible = this.sky._skyMesh.visible;

      this.sky.cloud._cloudMesh.visible = false;
      this.sky._skyMesh.visible = false;
    }

    renderer.shadowMap.enabled = false;
    renderer.autoClear = false;
    // eslint-disable-next-line no-unneeded-ternary
    renderer.setClearColor(clearColor ? clearColor : 0xff0000);
    renderer.setClearAlpha(1.0);
    this.scene.background = null;
    this.scene.matrixWorldAutoUpdate = false;

    // eslint-disable-next-line no-unneeded-ternary
    renderer.setRenderTarget(renderTarget ? renderTarget : this.renderTargetDepth);
    renderer.clear();
    renderer.render(this.scene, camera);

    this.scene.overrideMaterial = null;
    renderer.setClearColor(this._oldClearColor);
    renderer.setClearAlpha(oldClearAlpha);
    renderer.autoClear = oldAutoClear;
    this.scene.background = oldBackground;
    this.scene.matrixWorldAutoUpdate = oldMatrixWorldAutoUpdate;
    renderer.shadowMap.enabled = oldShadowMapEnabled;
    if (this.sky) {
      this.sky.cloud._cloudMesh.visible = !!cloudMeshVisible;
      this.sky._skyMesh.visible = !!skyMeshVisible;
    }

    renderer.setRenderTarget(null);

    this.dispatchEvent(_onAfterRender);
  }

  resize(width, height) {
    this.renderTargetDepth.setSize(width, height);
  }

  getDepthMap() {
    return this.renderTargetDepth;
  }

  dispose() {
    this.depthMaterial.dispose();
    // eslint-disable-next-line no-restricted-syntax, guard-for-in
    for (const uuid in this._materialCache) {
      const cache = this._materialCache[uuid];
      cache.dispose();
      this._materialCache[uuid] = null;
    }

    this._materialCache = null;
  }
}
