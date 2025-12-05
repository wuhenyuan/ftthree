import * as THREE from 'three';
import { Tree } from './tree.js';

const _matrix = new THREE.Matrix4();
const _tmpQuat = new THREE.Quaternion();
const _tmpScale = new THREE.Vector3(1, 1, 1);
const _tmpPosition = new THREE.Vector3();
const _projScreenMatrix = new THREE.Matrix4();
const _frustum = new THREE.Frustum();
const _sphere = new THREE.Sphere();
const _box = new THREE.Box3();

const DEFAULT_VARIANT_COUNT = 1;
const SHARED_MATERIAL_FLAG = '__shared';

function getBatchKey(presetName, variantIndex) {
  return `${presetName}__${variantIndex}`;
}

function toQuaternion(input) {
  if (!input) {
    return _tmpQuat.identity();
  }

  if (input.isQuaternion) {
    return _tmpQuat.copy(input);
  }

  if (input.isEuler) {
    return _tmpQuat.setFromEuler(input);
  }

  return _tmpQuat.identity();
}

function toVector3(input, fallback = _tmpPosition.set(0, 0, 0)) {
  if (!input) {
    return fallback;
  }

  if (input.isVector3) {
    return input;
  }

  if (Array.isArray(input)) {
    return _tmpPosition.set(input[0], input[1], input[2]);
  }

  if (typeof input === 'number') {
    return _tmpPosition.set(input, input, input);
  }

  return fallback.copy(input);
}

function disposeMaterial(material) {
  if (material && !material.userData?.[SHARED_MATERIAL_FLAG]) {
    material.dispose();
  }
}

/**
 * 管理大量树实例的高性能渲染器
 * 使用InstancedMesh减少Draw Calls
 */
export class TreeInstanceManager {
  constructor(options = {}) {
    this.templates = new Map(); // { presetName: { variants: Template[] } }
    this.instances = new Map(); // { key: InstanceBatch }
    this.group = new THREE.Group();
    this.group.name = 'TreeInstanceManager';
    this.templateCache = options.templateCache ?? null;
    this.resourceManager = options.resourceManager ?? null;
    this.useResourcePipeline = Boolean(this.templateCache && this.resourceManager);
  }

  /**
   * 预生成不同预设及其变体的几何体
   * @param {Array<string>} presets - 预设名称数组
   * @param {{ variantsPerPreset?: number, seeds?: Record<string, number[]>, randomSeed?: (preset: string, variant: number) => number }} [options]
   */
  async preparePresets(presets, options = {}) {
    if (!this.useResourcePipeline) {
      this.preparePresetsLegacy(presets, options);
      return;
    }

    const {
      variantsPerPreset = DEFAULT_VARIANT_COUNT,
      seeds = {},
    } = options;

    for (const presetName of presets) {
      const targetVariantCount = Math.max(
        1,
        options.variantCounts?.[presetName] ?? variantsPerPreset,
      );

      const presetCache = this.templates.get(presetName) ?? { variants: [] };
      const request = {
        preset: presetName,
        variants: targetVariantCount,
        seeds: Array.isArray(seeds[presetName]) ? seeds[presetName] : undefined,
      };

      const handles = await this.templateCache.prepare([request]);
      for (const handle of handles) {
        if (presetCache.variants[handle.variant]) {
          continue;
        }

        const resource = await this.resourceManager.loadTemplate(handle);
        presetCache.variants[handle.variant] = resource;
      }

      this.templates.set(presetName, presetCache);
    }
  }

