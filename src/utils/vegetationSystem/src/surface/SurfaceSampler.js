import * as THREE from 'three';

/**
 * SurfaceSampler casts rays against the scene (or a subset of meshes)
 * to clamp scatter points onto real geometry.
 */
export default class SurfaceSampler {
  constructor(options = {}) {
    this.scene = options.scene ?? null;
    this.targets = [];
    this.maxDistance = options.maxDistance ?? 5000;
    this.raycaster = new THREE.Raycaster();
    this.up = new THREE.Vector3(0, 1, 0);
    this.down = new THREE.Vector3(0, -1, 0);
    this.tempOrigin = new THREE.Vector3();
    this.tempDirection = new THREE.Vector3();
    this.normalMatrix = new THREE.Matrix3();
  }

  setScene(scene) {
    this.scene = scene;
  }

  setTargets(objects) {
    if (Array.isArray(objects) && objects.length) {
      this.targets = objects;
    } else {
      this.targets = [];
    }
  }

  getRaycastTargets() {
    if (this.targets.length) {
      return this.targets;
    }
    if (this.scene) {
      return this.scene.children;
    }
    return [];
  }

  sample(point, options = {}) {
    const {
      direction = 'down',
      maxDistance = this.maxDistance,
      offset = 0,
      fallback = 'keep',
      alignToNormal = false,
    } = options;

    const origin = this.tempOrigin.copy(point);
    origin.y += offset;

    const raycastOnce = (dirVec) => {
      this.tempDirection.copy(dirVec).normalize();
      this.raycaster.set(origin, this.tempDirection);
      this.raycaster.far = maxDistance;
      const hits = this.raycaster.intersectObjects(this.getRaycastTargets(), true);
      if (!hits.length) {
        return null;
      }
      const hit = hits[0];
      if (alignToNormal && hit.face) {
        const target = hit.object;
        this.normalMatrix.getNormalMatrix(target.matrixWorld);
        hit.worldNormal = hit.face.normal.clone().applyMatrix3(this.normalMatrix).normalize();
      }
      return hit;
    };

    let hit = null;
    if (direction === 'down') {
      hit = raycastOnce(this.down);
    } else if (direction === 'up') {
      hit = raycastOnce(this.up);
    } else if (direction === 'both') {
      hit = raycastOnce(this.down) ?? raycastOnce(this.up);
    } else if (direction?.isVector3) {
      hit = raycastOnce(direction);
    }

    if (!hit) {
      if (fallback === 'discard') {
        return null;
      }
      return { point, normal: null };
    }

    return {
      point: hit.point.clone(),
      normal: hit.worldNormal ?? null,
      hit,
    };
  }
}
