/* eslint-disable no-useless-constructor */
/* eslint-disable import/prefer-default-export */
import { Distribution, DistributionType } from './Distribution';

export class SphereDistribution extends Distribution {
  type = DistributionType.SPHERE;

  constructor(min, max) {
    super(min, max);
  }
}
