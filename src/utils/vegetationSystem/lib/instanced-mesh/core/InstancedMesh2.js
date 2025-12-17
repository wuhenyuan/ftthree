/* eslint-disable no-use-before-define */
/* eslint-disable no-multi-assign */
/* eslint-disable consistent-return */
/* eslint-disable no-unused-vars */
/* eslint-disable import/prefer-default-export */
/* eslint-disable jsdoc/require-returns-type */
import { AttachedBindMode, Box3, Color, ColorManagement, DetachedBindMode, InstancedBufferAttribute, Matrix4, Mesh, Sphere, Vector3, MeshDepthMaterial, RGBADepthPacking, MeshDistanceMaterial } from 'three';
import { InstancedEntity } from './InstancedEntity';
import { InstancedMeshBVH } from './InstancedMeshBVH';
import { GLInstancedBufferAttribute } from './utils/GLInstancedBufferAttribute';
import { SquareDataTexture } from './utils/SquareDataTexture';

// TODO: Add check to not update partial texture if needsuupdate already true
// TODO: if bvh present, can override?
// TODO: Use BVH only for raycasting
// TODO LOD: instancedMeshLOD rendering first nearest levels, look out to transparent
// TODO LOD: shared customDepthMaterial and customDistanceMaterial?
// TODO LOD: BVH and handle raycastOnlyFrustum?;

/**
 * Alternative `InstancedMesh` class to support additional features like frustum culling, fast raycasting, LOD and more.
 *
 * @param shader
 * @param renderer
 */
export class InstancedMesh2 extends Mesh {
  /**
   * @defaultValue `InstancedMesh2`
   */
  type = 'InstancedMesh2';

  /**
   * Indicates if this is an `InstancedMesh2`.
   */
  isInstancedMesh2 = true;

  /**
   * An array of `Entity` representing individual instances.
   * This array is only initialized if `createEntities` is set to `true` in the constructor parameters.
   */
  instances = null;

  /**
   * Attribute storing indices of the instances to be rendered.
   */
  instanceIndex = null;

  /**
   * Texture storing matrices for instances.
   */
  matricesTexture;

  /**
   * Texture storing colors for instances.
   */
  colorsTexture = null;

  /**
   * Texture storing morph target influences for instances.
   */
  morphTexture = null;

  /**
   * Texture storing bones for instances.
   */
  boneTexture = null;

  /**
   * Texture storing custom uniforms per instance.
   */
  uniformsTexture = null;

  /**
   * This bounding box encloses all instances, which can be calculated with `computeBoundingBox` method.
   * Bounding box isn't computed by default. It needs to be explicitly computed, otherwise it's `null`.
   */
  boundingBox = null;

  /**
   * This bounding sphere encloses all instances, which can be calculated with `computeBoundingSphere` method.
   * Bounding sphere is computed during its first render. You may need to recompute it if an instance is transformed.
   */
  boundingSphere = null;

  /**
   * BVH structure for optimized culling and intersection testing.
   * It's possible to create the BVH using the `computeBVH` method. Once created it will be updated automatically.
   */
  bvh = null;

  /**
   * Custom sort function for instances.
   * It's possible to create the radix sort using the `createRadixSort` method.
   *
   * @default null
   */
  customSort = null;

  /**
   * Flag indicating if raycasting should only consider the last frame frustum culled instances.
   * This is ignored if the bvh has been created.
   *
   * @default false
   */
  raycastOnlyFrustum = false;

  /**
   * Array storing visibility and availability for instances.
   * [visible0, active0, visible1, active1, ...]
   */
  availabilityArray;

  /**
   * Contains data for managing LOD, allowing different levels of detail for rendering and shadow casting.
   */
  LODinfo = null;

  /**
   * Flag indicating whether to automatically perform frustum culling before rendering.
   *
   * @default true
   */
  autoUpdate = true;

  /**
   * Either `AttachedBindMode` or `DetachedBindMode`. `AttachedBindMode` means the skinned mesh shares the same world space as the skeleton.
   * This is not true when using `DetachedBindMode` which is useful when sharing a skeleton across multiple skinned meshes.
   *
   * @default `AttachedBindMode`
   */
  bindMode = AttachedBindMode;

  /**
   * The base matrix that is used for the bound bone transforms.
   */
  bindMatrix = null;

  /**
   * The base matrix that is used for resetting the bound bone transforms.
   */
  bindMatrixInverse = null;

  /**
   * Skeleton representing the bone hierarchy of the skinned mesh.
   */
  skeleton = null;

  /**
   * Callback function called if an instance is inside the frustum.
   */
  onFrustumEnter = null;

  _renderer = null;

  _instancesCount = 0;

  _instancesArrayCount = 0;

  _count = 0;

  _perObjectFrustumCulled = true;

  _sortObjects = false;

  _capacity;

  _indexArrayNeedsUpdate = false;

  _geometry;

  _parentLOD;

  _allowsEuler;

  _tempInstance;

  _useOpacity = false;

  _currentMaterial = null;

  _customProgramCacheKeyBase = null;

  _onBeforeCompileBase = null;

