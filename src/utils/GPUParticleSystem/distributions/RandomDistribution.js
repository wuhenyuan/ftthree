/* eslint-disable import/prefer-default-export */
import { Distribution } from './Distribution';

export class RandomDistribution extends Distribution {
  min;

  max;

  constructor(min, max) {
    super(min, max);

    this.min = min;
    this.max = max;
  }
}
