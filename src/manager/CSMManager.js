/* eslint-disable no-param-reassign, no-console */
import {
  Matrix4,
  MeshDepthMaterial,
  RGBADepthPacking,
  Vector2,
  PCFShadowMap,
  PCFSoftShadowMap,
  VSMShadowMap
} from 'three';
import updateShaderChunk from '../utils/csm/shader';
import { Layers } from '../enum';
// import DepthRenderer from '../utils/sky/DepthRenderer';
// import DepthRenderer from '../utils/csm/DepthRenderer';
import { _sceneLoadingEvent } from '../events';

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

const tempBreaks = [];
export default class CSMManager {
  constructor(app) {
    this.app = app;
    this.renderer = app.renderer;
    this.camera = app.activeCamera;
    this.scene = app.scene;
    this.depthMaterial = new MeshDepthMaterial({
      depthPacking: RGBADepthPacking
    });
    this.csmMap = new Map();
    this.lightProxies = new Map();

    // 复用App.js中的DepthNormalRenderer实例，利用新的覆写能力
    this.depthRenderer = this.app.depthNormalRenderer;
    this.depthRenderer.bindDepthGetCurrentMaterial(this.depthMaterial);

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

    // 标记CSMManager已就绪
    this._isReady = true;
    this._sceneLoaded = false; // 场景加载状态

    // 监听场景加载完成事件 - 确保在场景内容加载后再设置CSM层
    this._initSceneLoadingListener();
  }

  /**
   * 初始化场景加载监听器 - 确保在场景加载完成后再设置CSM层
   */
  _initSceneLoadingListener() {
    this.app.eventsManger.addEventListener(_sceneLoadingEvent.type, ev => {
      if (ev.progress < 1) return;

      // 场景加载完成，延迟一点确保所有对象都已添加到场景
      setTimeout(() => {
        this._sceneLoaded = true;

        // 为当前存在的光源重新设置CSM层
        if (this.lightProxies.size > 0) {
          // console.log(`🔄 为 ${this.lightProxies.size} 个CSM光源重新设置场景物体层`);
          this._traverseAndPatchMaterials();
        }
      }, 10);
    });
  }

  // todo 区分visble
  getValueLightNum() {
    let num = 0;
    // eslint-disable-next-line no-restricted-syntax
    for (const [, light] of this.lightProxies) {
      if (light.visible) num++;
    }

    return !!num;
  }

  shouldUpdate() {
    // to fix;
    return !!this.lightProxies.size;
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
    if (!this.lightProxies.has(lightProxy)) return;
    this.csmMap.delete(lightProxy);
    // this.lightProxies.delete(lightProxy.uuid);
    this.lightProxies.delete(lightProxy);

    // 对所有材质打 patch
    this._traverseAndPatchMaterials();
    this.updateDefines();
    this.refreshPatchedMaterials(); // 强制刷新 NUM_CSM_LIGHTS
  }

  _check(lightProxy) {
    if (this.lightProxies.has(lightProxy)) {
      return false;
    }
    const oldProxy = Array.from(this.lightProxies.values()).find(
      _light => _light.id === lightProxy.id
    );
    if (oldProxy) {
      this.lightProxies.delete(oldProxy);
      this.csmMap.delete(oldProxy);
      this.lightProxies.set(lightProxy, lightProxy);
      this.csmMap.set(lightProxy, lightProxy.csm);
      return false;
    }

    return true;
  }

