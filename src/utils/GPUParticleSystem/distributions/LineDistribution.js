/* eslint-disable no-useless-constructor */
import { Distribution, DistributionType } from './Distribution';

// eslint-disable-next-line import/prefer-default-export
export class LineDistribution extends Distribution {
  type = DistributionType.LINE;

  constructor(min, max) {
    super(min, max);
  }
}