  preparePresetsLegacy(presets, options = {}) {
    const {
      variantsPerPreset = DEFAULT_VARIANT_COUNT,
      seeds = {},
      randomSeed,
      quality = 0.5, // 性能优化：默认质量 0.5
    } = options;

    presets.forEach((presetName) => {
      const targetVariantCount = Math.max(
        1,
        options.variantCounts?.[presetName] ?? variantsPerPreset,
      );

      const presetCache = this.templates.get(presetName) ?? { variants: [] };

      for (let variantIndex = 0; variantIndex < targetVariantCount; variantIndex++) {
        if (presetCache.variants[variantIndex]) {
          continue;
        }

        const templateTree = new Tree();
        templateTree.loadPreset(presetName);

        const seedFromOptions = Array.isArray(seeds[presetName])
          ? seeds[presetName][variantIndex]
          : undefined;
        const resolvedSeed = seedFromOptions ?? (randomSeed
          ? randomSeed(presetName, variantIndex)
          : (templateTree.options.seed || Math.random() * 1000000));

        templateTree.options.seed = resolvedSeed;
        // 性能优化：使用 quality 参数控制面数
        templateTree.generate({ quality });

        const branchGeometry = templateTree.branchesMesh.geometry.clone();
        const leafGeometry = templateTree.leavesMesh.geometry.clone();

        if (!branchGeometry.boundingSphere) {
          branchGeometry.computeBoundingSphere();
        }
        if (!leafGeometry.boundingSphere) {
          leafGeometry.computeBoundingSphere();
        }

        const combinedSphere = branchGeometry.boundingSphere?.clone() ?? new THREE.Sphere();
        if (leafGeometry.boundingSphere) {
          combinedSphere.union(leafGeometry.boundingSphere);
        }

        presetCache.variants[variantIndex] = {
          presetName,
          variantIndex,
          branchGeometry,
          leafGeometry,
          branchMaterial: templateTree.branchesMesh.material,
          leafMaterial: templateTree.leavesMesh.material,
          boundingSphere: combinedSphere,
          seed: resolvedSeed,
        };

        // 释放模板树占用的资源
        templateTree.branchesMesh.geometry.dispose();
        templateTree.leavesMesh.geometry.dispose();
      }

      this.templates.set(presetName, presetCache);
    });
  }

  /**
   * 批量创建树实例
   * @param {Array<{preset: string, variant?: number, position?: THREE.Vector3, rotation?: THREE.Euler|THREE.Quaternion, scale?: THREE.Vector3|number|Array<number>, userData?: any}>} treeData
   * @param {{ autoAssignVariants?: boolean }} options
   */
  async createInstances(treeData, options = {}) {
    if (!this.useResourcePipeline) {
      return this.createInstancesLegacy(treeData, options);
    }

    const { autoAssignVariants = true } = options;

    const groupedByBatch = new Map();
    treeData.forEach((data, index) => {
      const presetName = data.preset;
      if (!this.templates.has(presetName)) {
        this.templates.set(presetName, { variants: [] });
      }

      const variants = this.templates.get(presetName)?.variants ?? [];
      const variantIndex = data.variant ?? (autoAssignVariants && variants.length > 0
        ? index % variants.length
        : 0);

      const key = getBatchKey(presetName, variantIndex);
      if (!groupedByBatch.has(key)) {
        groupedByBatch.set(key, []);
      }
      groupedByBatch.get(key).push({ ...data, variant: variantIndex });
    });

    for (const [key, instances] of groupedByBatch.entries()) {
      const { preset, variant } = instances[0];
      let template = this.getTemplate(preset, variant);
      if (!template) {
        await this.preparePresets([preset]);
        template = this.getTemplate(preset, variant);
      }

      if (!template) {
        console.warn(`Preset ${preset} variant ${variant} not prepared!`);
        continue;
      }

      const count = instances.length;
      const branchInstancedMesh = new THREE.InstancedMesh(
        template.branchGeometry,
        template.branchMaterial,
        count,
      );
      const leafInstancedMesh = new THREE.InstancedMesh(
        template.leafGeometry,
        template.leafMaterial,
        count,
      );

      branchInstancedMesh.castShadow = true;
      branchInstancedMesh.receiveShadow = true;
      leafInstancedMesh.castShadow = true;
      leafInstancedMesh.receiveShadow = true;

      const matrices = new Float32Array(count * 16);
      const baseSphere = template.boundingSphere?.clone() ?? null;
      const instanceMeta = new Array(count);

      for (let i = 0; i < count; i++) {
        const instance = instances[i];
        const position = toVector3(instance.position, _tmpPosition.set(0, 0, 0));
        const scaleValue = instance.scale ?? _tmpScale.set(1, 1, 1);

        if (scaleValue.isVector3) {
          _tmpScale.copy(scaleValue);
        } else if (Array.isArray(scaleValue)) {
          _tmpScale.set(scaleValue[0], scaleValue[1], scaleValue[2]);
        } else if (typeof scaleValue === 'number') {
          _tmpScale.setScalar(scaleValue);
        } else {
          _tmpScale.copy(scaleValue);
        }

        _matrix.compose(position, toQuaternion(instance.rotation), _tmpScale);
        _matrix.toArray(matrices, i * 16);

        branchInstancedMesh.setMatrixAt(i, _matrix);
        leafInstancedMesh.setMatrixAt(i, _matrix);

        instanceMeta[i] = {
          userData: instance.userData,
        };
      }

      branchInstancedMesh.instanceMatrix.needsUpdate = true;
      leafInstancedMesh.instanceMatrix.needsUpdate = true;

      const batch = {
        key,
        presetName: preset,
        variantIndex: variant,
        count,
        visibleCount: count,
        branchMesh: branchInstancedMesh,
        leafMesh: leafInstancedMesh,
        matrices,
        metadata: instanceMeta,
        modelBoundingSphere: baseSphere,
      };

      this.instances.set(key, batch);
      this.group.add(branchInstancedMesh);
      this.group.add(leafInstancedMesh);
    }

    return this.group;
  }