  _propertiesGetBase = null;

  _propertiesGetMap = new WeakMap();

  _properties = new WeakMap();

  _freeIds = [];

  _createEntities;

  // HACK TO MAKE IT WORK WITHOUT UPDATE CORE
  /** @internal */ isInstancedMesh = true; // must be set to use instancing rendering

  /** @internal */ instanceMatrix = new InstancedBufferAttribute(new Float32Array(0), 16); // must be init to avoid exception

  /** @internal */ instanceColor = null; // must be null to avoid exception

  /**
   * The capacity of the instance buffers.
   */
  get capacity() { return this._capacity; }

  /**
   * The number of instances rendered in the last frame.
   */
  get count() { return this._count; }

  /**
   * The number of active instances.
   */
  get instancesCount() { return this._instancesCount; }

  /**
   * Determines if per-instance frustum culling is enabled.
   *
   * @default true
   */
  get perObjectFrustumCulled() { return this._perObjectFrustumCulled; }

  set perObjectFrustumCulled(value) {
    this._perObjectFrustumCulled = value;
    this._indexArrayNeedsUpdate = true;
  }

  /**
   * Determines if objects should be sorted before rendering.
   *
   * @default false
   */
  get sortObjects() { return this._sortObjects; }

  set sortObjects(value) {
    this._sortObjects = value;
    this._indexArrayNeedsUpdate = true;
  }

  /**
   * An instance of `BufferGeometry` (or derived classes), defining the object's structure.
   */
  // @ts-expect-error It's defined as a property, but is overridden as an accessor.
  get geometry() { return this._geometry; }

  set geometry(value) {
    this._geometry = value;
    this.patchGeometry(value);
  }

  /**
   * @remarks Geometry cannot be shared. If reused, it will be cloned.
   * @param geometry - An instance of `BufferGeometry`.
   * @param material - A single or an array of `Material`.
   * @param LOD
   * @param params - Optional configuration parameters object.
   */
  constructor(geometry, material, params = {}, LOD) {
    if (!geometry) throw new Error('"geometry" is mandatory.');
    if (!material) throw new Error('"material" is mandatory.');

    const { allowsEuler, renderer, createEntities } = params;

    super(geometry, null);

    // eslint-disable-next-line no-use-before-define
    const capacity = params.capacity > 0 ? params.capacity : _defaultCapacity;
    this._renderer = renderer;
    this._capacity = capacity;
    this._parentLOD = LOD;
    this._geometry = geometry;
    this.material = material;
    this._allowsEuler = allowsEuler ?? false;
    this._tempInstance = new InstancedEntity(this, -1, allowsEuler);
    this.availabilityArray = LOD?.availabilityArray ?? new Array(capacity * 2);
    this._createEntities = createEntities;

    this.initIndexAttribute();
    this.initMatricesTexture();
    
    // 自动创建 customDepthMaterial 以支持阴影渲染
    // Three.js 0.158 不支持 onBeforeShadow，需要通过 customDepthMaterial 来实现
    this.initCustomDepthMaterial();
  }

  /**
   * 初始化自定义深度材质，用于阴影渲染
   * Three.js 0.158 不支持 onBeforeShadow 回调，需要通过 customDepthMaterial 来实现 instancing 阴影
   */
  initCustomDepthMaterial() {
    // 延迟创建，等到有 renderer 时再创建
    // 这样可以避免在没有实例时渲染出黑色面片
    this._customDepthMaterialInitialized = false;
  }

  /**
   * 确保 customDepthMaterial 已初始化
   * 在首次阴影渲染时调用
   */
  ensureCustomDepthMaterial() {
    if (this._customDepthMaterialInitialized) return;
    this._customDepthMaterialInitialized = true;

    // Impostor（面片）不投射阴影，所以不需要创建深度材质
    // 只为普通网格创建深度材质
    this.createStandardDepthMaterial();
  }

