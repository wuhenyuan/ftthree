/* eslint-disable no-restricted-syntax */
/* eslint-disable import/prefer-default-export */
/* eslint-disable func-names */
/* eslint-disable jsdoc/require-returns-type */
/* eslint-disable no-param-reassign */
/* eslint-disable prefer-destructuring */
/* eslint-disable operator-assignment */
/* eslint-disable jsdoc/valid-types */
import { ShaderMaterial } from 'three';
import { InstancedMesh2 } from '../InstancedMesh2';

// TODO check squaured distance in comments and code

/**
 * Retrieves the index of the LOD level for a given distance.
 *
 * @param levels - The array of LOD levels.
 * @param distance - The squared distance from the camera to the object.
 * @returns The index of the LOD level that should be used.
 */

InstancedMesh2.prototype.getObjectLODIndexForDistance = function (levels, distance) {
  for (let i = levels.length - 1; i > 0; i--) {
    const level = levels[i];
    const levelDistance = level.distance - (level.distance * level.hysteresis);
    if (distance >= levelDistance) return i;
  }

  return 0;
};

/**
 * Sets the first LOD (using current geometry) distance and hysteresis.
 *
 * @param distance - The distance for the first LOD.
 * @param hysteresis - The hysteresis value for the first LOD.
 * @returns The current `InstancedMesh2` instance.
 */
InstancedMesh2.prototype.setFirstLODDistance = function (distance = 0, hysteresis = 0) {
  if (this._parentLOD) {
    throw new Error('Cannot create LOD for this InstancedMesh2.');
  }

  if (!this.LODinfo) {
    this.LODinfo = { render: null, shadowRender: null, objects: [this] };
  }

  if (!this.LODinfo.render) {
    this.LODinfo.render = {
      levels: [{ distance, hysteresis, object: this }],
      count: [0]
    };
  }

  return this;
};

/**
 * Adds a new LOD level with the given geometry, material, and distance.
 *
 * @param geometry - The geometry for the LOD level.
 * @param material - The material for the LOD level.
 * @param distance - The distance for this LOD level.
 * @param hysteresis - The hysteresis value for this LOD level.
 * @returns The current `InstancedMesh2` instance.
 */
InstancedMesh2.prototype.addLOD = function (geometry, material, distance = 0, hysteresis = 0) {
  if (this._parentLOD) {
    throw new Error('Cannot create LOD for this InstancedMesh2.');
  }

  if ((!this.LODinfo || !this.LODinfo.render) && distance === 0) {
    throw new Error('Cannot set distance to 0 for the first LOD. Use "setFirstLODDistance" before use "addLOD".');
  }

  this.setFirstLODDistance(0, hysteresis);

  this.addLevel(this.LODinfo.render, geometry, material, distance, hysteresis);

  return this;
};

/**
 * Adds a shadow-specific LOD level with the given geometry and distance.
 *
 * @param geometry - The geometry for the shadow LOD.
 * @param distance - The distance for this LOD level.
 * @param hysteresis - The hysteresis value for this LOD level.
 * @returns The current `InstancedMesh2` instance.
 */
InstancedMesh2.prototype.addShadowLOD = function (geometry, distance = 0, hysteresis = 0) {
  if (this._parentLOD) {
    throw new Error('Cannot create LOD for this InstancedMesh2.');
  }

  if (!this.LODinfo) {
    this.LODinfo = { render: null, shadowRender: null, objects: [this] };
  }

  if (!this.LODinfo.shadowRender) {
    this.LODinfo.shadowRender = { levels: [], count: [] };
  }

  const object = this.addLevel(this.LODinfo.shadowRender, geometry, null, distance, hysteresis);
  object.castShadow = true;
  this.castShadow = true;

  return this;
};

/** @internal */
InstancedMesh2.prototype.addLevel = function (renderList, geometry, material, distance, hysteresis) {
  const objectsList = this.LODinfo.objects;
  const levels = renderList.levels;
  let index;
  let object;
  distance **= 2; // to avoid to use Math.sqrt every time

  const objIndex = objectsList.findIndex((e) => e.geometry === geometry);
  if (objIndex === -1) {
    const params = { capacity: this._capacity, renderer: this._renderer };
    object = new InstancedMesh2(geometry, material ?? new ShaderMaterial(), params, this);
    object.frustumCulled = false;
    this.patchLevel(object);
    objectsList.push(object);
    this.add(object); // TODO handle render order?
  } else {
    object = objectsList[objIndex];
    if (material) object.material = material;
  }

  for (index = 0; index < levels.length; index++) {
    if (distance < levels[index].distance) break;
  }

  levels.splice(index, 0, { distance, hysteresis, object });
  renderList.count.push(0);

  return object;
};

/** @internal */
InstancedMesh2.prototype.patchLevel = function (obj) {
  Object.defineProperty(obj, 'matricesTexture', {
    get() {
      return this._parentLOD.matricesTexture;
    }
  });

  Object.defineProperty(obj, 'colorsTexture', {
    get() {
      return this._parentLOD.colorsTexture;
    }
  });

  Object.defineProperty(obj, 'uniformsTexture', {
    get() {
      return this._parentLOD.uniformsTexture;
    }
  });

  Object.defineProperty(obj, 'morphTexture', { // TODO check if it's correct
    get() {
      return this._parentLOD.morphTexture;
    }
  });

  Object.defineProperty(obj, 'boneTexture', {
    get() {
      return this._parentLOD.boneTexture;
    }
  });

  Object.defineProperty(obj, 'skeleton', {
    get() {
      return this._parentLOD.skeleton;
    }
  });

  Object.defineProperty(obj, 'bindMatrixInverse', {
    get() {
      return this._parentLOD.bindMatrixInverse;
    }
  });

  Object.defineProperty(obj, 'bindMatrix', {
    get() {
      return this._parentLOD.bindMatrix;
    }
  });

  // 阴影设置：
  // - Impostor（面片）不投射阴影，因为面片的阴影是一条线，效果不好
  // - 普通 LOD 继承父级的阴影设置
  const material = Array.isArray(obj.material) ? obj.material[0] : obj.material;
  const isImpostor = material && material.isOctahedralImpostorMaterial;
  
  if (isImpostor) {
    // Impostor 不投射阴影，但可以接收阴影
    obj.castShadow = false;
    obj.receiveShadow = this.receiveShadow;
  } else {
    // 普通 LOD 继承父级的阴影设置
    if (this.castShadow) {
      obj.castShadow = true;
    }
    if (this.receiveShadow) {
      obj.receiveShadow = true;
    }
  }
};

