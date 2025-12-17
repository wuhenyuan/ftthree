/* eslint-disable import/extensions */
/* eslint-disable no-nested-ternary */
/* eslint-disable no-await-in-loop */
/* eslint-disable no-restricted-syntax */
/* eslint-disable no-param-reassign */
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

import { InstancedMesh2 } from '../../lib/instanced-mesh';


export default class InstancedMeshAdapter {
  renderer;

  resourceManager;

  group;

  presets = new Map();

  impostorDistance = null;

  lodHysteresis = 0;

  bvhMargin = 0;

  perObjectFrustumCulled = true;

  useBVH = true;

  forceLod0 = false;

  disableFrustumCulling = false;

  scene = null;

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
    const initStart = performance.now();
    const { scene, presets, templateHandles, capacities, lod, visibility, instancing, bounds } = options;

    console.log(`[InstancedMeshAdapter] 🎨 开始初始化实例化适配器 - ${presets.length} 个预设`);

    this.dispose(scene);
    this.scene = scene;
    this.bounds = bounds;
    scene.add(this.group);

    this.impostorDistance = lod?.impostorDistance ?? null;
    this.lodHysteresis = this.normalizeHysteresis(lod?.hysteresis, this.impostorDistance);
    this.bvhMargin = visibility?.bvhMargin ?? 0;
    this.perObjectFrustumCulled = instancing?.perObjectFrustumCulled ?? true;
    this.useBVH = instancing?.useBVH ?? true;
    this.forceLod0 = instancing?.forceLod0 ?? false;
    this.disableFrustumCulling = instancing?.disableFrustumCulling ?? false;
    this.lodDebugContext = instancing?.lodDebugContext ?? null;
    
    if (!this.perObjectFrustumCulled) {
      console.info('[InstancedMeshAdapter]   - 每对象视锥剔除已禁用');
    } else if (!this.useBVH) {
      console.info('[InstancedMeshAdapter]   - BVH 已禁用');
    }
    if (this.forceLod0) {
      console.info('[InstancedMeshAdapter]   - Worker 模式: impostor LOD 已禁用');
    }
    if (this.disableFrustumCulling) {
      console.info('[InstancedMeshAdapter]   - 网格级视锥剔除已禁用');
    }

    const capacityByPreset = new Map();
    capacities.forEach(({ preset, lod: lodLevel, count }) => {
      if (lodLevel !== 0) return;
      const current = capacityByPreset.get(preset) ?? 0;
      capacityByPreset.set(preset, Math.max(current, count));
    });

    let processedPresets = 0;
    for (const preset of presets) {
      const presetStart = performance.now();
      const handle = templateHandles.get(preset);
      if (!handle) {
        console.warn(`[InstancedMeshAdapter] ⚠️ 预设 ${preset} 缺少模板句柄`);
        continue;
      }

      const capacity = capacityByPreset.get(preset) ?? 1;
      console.log(`[InstancedMeshAdapter]   - 处理预设 "${preset}" (容量: ${capacity})`);

      const meshStart = performance.now();
      const baseEntry = await this.createBaseMesh(handle, capacity);
      if (!baseEntry) {
        console.warn(`[InstancedMeshAdapter] ⚠️ 预设 ${preset} 创建基础网格失败`);
        continue;
      }
      console.log(`[InstancedMeshAdapter]     • 创建基础网格: ${(performance.now() - meshStart).toFixed(2)}ms`);

      const { lod0 } = baseEntry;
      lod0.name = `VegetationInstanced_${preset}_LOD0`;
      lod0.autoUpdate = true;
      lod0.frustumCulled = true;
      lod0.perObjectFrustumCulled = this.perObjectFrustumCulled;
      if (this.disableFrustumCulling) {
        this.disableMeshFrustumCulling(lod0);
      } else {
        this.enableBvh(lod0);
      }
      lod0.setFirstLODDistance(0, this.lodHysteresis);
      lod0.userData = lod0.userData || {};
      if (this.lodDebugContext) {
        lod0.userData.lodDebugContext = {
          layer: this.lodDebugContext.layer ?? 'unknown',
          samples: 0,
          limit: this.lodDebugContext.limit ?? 5
        };
      }
      this.group.add(lod0);

      if (!this.forceLod0) {
        const impostorStart = performance.now();
        const impostorAdded = await this.addImpostorLod(lod0, handle);
        if (impostorAdded) {
          const levels = lod0.LODinfo?.render?.levels;
          baseEntry.impostor =
            levels && levels.length > 0 ? levels[levels.length - 1]?.object ?? null : null;
          console.log(`[InstancedMeshAdapter]     • 添加 Impostor LOD: ${(performance.now() - impostorStart).toFixed(2)}ms`);
        } else {
          baseEntry.impostor = null;
        }
      } else {
        baseEntry.impostor = null;
      }

      this.presets.set(preset, baseEntry);
      processedPresets++;
      
      const presetTime = performance.now() - presetStart;
      console.log(`[InstancedMeshAdapter]     ✓ 预设 "${preset}" 完成 (${presetTime.toFixed(2)}ms)`);
      
      if (presets.length > 1) {
        const progress = ((processedPresets / presets.length) * 100).toFixed(0);
        console.log(`[InstancedMeshAdapter]   进度: ${progress}% (${processedPresets}/${presets.length})`);
      }
    }

