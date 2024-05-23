import { ShaderMaterial, NoBlending,Uniform } from 'three';
import { CopyShader } from 'three/examples/jsm/shaders/CopyShader';

export default class MeshCompositeMaterial extends ShaderMaterial {
  constructor() {
    super({
      name: 'MeshCompositeMaterial',
      defines: {},
      uniforms: {
        sceneColor: new Uniform(null),
        flowColor: new Uniform(null)
      },
      vertexShader: CopyShader.vertexShader,
      fragmentShader: /* glsl */ `

        uniform sampler2D sceneColor;
        uniform sampler2D flowColor;

        varying vec2 vUv;

        void main() {

            gl_FragColor = texture2D( sceneColor, vUv );
            gl_FragColor.rgb += texture2D( flowColor, vUv ).rgb;

        }
    `,
      blending: NoBlending,
      depthTest: false,
      depthWrite: false
      // transparent: true
    });
  }
}