  /**
   * 为普通网格创建标准深度材质
   */
  createStandardDepthMaterial() {
    const self = this;
    
    // 创建自定义深度材质
    const customDepthMaterial = new MeshDepthMaterial({
      depthPacking: RGBADepthPacking
    });
    
    // 在 onBeforeCompile 中注入 instancing 代码
    customDepthMaterial.onBeforeCompile = (shader) => {
      // 禁用 Three.js 原生 instancing
      shader.instancing = false;
      
      // 添加 instancing 相关的 defines 和 uniforms
      shader.defines = shader.defines || {};
      shader.defines.USE_EZ_INSTANCING_INDIRECT = '';
      
      shader.uniforms.matricesTexture = { value: self.matricesTexture };
      
      // 注入 instancing 顶点着色器代码
      const parsInclude = '#include <instanced_pars_vertex>';
      if (!shader.vertexShader.includes(parsInclude)) {
        if (shader.vertexShader.includes('#include <common>')) {
          shader.vertexShader = shader.vertexShader.replace('#include <common>', `#include <common>\n${parsInclude}`);
        } else {
          shader.vertexShader = `${parsInclude}\n${shader.vertexShader}`;
        }
      }
      
      // 注入 instancing 顶点变换代码 - normals
      const normalsInclude = '#define EZ_INSTANCED_VERTEX_STAGE_NORMALS\n#include <instanced_vertex>\n#undef EZ_INSTANCED_VERTEX_STAGE_NORMALS';
      if (!shader.vertexShader.includes('EZ_INSTANCED_VERTEX_STAGE_NORMALS')) {
        if (shader.vertexShader.includes('#include <defaultnormal_vertex>')) {
          shader.vertexShader = shader.vertexShader.replace('#include <defaultnormal_vertex>', `${normalsInclude}\n#include <defaultnormal_vertex>`);
        } else if (shader.vertexShader.includes('#include <skinnormal_vertex>')) {
          shader.vertexShader = shader.vertexShader.replace('#include <skinnormal_vertex>', `#include <skinnormal_vertex>\n${normalsInclude}`);
        } else if (shader.vertexShader.includes('#include <beginnormal_vertex>')) {
          shader.vertexShader = shader.vertexShader.replace('#include <beginnormal_vertex>', `#include <beginnormal_vertex>\n${normalsInclude}`);
        }
      }
      
      // 注入 instancing 顶点变换代码 - position
      const positionInclude = '#define EZ_INSTANCED_VERTEX_STAGE_POSITION\n#include <instanced_vertex>\n#undef EZ_INSTANCED_VERTEX_STAGE_POSITION';
      if (!shader.vertexShader.includes('EZ_INSTANCED_VERTEX_STAGE_POSITION')) {
        if (shader.vertexShader.includes('#include <project_vertex>')) {
          shader.vertexShader = shader.vertexShader.replace('#include <project_vertex>', `${positionInclude}\n#include <project_vertex>`);
        } else if (shader.vertexShader.includes('#include <displacementmap_vertex>')) {
          shader.vertexShader = shader.vertexShader.replace('#include <displacementmap_vertex>', `#include <displacementmap_vertex>\n${positionInclude}`);
        }
      }
    };
    
    this.customDepthMaterial = customDepthMaterial;
    
    // 同样创建 customDistanceMaterial 用于点光源阴影
    const customDistanceMaterial = new MeshDistanceMaterial();
    
    customDistanceMaterial.onBeforeCompile = (shader) => {
      shader.instancing = false;
      shader.defines = shader.defines || {};
      shader.defines.USE_EZ_INSTANCING_INDIRECT = '';
      shader.uniforms.matricesTexture = { value: self.matricesTexture };
      
      const parsInclude = '#include <instanced_pars_vertex>';
      if (!shader.vertexShader.includes(parsInclude)) {
        if (shader.vertexShader.includes('#include <common>')) {
          shader.vertexShader = shader.vertexShader.replace('#include <common>', `#include <common>\n${parsInclude}`);
        } else {
          shader.vertexShader = `${parsInclude}\n${shader.vertexShader}`;
        }
      }
      
      const normalsInclude = '#define EZ_INSTANCED_VERTEX_STAGE_NORMALS\n#include <instanced_vertex>\n#undef EZ_INSTANCED_VERTEX_STAGE_NORMALS';
      if (!shader.vertexShader.includes('EZ_INSTANCED_VERTEX_STAGE_NORMALS')) {
        if (shader.vertexShader.includes('#include <defaultnormal_vertex>')) {
          shader.vertexShader = shader.vertexShader.replace('#include <defaultnormal_vertex>', `${normalsInclude}\n#include <defaultnormal_vertex>`);
        } else if (shader.vertexShader.includes('#include <beginnormal_vertex>')) {
          shader.vertexShader = shader.vertexShader.replace('#include <beginnormal_vertex>', `#include <beginnormal_vertex>\n${normalsInclude}`);
        }
      }
      
      const positionInclude = '#define EZ_INSTANCED_VERTEX_STAGE_POSITION\n#include <instanced_vertex>\n#undef EZ_INSTANCED_VERTEX_STAGE_POSITION';
      if (!shader.vertexShader.includes('EZ_INSTANCED_VERTEX_STAGE_POSITION')) {
        if (shader.vertexShader.includes('#include <project_vertex>')) {
          shader.vertexShader = shader.vertexShader.replace('#include <project_vertex>', `${positionInclude}\n#include <project_vertex>`);
        }
      }
    };
    
    this.customDistanceMaterial = customDistanceMaterial;
  }

  onBeforeShadow(renderer, scene, camera, shadowCamera, geometry, depthMaterial, group) {
    this.patchMaterial(renderer, depthMaterial);

    // if multimaterial we compute frustum culling only on first material
    if (!this.instanceIndex || (group && !this.isFirstGroup(group.materialIndex))) return;

    if (this.autoUpdate) {
      this.performFrustumCulling(shadowCamera, camera);
    }

    this.matricesTexture.update(renderer);
    this.colorsTexture?.update(renderer);
    this.uniformsTexture?.update(renderer);
    this.boneTexture?.update(renderer);
    // TODO convert also morph texture to squared texture to use partial update
  }