  createInstancesLegacy(treeData, options = {}) {
    const { autoAssignVariants = true } = options;

    const groupedByBatch = new Map();
    treeData.forEach((data, index) => {
      const presetName = data.preset;

      if (!this.templates.has(presetName)) {
        this.preparePresetsLegacy([presetName]);
      }

      const variants = this.templates.get(presetName)?.variants ?? [];
      const variantIndex = data.variant ?? (autoAssignVariants && variants.length > 0
        ? index % variants.length
        : 0);

      const key = getBatchKey(presetName, variantIndex);
      if (!groupedByBatch.has(key)) {
        groupedByBatch.set(key, []);
      }
      groupedByBatch.get(key).push({ ...data, variant: variantIndex });
    });

    groupedByBatch.forEach((instances, key) => {
      const { preset, variant } = instances[0];
      const template = this.getTemplate(preset, variant);
      if (!template) {
        console.warn(`Preset ${preset} variant ${variant} not prepared!`);
        return;
      }

      const count = instances.length;
      const branchInstancedMesh = new THREE.InstancedMesh(
        template.branchGeometry,
        template.branchMaterial,
        count,
      );
      const leafInstancedMesh = new THREE.InstancedMesh(
        template.leafGeometry,
        template.leafMaterial,
        count,
      );

      branchInstancedMesh.castShadow = true;
      branchInstancedMesh.receiveShadow = true;
      leafInstancedMesh.castShadow = true;
      leafInstancedMesh.receiveShadow = true;

      const matrices = new Float32Array(count * 16);
      const baseSphere = template.boundingSphere?.clone() ?? null;
      const instanceMeta = new Array(count);

      for (let i = 0; i < count; i++) {
        const instance = instances[i];
        const position = toVector3(instance.position, _tmpPosition.set(0, 0, 0));
        const scaleValue = instance.scale ?? _tmpScale.set(1, 1, 1);

        if (scaleValue.isVector3) {
          _tmpScale.copy(scaleValue);
        } else if (Array.isArray(scaleValue)) {
          _tmpScale.set(scaleValue[0], scaleValue[1], scaleValue[2]);
        } else if (typeof scaleValue === 'number') {
          _tmpScale.setScalar(scaleValue);
        } else {
          _tmpScale.copy(scaleValue);
        }

        _matrix.compose(position, toQuaternion(instance.rotation), _tmpScale);
        _matrix.toArray(matrices, i * 16);

        branchInstancedMesh.setMatrixAt(i, _matrix);
        leafInstancedMesh.setMatrixAt(i, _matrix);

        instanceMeta[i] = {
          userData: instance.userData,
        };
      }

      branchInstancedMesh.instanceMatrix.needsUpdate = true;
      leafInstancedMesh.instanceMatrix.needsUpdate = true;

      const batch = {
        key,
        presetName: preset,
        variantIndex: variant,
        count,
        visibleCount: count,
        branchMesh: branchInstancedMesh,
        leafMesh: leafInstancedMesh,
        matrices,
        metadata: instanceMeta,
        modelBoundingSphere: baseSphere,
      };

      this.instances.set(key, batch);
      this.group.add(branchInstancedMesh);
      this.group.add(leafInstancedMesh);
    });

    return this.group;
  }

