/* eslint-disable import/prefer-default-export */
import { ShaderMaterial, Vector3, UniformsUtils, UniformsLib } from 'three';
import distanceVertexShader from '../shaders/points-distance-vertex.glsl';
import distanceFragmentShader from '../shaders/points-distance-fragment.glsl';

export class PointsDistanceMaterial extends ShaderMaterial {
  uniforms = UniformsUtils.merge([
    {
      referencePosition: { value: new Vector3(0, 0, 0) },
      tPosition: { value: null },
      nearDistance: { value: 1 },
      farDistance: { value: 1000 }
    },
    UniformsLib.common,
    UniformsLib.displacementmap
  ]);

  isMeshDistanceMaterial = true;

  constructor() {
    super({
      vertexShader: distanceVertexShader,
      fragmentShader: distanceFragmentShader,
      depthTest: true,
      depthWrite: true
    });
  }

  get nearDistance() {
    return this.uniforms.nearDistance.value;
  }

  set nearDistance(dist) {
    this.uniforms.nearDistance.value = dist;
  }

  get farDistance() {
    return this.uniforms.farDistance.value;
  }

  set farDistance(dist) {
    this.uniforms.farDistance.value = dist;
  }

  updateTexture(tPosition) {
    this.uniforms.tPosition.value = tPosition;
  }
}