  onBeforeRender(renderer, scene, camera, geometry, material, group) {
    // 延迟初始化 customDepthMaterial，只在有实例且需要投射阴影时创建
    if (this.castShadow && this._instancesCount > 0 && !this._customDepthMaterialInitialized) {
      this.ensureCustomDepthMaterial();
    }

    // 检测是否是阴影渲染 pass（Three.js 0.158 不支持 onBeforeShadow，需要在这里处理）
    // 阴影渲染时材质类型是 MeshDepthMaterial 或 MeshDistanceMaterial
    const isShadowPass = material && (
      material.type === 'MeshDepthMaterial' || 
      material.type === 'MeshDistanceMaterial' ||
      material.isMeshDepthMaterial ||
      material.isMeshDistanceMaterial
    );

    if (isShadowPass) {
      // 阴影渲染 pass：调用 onBeforeShadow 逻辑
      this.patchMaterial(renderer, material);

      if (!this.instanceIndex || (group && !this.isFirstGroup(group.materialIndex))) return;

      if (this.autoUpdate) {
        // 阴影渲染使用阴影相机进行 frustum culling
        this.performFrustumCulling(camera, camera);
      }

      this.matricesTexture.update(renderer);
      this.colorsTexture?.update(renderer);
      this.uniformsTexture?.update(renderer);
      this.boneTexture?.update(renderer);
      return;
    }

    // 正常渲染 pass
    this.patchMaterial(renderer, material);

    if (!this.instanceIndex) {
      this._renderer = renderer;
      return;
    }

    // if multimaterial we compute frustum culling only on first material
    if (group && !this.isFirstGroup(group.materialIndex)) return;

    // 性能优化：深度渲染时跳过 frustum culling 和纹理更新
    // 因为相机位置相同，应该复用正常渲染的结果
    const isDepthPass = material._isDepthMaterialForInstancedMesh2;

    if (this.autoUpdate && !isDepthPass) {
      this.performFrustumCulling(camera);
    }

    // 深度渲染时也需要更新 matricesTexture，但其他纹理可以跳过
    this.matricesTexture.update(renderer);
    if (!isDepthPass) {
      this.colorsTexture?.update(renderer);
      this.uniformsTexture?.update(renderer);
      this.boneTexture?.update(renderer);
    }
    // TODO convert also morph texture to squared texture to use partial update
  }

  onAfterShadow(renderer, scene, camera, shadowCamera, geometry, depthMaterial, group) {
    this.unpatchMaterial(renderer, depthMaterial);
  }

  onAfterRender(renderer, scene, camera, geometry, material, group) {
    this.unpatchMaterial(renderer, material);
    if (this.instanceIndex || (group && !this.isLastGroup(group.materialIndex))) return;
    this.initIndexAttribute();
  }

  isFirstGroup(materialIndex) {
    const materials = this.material;

    for (let i = 0; i <= materialIndex; i++) {
      if (materials[i].visible) {
        return i === materialIndex;
      }
    }
  }

  isLastGroup(materialIndex) {
    const materials = this.material;
    for (let i = materials.length - 1; i >= materialIndex; i--) {
      if (materials[i].visible) {
        return i === materialIndex;
      }
    }
  }

  initIndexAttribute() {
    if (!this._renderer) {
      this._count = 0;
      return;
    }

    const gl = this._renderer.getContext();
    const capacity = this._capacity;
    const array = new Uint32Array(capacity);

    for (let i = 0; i < capacity; i++) {
      array[i] = i;
    }

    this.instanceIndex = new GLInstancedBufferAttribute(gl, gl.UNSIGNED_INT, 1, 4, array);
    this._geometry.setAttribute('instanceIndex', this.instanceIndex);
  }

  initMatricesTexture() {
    if (!this._parentLOD) {
      this.matricesTexture = new SquareDataTexture(Float32Array, 4, 4, this._capacity);
      // Force full update to avoid issues with incremental updates in worker mode
      this.matricesTexture.partialUpdate = false;
    }
  }

  initColorsTexture() {
    if (!this._parentLOD) {
      this.colorsTexture = new SquareDataTexture(Float32Array, 4, 1, this._capacity);
      this.colorsTexture.colorSpace = ColorManagement.workingColorSpace;
      this.colorsTexture._data.fill(1);
      this.materialsNeedsUpdate();
    }
  }

  materialsNeedsUpdate() {
    if (this.material.isMaterial) {
      this.material.needsUpdate = true;
      return;
    }

    // eslint-disable-next-line no-restricted-syntax
    for (const material of this.material) {
      material.needsUpdate = true;
    }
  }

  patchGeometry(geometry) {
    const instanceIndex = geometry.getAttribute('instanceIndex');

    if (instanceIndex) {
      if (instanceIndex === this.instanceIndex) return;

      console.warn('The geometry has been cloned because it was already used.');
      // eslint-disable-next-line no-param-reassign
      geometry = geometry.clone();
      geometry.deleteAttribute('instanceIndex'); // TODO rename it it ez_instancedIndex
    }

    if (this.instanceIndex) {
      geometry.setAttribute('instanceIndex', this.instanceIndex); // TODO fix d.ts
    }
  }