  /**
   * 更新批次的矩阵数据
   * @param {string} presetName
   * @param {number} variantIndex
   * @param {Array<THREE.Matrix4>|Float32Array} matrices
   */
  updateBatchMatrices(presetName, variantIndex, matrices) {
    const batch = this.instances.get(getBatchKey(presetName, variantIndex));
    if (!batch) {
      return;
    }

    const { count, branchMesh, leafMesh } = batch;

    if (matrices instanceof Float32Array) {
      if (matrices.length !== count * 16) {
        console.warn('Matrix buffer size mismatch for preset', presetName);
        return;
      }
      batch.matrices.set(matrices);
    } else if (Array.isArray(matrices)) {
      for (let i = 0; i < Math.min(matrices.length, count); i++) {
        matrices[i].toArray(batch.matrices, i * 16);
      }
    } else {
      return;
    }

    for (let i = 0; i < count; i++) {
      _matrix.fromArray(batch.matrices, i * 16);
      branchMesh.setMatrixAt(i, _matrix);
      leafMesh.setMatrixAt(i, _matrix);
    }

    branchMesh.instanceMatrix.needsUpdate = true;
    leafMesh.instanceMatrix.needsUpdate = true;
  }

  /**
   * 根据摄像机和距离阈值更新可见性
   * @param {THREE.Camera} camera
   * @param {{ maxDistance?: number, minDistance?: number }} options
   */
  updateVisibility(camera, options = {}) {
    const { maxDistance = Infinity, minDistance = 0 } = options;

    _projScreenMatrix.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
    _frustum.setFromProjectionMatrix(_projScreenMatrix);

    this.instances.forEach((batch) => {
      const { count, branchMesh, leafMesh, matrices, modelBoundingSphere } = batch;

      if (!count) {
        return;
      }

      let visibleIndex = 0;

      for (let i = 0; i < count; i++) {
        _matrix.fromArray(matrices, i * 16);

        let visible = true;

        if (modelBoundingSphere) {
          _sphere.copy(modelBoundingSphere).applyMatrix4(_matrix);
          const distance = camera.position.distanceTo(_sphere.center);

          if (distance - _sphere.radius > maxDistance || distance + _sphere.radius < minDistance) {
            visible = false;
          } else {
            visible = _frustum.intersectsSphere(_sphere);
          }
        } else {
          _box.setFromMatrix4(_matrix);
          visible = _frustum.intersectsBox(_box);
        }

        if (visible) {
          branchMesh.setMatrixAt(visibleIndex, _matrix);
          leafMesh.setMatrixAt(visibleIndex, _matrix);
          visibleIndex++;
        }
      }

      branchMesh.count = visibleIndex;
      leafMesh.count = visibleIndex;
      branchMesh.instanceMatrix.needsUpdate = true;
      leafMesh.instanceMatrix.needsUpdate = true;
      batch.visibleCount = visibleIndex;
    });
  }

  /**
   * 获取预设模板
   * @param {string} presetName
   * @param {number} variantIndex
   * @returns {object | undefined}
   */
  getTemplate(presetName, variantIndex = 0) {
    const presetCache = this.templates.get(presetName);
    return presetCache?.variants?.[variantIndex];
  }

  /**
   * 清理资源
   */
  dispose() {
    this.instances.forEach((batch) => {
      const { branchMesh, leafMesh } = batch;
      this.group.remove(branchMesh);
      this.group.remove(leafMesh);
    });

    if (this.useResourcePipeline) {
      this.templates.forEach((presetCache) => {
        presetCache.variants.forEach((template) => {
          if (template?.handle) {
            this.resourceManager.releaseTemplate(template.handle);
          }
        });
      });
      this.resourceManager.clear();
      if (this.templateCache?.clear) {
        this.templateCache.clear();
      }
    } else {
      this.templates.forEach((presetCache) => {
        presetCache.variants.forEach((template) => {
          template.branchGeometry.dispose();
          template.leafGeometry.dispose();
          disposeMaterial(template.branchMaterial);
          disposeMaterial(template.leafMaterial);
        });
      });
    }

    this.instances.clear();
    this.templates.clear();
  }
}