    const totalTime = performance.now() - initStart;
    console.log(`[InstancedMeshAdapter] ✓ 实例化适配器初始化完成 - 总耗时: ${totalTime.toFixed(2)}ms`);
  }

  dispose(scene = this.scene) {
    if (scene) {
      scene.remove(this.group);
    }

    this.group.children.forEach(child => {
      if (child instanceof InstancedMesh2) {
        child.dispose();
      }
    });

    this.presets.forEach(entry => {
      if (entry.impostor) {
        this.resourceManager.releaseTemplate(entry.handle, 2);
      }
    });

    this.group.clear();
    this.presets.clear();
  }

  addInstance(preset, transform) {
    return this.allocateInstance(
      preset,
      0,
      transform.position,
      transform.rotation,
      transform.scale
    );
  }

  allocateInstance(preset, lod, position, rotation, scale) {
    const entry = this.presets.get(preset);
    if (!entry || !entry.lod0 || lod !== 0) {
      console.warn(`[InstancedMeshAdapter] Unsupported LOD ${lod} for preset ${preset}`);
      return null;
    }

    let allocatedIndex = null;
    try {
      entry.lod0.addInstances(1, (instance, index) => {
        allocatedIndex = index;
        instance.position.copy(position);
        instance.quaternion.copy(rotation);
        instance.scale.copy(scale);
        instance.updateMatrix();
      });
    } catch (error) {
      console.warn(
        `[InstancedMeshAdapter] Failed to allocate instance for preset ${preset}`,
        error
      );
      return null;
    }

    if (allocatedIndex === null) {
      return null;
    }

    return { preset, lod: 0, index: allocatedIndex };
  }

  updateInstance(reference, position, rotation, scale) {
    const entry = this.presets.get(reference.preset);
    if (!entry || !entry.lod0) {
      return;
    }

    const matrix = this.tmpMatrix.compose(position, rotation, scale);
    entry.lod0.setMatrixAt(reference.index, matrix);
    entry.lod0.instanceMatrix.needsUpdate = true;
    this.tmpMatrix.identity();
  }

  /**
   * 设置实例的可见性
   * @param {object} reference - { preset, lod, index }
   * @param {boolean} visible - 是否可见
   */
  setInstanceVisibility(reference, visible) {
    const entry = this.presets.get(reference.preset);
    if (!entry || !entry.lod0) {
      return;
    }

    try {
      // InstancedMesh2 支持 setVisibilityAt 方法
      if (typeof entry.lod0.setVisibilityAt === 'function') {
        entry.lod0.setVisibilityAt(reference.index, visible);
      } else if (typeof entry.lod0.setActiveAt === 'function') {
        // 备用方案：使用 setActiveAt
        entry.lod0.setActiveAt(reference.index, visible);
      } else if (!visible) {
        // 最后备用：通过 scale 控制可见性
        const zeroScale = this.tmpMatrix.makeScale(0, 0, 0);
        entry.lod0.setMatrixAt(reference.index, zeroScale);
        entry.lod0.instanceMatrix.needsUpdate = true;
        this.tmpMatrix.identity();
      }
    } catch (error) {
      console.warn('[InstancedMeshAdapter] Failed to set instance visibility:', error);
    }
  }

  /**
   * 获取实例的位置
   * @param {object} reference - { preset, lod, index }
   * @param {Vector3} target - 目标向量
   * @returns {Vector3|null}
   */
  getInstancePosition(reference, target) {
    const entry = this.presets.get(reference.preset);
    if (!entry || !entry.lod0) {
      return null;
    }

    try {
      if (typeof entry.lod0.getPositionAt === 'function') {
        entry.lod0.getPositionAt(reference.index, target);
        return target;
      }
    } catch (error) {
      console.warn('[InstancedMeshAdapter] Failed to get instance position:', error);
    }
    return null;
  }

  freeInstance(reference) {
    const entry = this.presets.get(reference.preset);
    if (!entry) {
      return;
    }

    try {
      entry.lod0.removeInstances(reference.index);
    } catch (error) {
      console.warn(
        `[InstancedMeshAdapter] Failed to remove instance ${reference.index} for preset ${reference.preset}`,
        error
      );
    }
  }

  getUsageStats() {
    let instances = 0;
    let drawCalls = 0;
    let triangleCount = 0;
    let vertexCount = 0;
    const lodBreakdown = { 0: 0, 1: 0, 2: 0 };

    this.presets.forEach(entry => {
      const { lod0 } = entry;
      if (!lod0) {
        return;
      }

      const lodInfo = lod0.LODinfo?.render;
      if (lodInfo && lodInfo.levels.length > 0) {
        // 只有 LOD0 和 LOD2（impostor）
        lodInfo.levels.forEach((level, index) => {
          const { object } = level;
          const visible = object.count ?? 0;
          const isLast = index === lodInfo.levels.length - 1;
          // 第一个是 LOD0，最后一个是 LOD2（如果配置了 impostorDistance）
          const lodLevel = index === 0 ? 0 : isLast && this.impostorDistance ? 2 : 0;
          lodBreakdown[lodLevel] = (lodBreakdown[lodLevel] ?? 0) + visible;
          if (visible > 0) {
            drawCalls += 1;
            // 计算三角形和顶点数 (可见实例数 * 单个几何体的面数/顶点数)
            const geo = object.geometry;
            if (geo) {
              const geoTriangles = geo.index
                ? geo.index.count / 3
                : (geo.attributes.position?.count ?? 0) / 3;
              const geoVertices = geo.attributes.position?.count ?? 0;
              triangleCount += visible * geoTriangles;
              vertexCount += visible * geoVertices;
            }
          }
          instances += visible;
        });
      } else {
        // 没有 LOD，只有 LOD0
        const visible = lod0.count ?? 0;
        lodBreakdown[0] += visible;
        if (visible > 0) {
          drawCalls += 1;
          // 计算三角形和顶点数
          const geo = lod0.geometry;
          if (geo) {
            const geoTriangles = geo.index
              ? geo.index.count / 3
              : (geo.attributes.position?.count ?? 0) / 3;
            const geoVertices = geo.attributes.position?.count ?? 0;
            triangleCount += visible * geoTriangles;
            vertexCount += visible * geoVertices;
          }
        }
        instances += visible;
      }
    });

    return { instances, drawCalls, lodBreakdown, triangleCount, vertexCount };
  }

  async createBaseMesh(handle, capacity) {
    const resource = await this.resourceManager.loadTemplate(handle, 0);

    const geometries = [];
    const materials = [];

    if (resource.branchGeometry && resource.branchMaterial) {
      geometries.push(resource.branchGeometry.clone());
      materials.push(resource.branchMaterial);
    }

    if (resource.leafGeometry && resource.leafMaterial) {
      geometries.push(resource.leafGeometry.clone());
      materials.push(resource.leafMaterial);
    }

    if (geometries.length === 0) {
      console.warn(`[InstancedMeshAdapter] No geometry found for preset ${handle.preset}`);
      this.resourceManager.releaseTemplate(handle, 0);
      return null;
    }

    // 使用 useGroups=true 创建 groups，这样每个几何体对应一个材质
    // groups 的 materialIndex 会按照几何体数组的顺序（0=树干, 1=叶子）
    const mergedGeometry = mergeGeometries(geometries, true);

    if (!mergedGeometry.boundingSphere) {
      mergedGeometry.computeBoundingSphere();
    }
    if (!mergedGeometry.boundingBox) {
      mergedGeometry.computeBoundingBox();
    }

    // 验证 groups 是否正确创建
    if (mergedGeometry.groups.length !== materials.length) {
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
      { capacity, renderer: this.renderer }
    );

    // 启用阴影 - InstancedMesh2 已自动创建支持 instancing 的 customDepthMaterial
    instancedMesh.castShadow = true;
    instancedMesh.receiveShadow = true;

    // Apply custom bounds if provided (fixes culling issues when instances are scattered far from origin)
    if (this.bounds) {
      if (!instancedMesh.geometry.boundingSphere) {
        instancedMesh.geometry.computeBoundingSphere();
      }
      instancedMesh.geometry.boundingSphere.copy(this.bounds);
      // Invalidate bounding box as it might be incorrect relative to the new sphere
      // or we could compute it if we had box bounds. For now, sphere is primary for culling.
    }

    this.resourceManager.releaseTemplate(handle, 0);

    return { lod0: instancedMesh, handle };
  }

  async addImpostorLod(base, handle) {
    if (!this.impostorDistance || this.impostorDistance <= 0) {
      return false;
    }

    const loadStart = performance.now();
    let resource;
    try {
      resource = await this.resourceManager.loadTemplate(handle, 2);
      console.log(`[InstancedMeshAdapter]       - 加载 impostor 资源: ${(performance.now() - loadStart).toFixed(2)}ms`);
    } catch (error) {
      console.warn(
        `[InstancedMeshAdapter] ⚠️ 加载 impostor 资源失败 (预设: ${handle.preset})`,
        error
      );
      return false;
    }

    if (resource.impostorMaterial) {
      const geomStart = performance.now();
      const impostorGeometry = InstancedMeshAdapter.createImpostorGeometry();
      const radius = handle.boundingSphere?.radius ?? 1;
      impostorGeometry.boundingSphere = new THREE.Sphere(new THREE.Vector3(), radius);
      impostorGeometry.boundingBox = new THREE.Box3(
        new THREE.Vector3(-radius, -radius, -radius),
        new THREE.Vector3(radius, radius, radius)
      );
      const impostorMesh = base.addLOD(
        impostorGeometry,
        resource.impostorMaterial,
        this.impostorDistance,
        this.lodHysteresis
      );
      impostorMesh.name = `${base.name}_Impostor`;
      this.enableBvh(impostorMesh, true);
      console.log(`[InstancedMeshAdapter]       - 创建 impostor 几何: ${(performance.now() - geomStart).toFixed(2)}ms`);
      return true;
    }

    if (resource.branchGeometry && resource.branchMaterial) {
      const geometry = resource.branchGeometry;
      const material = resource.branchMaterial;
      const lodMesh = base.addLOD(geometry, material, this.impostorDistance, this.lodHysteresis);
      lodMesh.name = `${base.name}_Billboard`;
      this.enableBvh(lodMesh, false);
      console.log(`[InstancedMeshAdapter]       - 使用 Billboard LOD`);
      return true;
    }

    return false;
  }

  enableBvh(mesh, isImpostor = false) {
    mesh.frustumCulled = true;
    mesh.autoUpdate = true;
    mesh.perObjectFrustumCulled = this.perObjectFrustumCulled;

    const ensureBounds = () => {
      if (!mesh.geometry.boundingSphere) {
        mesh.geometry.computeBoundingSphere();
      }
      if (!mesh.geometry.boundingBox) {
        mesh.geometry.computeBoundingBox();
      }
    };

    if (!this.perObjectFrustumCulled || !this.useBVH || isImpostor) {
      ensureBounds();
      return;
    }

    try {
      mesh.computeBVH({ margin: this.bvhMargin });
    } catch (error) {
      console.warn(
        '[InstancedMeshAdapter] BVH computation failed, falling back to CPU culling',
        error
      );
      mesh.perObjectFrustumCulled = false;
      ensureBounds();
    }
  }

  disableMeshFrustumCulling(mesh) {
    mesh.frustumCulled = false;
    mesh.autoUpdate = false;
    mesh.perObjectFrustumCulled = false;
    if (!mesh.geometry.boundingSphere) {
      mesh.geometry.computeBoundingSphere();
    }
    if (!mesh.geometry.boundingBox) {
      mesh.geometry.computeBoundingBox();
    }
  }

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

  normalizeHysteresis(value, referenceDistance) {
    if (!Number.isFinite(value) || value <= 0) {
      return 0;
    }
    if (value >= 1) {
      const ref = Math.max(referenceDistance ?? 0, 1);
      const clamped = Math.min(value, ref - 1);
      const ratio = 1 - ((ref - clamped) / ref) ** 2;
      return Math.min(Math.max(ratio, 0), 0.95);
    }
    return Math.min(value, 0.95);
  }

  rebuildBVH() {
    this.presets.forEach(entry => {
      const { lod0 } = entry;
      if (lod0 && lod0.bvh) {
        lod0.bvh.create();
      }
    });
  }

  updateBoundingSphere() {
    this.presets.forEach(entry => {
      const { lod0, impostor } = entry;
      if (lod0) {
        lod0.geometry.computeBoundingSphere();
        lod0.geometry.computeBoundingBox();
        lod0.computeBoundingSphere();
        lod0.computeBoundingBox();
      }
      if (impostor) {
        impostor.geometry.computeBoundingSphere();
        impostor.geometry.computeBoundingBox();
        impostor.computeBoundingSphere();
        impostor.computeBoundingBox();
      }
    });
  }
}


