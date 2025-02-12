/* eslint-disable import/prefer-default-export */
import { Vector3 } from 'three';
import { Modifier } from './Modifier';
import { ModifierBitFlags } from './bit-flags';

export class SimplexNoiseModifier extends Modifier {
  bitFlag = ModifierBitFlags.SIMPLEX_NOISE;

  defines = {
    MOD_SIMPLEX_NOISE: true
  };

  constructor(value, scale = new Vector3(1, 1, 1)) {
    super(value, 'uModNoiseParams');

    this.uniforms.uModNoiseScale = {
      value: scale
    };
  }

  // Helper alias
  get params() {
    return this.value;
  }

  set params(v) {
    this.value = v;
  }

  get scale() {
    return this.uniforms.uModNoiseScale.value;
  }

  set scale(v) {
    this.uniforms.uModNoiseScale.value = v;
  }

  update(deltaTime, runTime) {
    this.params.x = runTime * 0.1;
  }
}
