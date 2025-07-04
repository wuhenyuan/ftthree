/* eslint-disable no-param-reassign */
import { Matrix4, MeshDepthMaterial, RGBADepthPacking, NoBlending, Vector2 } from 'three';
import updateShaderChunk from '../utils/csm/shader';
import { Layers } from '../enum';
// import DepthRenderer from '../utils/sky/DepthRenderer';
import DepthRenderer from '../utils/csm/DepthRenderer';

//  todo  enabled
// todo shadowManager control frame

const MAX_NUM_CSM_LIGHTS = 1; // 最多1 个支持 CSM 的方向光
const MAX_CASCADES = 4 * MAX_NUM_CSM_LIGHTS; // 每个光最多 4 层级联
const MAX_TOTAL_CASCADES = MAX_NUM_CSM_LIGHTS * MAX_CASCADES;

const uniforms = {
  // 所有 CSM shadow map，每光最多 4 层
  CSM_shadowMap: { value: new Array(MAX_TOTAL_CASCADES).fill(null) },

  // 每个光的 shadow 配置（bias、radius、size 等），你使用 struct 就是数组
  directionLightCascadeShadows: {
    value: Array.from({ length: MAX_NUM_CSM_LIGHTS }, () => ({
      shadowBias: 0.001,
      shadowNormalBias: 0.0,
      shadowRadius: 1.0,
      shadowIntensity: 1.0,
      shadowMapSize: new Vector2(1024, 1024)
    }))
  },

  // 每个光每层的级联范围（N 个 light * 4 层，每层用 vec2 定义 zNear/zFar 的 normalized 深度）
  CSM_cascades: {
    value: Array.from({ length: MAX_TOTAL_CASCADES }, () => new Vector2())
  },

  CSM_lightMatrix: { value: Array.from({ length: MAX_TOTAL_CASCADES }, () => new Matrix4()) },

  // 每个光实际使用了多少层 cascade（如：lightCascades[0] = 3 表示该光用了 3 层）
  lightCascades: {
    value: new Int32Array(MAX_TOTAL_CASCADES) // uniform int[]
  },

  cameraNear: { value: 0 },
  shadowFar: { value: 0 }
};

let tempVector = new Vector2();
const tempBreaks = [];
export default class CSMManager {
  constructor(app) {
    this.app = app;
    this.renderer = app.renderer;
    this.camera = app.activeCamera;
    this.scene = app.scene;
    this.depthMaterial = new MeshDepthMaterial({
      depthPacking: RGBADepthPacking,
      blending: NoBlending
    });
    this.csmMap = new Map();
    this.lightProxys = new Map();

    this.depthRenderer = new DepthRenderer(this.scene, this.app.activeCamera, this.renderer);

    updateShaderChunk();
    this.app.animationManager.regist('updateCSM', () => {
      if (this.shouldUpdate()) {
        this.render();
      }
    });
    this.uniforms = {
      /** shadoMap */
      CSM_shadowMap: { value: null },
      /** 每个灯光的阴影配置 */
      directionLightCascadeShadows: { value: null },
      /** 每个灯光的级联区域划分数据 */
      CSM_cascades: { value: null },
      cameraNear: { value: 0 },
      shadowFar: { value: 0 }
    };
  }

  // todo 区分visble
  getValueLightNum() {
    let num = 0;
    // eslint-disable-next-line no-restricted-syntax
    for (const [, light] of this.lightProxys) {
      if (light.visible) num++;
    }

    return !!num;
  }

  shouldUpdate() {
    // to fix;
    return !!this.lightProxys.size;
  }

  /** 处理灯光阴影是否开启 */
  handleLightShadow(lightProxy, enable) {
    if (enable) {
      this.addLight(lightProxy);
    } else {
      this.removeLight(lightProxy);
    }
  }

  removeLight(lightProxy) {
    this.csmMap.delete(lightProxy);
    // this.lightProxys.delete(lightProxy.uuid);
    this.lightProxys.delete(lightProxy);

    // 对所有材质打 patch
    this._traverseAndPatchMaterials();
    this.updateDefines();
    this.refreshPatchedMaterials(); // 强制刷新 NUM_CSM_LIGHTS
  }