  updateCSMUniforms() {
    const NUM_CSM_LIGHTS = this.lightProxies.size;

    const shadowMaps = uniforms.CSM_shadowMap.value;
    const cascadeRanges = uniforms.CSM_cascades.value;
    const lightCascadeCounts = uniforms.lightCascades.value;
    const cascadeShadows = uniforms.directionLightCascadeShadows.value;
    const shadowMatrices = uniforms.CSM_lightMatrix.value;

    const csmLights = Array.from(this.lightProxies.values());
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

  addLight(lightProxy) {
    // 验证光源的有效性 - 必须可见且投射阴影才值得加入CSM
    if (!this._isValidCSMLight(lightProxy)) {
      return;
    }

    const isNewLight = this._check(lightProxy);

    // 如果光源已存在，强制更新配置
    if (!isNewLight) {
      // console.log('🔄 光源已存在，强制更新CSM配置');
      this.forceUpdateLight(lightProxy);
      return;
    }

    // 检查是否达到最大光源数量限制
    if (this.lightProxies.size >= MAX_NUM_CSM_LIGHTS) {
      // console.warn(`⚠️ CSM光源数量已达上限 (${MAX_NUM_CSM_LIGHTS})，无法添加新光源`);
      return;
    }

    this.activeLight = lightProxy;
    this.lightProxies.set(lightProxy, lightProxy);
    this.csmMap.set(lightProxy, lightProxy.csm);
    lightProxy.csm.manager = this;

    // 新光源添加时的更新逻辑
    if (this._sceneLoaded) {
      this._traverseAndPatchMaterials();
      this.refreshPatchedMaterials();
    }
  }

  /**
   * 验证光源是否适合使用CSM
   */
  _isValidCSMLight(lightProxy) {
    if (!lightProxy) return false;

    // 检查光源是否可见
    // const visible = lightProxy.visible !== false && lightProxy.node?.visible !== false;
    const visible = !!lightProxy.visible;

    // 检查光源是否投射阴影
    const castShadow = lightProxy.castShadow === true;

    // 检查光源强度是否大于0（可选检查）
    const hasIntensity = (lightProxy.intensity || lightProxy.node?.intensity || 0) > 0;

    // CSM光源必须可见、投射阴影，最好有强度
    const isValid = visible && castShadow && hasIntensity;

    // if (!isValid) {
    //   console.debug(`🔍 光源验证详情:`, {
    //     lightId: lightProxy.name || lightProxy.id,
    //     visible,
    //     castShadow,
    //     hasIntensity,
    //     nodeVisible: lightProxy.node?.visible,
    //     nodeIntensity: lightProxy.node?.intensity
    //   });
    // }

    return isValid;
  }

  /**
   * 强制更新已存在的光源 - 用于CSM切换时
   */
  forceUpdateLight(lightProxy) {
    if (!this.lightProxies.has(lightProxy)) {
      // console.warn('尝试更新不存在的光源');
      return;
    }

    // 重新验证光源有效性 - 如果变为无效，则移除
    if (!this._isValidCSMLight(lightProxy)) {
      // console.warn(`⚠️ 光源 ${lightProxy.name || lightProxy.id} 已变为无效，从CSM管理中移除`);
      this.removeLight(lightProxy);
      return;
    }

    // 更新CSM实例引用
    this.csmMap.set(lightProxy, lightProxy.csm);
    lightProxy.csm.manager = this;

    this._traverseAndPatchMaterials();
    this.refreshPatchedMaterials();
  }

  removeDefine(mat) {
    if (mat.defines) {
      delete mat.defines.USE_CSM;
      delete mat.defines.NUM_CSM_LIGHTS;
    }
  }

  _applyShadowTypeDefines(mat) {
    // Ensure shadow filtering macro matches renderer.shadowMap.type so our CSM sampling respects it
    mat.defines = mat.defines ?? {};
    delete mat.defines.SHADOWMAP_TYPE_PCF;
    delete mat.defines.SHADOWMAP_TYPE_PCF_SOFT;
    delete mat.defines.SHADOWMAP_TYPE_VSM;

    const { type } = this.renderer.shadowMap;
    if (type === PCFShadowMap) {
      mat.defines.SHADOWMAP_TYPE_PCF = '';
    } else if (type === PCFSoftShadowMap) {
      mat.defines.SHADOWMAP_TYPE_PCF_SOFT = '';
    } else if (type === VSMShadowMap) {
      mat.defines.SHADOWMAP_TYPE_VSM = '';
    }
  }

  updateDefines() {
    const useCSM = this.lightProxies.size > 0;
    const scope = this;
    scope.scene.traverse(obj => {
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

          // 检查是否有任何CSM灯光启用了fade
          let hasFade = false;
          // eslint-disable-next-line no-restricted-syntax
          for (const light of scope.lightProxies.values()) {
            if (light.fade) {
              hasFade = true;
              break;
            }
          }

          if (hasFade) {
            mat.defines.CSM_FADE = '';
          } else {
            delete mat.defines.CSM_FADE;
          }
          // Keep shadow filter define in sync with renderer
          this._applyShadowTypeDefines(mat);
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
        // eslint-disable-next-line no-console
        // console.log('not  shader.defines');
        // eslint-disable-next-line no-console
        // console.log(shader);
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
    const scope = this;
    this.scene.traverse(obj => {
      if (!obj.isMesh) return;

      if (obj.castShadow) {
        if (obj.layers) {
          obj.layers.enable(Layers.csm);

          // 调试：记录物体的层设置
          if (this._debugLayers) {
            console.log(`物体 ${obj.name || 'unnamed'} 层设置:`, {
              layers: obj.layers.mask,
              hasDefaultLayer: obj.layers.test(0),
              hasCSMLayer: obj.layers.test(Layers.csm)
            });
          }
        } else {
          // console.warn(`投射阴影的物体 ${obj.name || 'unnamed'} 没有layers属性`);
        }
      }

      const materials = Array.isArray(obj.material) ? obj.material : [obj.material];
      // eslint-disable-next-line no-restricted-syntax
      for (const mat of materials) {
        // set defineds;
        mat.defines = mat.defines ?? {};

        // 检查是否有任何CSM灯光启用了fade
        let hasFade = false;
        // eslint-disable-next-line no-restricted-syntax
        for (const light of scope.lightProxies.values()) {
          if (light.fade) {
            hasFade = true;
            break;
          }
        }

        if (hasFade) {
          mat.defines.CSM_FADE = '';
        } else {
          delete mat.defines.CSM_FADE;
        }

        mat.defines.USE_CSM = true;
        mat.defines.NUM_CSM_LIGHTS = scope.lightProxies.size;
        // Ensure chosen shadow filtering type is reflected in shader
        scope._applyShadowTypeDefines(mat);
        mat.needsUpdate = true;
        scope.patchMaterial(mat);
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
      // Refresh shadow type defines in case user changed renderer.shadowMap.type at runtime
      this._applyShadowTypeDefines(mat);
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
    for (const [light] of this.csmMap) {
      //   this.renderLight(light);
      //   update
      // csm.update();
      // light.updateCSMHelper();
      light.updateCSM();
    }

    this.updateCSMUniforms();
    // eslint-disable-next-line no-restricted-syntax
    for (const [, csm] of this.csmMap) {
      //   this.renderLight(light);
      //   render
      csm.render(this.renderer, this.scene, this.depthRenderer, this.depthMaterial);
    }
  }

  getShadowMatrices(light) {
    return this.shadowMatrices.get(light.uuid);
  }

  getShadowMaps(light) {
    // return this.renderTargets.get(light.uuid);
    return this.csmMap.get(light)?.getShadowMaps();
  }

  dispose() {
    // 释放我们的深度渲染请求（但不dispose整个渲染器，因为是复用的）
    if (this.depthRenderer) {
      this.depthRenderer.unbindGetCurrentMaterial(this.depthMaterial);
    }

    this.lightProxies.clear();
    this.csmMap.clear();
  }

  // ===== CSM 调试方法 =====

  /**
   * 快速CSM检查 - 检查所有CSM灯光的基础状态
   * @returns {Object} 检查结果
   */
  quickCSMCheck() {
    const lights = Array.from(this.lightProxies.values());
    const status = {
      managerActive: true,
      totalLights: lights.length,
      enabledLights: 0,
      issues: [],
      lightDetails: []
    };

    // 检查每个灯光
    lights.forEach((light, index) => {
      const lightStatus = {
        index,
        name: light.name || light.id || `Light_${index}`,
        type: light.constructor.name,
        enabled: light.isUseCSM,
        visible: light.node?.visible,
        intensity: light.node?.intensity,
        castShadow: light.node?.castCascadeShadow,
        csmInstance: !!light.csm,
        issues: []
      };

      if (lightStatus.enabled) status.enabledLights++;

      // 检查单个灯光问题
      if (!lightStatus.visible) lightStatus.issues.push('不可见');
      if (lightStatus.intensity === 0) lightStatus.issues.push('强度为0');
      if (!lightStatus.castShadow) lightStatus.issues.push('未启用投影');
      if (!lightStatus.csmInstance) lightStatus.issues.push('CSM实例未创建');

      status.lightDetails.push(lightStatus);
    });

    // 全局问题检查
    if (status.totalLights === 0) {
      status.issues.push('没有注册的CSM灯光');
    }
    if (status.enabledLights === 0) {
      status.issues.push('没有启用CSM的灯光');
    }
    if (!this.app.activeCamera) {
      status.issues.push('相机未初始化');
    }

    // eslint-disable-next-line no-console
    console.log('🔍 CSM快速检查:', status);
    return status;
  }

  /**
   * CSM渲染检查 - 检查渲染系统状态
   * @returns {Object} 渲染检查结果
   */
  checkCSMRender() {
    const lights = Array.from(this.lightProxies.values());
    const renderStatus = {
      totalLights: lights.length,
      renderingLights: 0,
      totalRenderTargets: 0,
      validRenderTargets: 0,
      lightRenderDetails: []
    };

    lights.forEach((light, index) => {
      if (!light.csm) return;

      const { csm } = light;
      const lightRender = {
        name: light.name || light.id || `Light_${index}`,
        renderTargets: csm.renderTargets?.length || 0,
        shadowCameras: csm.shadowCameras?.length || 0,
        shadowMatrices: csm.shadowMatrices?.length || 0,
        validTargets: 0,
        cascades: csm.cascades,
        shadowFar: csm.shadowFar,
        lightFar: csm.lightFar
      };

      // 检查渲染目标
      if (csm.renderTargets) {
        csm.renderTargets.forEach(rt => {
          renderStatus.totalRenderTargets++;
          if (rt && rt.texture) {
            lightRender.validTargets++;
            renderStatus.validRenderTargets++;
          }
        });
      }

      if (lightRender.validTargets > 0) {
        renderStatus.renderingLights++;
      }

      renderStatus.lightRenderDetails.push(lightRender);
    });

    console.log('🎨 CSM渲染检查:', renderStatus);
    return renderStatus;
  }

  /**
   * 材质补丁检查 - 检查场景中材质的CSM支持情况
   */
  checkMaterialPatches() {
    let totalMaterials = 0;
    let csmMaterials = 0;
    const materialTypes = {};

    this.scene.traverse(obj => {
      if (obj.isMesh) {
        const materials = Array.isArray(obj.material) ? obj.material : [obj.material];
        materials.forEach(mat => {
          totalMaterials++;

          // 统计材质类型
          const matType = mat.constructor.name;
          materialTypes[matType] = (materialTypes[matType] || 0) + 1;

          if (mat.defines?.USE_CSM) {
            csmMaterials++;
          }
        });
      }
    });

    const materialStatus = {
      total: totalMaterials,
      withCSM: csmMaterials,
      coverage:
        totalMaterials > 0 ? `${((csmMaterials / totalMaterials) * 100).toFixed(1)}%` : '0%',
      types: materialTypes,
      patchedMaterials: this._materials?.size || 0
    };

    console.log('🎭 材质补丁检查:', materialStatus);
    return materialStatus;
  }

  /**
   * CSM参数验证 - 验证所有CSM灯光的参数合理性
   */
  validateCSMParameters() {
    const lights = Array.from(this.lightProxies.values());
    const cameraFar = this.camera.far;
    const validationResults = [];

    lights.forEach((light, index) => {
      if (!light.csm) return;

      const { csm } = light;
      const result = {
        name: light.name || light.id || `Light_${index}`,
        parameters: {
          shadowFar: csm.shadowFar,
          lightFar: csm.lightFar,
          cascades: csm.cascades,
          lambda: csm.lambda,
          fade: csm.fade
        },
        warnings: [],
        suggestions: []
      };

      // 参数验证
      if (csm.shadowFar > 3000) {
        result.warnings.push(`shadowFar(${csm.shadowFar})过大`);
        result.suggestions.push('建议shadowFar不超过3000');
      }

      if (csm.lightFar > csm.shadowFar * 5) {
        result.warnings.push(`lightFar(${csm.lightFar})相对shadowFar过大`);
        result.suggestions.push(`建议lightFar设为${csm.shadowFar * 3}`);
      }

      if (csm.shadowFar > cameraFar * 0.8) {
        result.warnings.push(`shadowFar接近相机far(${cameraFar})`);
        result.suggestions.push(`建议shadowFar不超过${Math.floor(cameraFar * 0.6)}`);
      }

      if (csm.cascades > 4) {
        result.warnings.push(`cascades(${csm.cascades})过多`);
        result.suggestions.push('建议cascades不超过4');
      }

      validationResults.push(result);
    });

    console.log('📋 CSM参数验证:', validationResults);
    return validationResults;
  }

  /**
   * 一键CSM完整诊断
   */
  diagnoseCSM() {
    console.log('🏥 === CSM 完整诊断 ===');

    const quickCheck = this.quickCSMCheck();
    const renderCheck = this.checkCSMRender();
    const materialCheck = this.checkMaterialPatches();
    const paramValidation = this.validateCSMParameters();

    // 诊断结果分析
    const hasBasicIssues = quickCheck.issues.length > 0;
    const hasRenderIssues = renderCheck.renderingLights === 0;
    const hasMaterialIssues = materialCheck.withCSM === 0;
    const hasParamIssues = paramValidation.some(result => result.warnings.length > 0);

    if (!hasBasicIssues && !hasRenderIssues && !hasMaterialIssues) {
      console.log('✅ CSM系统运行正常');

      if (hasParamIssues) {
        console.log('⚠️ 参数需要优化，查看上面的参数验证结果');
      } else {
        console.log('💡 如果仍看不到阴影，检查：');
        console.log('   - 场景中是否有投影对象 (castShadow: true)');
        console.log('   - 接收阴影的对象 (receiveShadow: true)');
        console.log('   - 灯光方向和位置是否合适');
      }
    } else {
      console.log('❌ 发现以下问题:');

      if (hasBasicIssues) {
        console.log('🔴 基础配置问题:', quickCheck.issues);
        quickCheck.lightDetails.forEach(light => {
          if (light.issues.length > 0) {
            console.log(`   - ${light.name}: ${light.issues.join(', ')}`);
          }
        });
      }

      if (hasRenderIssues) {
        console.log('🔴 渲染系统问题: 没有正常渲染的CSM灯光');
        console.log('   - 检查CSM实例是否正确创建');
        console.log('   - 检查DepthRenderer是否正常工作');
      }

      if (hasMaterialIssues) {
        console.log('🔴 材质系统问题: 没有材质支持CSM');
        console.log('   - 检查材质类型是否支持(MeshStandardMaterial等)');
        console.log('   - 检查材质补丁是否正确应用');
      }
    }

    console.log('========================');

    return {
      quickCheck,
      renderCheck,
      materialCheck,
      paramValidation,
      summary: {
        hasBasicIssues,
        hasRenderIssues,
        hasMaterialIssues,
        hasParamIssues
      }
    };
  }

  /**
   * 获取特定灯光的详细信息
   */
  getLightDetails(lightId) {
    const light = Array.from(this.lightProxies.values()).find(
      l => l.id === lightId || l.name === lightId
    );

    if (!light) {
      console.warn(`未找到灯光: ${lightId}`);
      return null;
    }

    const details = {
      basic: {
        id: light.id,
        name: light.name,
        type: light.constructor.name,
        visible: light.node?.visible,
        intensity: light.node?.intensity,
        castShadow: light.node?.castCascadeShadow
      },
      csm: null
    };

    if (light.csm) {
      details.csm = {
        shadowFar: light.csm.shadowFar,
        lightFar: light.csm.lightFar,
        cascades: light.csm.cascades,
        lambda: light.csm.lambda,
        fade: light.csm.fade,
        renderTargets: light.csm.renderTargets?.length || 0,
        shadowCameras: light.csm.shadowCameras?.length || 0
      };
    }

    console.log(`🔦 灯光详情 [${lightId}]:`, details);
    return details;
  }

  /**
   * 调试CSM Helper显示问题
   * @param {string} lightId - 灯光ID，不提供则调试所有灯光
   */
  debugCSMHelpers(lightId) {
    const lights = lightId
      ? [Array.from(this.lightProxies.values()).find(l => l.id === lightId || l.name === lightId)]
      : Array.from(this.lightProxies.values());

    const results = [];

    lights.forEach(light => {
      if (!light) return;

      const result = {
        lightId: light.id || light.name,
        lightName: light.name,
        isHelper: light.isHelper,
        castShadow: light.castShadow,
        shadowHelper: null,
        csmHelper: null
      };

      // 检查shadowHelper
      if (light.shadowHelper) {
        result.shadowHelper = {
          exists: true,
          type: light.shadowHelper.constructor.name,
          visible: light.shadowHelper.visible,
          parent: light.shadowHelper.parent?.constructor.name
        };

        // 如果是CSMHelper，进行详细调试
        if (light.shadowHelper.debugVisibility) {
          result.csmHelper = light.shadowHelper.debugVisibility();
        }
      } else {
        result.shadowHelper = { exists: false };
      }

      results.push(result);
    });

    console.log('🔍 CSM Helper 调试结果:', results);
    return results;
  }

  /**
   * 强制显示所有CSM Helper
   */
  forceShowCSMHelpers() {
    const lights = Array.from(this.lightProxies.values());
    let fixedCount = 0;

    lights.forEach(light => {
      if (light.shadowHelper && light.shadowHelper.forceVisible) {
        light.shadowHelper.forceVisible();
        fixedCount++;
      }
    });

    console.log(`🔧 已强制显示 ${fixedCount} 个CSM Helper`);
    return fixedCount;
  }

  /**
   * 重新初始化所有CSM Helper
   */
  reinitializeCSMHelpers() {
    const lights = Array.from(this.lightProxies.values());
    let reinitCount = 0;

    lights.forEach(light => {
      if (light.shadowHelper && light.shadowHelper.reinitialize) {
        light.shadowHelper.reinitialize();
        reinitCount++;
      }
    });

    console.log(`🔄 已重新初始化 ${reinitCount} 个CSM Helper`);
    return reinitCount;
  }

  /**
   * 强制重建所有CSM Helper - 解决刷新后Helper类型错误的问题
   */
  forceRebuildCSMHelpers() {
    const lights = Array.from(this.lightProxies.values());
    let rebuildCount = 0;

    lights.forEach(light => {
      if (light.isUseCSM && light.isHelper) {
        // 强制清理现有的shadowHelper
        if (light.shadowHelper) {
          light.objects.lightLayer.remove(light.shadowHelper);
          light.shadowHelper.dispose();
          light.shadowHelper = null;
        }

        // 重新创建CSM Helper
        if (light.csm) {
          light.handleShadowHelper('add');
          rebuildCount++;
        }
      }
    });

    console.log(`🔨 已重建 ${rebuildCount} 个CSM Helper`);
    return rebuildCount;
  }

  /**
   * 一键修复CSM Helper显示问题
   */
  fixCSMHelperDisplay() {
    console.log('🔧 === 修复CSM Helper显示问题 ===');

    // 1. 重建Helper
    const rebuildCount = this.forceRebuildCSMHelpers();

    // 2. 强制显示
    const showCount = this.forceShowCSMHelpers();

    // 3. 调试状态
    const debugResult = this.debugCSMHelpers();

    console.log('✅ 修复完成:', {
      重建Helper数量: rebuildCount,
      强制显示数量: showCount,
      当前Helper状态: debugResult.length
    });

    return { rebuildCount, showCount, debugResult };
  }

  /**
   * 调试CSM渲染图元问题 - 检查为什么阴影贴图没有渲染任何内容
   */
  debugCSMRenderObjects() {
    console.log('🔍 === CSM渲染图元调试 ===');

    let totalMeshes = 0;
    let castShadowMeshes = 0;
    let csmLayerMeshes = 0;
    let materialIssueMeshes = 0;
    const problemObjects = [];

    this.scene.traverse(obj => {
      if (obj.isMesh) {
        totalMeshes++;

        const objInfo = {
          name: obj.name || `mesh_${totalMeshes}`,
          castShadow: obj.castShadow,
          hasLayers: !!obj.layers,
          layerMask: obj.layers?.mask,
          hasDefaultLayer: obj.layers?.test(0),
          hasCSMLayer: obj.layers?.test(Layers.csm),
          visible: obj.visible,
          geometry: !!obj.geometry,
          material: obj.material?.type || 'unknown',
          materialDefined: !!obj.material?.defines?.USE_CSM
        };

        if (obj.castShadow) {
          castShadowMeshes++;

          if (!obj.layers) {
            objInfo.issue = '没有layers属性';
            problemObjects.push(objInfo);
          } else if (!obj.layers.test(Layers.csm)) {
            objInfo.issue = '没有启用CSM层';
            problemObjects.push(objInfo);
          } else {
            csmLayerMeshes++;
          }

          if (!obj.material?.defines?.USE_CSM) {
            materialIssueMeshes++;
            objInfo.materialIssue = '材质没有CSM定义';
          }
        }
      }
    });

    const stats = {
      totalMeshes,
      castShadowMeshes,
      csmLayerMeshes,
      materialIssueMeshes,
      problemObjects: problemObjects.length,
      csmLayer: Layers.csm,
      层设置成功率: castShadowMeshes
        ? `${((csmLayerMeshes / castShadowMeshes) * 100).toFixed(1)}%`
        : '0%',
      材质设置成功率: castShadowMeshes
        ? `${(((castShadowMeshes - materialIssueMeshes) / castShadowMeshes) * 100).toFixed(1)}%`
        : '0%'
    };

    console.log('📊 CSM渲染图元统计:', stats);

    if (problemObjects.length > 0) {
      console.log('❌ 问题物体列表:', problemObjects.slice(0, 10)); // 只显示前10个
      if (problemObjects.length > 10) {
        console.log(`... 还有 ${problemObjects.length - 10} 个问题物体`);
      }
    }

    // 检查CSM相机层设置
    const lights = Array.from(this.lightProxies.values());
    lights.forEach((light, index) => {
      if (light.csm?.shadowCameras) {
        console.log(`🎥 光源${index} CSM相机层设置:`, {
          lightName: light.name || light.id,
          cameras: light.csm.shadowCameras.map((cam, i) => ({
            index: i,
            layerMask: cam.layers.mask,
            hasDefaultLayer: cam.layers.test(0),
            hasCSMLayer: cam.layers.test(Layers.csm)
          }))
        });
      }
    });

    return {
      stats,
      problemObjects,
      recommendations: this._getCSMRenderRecommendations(stats, problemObjects)
    };
  }

  /**
   * 获取CSM渲染修复建议
   */
  _getCSMRenderRecommendations(stats, problemObjects) {
    const recommendations = [];

    if (stats.castShadowMeshes === 0) {
      recommendations.push(
        '❌ 场景中没有投射阴影的物体，请给需要投射阴影的物体设置 castShadow = true'
      );
    }

    if (stats.csmLayerMeshes === 0) {
      recommendations.push('❌ 没有物体启用CSM层，执行 app.csmManager.fixCSMLayerIssues() 修复');
    }

    if (stats.materialIssueMeshes > 0) {
      recommendations.push(
        `⚠️ ${stats.materialIssueMeshes} 个物体的材质没有CSM定义，执行 app.csmManager.refreshPatchedMaterials() 修复`
      );
    }

    if (problemObjects.length > 0) {
      recommendations.push('⚠️ 有物体的层设置有问题，执行 app.csmManager.fixCSMLayerIssues() 修复');
    }

    if (recommendations.length === 0) {
      recommendations.push('✅ CSM渲染配置看起来正常，可能是相机或渲染目标问题');
    }

    return recommendations;
  }

  /**
   * 修复CSM层设置问题
   */
  fixCSMLayerIssues() {
    console.log('🔧 === 修复CSM层设置问题 ===');

    let fixedCount = 0;
    let totalCastShadowObjects = 0;

    this.scene.traverse(obj => {
      if (obj.isMesh && obj.castShadow) {
        totalCastShadowObjects++;

        if (obj.layers) {
          // 确保同时有默认层和CSM层
          obj.layers.enable(0); // 默认层
          obj.layers.enable(Layers.csm); // CSM层
          fixedCount++;
        } else {
          console.warn(`物体 ${obj.name || 'unnamed'} 没有layers属性，无法修复`);
        }
      }
    });

    // 重新应用材质补丁
    this._debugLayers = false; // 启用层调试
    this._traverseAndPatchMaterials();
    this._debugLayers = false; // 关闭层调试

    console.log(`✅ CSM层修复完成:`, {
      totalCastShadowObjects,
      fixedCount,
      修复成功率: totalCastShadowObjects
        ? `${((fixedCount / totalCastShadowObjects) * 100).toFixed(1)}%`
        : '0%'
    });

    return { totalCastShadowObjects, fixedCount };
  }

  /**
   * 一键诊断和修复CSM渲染图元问题
   */
  fixCSMRenderIssues() {
    console.log('🏥 === CSM渲染图元一键修复 ===');

    // 1. 诊断问题
    const diagnosis = this.debugCSMRenderObjects();

    // 2. 修复层设置问题
    const layerFix = this.fixCSMLayerIssues();

    // 3. 重新诊断
    const postDiagnosis = this.debugCSMRenderObjects();

    console.log('🎉 修复完成对比:', {
      修复前: {
        投射阴影物体: diagnosis.stats.castShadowMeshes,
        CSM层物体: diagnosis.stats.csmLayerMeshes,
        问题物体: diagnosis.problemObjects.length
      },
      修复后: {
        投射阴影物体: postDiagnosis.stats.castShadowMeshes,
        CSM层物体: postDiagnosis.stats.csmLayerMeshes,
        问题物体: postDiagnosis.problemObjects.length
      }
    });

    return {
      before: diagnosis,
      layerFix,
      after: postDiagnosis
    };
  }

  /**
   * 调试CSM切换问题 - 验证切换时的状态变化
   */
  debugCSMSwitch(lightProxy) {
    console.log('🔧 === CSM切换调试 ===');

    const lightInfo = {
      lightId: lightProxy?.id || lightProxy?.name || 'unknown',
      lightName: lightProxy?.name,
      lightType: lightProxy?.constructor?.name,
      isUseCSM: lightProxy?.isUseCSM,
      castShadow: lightProxy?.castShadow,
      csmInstance: !!lightProxy?.csm,
      inManager: this.lightProxies.has(lightProxy)
    };

    const managerInfo = {
      sceneLoaded: this._sceneLoaded,
      totalLights: this.lightProxies.size,
      lightIds: Array.from(this.lightProxies.keys()).map(l => l.id || l.name)
    };

    console.log('💡 光源信息:', lightInfo);
    console.log('🏢 管理器信息:', managerInfo);

    return { lightInfo, managerInfo };
  }

  /**
   * 验证DepthNormalRenderer是否正确配置为只渲染深度
   */
  validateDepthOnlyMode() {
    const status = {
      isSharedInstance: true,
      renderMode: this.depthRenderer.renderMode,
      expectedMode: 1, // RENDER_MODE.Depth
      enableDepthBuffer: this.depthRenderer.enableDepthBuffer,
      enableNormalBuffer: this.depthRenderer.enableNormalBuffer,
      materialType: this.depthRenderer.currentMaterial?.constructor?.name,
      renderTargetType: this.depthRenderer.currentRenderTarget?.constructor?.name,
      depthCounter: this.depthRenderer.depthCounter,
      normalCounter: this.depthRenderer.normalCounter,
      memoryOptimized: true
    };

    const isCorrect =
      status.renderMode === 1 &&
      status.enableDepthBuffer === true &&
      status.enableNormalBuffer === false;

    const hasOtherUsers = status.depthCounter > 1 || status.normalCounter > 0;

    console.log('🔍 CSM深度渲染配置验证:', {
      ...status,
      isCorrectlyConfigured: isCorrect,
      hasOtherUsers,
      memoryUsage: '复用实例',
      问题: isCorrect ? '无' : '配置有误，可能会渲染不必要的法线数据'
    });

    return { ...status, isCorrectlyConfigured: isCorrect, hasOtherUsers };
  }

  /**
   * 验证CSM配置的完整性
   */
  validateCSMConfig() {
    console.log('✅ === CSM配置验证 ===');

    const issues = [];
    const stats = {
      sceneLoaded: this._sceneLoaded,
      lightsCount: this.lightProxies.size,
      validConfigs: 0
    };

    this.lightProxies.forEach(light => {
      const lightId = light.id || light.name || 'unknown';

      if (!light.csm) {
        issues.push(`光源${lightId}: 缺少CSM实例`);
      }

      if (!light.isUseCSM) {
        issues.push(`光源${lightId}: isUseCSM为false`);
      }

      if (!light.castShadow) {
        issues.push(`光源${lightId}: castShadow为false`);
      }

      if (light.node && !light.node.castCascadeShadow) {
        issues.push(`光源${lightId}: node.castCascadeShadow为false`);
      }

      if (issues.length === 0) {
        stats.validConfigs++;
      }
    });

    console.log('📊 验证统计:', stats);

    if (issues.length > 0) {
      console.log('❌ 发现问题:', issues);
    } else {
      console.log('✅ CSM配置正常');
    }

    return { stats, issues };
  }
}