  _customProgramCacheKey = () => {
    return `ezInstancedMesh2_${this.id}_${!!this.colorsTexture}_${this._useOpacity}_${!!this.boneTexture}_${!!this.uniformsTexture}_${this._customProgramCacheKeyBase.call(this._currentMaterial)}`;
  };

  _onBeforeCompile = (shader, renderer) => {
    if (this._onBeforeCompileBase) this._onBeforeCompileBase.call(this._currentMaterial, shader, renderer);

    shader.instancing = false;

    shader.defines ??= {};
    shader.defines.USE_EZ_INSTANCING_INDIRECT = '';

    shader.uniforms.matricesTexture = { value: this.matricesTexture };

    const parsInclude = '#include <instanced_pars_vertex>';
    if (!shader.vertexShader.includes(parsInclude)) {
      if (shader.vertexShader.includes('#include <common>')) {
        shader.vertexShader = shader.vertexShader.replace('#include <common>', `#include <common>\n${parsInclude}`);
      } else {
        shader.vertexShader = `${parsInclude}\n${shader.vertexShader}`;
      }
    }

    const normalsInclude = '#define EZ_INSTANCED_VERTEX_STAGE_NORMALS\n#include <instanced_vertex>\n#undef EZ_INSTANCED_VERTEX_STAGE_NORMALS';
    if (!shader.vertexShader.includes('EZ_INSTANCED_VERTEX_STAGE_NORMALS')) {
      if (shader.vertexShader.includes('#include <defaultnormal_vertex>')) {
        shader.vertexShader = shader.vertexShader.replace('#include <defaultnormal_vertex>', `${normalsInclude}\n#include <defaultnormal_vertex>`);
      } else if (shader.vertexShader.includes('#include <skinnormal_vertex>')) {
        shader.vertexShader = shader.vertexShader.replace('#include <skinnormal_vertex>', `#include <skinnormal_vertex>\n${normalsInclude}`);
      } else if (shader.vertexShader.includes('#include <beginnormal_vertex>')) {
        shader.vertexShader = shader.vertexShader.replace('#include <beginnormal_vertex>', `#include <beginnormal_vertex>\n${normalsInclude}`);
      }
    }

    const positionInclude = '#define EZ_INSTANCED_VERTEX_STAGE_POSITION\n#include <instanced_vertex>\n#undef EZ_INSTANCED_VERTEX_STAGE_POSITION';
    if (!shader.vertexShader.includes('EZ_INSTANCED_VERTEX_STAGE_POSITION')) {
      if (shader.vertexShader.includes('#include <project_vertex>')) {
        shader.vertexShader = shader.vertexShader.replace('#include <project_vertex>', `${positionInclude}\n#include <project_vertex>`);
      } else if (shader.vertexShader.includes('#include <displacementmap_vertex>')) {
        shader.vertexShader = shader.vertexShader.replace('#include <displacementmap_vertex>', `#include <displacementmap_vertex>\n${positionInclude}`);
      } else if (shader.vertexShader.includes('void main() {')) {
        shader.vertexShader = shader.vertexShader.replace('void main() {', `${positionInclude}\nvoid main() {`);
      }
    }

    if (this.uniformsTexture) {
      shader.uniforms.uniformsTexture = { value: this.uniformsTexture };
      const { vertex, fragment } = this.uniformsTexture.getUniformsGLSL('uniformsTexture', 'instanceIndex', 'uint');
      shader.vertexShader = shader.vertexShader.replace('void main() {', vertex);
      shader.fragmentShader = shader.fragmentShader.replace('void main() {', fragment);
    }

    if (this.colorsTexture && shader.fragmentShader.includes('#include <color_pars_fragment>')) {
      shader.defines.USE_INSTANCING_COLOR_INDIRECT = '';
      shader.uniforms.colorsTexture = { value: this.colorsTexture };
      shader.vertexShader = shader.vertexShader.replace('<color_vertex>', '<instanced_color_vertex>');

      if (shader.vertexColors) {
        shader.defines.USE_VERTEX_COLOR = '';
      }

      if (this._useOpacity) {
        shader.defines.USE_COLOR_ALPHA = '';
      } else {
        shader.defines.USE_COLOR = '';
      }
    }

    if (this.boneTexture) {
      shader.defines.USE_SKINNING = '';
      shader.defines.USE_INSTANCING_SKINNING = '';
      shader.uniforms.bindMatrix = { value: this.bindMatrix };
      shader.uniforms.bindMatrixInverse = { value: this.bindMatrixInverse };
      shader.uniforms.bonesPerInstance = { value: this.skeleton.bones.length };
      shader.uniforms.boneTexture = { value: this.boneTexture };
    }
  };

