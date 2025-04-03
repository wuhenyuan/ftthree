/* eslint-disable import/extensions */
import {
  // DoubleSide,
  // NoBlending,
  ShaderMaterial,
  FrontSide,
  Vector2,
  UniformsLib,
  UniformsUtils,
  AdditiveBlending,
  Color,
  Vector3
} from 'three';
import drawVertexShader from '../shaders/points-draw-vertex.js';
import drawFragmentShader from '../shaders/points-draw-fragment.js';

// eslint-disable-next-line import/prefer-default-export
export class PointsMaterial extends ShaderMaterial {
  uniforms = {};

  constructor(texture) {
    // const aspectRatio = texture.image.width / texture.image.height; // 点模型纹理高宽比，可控制修改点形状

    // console.log('aspectRatio', aspectRatio);

    const uniforms = UniformsUtils.merge([
      {
        tPosition: { value: null },
        tVelocity: { value: null },
        tSpawn: { value: null },
        uTime: { value: new Vector2() },
        tDiffuse: { value: null },
        map: { value: texture },
        // aspectRatio: { value: aspectRatio },
        dColor: { value: new Color(32, 36, 48) }, // 控制颜色
        opacityFactor: { value: 0.2 }, // 控制透明度
        worldOffset: { value: new Vector3(0, 0, 0) },
        snowStrength: { value: 1.0 } // 下雪强度
      },
      UniformsLib.lights
    ]);

    super({
      uniforms,
      vertexShader: drawVertexShader,
      fragmentShader: drawFragmentShader,
      // blending: NormalBlending ,
      blending: AdditiveBlending,
      depthTest: true,
      depthWrite: false,
      transparent: true,
      vertexColors: false,
      lights: true,
      side: FrontSide,
      alphaTest: 0.5
    });

    // this.renderOrder = 9999;
    this.uniforms = uniforms;
    this.extensions.drawBuffers = false;
    this.name = 'snowMaterial'; 
  }

  updateTextures(tPosition, tVelocity, tSpawn) {
    this.uniforms.tPosition.value = tPosition;
    this.uniforms.tVelocity.value = tVelocity;
    this.uniforms.tSpawn.value = tSpawn;
  }

  // updateWorldOffset(offset) {
  //   this.uniforms.worldOffset.value.copy(offset);
  // }
}
