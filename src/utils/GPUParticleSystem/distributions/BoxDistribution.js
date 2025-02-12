/* eslint-disable no-useless-constructor */
import { Distribution, DistributionType } from './Distribution';

// eslint-disable-next-line import/prefer-default-export
export class BoxDistribution extends Distribution {
  type = DistributionType.BOX;

  constructor(min, max) {
    super(min, max);
  }
}