  patchMaterial(renderer, material) {
    // 性能优化：如果材质已经被这个 InstancedMesh2 patch 过，跳过重复 patch
    // 但仍然需要设置 _currentMaterial 和相关状态，因为它们可能被其他材质的 unpatch 清除了
    if (material._ezPatchedBy === this) {
      // 确保 _currentMaterial 和 _customProgramCacheKeyBase 正确设置
      this._currentMaterial = material;
      // 如果 base 被清除了，从缓存中恢复
      if (this._customProgramCacheKeyBase === null && material._ezOriginalCustomProgramCacheKey !== undefined) {
        this._customProgramCacheKeyBase = material._ezOriginalCustomProgramCacheKey;
        this._onBeforeCompileBase = material._ezOriginalOnBeforeCompile;
      }
      return;
    }

    this._currentMaterial = material;
    this._customProgramCacheKeyBase = material.customProgramCacheKey; // avoid .bind(material); to prevent memory leak
    this._onBeforeCompileBase = material.onBeforeCompile;
    material.customProgramCacheKey = this._customProgramCacheKey;
    material.onBeforeCompile = this._onBeforeCompile;
    // eslint-disable-next-line no-param-reassign
    material._ezPatchedBy = this;
    // 备份原始值，以便后续帧恢复
    // eslint-disable-next-line no-param-reassign
    material._ezOriginalCustomProgramCacheKey = this._customProgramCacheKeyBase;
    // eslint-disable-next-line no-param-reassign
    material._ezOriginalOnBeforeCompile = this._onBeforeCompileBase;

    const propertiesBase = renderer.properties;

    if (!this._properties.has(material)) {
      const materialProperties = {};
      this._properties.set(material, materialProperties);

      const propertiesGetBase = this._propertiesGetBase = propertiesBase.get;

      this._propertiesGetMap.set(material, (object) => {
        if (object === material) return materialProperties;
        return propertiesGetBase(object);
      });
    }

    propertiesBase.get = this._propertiesGetMap.get(material);
  }

  unpatchMaterial(renderer, material) {
    // 性能优化：如果材质不是被这个 InstancedMesh2 patch 的，跳过 unpatch
    if (material._ezPatchedBy !== this) {
      return;
    }

    // 性能优化：对于 DepthNormalRenderer 为 InstancedMesh2 创建的专属深度材质，
    // 保持 patch 状态，不需要每帧 unpatch/repatch
    if (material._isDepthMaterialForInstancedMesh2) {
      return;
    }

    this._currentMaterial = null;
    renderer.properties.get = this._propertiesGetBase;
    material.onBeforeCompile = this._onBeforeCompileBase;
    material.customProgramCacheKey = this._customProgramCacheKeyBase;
    this._onBeforeCompileBase = null;
    this._customProgramCacheKeyBase = null;
    // eslint-disable-next-line no-param-reassign
    material._ezPatchedBy = null;
  }

  /**
   * Creates and computes the BVH (Bounding Volume Hierarchy) for the instances.
   * It's recommended to create it when all the instance matrices have been assigned.
   * Once created it will be updated automatically.
   *
   * @param config - Optional configuration parameters object. See `BVHParams` for details.
   */
  computeBVH(config = {}) {
    if (!this.bvh) this.bvh = new InstancedMeshBVH(this, config.margin, config.getBBoxFromBSphere, config.accurateCulling);
    this.bvh.clear();
    this.bvh.create();
  }

  /**
   * Disposes of the BVH structure.
   */
  disposeBVH() {
    this.bvh = null;
  }

  /**
   * Sets the local transformation matrix for a specific instance.
   *
   * @param id - The index of the instance.
   * @param matrix - A `Matrix4` representing the local transformation to apply to the instance.
   */
  setMatrixAt(id, matrix) {
    matrix.toArray(this.matricesTexture._data, id * 16);

    if (this.instances) {
      const instance = this.instances[id];
      matrix.decompose(instance.position, instance.quaternion, instance.scale);
    }

    this.matricesTexture.enqueueUpdate(id);
    this.bvh?.move(id);
  }

  /**
   * Gets the local transformation matrix of a specific instance.
   *
   * @param id - The index of the instance.
   * @param matrix - Optional `Matrix4` to store the result.
   * @returns The transformation matrix of the instance.
   */
  getMatrixAt(id, matrix = _tempMat4) {
    return matrix.fromArray(this.matricesTexture._data, id * 16);
  }

  /**
   * Retrieves the position of a specific instance.
   *
   * @param index - The index of the instance.
   * @param target - Optional `Vector3` to store the result.
   * @returns The position of the instance as a `Vector3`.
   */
  getPositionAt(index, target = _position) {
    const offset = index * 16;
    const array = this.matricesTexture._data;

    target.x = array[offset + 12];
    target.y = array[offset + 13];
    target.z = array[offset + 14];

    return target;
  }

  /**
   * @param index
   * @param position
   * @internal
   */
  getPositionAndMaxScaleOnAxisAt(index, position) {
    const offset = index * 16;
    const array = this.matricesTexture._data;

    const te0 = array[offset + 0];
    const te1 = array[offset + 1];
    const te2 = array[offset + 2];
    const scaleXSq = te0 * te0 + te1 * te1 + te2 * te2;

    const te4 = array[offset + 4];
    const te5 = array[offset + 5];
    const te6 = array[offset + 6];
    const scaleYSq = te4 * te4 + te5 * te5 + te6 * te6;

    const te8 = array[offset + 8];
    const te9 = array[offset + 9];
    const te10 = array[offset + 10];
    const scaleZSq = te8 * te8 + te9 * te9 + te10 * te10;

    // eslint-disable-next-line no-param-reassign
    position.x = array[offset + 12];
    // eslint-disable-next-line no-param-reassign
    position.y = array[offset + 13];
    // eslint-disable-next-line no-param-reassign
    position.z = array[offset + 14];

    return Math.sqrt(Math.max(scaleXSq, scaleYSq, scaleZSq));
  }

