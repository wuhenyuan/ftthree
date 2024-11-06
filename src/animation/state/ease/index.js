import TWEEN from '@tweenjs/tween.js';
/**
 * @param mode
 * @param amount
 */
function ease(mode, amount) {
  // eslint-disable-next-line default-case
  switch (mode) {
    case 'In':
      return this.easeInCore(amount);
    case 'Out':
      return 1 - this.easeInCore(1 - amount);
    case 'InOut':
      return amount >= 0.5
        ? 0.5 * (1 - this.easeInCore(2 * (1 - amount))) + 0.5
        : 0.5 * this.easeInCore(2 * amount);
    case 'OutIn':
      return amount >= 0.5
        ? 0.5 * this.easeInCore(2 * (amount - 0.5)) + 0.5
        : 0.5 * (1 - this.easeInCore(2 * (0.5 - amount)));
  }
  return amount;
}

// 弹跳
TWEEN.Easing.Bounce2 = Object.freeze({
  In(amount) {
    return ease.call(TWEEN.Easing.Bounce2, 'In', amount);
  },
  Out(amount) {
    return ease.call(TWEEN.Easing.Bounce2, 'Out', amount);
  },
  InOut(amount) {
    return ease.call(TWEEN.Easing.Bounce2, 'InOut', amount);
  },
  OutIn(amount) {
    return ease.call(TWEEN.Easing.Bounce2, 'OutIn', amount);
  },
  easeInCore(amount) {
    const y = Math.max(0.0, this.bounces);
    let { bounciness } = this;
    if (bounciness <= 1.0) {
      bounciness = 1.001;
    }
    const num9 = bounciness ** y;
    const num5 = 1.0 - bounciness;
    const num4 = (1.0 - num9) / num5 + num9 * 0.5;
    const num15 = amount * num4;
    const num65 = Math.log(-num15 * (1.0 - bounciness) + 1.0) / Math.log(bounciness);
    const num3 = Math.floor(num65);
    const num13 = num3 + 1.0;
    const num8 = (1.0 - bounciness ** num3) / (num5 * num4);
    const num12 = (1.0 - bounciness ** num13) / (num5 * num4);
    const num7 = (num8 + num12) * 0.5;
    const num6 = amount - num7;
    const num2 = num7 - num8;
    return (-((1.0 / bounciness) ** (y - num3)) / (num2 * num2)) * (num6 - num2) * (num6 + num2);
  },
  bounces: 3, // bounces定义反弹的数量
  bounciness: 2 // bounciness定义反弹的幅度
});

// 弹性
TWEEN.Easing.Elastic2 = Object.freeze({
  In(amount) {
    return ease.call(TWEEN.Easing.Elastic2, 'In', amount);
  },
  Out(amount) {
    return ease.call(TWEEN.Easing.Elastic2, 'Out', amount);
  },
  InOut(amount) {
    return ease.call(TWEEN.Easing.Elastic2, 'InOut', amount);
  },
  OutIn(amount) {
    return ease.call(TWEEN.Easing.Elastic2, 'OutIn', amount);
  },
  easeInCore(amount) {
    let num2;
    const num3 = Math.max(0.0, this.oscillations);
    const num = Math.max(0.0, this.springiness);

    if (num === 0) {
      num2 = amount;
    } else {
      num2 = (Math.exp(num * amount) - 1.0) / (Math.exp(num) - 1.0);
    }
    return num2 * Math.sin((6.2831853071795862 * num3 + 1.5707963267948966) * amount);
  },
  oscillations: 3, // 定义振荡的次数
  springiness: 3 // 定义了振荡的振幅
});

// 跳跃(开始)
TWEEN.Easing.StartJumpEase = Object.freeze({
  In(amount) {
    return ease.call(TWEEN.Easing.StartJumpEase, 'In', amount);
  },
  Out(amount) {
    return ease.call(TWEEN.Easing.StartJumpEase, 'Out', amount);
  },
  InOut(amount) {
    return ease.call(TWEEN.Easing.StartJumpEase, 'InOut', amount);
  },
  OutIn(amount) {
    return ease.call(TWEEN.Easing.StartJumpEase, 'OutIn', amount);
  },
  easeInCore(amount) {
    // console.log(amount)
    return amount < this.time ? 0 : 1;
  },
  time: 0 // 跳跃时间
});

// 跳跃(中间)
TWEEN.Easing.halfJumpEase = Object.freeze({
  In(amount) {
    return ease.call(TWEEN.Easing.halfJumpEase, 'In', amount);
  },
  Out(amount) {
    return ease.call(TWEEN.Easing.halfJumpEase, 'Out', amount);
  },
  InOut(amount) {
    return ease.call(TWEEN.Easing.halfJumpEase, 'InOut', amount);
  },
  OutIn(amount) {
    return ease.call(TWEEN.Easing.halfJumpEase, 'OutIn', amount);
  },
  easeInCore(amount) {
    // console.log(amount)
    return amount < this.time ? 0 : 1;
  },
  time: 0.5 // 跳跃时间
});

// 跳跃(结束)
TWEEN.Easing.EndJumpEase = Object.freeze({
  In(amount) {
    return ease.call(TWEEN.Easing.EndJumpEase, 'In', amount);
  },
  Out(amount) {
    return ease.call(TWEEN.Easing.EndJumpEase, 'Out', amount);
  },
  InOut(amount) {
    return ease.call(TWEEN.Easing.EndJumpEase, 'InOut', amount);
  },
  OutIn(amount) {
    return ease.call(TWEEN.Easing.EndJumpEase, 'OutIn', amount);
  },
  easeInCore(amount) {
    // console.log(amount)
    return amount < this.time ? 0 : 1;
  },
  time: 1.0 // 跳跃时间
});

const EasingMode = [
  TWEEN.Easing.Linear.None, // 线性
  TWEEN.Easing.Quadratic.Out, // 二次幂
  TWEEN.Easing.Cubic.Out, // 三次幂
  TWEEN.Easing.Quartic.Out, // 四次幂
  TWEEN.Easing.Quintic.Out, // 五次幂
  TWEEN.Easing.Sinusoidal.Out, // 正弦
  TWEEN.Easing.Bounce2.Out, // 弹跳
  TWEEN.Easing.Elastic2.Out, // 弹性
  TWEEN.Easing.StartJumpEase.In, // 跳跃（开始）
  TWEEN.Easing.halfJumpEase.In, // 跳跃（中间）
  TWEEN.Easing.EndJumpEase.In // 跳跃（结束）
];

export default EasingMode;