  _check(lightProxy) {
    if (this.lightProxys.has(lightProxy)) {
      return false;
    }
    const oldProxy = Object.values(this.lightProxys).find(_light => _light.id === lightProxy.id);
    if (oldProxy) {
      this.lightProxys.delete(oldProxy);
      this.csmMap.delete(oldProxy);
      this.lightProxys.set(lightProxy, lightProxy);
      this.csmMap.set(lightProxy, lightProxy.csm);
      return false;
    }

    return true;
  }

  updateCSMUniforms() {
    const NUM_CSM_LIGHTS = this.lightProxys.size;

    const shadowMaps = uniforms.CSM_shadowMap.value;
    const cascadeRanges = uniforms.CSM_cascades.value;
    const lightCascadeCounts = uniforms.lightCascades.value;
    const cascadeShadows = uniforms.directionLightCascadeShadows.value;
    const shadowMatrices = uniforms.CSM_lightMatrix.value;

    const csmLights = Array.from(this.lightProxys.values());
    const csms = Array.from(this.csmMap.values());

    for (let i = 0; i < NUM_CSM_LIGHTS; i++) {
      const light = csmLights[i];
      const csm = csms[i];
      if (i === 0) {
        uniforms.cameraNear.value = this.camera.near;
        uniforms.shadowFar.value = csm.shadowFar;
      }
      // const { cascades } = light;
      csm.getExtendedBreaks(tempBreaks);
      const cascadeCount = Math.min(csm.cascades, MAX_CASCADES);
      lightCascadeCounts[i] = cascadeCount;

      const rts = csm.renderTargets;
      const matrices = csm.shadowMatrices;

      // 填充每层 shadowMap 和级联范围
      for (let j = 0; j < MAX_CASCADES; j++) {
        const index = i * MAX_CASCADES + j;

        if (j < cascadeCount) {
          const cascade = tempBreaks[j];
          shadowMaps[index] = rts[j].texture;
          cascadeRanges[index].set(cascade.x, cascade.y);
          // shadowMatrices[baseIndex].copy(matrices[j]);
          shadowMatrices[index].copy(matrices[j]);
        } else {
          // 默认空数据
          shadowMaps[index] = null;
          // cascadeRanges[index] = new Vector2(1.0, 1.0); // 无效层
          cascadeRanges[index].set(1.0, 1.0);
        }
      }

      // 所有层共用同一个 shadow 参数
      const p = light.node.shadow;
      cascadeShadows[i].shadowBias = p.bias;
      cascadeShadows[i].shadowNormalBias = p.normalBias;
      cascadeShadows[i].shadowRadius = p.radius;
      cascadeShadows[i].shadowMapSize.copy(p.mapSize);
      cascadeShadows[i].shadowIntensity = p.intensity;
    }
  }

  setUniforms() {
    // let breaks = [];
    // for (const csm of this.csmMap.values()) {
    //   const currentBreaks = [];
    //   csm.getExtendedBreaks(currentBreaks);
    //   breaks.push(...currentBreaks);
    // }
  }

  addLight(lightProxy, options = {}) {
    //   已经存在，避免重新添加
    if (this._check(lightProxy) === false) return;

    if (this.lightProxys.size >= MAX_NUM_CSM_LIGHTS) return;

    this.activeLight = lightProxy;
    // const { uuid } = lightProxy;
    this.lightProxys.set(lightProxy, lightProxy);
    this.csmMap.set(lightProxy, lightProxy.csm);
    lightProxy.csm.manager = this;

    // 对所有材质打 patch
    this._traverseAndPatchMaterials();
    this.refreshPatchedMaterials(); // 强制刷新 NUM_CSM_LIGHTS
  }

  removeDefine(mat) {
    if (mat.defines) {
      delete mat.defines.USE_CSM;
      delete mat.defines.NUM_CSM_LIGHTS;
    }
  }

  updateDefines() {
    const useCSM = this.lightProxys.size > 0;
    const scope = this;
    this.scene.traverse(obj => {
      if (!obj.isMesh) return;

      // if (obj.castShadow && obj.layers) {
      //   obj.layers.enable(Layers.csm);
      // }

      const materials = Array.isArray(obj.material) ? obj.material : [obj.material];
      // eslint-disable-next-line no-restricted-syntax
      for (const mat of materials) {
        if (useCSM) {
          // set defineds;
          mat.defines = mat.defines ?? {};
          if (this.activeLight.fade) {
            mat.defines.CSM_FADE = '';
          } else {
            delete mat.defines.CSM_FADE;
          }
        } else {
          scope.removeDefine(mat);
        }

        mat.needsUpdate = true;
      }
    });
  }

