/* eslint-disable no-param-reassign */
/* eslint-disable no-shadow */
/* eslint-disable no-restricted-syntax */
/* eslint-disable no-await-in-loop */
import * as THREE from 'three';
// eslint-disable-next-line import/extensions
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

import { InstancedMesh2 } from '../../lib/instanced-mesh/index.ts';

export default class InstancedMeshAdapter {
  renderer; // 渲染器

  resourceManager; // 资源管理器

  group; // 实例组

  presets = new Map(); // 预设

  impostorDistance; // 八面体 impostor 距离

  lodHysteresis; // LOD 切换阈值

  bvhMargin; // BVH 边缘

  scene;

  tmpMatrix = new THREE.Matrix4();

  constructor(renderer, resourceManager) {
    this.renderer = renderer;
    this.resourceManager = resourceManager;
    this.group = new THREE.Group();
    this.group.name = 'VegetationInstancedGroup';
  }

  getGroup() {
    return this.group;
  }

  async init(options) {
    const { scene, presets, templateHandles, capacities, lod, visibility } = options;

    this.dispose(scene);
    this.scene = scene;
    scene.add(this.group);

    this.impostorDistance = lod?.impostorDistance ?? null; // 八面体 impostor 距离
    this.lodHysteresis = lod?.hysteresis ?? 0; // LOD 切换阈值
    this.bvhMargin = visibility?.bvhMargin ?? 0; // BVH 边缘

    const capacityByPreset = new Map(); // 每个预设的实例数量
    capacities.forEach(({ preset, lod, count }) => { // 遍历每个预设的实例数量
      if (lod !== 0) { // 只处理 LOD0
        return;
      }
      const current = capacityByPreset.get(preset) ?? 0; // 获取当前预设的实例数量
      capacityByPreset.set(preset, Math.max(current, count)); // 设置当前预设的实例数量
    });

    for (const preset of presets) {
      // 获取相应预设的句柄
      const handle = templateHandles.get(preset);
      if (!handle) {
        console.warn(`[InstancedMeshAdapter] Missing template handle for preset ${preset}`);
        continue;
      }

      // 实例数量 
      const capacity = capacityByPreset.get(preset) ?? 1;

      // 创建基础网格
      const baseEntry = await this.createBaseMesh(handle, capacity);
      if (!baseEntry) {
        continue;
      }

      const {lod0} = baseEntry; // 基础网格
      lod0.name = `VegetationInstanced_${preset}_LOD0`;
      lod0.autoUpdate = true; // 自动更新
      lod0.frustumCulled = true; // 裁剪
      lod0.perObjectFrustumCulled = true; // 每个实例独立裁剪
      this.enableBvh(lod0); // 启用 BVH
      lod0.setFirstLODDistance(0, this.lodHysteresis); // 设置第一个 LOD 的距离
      this.group.add(lod0); // 添加到场景

      const impostorAdded = await this.addImpostorLod(lod0, handle); // 添加 impostor
      // impostorAdded 为 true 表示成功添加 impostor
      if (impostorAdded) {
        const levels = lod0.LODinfo?.render?.levels; // 获取 LOD 级别
        baseEntry.impostor = levels && levels.length > 0 ? levels[levels.length - 1]?.object ?? null : null; // impostor
      } else {
        baseEntry.impostor = null; // 没有 impostor
      }

      this.presets.set(preset, baseEntry); // 添加到预设
    }
  }

  dispose(scene = this.scene) {
    if (scene) {
      scene.remove(this.group);
    }

    this.group.children.forEach((child) => {
      if (child instanceof InstancedMesh2) {
        child.dispose();
      }
    });

    this.presets.forEach((entry) => {
      if (entry.impostor) {
        this.resourceManager.releaseTemplate(entry.handle, 2);
      }
    });

    this.group.clear();
    this.presets.clear();
  }

