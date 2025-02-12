/* eslint-disable import/prefer-default-export */
import { Modifier } from './Modifier';
import { ModifierBitFlags } from './bit-flags';

export class AccelerationModifier extends Modifier {
  bitFlag = ModifierBitFlags.ACCELERATION;

  defines = {
    MOD_ACCELERATION: true
  };

  constructor(value) {
    super(value, 'uModAcceleration');
  }
}
