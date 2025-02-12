// 模拟枚举
export const DistributionType = Object.freeze({
  NONE: 0,
  RANDOM: 1,
  BOX: 2,
  SPHERE: 3,
  LINE: 4
});

export class Distribution {
  constructor(min, max) {
    this.min = min;
    this.max = max;
    this.type = DistributionType.NONE; // 默认值为 NONE
  }
}