  /** 
   * 分配实例
   * @param {string} preset - 预设名称
   * @param {number} lod - LOD 级别
   * @param {THREE.Vector3} position - 位置
   * @param {THREE.Quaternion} rotation - 旋转
   * @param {THREE.Vector3} scale - 缩放
   * @returns {Object|null} 分配的实例
   */
  allocateInstance(
    preset,
    lod,
    position,
    rotation,
    scale,
  ) {
    const entry = this.presets.get(preset); // 获取预设
    if (!entry || !entry.lod0 || lod !== 0) { // 只处理 LOD0
      console.warn(`[InstancedMeshAdapter] Unsupported LOD ${lod} for preset ${preset}`);
      return null;
    }

    let allocatedIndex = null; // 分配的实例索引
    try {
      entry.lod0.addInstances(1, (instance, index) => { // 添加实例
        allocatedIndex = index;
        instance.position.copy(position);
        instance.quaternion.copy(rotation);
        instance.scale.copy(scale);
        instance.updateMatrix();
      });
    } catch (error) {
      console.warn(`[InstancedMeshAdapter] Failed to allocate instance for preset ${preset}`, error);
      return null;
    }

    if (allocatedIndex === null) { // 分配失败
      return null;
    }

    return { preset, lod: 0, index: allocatedIndex };
  }

  /**
   * 更新实例
   * @param {Object} reference - 实例引用
   * @param {THREE.Vector3} position - 位置
   * @param {THREE.Quaternion} rotation - 旋转
   * @param {THREE.Vector3} scale - 缩放
   */
  updateInstance(
    reference,
    position,
    rotation,
    scale,
  ) {
    const entry = this.presets.get(reference.preset);
    if (!entry || !entry.lod0) {
      return;
    }

    const matrix = this.tmpMatrix.compose(position, rotation, scale);
    entry.lod0.setMatrixAt(reference.index, matrix);
    this.tmpMatrix.identity();
  }

  /**
   * 释放实例
   * @param {Object} reference - 实例引用
   */
  freeInstance(reference) {
    const entry = this.presets.get(reference.preset);
    if (!entry) {
      return;
    }

    try {
      entry.lod0.removeInstances(reference.index);
    } catch (error) {
      console.warn(`[InstancedMeshAdapter] Failed to remove instance ${reference.index} for preset ${reference.preset}`, error);
    }
  }

  /**
   * 获取使用统计
   * @returns {Object} 使用统计
   */
  getUsageStats() {
    let instances = 0;
    let drawCalls = 0;
    const lodBreakdown = { 0: 0, 1: 0, 2: 0 };

    this.presets.forEach((entry) => {
      const {lod0} = entry;
      if (!lod0) {
        return;
      }

      const lodInfo = lod0.LODinfo?.render;
      if (lodInfo && lodInfo.levels.length > 0) {
        // 只有 LOD0 和 LOD2（impostor）
        lodInfo.levels.forEach((level, index) => {
          const {object} = level;
          const visible = object.count ?? 0;
          const isLast = index === lodInfo.levels.length - 1;
          // 第一个是 LOD0，最后一个是 LOD2（如果配置了 impostorDistance）
          // eslint-disable-next-line no-nested-ternary
          const lodLevel = (index === 0 ? 0 : (isLast && this.impostorDistance ? 2 : 0));
          lodBreakdown[lodLevel] = (lodBreakdown[lodLevel] ?? 0) + visible;
          if (visible > 0) {
            drawCalls += 1;
          }
          instances += visible;
        });
      } else {
        // 没有 LOD，只有 LOD0
        const visible = lod0.count ?? 0;
        lodBreakdown[0] += visible;
        if (visible > 0) {
          drawCalls += 1;
        }
        instances += visible;
      }
    });

    return { instances, drawCalls, lodBreakdown };
  }

