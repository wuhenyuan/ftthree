/* eslint-disable import/prefer-default-export */
/* eslint-disable no-unused-vars */
import { BufferAttribute, BufferGeometry, Points, Vector3 } from 'three';
import { PointsMaterial } from './materials/PointsMaterial';

export class PointsRenderer {
  constructor(compute, texture) {
    this.compute = compute;
    this.geometry = new BufferGeometry();
    this.material = new PointsMaterial(texture);

    this.mesh = new Points(this.geometry, this.material);

    this.mesh.matrixAutoUpdate = false;
    this.mesh.frustumCulled = false;
    this.mesh.castShadow = true;
    this.mesh.receiveShadow = true;
    this.worldOffset = new Vector3(0, 0, 0); // 世界坐标偏移量

    this.updateBufferAttributes();
  }

  updateTextureUniforms() {
    // const distanceMaterial = this.mesh.customDistanceMaterial as PointsDistanceMaterial;
    // const depthMaterial = this.mesh.customDepthMaterial as PointsDepthMaterial;

    // distanceMaterial.updateTexture( this.compute.tPositionTexture );
    // depthMaterial.updateTexture( this.compute.tPositionTexture );

    this.material.updateTextures(
      this.compute.tPositionTexture,
      this.compute.tVelocityTexture,
      this.compute.tSpawnTexture
    );
  }

  // Call this if adding a new emitter after creating an instance of this class.
  updateBufferAttributes() {
    const positionAttr = this.compute.bufferAttributes.position;
    const uvAttr = this.compute.bufferAttributes.uvs;

    this.geometry.setAttribute('position', new BufferAttribute(positionAttr, 3));
    this.geometry.setAttribute('uv', new BufferAttribute(uvAttr, 2));
  }

  update(_deltaTime, _runTime) {
    this.updateTextureUniforms();
  }
}