  /**
   * @param index
   * @param sphere
   * @param center
   * @param radius
   * @internal
   */
  applyMatrixAtToSphere(index, sphere, center, radius) {
    const offset = index * 16;
    const array = this.matricesTexture._data;

    const te0 = array[offset + 0];
    const te1 = array[offset + 1];
    const te2 = array[offset + 2];
    const te3 = array[offset + 3];
    const te4 = array[offset + 4];
    const te5 = array[offset + 5];
    const te6 = array[offset + 6];
    const te7 = array[offset + 7];
    const te8 = array[offset + 8];
    const te9 = array[offset + 9];
    const te10 = array[offset + 10];
    const te11 = array[offset + 11];
    const te12 = array[offset + 12];
    const te13 = array[offset + 13];
    const te14 = array[offset + 14];
    const te15 = array[offset + 15];

    const position = sphere.center;
    const { x } = center;
    const { y } = center;
    const { z } = center;
    const w = 1 / (te3 * x + te7 * y + te11 * z + te15);

    position.x = (te0 * x + te4 * y + te8 * z + te12) * w;
    position.y = (te1 * x + te5 * y + te9 * z + te13) * w;
    position.z = (te2 * x + te6 * y + te10 * z + te14) * w;

    const scaleXSq = te0 * te0 + te1 * te1 + te2 * te2;
    const scaleYSq = te4 * te4 + te5 * te5 + te6 * te6;
    const scaleZSq = te8 * te8 + te9 * te9 + te10 * te10;

    // eslint-disable-next-line no-param-reassign
    sphere.radius = radius * Math.sqrt(Math.max(scaleXSq, scaleYSq, scaleZSq));
  }

  /**
   * Sets the visibility of a specific instance.
   *
   * @param id - The index of the instance.
   * @param visible - Whether the instance should be visible.
   */
  setVisibilityAt(id, visible) {
    this.availabilityArray[id * 2] = visible;
    this._indexArrayNeedsUpdate = true;
  }

  /**
   * Gets the visibility of a specific instance.
   *
   * @param id - The index of the instance.
   * @returns Whether the instance is visible.
   */
  getVisibilityAt(id) {
    return this.availabilityArray[id * 2];
  }

  /**
   * Sets the availability of a specific instance.
   *
   * @param id - The index of the instance.
   * @param active - Whether the instance is active (not deleted).
   */
  setActiveAt(id, active) {
    this.availabilityArray[id * 2 + 1] = active;
    this._indexArrayNeedsUpdate = true;
  }

  /**
   * Gets the availability of a specific instance.
   *
   * @param id - The index of the instance.
   * @returns Whether the instance is active (not deleted).
   */
  getActiveAt(id) {
    return this.availabilityArray[id * 2 + 1];
  }

  /**
   * Indicates if a specific instance is visible and active.
   *
   * @param id - The index of the instance.
   * @returns Whether the instance is visible and active.
   */
  getActiveAndVisibilityAt(id) {
    const offset = id * 2;
    const { availabilityArray } = this;
    return availabilityArray[offset] && availabilityArray[offset + 1];
  }

  /**
   * Set if a specific instance is visible and active.
   *
   * @param id - The index of the instance.
   * @param value - Whether the instance is active and active (not deleted).
   */
  setActiveAndVisibilityAt(id, value) {
    const offset = id * 2;
    const { availabilityArray } = this;
    availabilityArray[offset] = value;
    availabilityArray[offset + 1] = value;
    this._indexArrayNeedsUpdate = true;
  }

  /**
   * Sets the color of a specific instance.
   *
   * @param id - The index of the instance.
   * @param color - The color to assign to the instance.
   */
  setColorAt(id, color) {
    if (this.colorsTexture === null) {
      this.initColorsTexture();
    }

    if (color.isColor) {
      color.toArray(this.colorsTexture._data, id * 4);
    } else {
      _tempCol.set(color).toArray(this.colorsTexture._data, id * 4);
    }

    this.colorsTexture.enqueueUpdate(id);
  }

  /**
   * Gets the color of a specific instance.
   *
   * @param id - The index of the instance.
   * @param color - Optional `Color` to store the result.
   * @returns The color of the instance.
   */
  getColorAt(id, color = _tempCol) {
    return color.fromArray(this.colorsTexture._data, id * 4);
  }

