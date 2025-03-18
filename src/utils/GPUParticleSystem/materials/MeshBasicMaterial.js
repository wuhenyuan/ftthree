/* eslint-disable import/extensions */
/* eslint-disable import/prefer-default-export */
import {
  ShaderMaterial,
  Vector2,
  UniformsLib,
  UniformsUtils,
  AdditiveBlending,
  Color,
  Vector3,
  DoubleSide
} from 'three';
import vertex from '../shaders/MeshBasicMaterialShader/vertex.js';
import fragment from '../shaders/MeshBasicMaterialShader/fragment.js';

export class MeshBasicMaterial extends ShaderMaterial {
  uniforms = {};

  constructor(texture) {
    const aspectRatio = texture.image.width / texture.image.height;
    const uniforms = UniformsUtils.merge([
      {
        tPosition: { value: null },
        tVelocity: { value: null },
        tSpawn: { value: null },
        uTime: { value: new Vector2() },
        tDiffuse: { value: null },
        map: { value: texture },
        aspectRatio: { value: aspectRatio },
        dColor: { value: new Color(32, 36, 48) },
        opacityFactor: { value: 0.2 },
        worldOffset: { value: new Vector3(0, 0, 0) }
      },
      UniformsLib.lights
    ]);

    super({
      uniforms,
      vertexShader: vertex,
      fragmentShader: fragment,
      blending: AdditiveBlending,
      // blending:NormalBlending,
      depthTest: true,
      depthWrite: false,
      transparent: true,
      opacity: 0.1, // 透明度
      // lights: true,
      side: DoubleSide
    });

    this.uniforms = uniforms;
  }

  updateTextures(tPosition, tVelocity, tSpawn) {
    this.uniforms.tPosition.value = tPosition;
    this.uniforms.tVelocity.value = tVelocity;
    this.uniforms.tSpawn.value = tSpawn;
  }

  updateWorldOffset(offset) {
    this.uniforms.worldOffset.value.copy(offset);
  }

  updateColor(color) {
    this.uniforms.dColor.value.copy(color);
  }

  updateOpacity(opacity) {
    this.uniforms.opacityFactor.value = opacity;
  }
}
