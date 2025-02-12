/* eslint-disable import/prefer-default-export */
import { Modifier } from './Modifier';
import { ModifierBitFlags } from './bit-flags';

export class DragModifier extends Modifier {
  bitFlag = ModifierBitFlags.DRAG;

  defines = {
    MOD_DRAG: true
  };

  constructor(value) {
    super(value, 'uModDrag');
  }
}