  /**
   * Sets the opacity of a specific instance.
   *
   * @param id - The index of the instance.
   * @param value - The opacity value to assign.
   */
  setOpacityAt(id, value) {
    if (!this._useOpacity) {
      if (this.colorsTexture === null) {
        this.initColorsTexture();
      } else {
        this.materialsNeedsUpdate();
      }
      this._useOpacity = true;
    }

    this.colorsTexture._data[id * 4 + 3] = value;
    this.colorsTexture.enqueueUpdate(id);
  }

  /**
   * Gets the opacity of a specific instance.
   *
   * @param id - The index of the instance.
   * @returns The opacity of the instance.
   */
  getOpacityAt(id) {
    if (!this._useOpacity) return 1;
    return this.colorsTexture._data[id * 4 + 3];
  }

  /**
   * Copies `position`, `quaternion`, and `scale` of a specific instance to the specified target `Object3D`.
   *
   * @param id - The index of the instance.
   * @param target - The `Object3D` where to copy transformation data.
   */
  copyTo(id, target) {
    this.getMatrixAt(id, target.matrix).decompose(target.position, target.quaternion, target.scale);
  }

  /**
   * Computes the bounding box that encloses all instances, and updates the `boundingBox` attribute.
   */
  computeBoundingBox() {
    const geometry = this._geometry;
    const count = this._instancesArrayCount;

    this.boundingBox ??= new Box3();
    if (geometry.boundingBox === null) geometry.computeBoundingBox();

    const geoBoundingBox = geometry.boundingBox;
    const { boundingBox } = this;

    boundingBox.makeEmpty();

    for (let i = 0; i < count; i++) {
      if (!this.getActiveAt(i)) continue;
      _box3.copy(geoBoundingBox).applyMatrix4(this.getMatrixAt(i));
      boundingBox.union(_box3);
    }
  }

  /**
   * Computes the bounding sphere that encloses all instances, and updates the `boundingSphere` attribute.
   */
  computeBoundingSphere() {
    const geometry = this._geometry;
    const count = this._instancesArrayCount;

    this.boundingSphere ??= new Sphere();
    if (geometry.boundingSphere === null) geometry.computeBoundingSphere();

    const geoBoundingSphere = geometry.boundingSphere;
    const { boundingSphere } = this;

    boundingSphere.makeEmpty();

    for (let i = 0; i < count; i++) {
      if (!this.getActiveAt(i)) continue;
      _sphere.copy(geoBoundingSphere).applyMatrix4(this.getMatrixAt(i));
      boundingSphere.union(_sphere);
    }
  }

  clone(recursive) { // wrong three d.ts
    const params = {
      capacity: this._capacity,
      renderer: this._renderer,
      allowsEuler: this._allowsEuler,
      createEntities: this._createEntities
    };
    return new this.constructor(this.geometry, this.material, params).copy(this, recursive);
  }

  copy(source, recursive) {
    super.copy(source, recursive);

    this._instancesCount = source._instancesCount;
    this._instancesArrayCount = source._instancesArrayCount;
    this._count = source._capacity;
    this._capacity = source._capacity;

    if (source.boundingBox !== null) this.boundingBox = source.boundingBox.clone();
    if (source.boundingSphere !== null) this.boundingSphere = source.boundingSphere.clone();

    this.matricesTexture = source.matricesTexture.clone(); // TODO we can avoid cloning it because it already exists
    this.matricesTexture.image.data = this.matricesTexture.image.data.slice();

    if (source.colorsTexture !== null) {
      this.colorsTexture = source.colorsTexture.clone();
      this.colorsTexture.image.data = this.colorsTexture.image.data.slice();
    }

    if (source.uniformsTexture !== null) {
      this.uniformsTexture = source.uniformsTexture.clone();
      this.uniformsTexture.image.data = this.uniformsTexture.image.data.slice();
    }

    if (source.morphTexture !== null) {
      this.morphTexture = source.morphTexture.clone();
      this.morphTexture.image.data = this.morphTexture.image.data.slice();
    }

    if (source.boneTexture !== null) {
      this.boneTexture = source.boneTexture.clone();
      this.boneTexture.image.data = this.boneTexture.image.data.slice(); // TODO check if they fix d.ts
    }

    // TODO copies and handle LOD?

    return this;
  }

  /**
   * Frees the GPU-related resources allocated.
   */
  dispose() {
    this.dispatchEvent({ type: 'dispose' });

    this.matricesTexture.dispose();
    this.colorsTexture?.dispose();
    this.morphTexture?.dispose();
    this.boneTexture?.dispose();
    this.uniformsTexture?.dispose();
  }

  updateMatrixWorld(force) {
    super.updateMatrixWorld(force);

    if (!this.bindMatrixInverse) return;

    if (this.bindMode === AttachedBindMode) {
      this.bindMatrixInverse.copy(this.matrixWorld).invert();
    } else if (this.bindMode === DetachedBindMode) {
      this.bindMatrixInverse.copy(this.bindMatrix).invert();
    } else {
      console.warn(`Unrecognized bindMode: ${this.bindMode}`);
    }
  }
}

const _defaultCapacity = 1000;
const _box3 = new Box3();
const _sphere = new Sphere();
const _tempMat4 = new Matrix4();
const _tempCol = new Color();
const _position = new Vector3();

