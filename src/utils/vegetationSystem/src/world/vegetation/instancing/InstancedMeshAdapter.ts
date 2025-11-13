import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

import { InstancedMesh2 } from '../../../../lib/instanced-mesh';
import type { TemplateHandle, LODLevel } from '../resources/types';
import ResourceManager from '../resources/ResourceManager';

export interface InstancedMeshAdapterInitOptions {
  presets: string[];
  templateHandles: Map<string, TemplateHandle>;
  scene: THREE.Scene;
  capacities: Array<{
    preset: string;
    lod: LODLevel;
    count: number;
  }>;
  lod?: {
    impostorDistance?: number;
    hysteresis?: number;
  };
  visibility?: {
    bvhMargin?: number;
  };
}

export interface InstancedMeshReference {
  preset: string;
  lod: LODLevel;
  index: number;
}

interface PresetEntry {
  lod0: InstancedMesh2;
  handle: TemplateHandle;
  impostor?: InstancedMesh2 | null;
}

export default class InstancedMeshAdapter {
  private renderer: THREE.WebGLRenderer;
  private resourceManager: ResourceManager;
  private group: THREE.Group;
  private presets = new Map<string, PresetEntry>();
  private impostorDistance: number | null = null;
  private lodHysteresis = 0;
  private bvhMargin = 0;
  private scene: THREE.Scene | null = null;
  private readonly tmpMatrix = new THREE.Matrix4();

  constructor(renderer: THREE.WebGLRenderer, resourceManager: ResourceManager) {
    this.renderer = renderer;
    this.resourceManager = resourceManager;
    this.group = new THREE.Group();
    this.group.name = 'VegetationInstancedGroup';
  }

  getGroup(): THREE.Group {
    return this.group;
  }

  async init(options: InstancedMeshAdapterInitOptions): Promise<void> {
    const { scene, presets, templateHandles, capacities, lod, visibility } = options;

    this.dispose(scene);
    this.scene = scene;
    scene.add(this.group);

    this.impostorDistance = lod?.impostorDistance ?? null;
    this.lodHysteresis = lod?.hysteresis ?? 0;
    this.bvhMargin = visibility?.bvhMargin ?? 0;

    const capacityByPreset = new Map<string, number>();
    capacities.forEach(({ preset, lod, count }) => {
      if (lod !== 0) {
        return;
      }
      const current = capacityByPreset.get(preset) ?? 0;
      capacityByPreset.set(preset, Math.max(current, count));
    });

    for (const preset of presets) {
      const handle = templateHandles.get(preset);
      if (!handle) {
        console.warn(`[InstancedMeshAdapter] Missing template handle for preset ${preset}`);
        continue;
      }

      const capacity = capacityByPreset.get(preset) ?? 1;

      const baseEntry = await this.createBaseMesh(handle, capacity);
      if (!baseEntry) {
        continue;
      }

      const lod0 = baseEntry.lod0;
      lod0.name = `VegetationInstanced_${preset}_LOD0`;
      lod0.autoUpdate = true;
      lod0.frustumCulled = true;
      lod0.perObjectFrustumCulled = true;
      this.enableBvh(lod0);
      lod0.setFirstLODDistance(0, this.lodHysteresis);
      this.group.add(lod0);

      const impostorAdded = await this.addImpostorLod(lod0, handle);
      if (impostorAdded) {
        const levels = lod0.LODinfo?.render?.levels;
        baseEntry.impostor = levels && levels.length > 0 ? levels[levels.length - 1]?.object ?? null : null;
      } else {
        baseEntry.impostor = null;
      }

      this.presets.set(preset, baseEntry);
    }
  }

  dispose(scene: THREE.Scene | null = this.scene): void {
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

  allocateInstance(
    preset: string,
    lod: LODLevel,
    position: THREE.Vector3,
    rotation: THREE.Quaternion,
    scale: THREE.Vector3,
  ): InstancedMeshReference | null {
    const entry = this.presets.get(preset);
    if (!entry || !entry.lod0 || lod !== 0) {
      console.warn(`[InstancedMeshAdapter] Unsupported LOD ${lod} for preset ${preset}`);
      return null;
    }

    let allocatedIndex: number | null = null;
    try {
      entry.lod0.addInstances(1, (instance, index) => {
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

    if (allocatedIndex === null) {
      return null;
    }

    return { preset, lod: 0, index: allocatedIndex };
  }

  updateInstance(
    reference: InstancedMeshReference,
    position: THREE.Vector3,
    rotation: THREE.Quaternion,
    scale: THREE.Vector3,
  ): void {
    const entry = this.presets.get(reference.preset);
    if (!entry || !entry.lod0) {
      return;
    }

    const matrix = this.tmpMatrix.compose(position, rotation, scale);
    entry.lod0.setMatrixAt(reference.index, matrix);
    this.tmpMatrix.identity();
  }

  freeInstance(reference: InstancedMeshReference): void {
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

  getUsageStats(): { instances: number; drawCalls: number; lodBreakdown: Record<LODLevel, number> } {
    let instances = 0;
    let drawCalls = 0;
    const lodBreakdown: Record<LODLevel, number> = { 0: 0, 1: 0, 2: 0 };

    this.presets.forEach((entry) => {
      const lod0 = entry.lod0;
      if (!lod0) {
        return;
      }

      const lodInfo = lod0.LODinfo?.render;
      if (lodInfo && lodInfo.levels.length > 0) {
        // 只有 LOD0 和 LOD2（impostor）
        lodInfo.levels.forEach((level, index) => {
          const object = level.object;
          const visible = object.count ?? 0;
          const isLast = index === lodInfo.levels.length - 1;
          // 第一个是 LOD0，最后一个是 LOD2（如果配置了 impostorDistance）
          const lodLevel = (index === 0 ? 0 : (isLast && this.impostorDistance ? 2 : 0)) as LODLevel;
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

  private async createBaseMesh(handle: TemplateHandle, capacity: number): Promise<PresetEntry | null> {
    const resource = await this.resourceManager.loadTemplate(handle, 0);

    const geometries: THREE.BufferGeometry[] = [];
    const materials: THREE.Material[] = [];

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
      { capacity, renderer: this.renderer },
    );

    this.resourceManager.releaseTemplate(handle, 0);

    return { lod0: instancedMesh, handle };
  }

  private async addImpostorLod(base: InstancedMesh2, handle: TemplateHandle): Promise<boolean> {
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

    if (resource.branchGeometry && resource.branchMaterial) {
      const geometry = resource.branchGeometry;
      const material = resource.branchMaterial;
      const lodMesh = base.addLOD(geometry, material, this.impostorDistance, this.lodHysteresis);
      lodMesh.name = `${base.name}_Billboard`;
      this.enableBvh(lodMesh, false);
      return true;
    }

    return false;
  }

  private enableBvh(mesh: InstancedMesh2, isImpostor = false): void {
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

  private static createImpostorGeometry(): THREE.BufferGeometry {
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