  /**
   * 创建基础网格
   * @param {Object} handle - 模板句柄
   * @param {number} capacity - 容量
   * @returns {Object|null} 基础网格
   */
  async createBaseMesh(handle, capacity) {
    const resource = await this.resourceManager.loadTemplate(handle, 0); // 加载模板

    const geometries = [];
    const materials = [];

    if (resource.branchGeometry && resource.branchMaterial) { // 加载树干几何和材质
      geometries.push(resource.branchGeometry.clone());
      materials.push(resource.branchMaterial);
    }

    if (resource.leafGeometry && resource.leafMaterial) { // 加载叶子几何和材质
      geometries.push(resource.leafGeometry.clone());
      materials.push(resource.leafMaterial);
    }

    if (geometries.length === 0) { // 没有几何
      console.warn(`[InstancedMeshAdapter] No geometry found for preset ${handle.preset}`);
      this.resourceManager.releaseTemplate(handle, 0);
      return null;
    }

    // 使用 useGroups=true 创建 groups，这样每个几何体对应一个材质
    // groups 的 materialIndex 会按照几何体数组的顺序（0=树干, 1=叶子）
    const mergedGeometry = mergeGeometries(geometries, true);
    
    // 验证 groups 是否正确创建
    if (mergedGeometry.groups.length !== materials.length) { // groups 的数量与材质数量不匹配
      console.warn(
        `[InstancedMeshAdapter] Geometry groups count (${mergedGeometry.groups.length}) ` +
        `does not match materials count (${materials.length}) for preset ${handle.preset}`
      );
    }
    
    // 确保材质数组顺序与 groups 的 materialIndex 匹配
    // groups[0].materialIndex = 0 对应 materials[0] (树干)
    // groups[1].materialIndex = 1 对应 materials[1] (叶子)
    const instancedMesh = new InstancedMesh2(
      mergedGeometry,
      materials.length > 1 ? materials : materials[0],
      { capacity, renderer: this.renderer },
    );

    // 释放模板
    this.resourceManager.releaseTemplate(handle, 0);

    return { lod0: instancedMesh, handle };
  }

  /**
   * 添加 impostor
   * @param {InstancedMesh2} base - 基础网格
   * @param {Object} handle - 模板句柄
   * @returns {boolean} 是否成功添加 impostor
   */
  async addImpostorLod(base, handle) {
    if (!this.impostorDistance || this.impostorDistance <= 0) {
      return false;
    }

    let resource;
    try {
      resource = await this.resourceManager.loadTemplate(handle, 2);
    } catch (error) {
      console.warn(`[InstancedMeshAdapter] Failed to load impostor resources for preset ${handle.preset}`, error);
      return false;
    }

    if (resource.impostorMaterial) {
      const impostorGeometry = InstancedMeshAdapter.createImpostorGeometry();
      const radius = handle.boundingSphere?.radius ?? 1;
      impostorGeometry.boundingSphere = new THREE.Sphere(new THREE.Vector3(), radius);
      impostorGeometry.boundingBox = new THREE.Box3(
        new THREE.Vector3(-radius, -radius, -radius),
        new THREE.Vector3(radius, radius, radius),
      );
      const impostorMesh = base.addLOD(impostorGeometry, resource.impostorMaterial, this.impostorDistance, this.lodHysteresis);
      impostorMesh.name = `${base.name}_Impostor`;
      this.enableBvh(impostorMesh, true);
      return true;
    }

    if (resource.branchGeometry && resource.branchMaterial) { // 加载树干几何和材质
      const geometry = resource.branchGeometry;
      const material = resource.branchMaterial;
      const lodMesh = base.addLOD(geometry, material, this.impostorDistance, this.lodHysteresis);
      lodMesh.name = `${base.name}_Billboard`;
      this.enableBvh(lodMesh, false);
      return true;
    }

    return false;
  }

  /**
   * 启用 BVH
   * @param {InstancedMesh2} mesh - 网格
   * @param {boolean} isImpostor - 是否为 impostor
   */
  enableBvh(mesh, isImpostor = false) {
    mesh.autoUpdate = true;
    mesh.frustumCulled = true;
    mesh.perObjectFrustumCulled = true;

    if (!isImpostor) {
      try {
        mesh.computeBVH({ margin: this.bvhMargin });
      } catch (error) {
        console.warn('[InstancedMeshAdapter] BVH computation failed, falling back to CPU culling', error);
        mesh.autoUpdate = false;
        mesh.perObjectFrustumCulled = false;
      }
    }
  }

  /**
   * 创建 impostor 几何体
   * @returns {THREE.BufferGeometry} impostor 几何体
   */
  static createImpostorGeometry() {
    const plane = new THREE.PlaneGeometry(1, 1);
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', plane.getAttribute('position').clone());
    geometry.setAttribute('normal', plane.getAttribute('normal').clone());
    geometry.setAttribute('uv', plane.getAttribute('uv').clone());
    const index = plane.getIndex();
    if (index) {
      geometry.setIndex(index.clone());
    }
    plane.dispose();
    return geometry;
  }
}

