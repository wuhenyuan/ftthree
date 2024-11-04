import { Effect } from 'postprocessing';
import { Uniform } from 'three';

class SharpEffect extends Effect {
  constructor(sharpness = 1.0, width = window.innerWidth, height = window.innerHeight) {
    super(
      'SharpEffect',
      [
        'varying vec2 vUv;',
        'uniform float width;',
        'uniform float height;',
        'uniform float sharpness;',
        'void mainImage(const in vec4 inputColor,const in vec2 uv,out vec4 outputColor){',
        'float step_w = 1.0 / width;',
        'float step_h = 1.0 / height;',
        'vec2 offset[9];',
        'offset[0] = vec2(-step_w, -step_h);',
        'offset[1] = vec2(0.0, -step_h);',
        'offset[2] = vec2(step_w, -step_h);',
        'offset[3] = vec2(-step_w, 0.0);',
        'offset[4] = vec2(0.0, 0.0);',
        'offset[5] = vec2(step_w, 0.0);',
        'offset[6] = vec2(-step_w, step_h);',
        'offset[7] = vec2(0.0, step_h);',
        'offset[8] = vec2(step_w, step_h);',
        'vec3 sum = vec3(0.0);',
        'float kernel[9];',
        'kernel[0] = -1.0 * sharpness; kernel[1] = -1.0 * sharpness; kernel[2] = -1.0 * sharpness;',
        'kernel[3] = -1.0 * sharpness; kernel[4] = 1.0 + 8.0 * sharpness; kernel[5] = -1.0 * sharpness;',
        'kernel[6] = -1.0 * sharpness; kernel[7] = -1.0 * sharpness; kernel[8] = -1.0 * sharpness;',

        'for (int i = 0; i < 9; i++) {',
        'sum += texture2D(inputBuffer, uv + offset[i]).rgb * kernel[i];',
        '}',
        'outputColor = vec4(sum, inputColor.a);',
        '}'
      ].join('\n'),
      {
        uniforms: new Map([
          ['width', new Uniform(width)],
          ['height', new Uniform(height)],
          ['sharpness', new Uniform(sharpness)]
        ]),
        vertexShader:
          '\nvarying vec2 vUv;\n\nvoid mainSupport(const in vec2 uv) {\n\n  vUv = uv;\n\n}\n'
      }
    );
    this.sharpness = sharpness;
  }

  /**
   * Sets the sharpness value and updates the corresponding uniform.
   *
   * @param {number} value - The new sharpness value.
   */
  set sharpness(value) {
    // Update the 'sharpness' uniform with the new value
    this.uniforms.get('sharpness').value = value;
  }

  get sharpness() {
    return this.uniforms.get('sharpness').value;
  }
}

export default SharpEffect;