  patchMaterial(mat) {
    if (!this._materials) this._materials = new Set();
    if (!this._patchedMaterials) this._patchedMaterials = new WeakMap();

    if (this._patchedMaterials.has(mat)) return;

    // 过滤自定义材质
    if (!mat.isMeshStandardMaterial) return;

    const original = mat.onBeforeCompile;

    mat.onBeforeCompile = function (shader) {
      if (original) original.call(this, shader);

      // 防空机制
      if (!shader.defines) {
        console.log('not  shader.defines');
        console.log(shader);
      }
      shader.uniforms.CSM_shadowMap = uniforms.CSM_shadowMap;
      shader.uniforms.CSM_cascades = uniforms.CSM_cascades;
      shader.uniforms.CSM_lightMatrix = uniforms.CSM_lightMatrix;
      shader.uniforms.lightCascades = uniforms.lightCascades;
      shader.uniforms.directionLightCascadeShadows = uniforms.directionLightCascadeShadows;
      shader.uniforms.cameraNear = uniforms.cameraNear;
      shader.uniforms.shadowFar = uniforms.shadowFar;

      // 可选 shader.fragmentShader 替换
    };

    mat.needsUpdate = true;

    this._patchedMaterials.set(mat, mat.onBeforeCompile);
    this._materials.add(mat);
  }

  _traverseAndPatchMaterials() {
    this.scene.traverse(obj => {
      if (!obj.isMesh) return;

      if (obj.castShadow && obj.layers) {
        obj.layers.enable(Layers.csm);
      }

      const materials = Array.isArray(obj.material) ? obj.material : [obj.material];
      // eslint-disable-next-line no-restricted-syntax
      for (const mat of materials) {
        // set defineds;
        mat.defines = mat.defines ?? {};
        if (this.activeLight.fade) {
          mat.defines.CSM_FADE = '';
        } else {
          delete mat.defines.CSM_FADE;
        }

        mat.defines.USE_CSM = true;
        mat.defines.NUM_CSM_LIGHTS = this.lightProxys.size;
        mat.needsUpdate = true;
        this.patchMaterial(mat);
      }
    });
  }

  refreshPatchedMaterials({ fade } = {}) {
    this._materials?.forEach(mat => {
      if (fade !== undefined) {
        if (fade) {
          mat.defines.CSM_FADE = true;
        } else {
          delete mat.defines.CSM_FADE;
        }
      }
      mat.needsUpdate = true; // 强制重新调用 onBeforeCompile
    });
  }

  renderLight(light) {
    const { uuid } = light;
    const targets = this.renderTargets.get(uuid);
    const cameras = this.shadowCameras.get(uuid);
    const matrices = this.shadowMatrices.get(uuid);

    for (let i = 0; i < this.cascades; i++) {
      const cam = cameras[i];
      //   this._updateCascadeCamera(cam, light, i, uuid);
      matrices[i].multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse);

      this.renderer.setRenderTarget(targets[i]);
      this.renderer.clearDepth();
      this.renderer.render(this.scene, cam);
    }

    this.renderer.setRenderTarget(null);
  }

  render() {
    this.camera.updateMatrixWorld();

    // eslint-disable-next-line no-restricted-syntax
    for (const [light, csm] of this.csmMap) {
      //   this.renderLight(light);
      //   update
      // csm.update();
      // light.updateCSMHelper();
      light.updateCSM();
    }

    this.updateCSMUniforms();
    // eslint-disable-next-line no-restricted-syntax
    for (const [light, csm] of this.csmMap) {
      //   this.renderLight(light);
      //   render
      csm.render(this.renderer, this.scene, this.depthRenderer);
    }
  }

  getShadowMatrices(light) {
    return this.shadowMatrices.get(light.uuid);
  }

  getShadowMaps(light) {
    // return this.renderTargets.get(light.uuid);
    this.csmMap.get(light)?.getShadowMaps();
  }

  dispose() {
    this.renderTargets.forEach(rts => {
      rts.forEach(rt => rt.dispose());
    });
    this.renderTargets.clear();
    this.shadowCameras.clear();
    this.shadowMatrices.clear();
    this.frustums.clear();
    this.breaks.clear();
    this.lightProxys.clear();
  }
}
